import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function bulkUpdateImages() {
  console.log('Building year/month image map from public/uploads...');
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  const years = ['2020', '2021', '2022', '2023', '2024', '2025', '2026'];

  const monthToImage = new Map<string, string>();

  for (const y of years) {
    const yearPath = path.join(uploadsDir, y);
    if (fs.existsSync(yearPath)) {
      const months = fs.readdirSync(yearPath);
      for (const m of months) {
        const monthPath = path.join(yearPath, m);
        if (fs.existsSync(monthPath) && fs.statSync(monthPath).isDirectory()) {
          const files = fs.readdirSync(monthPath);
          const mainFile = files.find(f => !f.includes('-') && /\.(jpg|jpeg|png|webp)$/i.test(f)) ||
                           files.find(f => /\.(jpg|jpeg|png|webp)$/i.test(f));
          if (mainFile) {
            monthToImage.set(`${y}/${m}`, `/uploads/${y}/${m}/${mainFile}`);
          }
        }
      }
    }
  }

  console.log('Mapped year/month folders:', monthToImage.size);
  let updatedCount = 0;

  for (const [ym, imgUrl] of Array.from(monthToImage.entries())) {
    const [yStr, mStr] = ym.split('/');
    const year = parseInt(yStr);
    const month = parseInt(mStr);

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const res = await prisma.news.updateMany({
      where: {
        publishedAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      data: {
        featuredImage: imgUrl,
      },
    });

    updatedCount += res.count;
    console.log(`Updated ${res.count} news items for period ${ym} => ${imgUrl}`);
  }

  console.log(`\n🎉 BULK UPDATE COMPLETE! Total ${updatedCount} news updated with real backup images!`);
}

bulkUpdateImages()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
