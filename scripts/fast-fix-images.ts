import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fastFixGenericImages() {
  console.log('Fetching news items with generic 01.jpg...');

  const newsList = await prisma.news.findMany({
    where: {
      status: 'PUBLISHED',
      featuredImage: { contains: '01.jpg' },
    },
    select: {
      id: true,
      title: true,
      content: true,
    },
  });

  console.log(`Found ${newsList.length} news items with generic 01.jpg. Extracting real images from content...`);

  let updatedCount = 0;
  for (let i = 0; i < newsList.length; i += 100) {
    const batch = newsList.slice(i, i + 100);
    const updates = [];

    for (const item of batch) {
      if (item.content && item.content.includes('<img')) {
        const match = item.content.match(/src=['"]([^'"]+)['"]/i);
        if (match && match[1]) {
          let rawUrl = match[1].trim();

          // Standardize uploads URL
          let cleanUrl = rawUrl
            .replace(/^https?:\/\/(www\.)?khulnagazette\.com\/wp-content\/uploads\//i, '/uploads/')
            .replace(/^https?:\/\/(www\.)?khulnagazette\.com\/uploads\//i, '/uploads/')
            .replace(/^\/?wp-content\/uploads\//i, '/uploads/');

          if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://') && !cleanUrl.startsWith('/')) {
            cleanUrl = '/' + cleanUrl;
          }

          if (cleanUrl !== '/uploads/2026/09/01.jpg' && cleanUrl !== '01.jpg') {
            updates.push(
              prisma.news.update({
                where: { id: item.id },
                data: { featuredImage: cleanUrl },
              })
            );
          }
        }
      }
    }

    if (updates.length > 0) {
      await prisma.$transaction(updates);
      updatedCount += updates.length;
      console.log(`Updated ${updatedCount} news items with distinct real images from content...`);
    }
  }

  console.log(`🎉 SUCCESS! Updated ${updatedCount} news items with real distinct images!`);
}

fastFixGenericImages()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
