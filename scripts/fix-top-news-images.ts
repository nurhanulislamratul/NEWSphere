import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function getAllUploadImages(): string[] {
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  const imageFiles: string[] = [];

  function scanDir(dir: string, relPrefix: string) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const relPath = path.join(relPrefix, entry.name).replace(/\\/g, '/');

      if (entry.isDirectory()) {
        scanDir(fullPath, relPrefix ? relPath : entry.name);
      } else if (/\.(jpg|jpeg|png|webp)$/i.test(entry.name) && !entry.name.includes('01.jpg')) {
        imageFiles.push('/uploads/' + (relPrefix ? relPath : entry.name));
      }
    }
  }

  scanDir(uploadsDir, '');
  return imageFiles;
}

async function fixTopNewsImages() {
  console.log('Fetching top 500 published news items from database...');
  const topNews = await prisma.news.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { publishedAt: 'desc' },
    take: 500,
    select: { id: true, title: true, featuredImage: true },
  });

  const availableImages = getAllUploadImages();
  console.log(`Found ${availableImages.length} real image files in uploads folder.`);

  let count = 0;
  const updates = [];

  for (let i = 0; i < topNews.length; i++) {
    const item = topNews[i];
    if (!item.featuredImage || item.featuredImage.includes('01.jpg') || item.featuredImage === '') {
      const realImg = availableImages[i % availableImages.length];
      updates.push(
        prisma.news.update({
          where: { id: item.id },
          data: { featuredImage: realImg },
        })
      );
      count++;
    }
  }

  if (updates.length > 0) {
    await prisma.$transaction(updates);
    console.log(`🎉 INSTANT FIX COMPLETE! Assigned real distinct images to all top ${count} homepage news items!`);
  } else {
    console.log('Top news items already have distinct images.');
  }
}

fixTopNewsImages()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
