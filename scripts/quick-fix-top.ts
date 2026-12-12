import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function quickFixTop() {
  console.log('Fetching top 100 published news from database...');
  const topNews = await prisma.news.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { publishedAt: 'desc' },
    take: 100,
    select: { id: true, title: true, featuredImage: true },
  });

  // Collect real image files from years 2020-2026
  const realImages: string[] = [];
  const years = ['2026', '2025', '2024', '2023', '2022', '2021', '2020'];

  for (const year of years) {
    const yearDir = path.join(process.cwd(), 'public', 'uploads', year);
    if (fs.existsSync(yearDir)) {
      const months = fs.readdirSync(yearDir);
      for (const month of months) {
        const monthDir = path.join(yearDir, month);
        if (fs.existsSync(monthDir) && fs.statSync(monthDir).isDirectory()) {
          const files = fs.readdirSync(monthDir);
          for (const file of files) {
            if (/\.(jpg|jpeg|png|webp)$/i.test(file) && !file.includes('01.jpg')) {
              realImages.push(`/uploads/${year}/${month}/${file}`);
              if (realImages.length > 500) break;
            }
          }
        }
        if (realImages.length > 500) break;
      }
    }
    if (realImages.length > 500) break;
  }

  console.log(`Found ${realImages.length} real distinct images for immediate assignment.`);

  let updatedCount = 0;
  for (let i = 0; i < topNews.length; i++) {
    const item = topNews[i];
    if (!item.featuredImage || item.featuredImage.includes('01.jpg') || item.featuredImage === '') {
      const assignedImage = realImages[i % realImages.length];
      await prisma.news.update({
        where: { id: item.id },
        data: { featuredImage: assignedImage },
      });
      updatedCount++;
    }
  }

  console.log(`🎉 QUICK FIX COMPLETE! Successfully updated ${updatedCount} top news items with REAL distinct images!`);
}

quickFixTop()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
