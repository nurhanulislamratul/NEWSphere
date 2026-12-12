import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

const parseNewsIds = (raw: string | null | undefined): string[] => {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return raw.split(',').filter(Boolean);
  }
};

// GET: Fetch ordered news list for "top_news" or specific category
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'অননুমোদিত অ্যাক্সেস' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const categorySlug = searchParams.get('category') || 'top_news';

    // 1. Fetch all categories for selection menu
    const categories = await prisma.category.findMany({
      orderBy: { order: 'asc' },
      select: { id: true, name: true, slug: true },
    });

    if (categorySlug === 'top_news') {
      // Fetch saved Top News ordering
      const topNewsConfig = await prisma.specialTopic.findUnique({
        where: { id: 'top_news_hero_order' },
      });

      const savedIds: string[] = parseNewsIds(topNewsConfig?.newsIds);

      // Fetch published news articles
      const allPublishedNews = await prisma.news.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { publishedAt: 'desc' },
        take: 60,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          subCategory: { select: { id: true, name: true, slug: true } },
          author: { select: { name: true } },
        },
      });

      // Filter news categorized as "top-news" or "টপ নিউজ"
      const topCategoryNews = allPublishedNews.filter(
        (n) =>
          n.category?.slug === 'top-news' ||
          n.category?.slug === 'top_news' ||
          n.category?.name?.includes('টপ নিউজ') ||
          n.subCategory?.slug === 'top-news' ||
          n.subCategory?.slug === 'top_news' ||
          n.subCategory?.name?.includes('টপ নিউজ')
      );

      const orderedNews: any[] = [];
      
      // 1. Put savedIds first if published
      if (savedIds.length > 0) {
        savedIds.forEach((id) => {
          const item = allPublishedNews.find((n) => n.id === id);
          if (item && !orderedNews.some((x) => x.id === item.id)) {
            orderedNews.push(item);
          }
        });
      }

      // 2. Add posts categorized under "টপ নিউজ"
      topCategoryNews.forEach((item) => {
        if (!orderedNews.some((x) => x.id === item.id)) {
          orderedNews.push(item);
        }
      });

      // 3. Auto fillup remaining items from allPublishedNews until 17 items are reached
      allPublishedNews.forEach((item) => {
        if (!orderedNews.some((x) => x.id === item.id)) {
          orderedNews.push(item);
        }
      });

      // Cap Top News Reorder list to 17 items
      const selectedTop17 = orderedNews.slice(0, 17);

      return NextResponse.json({
        category: 'top_news',
        categoryName: 'টপ নিউজ / Top News (Homepage Lead Grid)',
        categories,
        news: selectedTop17,
        poolNews: allPublishedNews,
      });
    }

    // Handle regular category reordering (including featured)
    if (categorySlug === 'featured') {
      const activeSpecialTopic = await prisma.specialTopic.findFirst({
        orderBy: [{ updatedAt: 'desc' }, { order: 'asc' }],
      });
      const savedIds = parseNewsIds(activeSpecialTopic?.newsIds);

      const categoryNews = await prisma.news.findMany({
        where: {
          status: 'PUBLISHED',
          OR: [
            { isFeatured: true },
            { tags: { some: { tag: { name: { contains: 'ফিচার' } } } } }
          ],
        },
        orderBy: { publishedAt: 'desc' },
        take: 30,
        include: {
          category: { select: { name: true, slug: true } },
          author: { select: { name: true } },
        },
      });

      const orderedNews: any[] = [];
      if (savedIds.length > 0) {
        savedIds.forEach((id) => {
          const item = categoryNews.find((n) => n.id === id);
          if (item) orderedNews.push(item);
        });
      }

      categoryNews.forEach((item) => {
        if (!orderedNews.some((n) => n.id === item.id)) {
          orderedNews.push(item);
        }
      });

      return NextResponse.json({
        category: 'featured',
        categoryName: 'ফিচার (Special Topic)',
        categories,
        isActive: activeSpecialTopic ? activeSpecialTopic.isActive : true,
        news: orderedNews.slice(0, 5),
        poolNews: categoryNews,
      });
    }

    const targetCategory = categories.find((c) => c.slug === categorySlug);
    if (!targetCategory) {
      return NextResponse.json({ error: 'ক্যাটাগরি পাওয়া যায়নি' }, { status: 404 });
    }

    const catConfig = await prisma.specialTopic.findUnique({
      where: { id: `cat_order_${targetCategory.id}` },
    });
    const savedIds = parseNewsIds(catConfig?.newsIds);

    const categoryNews = await prisma.news.findMany({
      where: {
        status: 'PUBLISHED',
        OR: [
          { categoryId: targetCategory.id },
          { subCategoryId: targetCategory.id },
        ],
      },
      orderBy: { publishedAt: 'desc' },
      take: 30,
      include: {
        category: { select: { name: true, slug: true } },
        author: { select: { name: true } },
      },
    });

    const orderedNews: any[] = [];
    if (savedIds.length > 0) {
      savedIds.forEach((id) => {
        const item = categoryNews.find((n) => n.id === id);
        if (item) orderedNews.push(item);
      });
    }

    categoryNews.forEach((item) => {
      if (!orderedNews.some((n) => n.id === item.id)) {
        orderedNews.push(item);
      }
    });

    return NextResponse.json({
      category: targetCategory.slug,
      categoryName: targetCategory.name,
      categories,
      news: categorySlug === 'featured' ? orderedNews.slice(0, 5) : orderedNews,
      poolNews: categoryNews,
    });
  } catch (error) {
    console.error('Fetch reorder API error:', error);
    return NextResponse.json(
      { error: 'সংবাদ রিঅর্ডার ডাটা লোড করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}

// POST: Save ordered newsIds for "top_news" or specific category
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'অননুমোদিত অ্যাক্সেস' }, { status: 401 });
    }

    const userRole = (session.user as any).role;
    if (!['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'SUB_EDITOR'].includes(userRole)) {
      return NextResponse.json({ error: 'অননুমোদিত অ্যাক্সেস' }, { status: 403 });
    }

    const body = await req.json();
    const { category, newsIds } = body;

    if (!category || !Array.isArray(newsIds)) {
      return NextResponse.json({ error: 'সঠিক তথ্য প্রদান করুন।' }, { status: 400 });
    }

    if (category === 'top_news') {
      const top15Ids = newsIds.slice(0, 15);

      await prisma.specialTopic.upsert({
        where: { id: 'top_news_hero_order' },
        update: {
          title: 'টপ নিউজ',
          newsIds: JSON.stringify(top15Ids),
          isActive: true,
        },
        create: {
          id: 'top_news_hero_order',
          title: 'টপ নিউজ',
          newsIds: JSON.stringify(top15Ids),
          isActive: true,
        },
      });

      // Revalidate homepage
      revalidatePath('/');
      revalidatePath('/admin/reorder');

      return NextResponse.json({
        success: true,
        message: 'টপ নিউজ এর নতুন ক্রম সফলভাবে সংরক্ষিত হয়েছে।',
      });
    }

    if (category === 'featured') {
      const top5Ids = newsIds.slice(0, 5);
      const isFeatureActive = body.isActive !== undefined ? !!body.isActive : true;

      const activeSpecialTopic = await prisma.specialTopic.findFirst({
        orderBy: [{ updatedAt: 'desc' }, { order: 'asc' }],
      });

      if (activeSpecialTopic) {
        await prisma.specialTopic.update({
          where: { id: activeSpecialTopic.id },
          data: {
            title: 'ফিচার',
            newsIds: JSON.stringify(top5Ids),
            isActive: isFeatureActive,
          },
        });
      } else {
        await prisma.specialTopic.create({
          data: {
            title: 'ফিচার',
            newsIds: JSON.stringify(top5Ids),
            isActive: isFeatureActive,
          },
        });
      }

      revalidatePath('/');
      revalidatePath('/admin/reorder');

      return NextResponse.json({
        success: true,
        message: 'ফিচার (Special Topic) সংবাদ এর নতুন ক্রম ও স্ট্যাটাস সফলভাবে সংরক্ষিত হয়েছে।',
      });
    }

    // Category reorder save
    const cat = await prisma.category.findUnique({ where: { slug: category } });
    if (cat) {
      await prisma.specialTopic.upsert({
        where: { id: `cat_order_${cat.id}` },
        update: {
          title: `ক্যাটাগরি: ${cat.name}`,
          newsIds: JSON.stringify(newsIds),
          isActive: true,
        },
        create: {
          id: `cat_order_${cat.id}`,
          title: `ক্যাটাগরি: ${cat.name}`,
          newsIds: JSON.stringify(newsIds),
          isActive: true,
        },
      });

      revalidatePath('/');
      revalidatePath(`/${cat.slug}`);
      revalidatePath('/admin/reorder');
    }

    return NextResponse.json({
      success: true,
      message: 'ক্যাটাগরির সংবাদ ক্রম সফলভাবে সংরক্ষিত হয়েছে।',
    });
  } catch (error) {
    console.error('Save reorder API error:', error);
    return NextResponse.json(
      { error: 'সংবাদের ক্রম সংরক্ষণে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}
