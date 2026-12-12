import fs from 'fs';
import readline from 'readline';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function runExactTitleMatch() {
  const sqlFile = path.join(process.cwd(), 'backup', 'khulnaga_kgnews_kit.sql');
  if (!fs.existsSync(sqlFile)) {
    console.log('SQL dump not found');
    return;
  }

  const fileStream = fs.createReadStream(sqlFile, { encoding: 'utf8' });
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  const postToThumb = new Map<string, string>();
  const thumbToFile = new Map<string, string>();

  console.log('Step 1: Parsing postmeta...');
  for await (const line of rl) {
    if (line.includes('_thumbnail_id') || line.includes('_wp_attached_file')) {
      const parts = line.split('),(');
      for (const part of parts) {
        if (part.includes('_thumbnail_id')) {
          const m = part.match(/\d+,(\d+),'_thumbnail_id','(\d+)'/);
          if (m) postToThumb.set(m[1], m[2]);
        }
        if (part.includes('_wp_attached_file')) {
          const m = part.match(/\d+,(\d+),'_wp_attached_file','([^']+)'/);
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

  console.log('Step 1 Complete: Found', postToFile.size, 'post image paths.');

  console.log('Step 2: Indexing DB news titles into memory...');
  const dbNewsList = await prisma.news.findMany({ select: { id: true, title: true } });
  const dbTitleToId = new Map<string, string>();
  for (const n of dbNewsList) {
    dbTitleToId.set(n.title.trim(), n.id);
  }

  console.log('Step 3: Matching posts with exact SQL titles...');
  const fileStream2 = fs.createReadStream(sqlFile, { encoding: 'utf8' });
  const rl2 = readline.createInterface({ input: fileStream2, crlfDelay: Infinity });

  let matchedCount = 0;
  for await (const line of rl2) {
    if (line.includes('INSERT INTO `kg_posts`')) {
      const tuples = line.split('),(');
      for (const t of tuples) {
        const idMatch = t.match(/^\(?\s*(\d+)/);
        if (!idMatch) continue;
        const wpPostId = idMatch[1];

        if (postToFile.has(wpPostId)) {
          const relPath = postToFile.get(wpPostId)!;
          const strings = t.match(/'(?:[^'\\]|\\.)*'/g);
          if (strings) {
            for (const s of strings) {
              const cleanTitle = s.slice(1, -1).replace(/\\'/g, "'").trim();
              if (dbTitleToId.has(cleanTitle)) {
                const newsId = dbTitleToId.get(cleanTitle)!;
                const realUrl = '/uploads/' + relPath.replace(/\\/g, '/');
                await prisma.news.update({
                  where: { id: newsId },
                  data: { featuredImage: realUrl }
                });
                matchedCount++;
                if (matchedCount % 100 === 0) {
                  console.log(`Matched & Updated ${matchedCount} news items with exact original images...`);
                }
                break;
              }
            }
          }
        }
      }
    }
  }

  console.log(`\n🎉 FINISHED! Total ${matchedCount} news updated with EXACT DISTINCT ORIGINAL IMAGES!`);
}

runExactTitleMatch()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
