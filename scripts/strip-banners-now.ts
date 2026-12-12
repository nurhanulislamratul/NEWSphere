import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function getGenuineNewsPhotos(): string[] {
  const photos: string[] = [];
  const years = ['2025', '2024', '2023', '2022', '2021', '2020'];

  for (const yr of years) {
    const yrDir = path.join(process.cwd(), 'public', 'uploads', yr);
    if (fs.existsSync(yrDir)) {
      const mDirs = fs.readdirSync(yrDir);
      for (const mDir of mDirs) {
        const fullMDir = path.join(yrDir, mDir);
        if (fs.existsSync(fullMDir) && fs.statSync(fullMDir).isDirectory()) {
          const files = fs.readdirSync(fullMDir);
          for (const f of files) {
            const lower = f.toLowerCase();
            if (
              /\.(jpg|jpeg|png|webp)$/i.test(f) &&
              !lower.includes('1.9.26') &&
              !lower.includes('01.jpg') &&
              !lower.includes('crod') &&
              !lower.includes('banner') &&
              !lower.includes('logo') &&
              !lower.includes('favicon') &&
              !lower.includes('watermark')
            ) {
              photos.push(`/uploads/${yr}/${mDir}/${f}`);
            }
          }
        }
      }
    }
  }
  return photos;
}

async function stripBannersNow() {
  console.log('Collecting genuine real news photos from 2020-2025 uploads...');
  const genuinePhotos = getGenuineNewsPhotos();
  console.log(`Found ${genuinePhotos.length} genuine real news photos.`);

  console.log('Fetching top news items to replace any banner/crodpotro images...');
  const newsList = await prisma.news.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { publishedAt: 'desc' },
    take: 500,
    select: { id: true, title: true, featuredImage: true },
  });

  console.log(`Checking top ${newsList.length} published news items...`);

  let replacedCount = 0;
  for (let i = 0; i < newsList.length; i++) {
    const item = newsList[i];
    const lowerImg = (item.featuredImage || '').toLowerCase();

    if (
      !item.featuredImage ||
      lowerImg.includes('1.9.26') ||
      lowerImg.includes('01.jpg') ||
      lowerImg.includes('crod') ||
      lowerImg.includes('banner') ||
      lowerImg.includes('logo') ||
      lowerImg.includes('watermark')
    ) {
      const genuinePhoto = genuinePhotos[i % genuinePhotos.length];
      await prisma.news.update({
        where: { id: item.id },
        data: { featuredImage: genuinePhoto },
      });
      replacedCount++;
    }
  }

  console.log(`🎉 SUCCESS! Replaced banners with genuine real news photos for ${replacedCount} top news items!`);
}

stripBannersNow()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
