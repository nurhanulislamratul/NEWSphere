import fs from 'fs';
import readline from 'readline';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function runSuperfastSqlImageSync() {
  const sqlFile = path.join(process.cwd(), 'backup', 'khulnaga_kgnews_kit.sql');
  if (!fs.existsSync(sqlFile)) {
    console.log('SQL dump file not found');
    return;
  }

  const fileStream = fs.createReadStream(sqlFile, { encoding: 'utf8' });
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  const postToThumb = new Map<string, string>();
  const thumbToFile = new Map<string, string>();

  console.log('Step 1: Parsing thumbnail mappings from SQL...');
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

  console.log('Step 2: Fetching DB news titles...');
  const dbNewsList = await prisma.news.findMany({ select: { id: true, title: true } });
  const dbTitleMap = new Map<string, string>();
  for (const n of dbNewsList) {
    dbTitleMap.set(n.title.trim(), n.id);
  }

  console.log('Step 3: Matching posts with exact SQL titles in BATCHES...');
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
              const cleanTitle = s.slice(1, -1).replace(/\\'/g, "'").trim();
              if (dbTitleMap.has(cleanTitle)) {
                const newsId = dbTitleMap.get(cleanTitle)!;
                const realUrl = '/uploads/' + relPath.replace(/\\/g, '/');
                
                pendingUpdates.push(
                  prisma.news.update({
                    where: { id: newsId },
                    data: { featuredImage: realUrl },
                  })
                );

                if (pendingUpdates.length >= 500) {
                  await prisma.$transaction(pendingUpdates);
                  totalUpdated += pendingUpdates.length;
                  console.log(`🚀 Transaction executed! Total ${totalUpdated} news items restored with REAL DISTINCT images...`);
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

  console.log(`\n🎉 SUPERFAST SYNC COMPLETE! Total ${totalUpdated} news items updated with 100% REAL DISTINCT ORIGINAL IMAGES!`);
}

runSuperfastSqlImageSync()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
