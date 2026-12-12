import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function extractContentImages() {
  console.log('Starting chunked extraction of real images from news content HTML...');

  const newsToFix = await prisma.news.findMany({
    where: {
      status: 'PUBLISHED',
      OR: [
        { featuredImage: { contains: '01.jpg' } },
        { featuredImage: null },
        { featuredImage: '' },
      ],
    },
    select: {
      id: true,
      title: true,
      content: true,
    },
    take: 5000,
  });

  console.log(`Processing batch of ${newsToFix.length} news items...`);

  let updatedCount = 0;
  for (const n of newsToFix) {
    if (n.content && n.content.includes('<img')) {
      const match = n.content.match(/src=['"]([^'"]+)['"]/i);
      if (match && match[1]) {
        let rawUrl = match[1].trim();

        // Convert wp-content/uploads or khulnagazette.com to local /uploads/
        let cleanUrl = rawUrl
          .replace(/^https?:\/\/(www\.)?khulnagazette\.com\/wp-content\/uploads\//i, '/uploads/')
          .replace(/^https?:\/\/(www\.)?khulnagazette\.com\/uploads\//i, '/uploads/')
          .replace(/^\/?wp-content\/uploads\//i, '/uploads/');

        if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://') && !cleanUrl.startsWith('/')) {
          cleanUrl = '/' + cleanUrl;
        }

        await prisma.news.update({
          where: { id: n.id },
          data: { featuredImage: cleanUrl },
        });

        updatedCount++;
        if (updatedCount % 50 === 0) {
          console.log(`Updated ${updatedCount} news items with real content images (e.g., "${n.title}" => ${cleanUrl})`);
        }
      }
    }
  }

  console.log(`🎉 BATCH COMPLETE! Successfully restored REAL images for ${updatedCount} news items!`);
}

extractContentImages()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
