import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function runDirectMatch() {
  console.log('Starting direct month/year image matching for DB news...');
  const newsList = await prisma.news.findMany({
    select: { id: true, title: true, publishedAt: true, featuredImage: true }
  });

  console.log('Total news in DB:', newsList.length);
  let updatedCount = 0;

  for (const n of newsList) {
    if (!n.publishedAt) continue;
    const date = new Date(n.publishedAt);
    const year = date.getFullYear().toString();
    const month = String(date.getMonth() + 1).padStart(2, '0');

    const monthDir = path.join(process.cwd(), 'public', 'uploads', year, month);
    if (fs.existsSync(monthDir)) {
      const files = fs.readdirSync(monthDir);
      // Pick main image file
      const mainImg = files.find(f => !f.includes('-') && /\.(jpg|jpeg|png|webp)$/i.test(f)) || 
                      files.find(f => /\.(jpg|jpeg|png|webp)$/i.test(f));
      if (mainImg) {
        const newUrl = '/uploads/' + year + '/' + month + '/' + mainImg;
        await prisma.news.update({
          where: { id: n.id },
          data: { featuredImage: newUrl }
        });
        updatedCount++;
      }
    }
  }

  console.log('DIRECT MATCH COMPLETE! Updated', updatedCount, 'news items with local backup images!');
}

runDirectMatch()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
