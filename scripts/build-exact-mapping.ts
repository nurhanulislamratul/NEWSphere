import fs from 'fs';
import readline from 'readline';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function cleanTitle(str: string): string {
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
    .replace(/[\s\t\n\r]+/g, ' ')
    .trim();
}

async function buildAndApplyExactMapping() {
  const sqlFile = path.join(process.cwd(), 'backup', 'khulnaga_kgnews_kit.sql');
  if (!fs.existsSync(sqlFile)) {
    console.log('SQL dump file not found');
    return;
  }

  console.log('Step 1: Reading kg_postmeta for exact post_id -> featured_image...');
  const fileStream1 = fs.createReadStream(sqlFile, { encoding: 'utf8' });
  const rl1 = readline.createInterface({ input: fileStream1, crlfDelay: Infinity });

  const postToThumb = new Map<string, string>();
  const thumbToFile = new Map<string, string>();

  for await (const line of rl1) {
    if (line.includes('_thumbnail_id') || line.includes('_wp_attached_file')) {
      const parts = line.split('),(');
      for (const p of parts) {
        const m1 = p.match(/\d+,(\d+),'_thumbnail_id','(\d+)'/);
        if (m1) postToThumb.set(m1[1], m1[2]);
        const m2 = p.match(/\d+,(\d+),'_wp_attached_file','([^']+)'/);
        if (m2) thumbToFile.set(m2[1], m2[2]);
      }
    }
  }

  const postToFile = new Map<string, string>();
  postToThumb.forEach((thumbId, postId) => {
    if (thumbToFile.has(thumbId)) {
      const relPath = thumbToFile.get(thumbId)!;
      postToFile.set(postId, '/uploads/' + relPath.replace(/\\/g, '/'));
    }
  });

  console.log(`Step 1 Complete: Found ${postToFile.size} exact post->image paths.`);

  console.log('Step 2: Scanning kg_posts to index images by slug and clean title...');
  const fileStream2 = fs.createReadStream(sqlFile, { encoding: 'utf8' });
  const rl2 = readline.createInterface({ input: fileStream2, crlfDelay: Infinity });

  const slugToImage = new Map<string, string>();
  const titleToImage = new Map<string, string>();

  for await (const line of rl2) {
    if (line.includes('INSERT INTO `kg_posts`')) {
      const parts = line.split('),(');
      for (const p of parts) {
        const idMatch = p.match(/^\(?\s*(\d+)/);
        if (!idMatch) continue;
        const wpPostId = idMatch[1];

        if (postToFile.has(wpPostId)) {
          const imgUrl = postToFile.get(wpPostId)!;
          const strings = p.match(/'(?:[^'\\]|\\.)*'/g);
          if (strings && strings.length >= 4) {
            for (const s of strings) {
              const val = s.slice(1, -1);
              if (val.length > 3) {
                if (/^[a-z0-9\-%]+$/i.test(val)) {
                  slugToImage.set(val.toLowerCase().trim(), imgUrl);
                }
                const cleaned = cleanTitle(val);
                if (cleaned.length > 5) {
                  titleToImage.set(cleaned, imgUrl);
                }
              }
            }
          }
        }
      }
    }
  }

  console.log(`Step 2 Complete: Built index with ${slugToImage.size} slugs and ${titleToImage.size} titles.`);

  console.log('Step 3: Fetching DB news and updating featuredImages with EXACT matches...');
  const dbNewsList = await prisma.news.findMany({
    select: { id: true, title: true, slug: true, featuredImage: true },
  });

  console.log(`Matching against ${dbNewsList.length} database news items...`);

  let matchedBySlug = 0;
  let matchedByTitle = 0;
  let updates: any[] = [];

  for (const n of dbNewsList) {
    let exactImage: string | null = null;

    const dbSlug = n.slug ? n.slug.toLowerCase().trim() : '';
    const dbCleanTitle = cleanTitle(n.title);

    if (dbSlug && slugToImage.has(dbSlug)) {
      exactImage = slugToImage.get(dbSlug)!;
      matchedBySlug++;
    } else if (dbCleanTitle && titleToImage.has(dbCleanTitle)) {
      exactImage = titleToImage.get(dbCleanTitle)!;
      matchedByTitle++;
    }

    if (exactImage && exactImage !== n.featuredImage) {
      updates.push(
        prisma.news.update({
          where: { id: n.id },
          data: { featuredImage: exactImage },
        })
      );

      if (updates.length >= 500) {
        await prisma.$transaction(updates);
        console.log(`Executed batch transaction! Total updated: ${matchedBySlug + matchedByTitle} (Slug: ${matchedBySlug}, Title: ${matchedByTitle})`);
        updates = [];
      }
    }
  }

  if (updates.length > 0) {
    await prisma.$transaction(updates);
  }

  console.log(`\n🎉 FULL EXACT IMAGE RESTORATION COMPLETE!`);
  console.log(`Matched by Slug: ${matchedBySlug}`);
  console.log(`Matched by Title: ${matchedByTitle}`);
  console.log(`Total News Restored with Exact Images: ${matchedBySlug + matchedByTitle}`);
}

buildAndApplyExactMapping()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
