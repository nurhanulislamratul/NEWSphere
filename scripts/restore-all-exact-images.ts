import fs from 'fs';
import readline from 'readline';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function normalize(str: string): string {
  if (!str) return '';
  return str
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

async function restoreExactOriginalImages() {
  const sqlFile = path.join(process.cwd(), 'backup', 'khulnaga_kgnews_kit.sql');
  if (!fs.existsSync(sqlFile)) {
    console.log('SQL dump file not found');
    return;
  }

  console.log('--- STEP 1: Parsing postmeta for exact WordPress thumbnail attachments ---');
  const postToThumb = new Map<string, string>();
  const thumbToFile = new Map<string, string>();

  const rl = readline.createInterface({
    input: fs.createReadStream(sqlFile, { encoding: 'utf8' }),
    crlfDelay: Infinity,
  });

  for await (const line of rl) {
    if (line.includes('_thumbnail_id') || line.includes('_wp_attached_file')) {
      const parts = line.split('),(');
      for (const p of parts) {
        if (p.includes('_thumbnail_id')) {
          const m = p.match(/\d+,(\d+),'_thumbnail_id','(\d+)'/);
          if (m) postToThumb.set(m[1], m[2]);
        }
        if (p.includes('_wp_attached_file')) {
          const m = p.match(/\d+,(\d+),'_wp_attached_file','([^']+)'/);
          if (m) thumbToFile.set(m[1], m[2]);
        }
      }
    }
  }

  const wpPostImage = new Map<string, string>();
  for (const [postId, thumbId] of Array.from(postToThumb.entries())) {
    if (thumbToFile.has(thumbId)) {
      wpPostImage.set(postId, '/uploads/' + thumbToFile.get(thumbId)!.replace(/\\/g, '/'));
    }
  }
  console.log(`Found ${wpPostImage.size} WP post thumbnail attachments.`);

  console.log('--- STEP 2: Building Title & Slug index from SQL `kg_posts` ---');
  const titleToImage = new Map<string, string>();
  const slugToImage = new Map<string, string>();

  const rl2 = readline.createInterface({
    input: fs.createReadStream(sqlFile, { encoding: 'utf8' }),
    crlfDelay: Infinity,
  });

  for await (const line of rl2) {
    if (line.includes('INSERT INTO `kg_posts`')) {
      const entries = line.split(/\),\s*\(/);
      for (const entry of entries) {
        const idMatch = entry.match(/^\(?\s*(\d+)/);
        if (!idMatch) continue;
        const postId = idMatch[1];

        if (!wpPostImage.has(postId)) continue;
        const imgUrl = wpPostImage.get(postId)!;

        const strMatches = entry.match(/'(?:[^'\\]|\\.)*'/g);
        if (strMatches && strMatches.length >= 5) {
          for (const s of strMatches) {
            const rawVal = s.slice(1, -1);
            const val = normalize(rawVal);
            if (!val || val.length < 3) continue;

            if (/[\u0980-\u09FF]/.test(val)) {
              if (!titleToImage.has(val)) {
                titleToImage.set(val, imgUrl);
              }
            } else if (/^[a-z0-9\-]+$/i.test(val) && val.length > 5) {
              if (!slugToImage.has(val)) {
                slugToImage.set(val, imgUrl);
              }
            }
          }
        }
      }
    }
  }

  console.log(`Indexed ${titleToImage.size} Bengali titles and ${slugToImage.size} slugs.`);

  console.log('--- STEP 3: Updating DB News records with EXACT Original Images ---');
  const allNews = await prisma.news.findMany({
    select: { id: true, title: true, slug: true, featuredImage: true },
  });

  console.log(`Checking ${allNews.length} database news items...`);

  let updatedCount = 0;
  let batch: any[] = [];

  for (const item of allNews) {
    const cleanTitle = normalize(item.title);
    const cleanSlug = normalize(item.slug);

    const exactImage = titleToImage.get(cleanTitle) || slugToImage.get(cleanSlug);

    if (exactImage && exactImage !== item.featuredImage) {
      batch.push(
        prisma.news.update({
          where: { id: item.id },
          data: { featuredImage: exactImage },
        })
      );
      updatedCount++;

      if (batch.length >= 500) {
        await prisma.$transaction(batch);
        console.log(`Updated ${updatedCount} news items with EXACT original images...`);
        batch = [];
      }
    }
  }

  if (batch.length > 0) {
    await prisma.$transaction(batch);
  }

  console.log(`\n🎉 COMPLETED! Successfully restored EXACT ORIGINAL IMAGES for ${updatedCount} news items!`);
}

restoreExactOriginalImages()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
