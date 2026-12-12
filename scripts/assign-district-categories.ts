import { prisma } from '../src/lib/prisma';

async function assignDistrictCategories() {
  console.log('🚀 Starting automatic district category assignment...');

  const districts = [
    { slug: 'kushtia', name: 'কুষ্টিয়া', altNames: ['কুষ্টিয়া'] },
    { slug: 'khulna', name: 'খুলনা', altNames: ['খুলনা'] },
    { slug: 'chuadanga', name: 'চুয়াডাঙ্গা', altNames: ['চুয়াডাঙ্গা'] },
    { slug: 'jhenaidah', name: 'ঝিনাইদহ', altNames: ['ঝিনাইদহ'] },
    { slug: 'narail', name: 'নড়াইল', altNames: ['নড়াইল'] },
    { slug: 'bagerhat', name: 'বাগেরহাট', altNames: ['বাগেরহাট'] },
    { slug: 'magura', name: 'মাগুরা', altNames: ['মাগুরা'] },
    { slug: 'meherpur', name: 'মেহেরপুর', altNames: ['মেহেরপুর'] },
    { slug: 'jessore', name: 'যশোর', altNames: ['যশোর'] },
    { slug: 'satkhira', name: 'সাতক্ষীরা', altNames: ['সাতক্ষীরা'] },
  ];

  let totalUpdated = 0;

  for (const d of districts) {
    const cat = await prisma.category.findFirst({
      where: {
        OR: [
          { slug: d.slug },
          { name: { in: [d.name, ...d.altNames] } },
        ],
      },
    });

    if (!cat) {
      console.log(`⚠️ Category not found for ${d.name} (${d.slug})`);
      continue;
    }

    const searchKeywords = [d.name, ...d.altNames];
    const OR_conditions = searchKeywords.map(k => ({ title: { contains: k } }));

    const res = await prisma.news.updateMany({
      where: {
        status: 'PUBLISHED',
        subCategoryId: null,
        OR: OR_conditions,
      },
      data: {
        subCategoryId: cat.id,
      },
    });

    totalUpdated += res.count;
    console.log(`✅ Assigned subCategoryId for district ${d.name} (${d.slug}) -> ${res.count} news items updated!`);
  }

  console.log(`\n🎉 DISTRICT CATEGORY ASSIGNMENT COMPLETE! Total ${totalUpdated} news items linked.`);
}

assignDistrictCategories()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
