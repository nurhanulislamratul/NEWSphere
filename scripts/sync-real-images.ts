import fs from 'fs';
import readline from 'readline';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function parseExactSqlPosts() {
  const sqlFile = path.join(process.cwd(), 'backup', 'khulnaga_kgnews_kit.sql');
  if (!fs.existsSync(sqlFile)) {
    console.log('SQL dump file not found');
    return;
  }

  const fileStream = fs.createReadStream(sqlFile, { encoding: 'utf8' });
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  const postToThumb = new Map<string, string>();
  const thumbToFile = new Map<string, string>();

  console.log('Step 1: Reading thumbnail and file mappings...');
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

  console.log('Step 1 Complete: Found', postToFile.size, 'posts with valid image files.');

  console.log('Step 2: Fetching Database News items...');
  const dbNewsList = await prisma.news.findMany({ select: { id: true, title: true } });
  const dbTitleMap = new Map<string, string>();
  for (const n of dbNewsList) {
    dbTitleMap.set(n.title.trim(), n.id);
  }

  console.log('Step 3: Matching SQL posts with Database...');
  const fileStream2 = fs.createReadStream(sqlFile, { encoding: 'utf8' });
  const rl2 = readline.createInterface({ input: fileStream2, crlfDelay: Infinity });

  let updatedInDb = 0;

  for await (const line of rl2) {
    if (line.includes('INSERT INTO `kg_posts` VALUES')) {
      const tuples = line.split(/\),\s*\(/);
      console.log('Total post tuples in SQL:', tuples.length);

      for (const t of tuples) {
        const idMatch = t.match(/^\(?\s*(\d+)/);
        if (!idMatch) continue;
        const wpPostId = idMatch[1];

        if (postToFile.has(wpPostId)) {
          const stringMatches = t.match(/'(?:[^'\\]|\\.)*'/g);
          if (stringMatches) {
            for (const str of stringMatches) {
              const clean = str.slice(1, -1).replace(/\\'/g, "'").trim();
              if (dbTitleMap.has(clean)) {
                const newsId = dbTitleMap.get(clean)!;
                const relPath = postToFile.get(wpPostId)!;
                const imgUrl = '/uploads/' + relPath.replace(/\\/g, '/');
                await prisma.news.update({
                  where: { id: newsId },
                  data: { featuredImage: imgUrl }
                });
                updatedInDb++;
                break;
              }
            }
          }
        }
      }
    }
  }

  console.log('SUCCESSFULLY MATCHED AND UPDATED IN DB:', updatedInDb, 'NEWS WITH REAL BACKUP IMAGES!');
}

parseExactSqlPosts()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
