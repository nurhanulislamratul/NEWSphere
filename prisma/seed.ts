import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding NEWSphere MongoDB database...');

  // 1. Admin User
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const existingAdmin = await prisma.user.findUnique({
    where: { email: 'admin@newsphere.com' },
  });

  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        name: 'সম্পাদক ও প্রকাশক',
        email: 'admin@newsphere.com',
        password: hashedPassword,
        role: 'SUPER_ADMIN',
        bio: 'NEWSphere-এর বার্তা সম্পাদক',
      },
    });
    console.log('Admin user created (admin@newsphere.com).');
  } else {
    await prisma.user.update({
      where: { email: 'admin@newsphere.com' },
      data: {
        password: hashedPassword,
        role: 'SUPER_ADMIN',
      },
    });
    console.log('Admin user updated (admin@newsphere.com).');
  }

  // 2. Main Categories (idempotent upsert)
  const mainCategoriesData = [
    { name: 'বাংলাদেশ', slug: 'bangladesh', order: 1 },
    { name: 'খুলনাঞ্চল', slug: 'khulnanchal', order: 2 },
    { name: 'রাজনীতি', slug: 'politics', order: 3 },
    { name: 'অর্থনীতি', slug: 'economy', order: 4 },
    { name: 'আন্তর্জাতিক', slug: 'international', order: 5 },
    { name: 'খেলা', slug: 'sports', order: 6 },
    { name: 'বিনোদন', slug: 'entertainment', order: 7 },
    { name: 'শিক্ষা', slug: 'education', order: 8 },
    { name: 'মুক্তভাবনা', slug: 'muktobhabna', order: 9 },
    { name: 'ইসলাম ও জীবন', slug: 'islam-and-life', order: 10 },
    { name: 'NEWSphere এক্সক্লুসিভ', slug: 'gazette-exclusive', order: 11 },
    { name: 'আইটি', slug: 'it', order: 12 },
    { name: 'লাইফস্টাইল', slug: 'lifestyle', order: 13 },
    { name: 'চিকিৎসা', slug: 'health', order: 14 },
    { name: 'সাহিত্য', slug: 'literature', order: 15 },
    { name: 'চিত্রবিচিত্র', slug: 'weird-news', order: 16 },
    { name: 'সোশ্যাল মিডিয়া', slug: 'social-media', order: 17 },
  ];

  const categoriesMap: Record<string, string> = {};

  for (const cat of mainCategoriesData) {
    const upserted = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, order: cat.order },
      create: { name: cat.name, slug: cat.slug, order: cat.order },
    });
    categoriesMap[cat.slug] = upserted.id;
  }
  console.log('Main categories synced.');

  // 3. Subcategories under খুলনাঞ্চল
  const khulnanchalId = categoriesMap['khulnanchal'];
  const districts = [
    { name: 'খুলনা', slug: 'khulna', order: 1 },
    { name: 'কুষ্টিয়া', slug: 'kushtia', order: 2 },
    { name: 'চুয়াডাঙ্গা', slug: 'chuadanga', order: 3 },
    { name: 'ঝিনাইদহ', slug: 'jhenaidah', order: 4 },
    { name: 'নড়াইল', slug: 'narail', order: 5 },
    { name: 'বাগেরহাট', slug: 'bagerhat', order: 6 },
    { name: 'মাগুরা', slug: 'magura', order: 7 },
    { name: 'মেহেরপুর', slug: 'meherpur', order: 8 },
    { name: 'যশোর', slug: 'jessore', order: 9 },
    { name: 'সাতক্ষীরা', slug: 'satkhira', order: 10 },
  ];

  for (const dist of districts) {
    await prisma.category.upsert({
      where: { slug: dist.slug },
      update: { name: dist.name, order: dist.order, parentId: khulnanchalId },
      create: {
        name: dist.name,
        slug: dist.slug,
        order: dist.order,
        parentId: khulnanchalId,
      },
    });
  }
  console.log('Subcategories synced.');

  // 4. Tags
  const tagsData = [
    { name: 'ব্রেকিং নিউজ', slug: 'breaking-news' },
    { name: 'নির্বাচন', slug: 'election' },
    { name: 'ফুটবল বিশ্বকাপ-২০২৬', slug: 'worldcup-2026' },
  ];
  for (const tag of tagsData) {
    await prisma.tag.upsert({
      where: { slug: tag.slug },
      update: { name: tag.name },
      create: tag,
    });
  }
  console.log('Tags synced.');

  // 5. Today's Prayer Times
  const today = new Date();
  const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  await prisma.prayerTime.upsert({
    where: { date: todayDate },
    update: {},
    create: {
      date: todayDate,
      fajr: '০৪:১৫ মি.',
      sunrise: '০৫:৪০ মি.',
      zohr: '১২:১৫ মি.',
      asr: '০৪:৩০ মি.',
      magrib: '০৬:৫০ মি.',
      esha: '০৮:১৫ মি.',
    },
  });
  console.log('Prayer times synced.');

  console.log('NEWSphere MongoDB seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
