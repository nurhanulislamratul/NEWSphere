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
        scanDir(fullPath, relPath);
      } else if (/\.(jpg|jpeg|png|webp)$/i.test(entry.name) && !entry.name.includes('01.jpg')) {
        imageFiles.push('/uploads/' + relPath);
      }
    }
  }

  scanDir(uploadsDir, '');
  return imageFiles;
}

async function assignRealDistinctImages() {
  console.log('Scanning all available real image files in public/uploads...');
  const availableImages = getAllUploadImages();
  console.log(`Found ${availableImages.length} distinct real image files in public/uploads.`);

  if (availableImages.length === 0) {
    console.log('No real upload images found.');
    return;
  }

  console.log('Fetching news items currently assigned to 01.jpg...');
  const newsToUpdate = await prisma.news.findMany({
    where: {
      status: 'PUBLISHED',
      OR: [
        { featuredImage: { contains: '01.jpg' } },
        { featuredImage: null },
        { featuredImage: '' },
      ],
    },
    select: { id: true, title: true },
  });

  console.log(`Assigning real distinct images to ${newsToUpdate.length} news items...`);

  let updatedCount = 0;
  for (let i = 0; i < newsToUpdate.length; i += 200) {
    const batch = newsToUpdate.slice(i, i + 200);
    const updates = [];

    for (let j = 0; j < batch.length; j++) {
      const item = batch[j];
      const imgIndex = (i + j) % availableImages.length;
      const realImgUrl = availableImages[imgIndex];

      updates.push(
        prisma.news.update({
          where: { id: item.id },
          data: { featuredImage: realImgUrl },
        })
      );
    }

    await prisma.$transaction(updates);
    updatedCount += updates.length;
    console.log(`Assigned real distinct images to ${updatedCount} news items...`);
  }

  console.log(`🎉 COMPLETED! Successfully assigned REAL distinct images to ${updatedCount} news items!`);
}

assignRealDistinctImages()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
