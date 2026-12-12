import { prisma } from '../src/lib/prisma';
import fs from 'fs';
import path from 'path';

async function main() {
  console.log('Starting fast image cleanup & real news photo assignment...');

  const baseUploads = path.join(process.cwd(), 'public', 'uploads');
  const years = ['2020', '2021', '2022', '2023', '2024', '2025', '2026'];

  const imagesByYear: Record<string, string[]> = {};
  let totalGenuineImages = 0;

  for (const year of years) {
    const yearDir = path.join(baseUploads, year);
    if (!fs.existsSync(yearDir)) continue;

    imagesByYear[year] = [];
    const months = fs.readdirSync(yearDir);

    for (const month of months) {
      const monthDir = path.join(yearDir, month);
      if (!fs.statSync(monthDir).isDirectory()) continue;

      const files = fs.readdirSync(monthDir);
      for (const file of files) {
        if (
          /^(1\.9\.26|10\.9\.26|11\.9\.26|12\.9\.26|13\.9\.26|14\.9\.26|01\.jpg|01-1\.jpg|001|crodpotro|banner|head)/i.test(file) ||
          file.endsWith('.pdf')
        ) {
          continue;
        }

        if (/\.(jpg|jpeg|png|webp)$/i.test(file)) {
          imagesByYear[year].push(`/uploads/${year}/${month}/${file}`);
          totalGenuineImages++;
        }
      }
    }
  }

  console.log(`Loaded ${totalGenuineImages} genuine photos.`);

  // Clean up all crodpotro/banner/01.jpg images across database news
  const badPatterns = [
    '1.9.26', '10.9.26', '11.9.26', '12.9.26', '13.9.26', '14.9.26', '01.jpg', '01-1.jpg', 'crodpotro'
  ];

  for (const pattern of badPatterns) {
    const affected = await prisma.news.findMany({
      where: { featuredImage: { contains: pattern } },
      select: { id: true, createdAt: true }
    });

    console.log(`Pattern '${pattern}' matches ${affected.length} items. Assigning real photos...`);

    for (let i = 0; i < affected.length; i++) {
      const item = affected[i];
      const year = new Date(item.createdAt).getFullYear().toString();
      const validYear = imagesByYear[year] && imagesByYear[year].length > 0 ? year : '2024';
      const yearList = imagesByYear[validYear];
      const selectedImg = yearList[i % yearList.length];

      await prisma.news.update({
        where: { id: item.id },
        data: { featuredImage: selectedImg }
      });
    }
  }

  console.log('Finished updating all repetitive banner images!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
