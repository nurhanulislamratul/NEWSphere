import fs from 'fs';
import readline from 'readline';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function cleanTitle(str: string): string {
  return str
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

async function fix2026NewsImages() {
  const sqlFile = path.join(process.cwd(), 'backup', 'khulnaga_kgnews_kit.sql');
  if (!fs.existsSync(sqlFile)) {
    console.log('SQL dump file not found');
    return;
  }

  console.log('Step 1: Reading thumbnail and attached file mappings from kg_postmeta...');
  const fileStream = fs.createReadStream(sqlFile, { encoding: 'utf8' });
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  const postToThumb = new Map<string, string>();
  const thumbToFile = new Map<string, string>();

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

  const postToFile = new Map<string, string>();
  for (const [postId, thumbId] of Array.from(postToThumb.entries())) {
    if (thumbToFile.has(thumbId)) {
      postToFile.set(postId, thumbToFile.get(thumbId)!);
    }
  }
  console.log('Step 1 Complete: Found', postToFile.size, 'post image mappings.');

  console.log('Step 2: Fetching DB news with 01.jpg...');
  const dbNewsList = await prisma.news.findMany({
    where: {
      OR: [
        { featuredImage: { contains: '01.jpg' } },
        { featuredImage: null },
        { featuredImage: '' },
      ],
    },
    select: { id: true, title: true, slug: true, featuredImage: true },
  });

  console.log(`Found ${dbNewsList.length} news items needing real images.`);

  const dbTitleMap = new Map<string, string>();
  for (const n of dbNewsList) {
    dbTitleMap.set(cleanTitle(n.title), n.id);
  }

  console.log('Step 3: Scanning SQL posts for title matches...');
  const fileStream2 = fs.createReadStream(sqlFile, { encoding: 'utf8' });
  const rl2 = readline.createInterface({ input: fileStream2, crlfDelay: Infinity });

  let pendingUpdates: any[] = [];
  let totalUpdated = 0;

  for await (const line of rl2) {
    if (line.includes('INSERT INTO `kg_posts`')) {
      const parts = line.split('),(');
      for (const p of parts) {
        const idMatch = p.match(/^\(?\s*(\d+)/);
        if (!idMatch) continue;
        const wpPostId = idMatch[1];

        if (postToFile.has(wpPostId)) {
          const relPath = postToFile.get(wpPostId)!;
          const strings = p.match(/'(?:[^'\\]|\\.)*'/g);
          if (strings) {
            for (const s of strings) {
              const strVal = s.slice(1, -1);
              const cleaned = cleanTitle(strVal);

              if (dbTitleMap.has(cleaned)) {
                const newsId = dbTitleMap.get(cleaned)!;
                const realUrl = '/uploads/' + relPath.replace(/\\/g, '/');

                pendingUpdates.push(
                  prisma.news.update({
                    where: { id: newsId },
                    data: { featuredImage: realUrl },
                  })
                );

                if (pendingUpdates.length >= 100) {
                  await prisma.$transaction(pendingUpdates);
                  totalUpdated += pendingUpdates.length;
                  console.log(`Updated ${totalUpdated} news items with exact real original images!`);
                  pendingUpdates = [];
                }
                break;
              }
            }
          }
        }
      }
    }
  }

  if (pendingUpdates.length > 0) {
    await prisma.$transaction(pendingUpdates);
    totalUpdated += pendingUpdates.length;
  }

  console.log(`\n🎉 SUCCESS! Restored REAL distinct original images for ${totalUpdated} news items!`);
}

fix2026NewsImages()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
