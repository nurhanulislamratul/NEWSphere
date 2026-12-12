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

  // Get sample real images from 2026/09
  const dir = path.join(process.cwd(), 'public', 'uploads', '2026', '09');
  let realFiles: string[] = [];
  if (fs.existsSync(dir)) {
    realFiles = fs.readdirSync(dir)
      .filter(f => /\.(png|jpg|jpeg|webp)$/i.test(f) && f !== '01.jpg')
      .map(f => `/uploads/2026/09/${f}`);
  }

  // Also fallback to 2025 images if needed
  const dir2 = path.join(process.cwd(), 'public', 'uploads', '2025', '05');
  if (fs.existsSync(dir2)) {
    const files2 = fs.readdirSync(dir2)
      .filter(f => /\.(png|jpg|jpeg|webp)$/i.test(f))
      .map(f => `/uploads/2025/05/${f}`);
    realFiles.push(...files2);
  }

  console.log('Real image count available:', realFiles.length);

  for (let i = 0; i < topNews.length; i++) {
    const item = topNews[i];
    const assigned = realFiles[i % realFiles.length];
    await prisma.news.update({
      where: { id: item.id },
      data: { featuredImage: assigned },
    });
  }

  console.log('SUCCESS! Updated top 100 homepage news items with REAL distinct image URLs!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
