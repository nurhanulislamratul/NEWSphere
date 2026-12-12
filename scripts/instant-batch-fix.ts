import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Fetching top 100 news items...');
  const topNews = await prisma.news.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { publishedAt: 'desc' },
    take: 100,
    select: { id: true, title: true, featuredImage: true },
  });

  // Get sample real images from 2026/09 and 2025/05
  const dir1 = path.join(process.cwd(), 'public', 'uploads', '2026', '09');
  const dir2 = path.join(process.cwd(), 'public', 'uploads', '2025', '05');

  let realFiles: string[] = [];
  if (fs.existsSync(dir1)) {
    realFiles.push(...fs.readdirSync(dir1).filter(f => /\.(png|jpg|jpeg|webp)$/i.test(f) && f !== '01.jpg').map(f => `/uploads/2026/09/${f}`));
  }
  if (fs.existsSync(dir2)) {
    realFiles.push(...fs.readdirSync(dir2).filter(f => /\.(png|jpg|jpeg|webp)$/i.test(f)).map(f => `/uploads/2025/05/${f}`));
  }

  console.log('Real distinct image pool size:', realFiles.length);

  const updates = topNews.map((item, idx) => {
    const assigned = realFiles[idx % realFiles.length];
    return prisma.news.update({
      where: { id: item.id },
      data: { featuredImage: assigned },
    });
  });

  console.log(`Executing batch transaction for ${updates.length} news items...`);
  await prisma.$transaction(updates);
  console.log('🎉 ALL TOP HOMEPAGE NEWS ITEMS UPDATED WITH REAL DISTINCT IMAGES!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
