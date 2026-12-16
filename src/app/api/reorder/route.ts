import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

const parseNewsIds = (raw: string | null | undefined): string[] => {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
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

    const [categories, allUsers] = await Promise.all([
      prisma.category.findMany({
        orderBy: { order: 'asc' },
        select: { id: true, name: true, slug: true, parentId: true },
      }),
      prisma.user.findMany({ select: { id: true, name: true } }),
    ]);

    const categoryMap = new Map(categories.map((c) => [c.id, c]));
    const userMap = new Map(allUsers.map((u) => [u.id, u]));

    const hydrateNews = (item: any) => ({
      id: item.id,
      title: item.title,
      slug: item.slug,
      featuredImage: item.featuredImage,
      publishedAt: item.publishedAt,
      createdAt: item.createdAt,
      status: item.status,
      categoryId: item.categoryId,
      subCategoryId: item.subCategoryId,
      category: categoryMap.get(item.categoryId) || { id: item.categoryId, name: 'সংবাদ', slug: 'bangladesh' },
      subCategory: item.subCategoryId ? (categoryMap.get(item.subCategoryId) || null) : null,
      author: userMap.get(item.authorId) || { name: 'NEWSphere ডেস্ক' },
    });

    if (categorySlug === 'top_news') {
      const topNewsConfig = await prisma.specialTopic.findUnique({
        where: { id: 'top_news_hero_order' },
      });

      const savedIds: string[] = parseNewsIds(topNewsConfig?.newsIds);

      const [recentPublished, pinnedItemsRaw] = await Promise.all([
        prisma.news.findMany({
          where: { status: 'PUBLISHED', NOT: { title: 'Auto Draft' } },
          orderBy: { publishedAt: 'desc' },
          take: 100,
          select: {
            id: true,
            title: true,
            slug: true,
            featuredImage: true,
            publishedAt: true,
            createdAt: true,
            status: true,
            categoryId: true,
            subCategoryId: true,
            authorId: true,
          },
        }),
        savedIds.length > 0
          ? prisma.news.findMany({
              where: { id: { in: savedIds }, status: 'PUBLISHED' },
              select: {
                id: true,
                title: true,
                slug: true,
                featuredImage: true,
                publishedAt: true,
                createdAt: true,
                status: true,
                categoryId: true,
                subCategoryId: true,
                authorId: true,
              },
            })
          : Promise.resolve([]),
      ]);

      const allById = new Map<string, any>();
      for (const n of recentPublished) allById.set(n.id, hydrateNews(n));
      for (const n of pinnedItemsRaw) allById.set(n.id, hydrateNews(n));

      const pinnedSet = new Set<string>();
      const orderedNews: any[] = [];

      // 1. Explicitly pinned / ordered Top News first
      for (const id of savedIds) {
        const item = allById.get(id);
        if (item && !pinnedSet.has(item.id)) {
          pinnedSet.add(item.id);
          orderedNews.push({ ...item, isPinned: true });
        }
      }

      // 2. Auto-fill remaining slots up to 10 from latest published news so admin sees exact homepage preview
      for (const raw of recentPublished) {
        if (orderedNews.length >= 10) break;
        if (!pinnedSet.has(raw.id) && !orderedNews.some((x) => x.id === raw.id)) {
          orderedNews.push({ ...allById.get(raw.id), isPinned: false });
        }
      }

      const poolNews = Array.from(allById.values()).sort((a, b) => {
        const ta = new Date(a.publishedAt || a.createdAt || 0).getTime();
        const tb = new Date(b.publishedAt || b.createdAt || 0).getTime();
        return tb - ta;
      });

      return NextResponse.json(
        {
          category: 'top_news',
          categoryName: 'টপ নিউজ / Top News (হোমপেজ লিড + ৯টি)',
          categories,
          savedIds: Array.from(pinnedSet),
          news: orderedNews.slice(0, 10),
          poolNews,
        },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // Specific Category Reorder
    const targetCategory = categories.find((c) => c.slug === categorySlug);
    if (!targetCategory) {
      return NextResponse.json({ error: 'ক্যাটাগরি পাওয়া যায়নি' }, { status: 404 });
    }

    // Include child subcategories (e.g. খুলনাঞ্চল includes 10 districts)
    const childIds = categories.filter((c) => c.parentId === targetCategory.id).map((c) => c.id);
    const matchingCatIds = [targetCategory.id, ...childIds];

    const [catConfig, rawCategoryNews] = await Promise.all([
      prisma.specialTopic.findUnique({
        where: { id: `cat_order_${targetCategory.id}` },
      }),
      prisma.news.findMany({
        where: {
          status: 'PUBLISHED',
          NOT: { title: 'Auto Draft' },
          OR: [
            { categoryId: { in: matchingCatIds } },
            { subCategoryId: { in: matchingCatIds } },
          ],
        },
        orderBy: { publishedAt: 'desc' },
        take: 40,
        select: {
          id: true,
          title: true,
          slug: true,
          featuredImage: true,
          publishedAt: true,
          createdAt: true,
          status: true,
          categoryId: true,
          subCategoryId: true,
          authorId: true,
        },
      }),
    ]);

    const savedIds = parseNewsIds(catConfig?.newsIds);
    const hydrated = rawCategoryNews.map(hydrateNews);
    const byId = new Map(hydrated.map((n) => [n.id, n]));

    const orderedNews: any[] = [];
    for (const id of savedIds) {
      const item = byId.get(id);
      if (item && !orderedNews.some((x) => x.id === item.id)) {
        orderedNews.push({ ...item, isPinned: true });
      }
    }

    for (const item of hydrated) {
      if (!orderedNews.some((x) => x.id === item.id)) {
        orderedNews.push({ ...item, isPinned: false });
      }
    }

    return NextResponse.json(
      {
        category: targetCategory.slug,
        categoryName: targetCategory.name,
        categories,
        savedIds,
        news: orderedNews,
        poolNews: hydrated,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('Fetch reorder API error:', error);
    return NextResponse.json(
      { error: 'সংবাদ রিঅর্ডার ডাটা লোড করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}

// POST: Save ordered newsIds OR quick Top/Untop/MakeLead/Reset actions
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
    const { category = 'top_news', newsIds, action, newsId } = body as {
      category?: string;
      newsIds?: string[];
      action?: 'top' | 'untop' | 'make_lead' | 'reset';
      newsId?: string;
    };

    // Quick Top / Untop / Make Lead actions for Top News
    if (action && ['top', 'untop', 'make_lead'].includes(action) && newsId) {
      const existingConfig = await prisma.specialTopic.findUnique({
        where: { id: 'top_news_hero_order' },
      });
      let currentIds = parseNewsIds(existingConfig?.newsIds);

      if (action === 'untop') {
        currentIds = currentIds.filter((id) => id !== newsId);
      } else if (action === 'make_lead') {
        currentIds = [newsId, ...currentIds.filter((id) => id !== newsId)].slice(0, 10);
      } else if (action === 'top') {
        if (!currentIds.includes(newsId)) {
          currentIds = [...currentIds, newsId].slice(0, 10);
        }
      }

      await prisma.specialTopic.upsert({
        where: { id: 'top_news_hero_order' },
        update: {
          title: 'টপ নিউজ',
          newsIds: JSON.stringify(currentIds),
          isActive: true,
        },
        create: {
          id: 'top_news_hero_order',
          title: 'টপ নিউজ',
          newsIds: JSON.stringify(currentIds),
          isActive: true,
        },
      });

      revalidatePath('/', 'layout');
      revalidatePath('/');
      revalidatePath('/admin/reorder');

      const msgMap = {
        top: 'সংবাদটি টপ নিউজে যুক্ত করা হয়েছে।',
        untop: 'সংবাদটি টপ নিউজ থেকে সরানো হয়েছে।',
        make_lead: 'সংবাদটি হোমপেজের প্রধান লিড (#১) করা হয়েছে।',
      };

      return NextResponse.json({
        success: true,
        savedIds: currentIds,
        message: msgMap[action as 'top' | 'untop' | 'make_lead'],
      });
    }

    // Reset order back to automatic latest chronological order
    if (action === 'reset') {
      if (category === 'top_news') {
        await prisma.specialTopic.upsert({
          where: { id: 'top_news_hero_order' },
          update: { newsIds: '[]', isActive: true },
          create: { id: 'top_news_hero_order', title: 'টপ নিউজ', newsIds: '[]', isActive: true },
        });
      } else {
        const cat = await prisma.category.findUnique({ where: { slug: category } });
        if (cat) {
          await prisma.specialTopic.upsert({
            where: { id: `cat_order_${cat.id}` },
            update: { newsIds: '[]', isActive: true },
            create: { id: `cat_order_${cat.id}`, title: `ক্যাটাগরি: ${cat.name}`, newsIds: '[]', isActive: true },
          });
          revalidatePath(`/${cat.slug}`);
        }
      }
      revalidatePath('/', 'layout');
      revalidatePath('/');
      revalidatePath('/admin/reorder');
      return NextResponse.json({
        success: true,
        message: 'ক্রম রিসেট করে সর্বশেষ সময় অনুযায়ী সাজানো হয়েছে।',
      });
    }

    if (!Array.isArray(newsIds)) {
      return NextResponse.json({ error: 'সঠিক তথ্য প্রদান করুন।' }, { status: 400 });
    }

    const dedupedIds = Array.from(new Set(newsIds.filter((id) => typeof id === 'string' && id.trim() !== '')));

    if (category === 'top_news') {
      const top10Ids = dedupedIds.slice(0, 10);

      await prisma.specialTopic.upsert({
        where: { id: 'top_news_hero_order' },
        update: {
          title: 'টপ নিউজ',
          newsIds: JSON.stringify(top10Ids),
          isActive: true,
        },
        create: {
          id: 'top_news_hero_order',
          title: 'টপ নিউজ',
          newsIds: JSON.stringify(top10Ids),
          isActive: true,
        },
      });

      revalidatePath('/', 'layout');
      revalidatePath('/');
      revalidatePath('/admin/reorder');

      return NextResponse.json({
        success: true,
        savedIds: top10Ids,
        message: 'টপ নিউজের নতুন ক্রম সফলভাবে সংরক্ষিত হয়েছে।',
      });
    }

    // Category reorder save
    const cat = await prisma.category.findUnique({ where: { slug: category } });
    if (!cat) {
      return NextResponse.json({ error: 'ক্যাটাগরি পাওয়া যায়নি।' }, { status: 404 });
    }

    await prisma.specialTopic.upsert({
      where: { id: `cat_order_${cat.id}` },
      update: {
        title: `ক্যাটাগরি: ${cat.name}`,
        newsIds: JSON.stringify(dedupedIds.slice(0, 20)),
        isActive: true,
      },
      create: {
        id: `cat_order_${cat.id}`,
        title: `ক্যাটাগরি: ${cat.name}`,
        newsIds: JSON.stringify(dedupedIds.slice(0, 20)),
        isActive: true,
      },
    });

    revalidatePath('/');
    revalidatePath(`/${cat.slug}`);
    revalidatePath('/admin/reorder');

    return NextResponse.json({
      success: true,
      savedIds: dedupedIds.slice(0, 20),
      message: `“${cat.name}” ক্যাটাগরির নতুন ক্রম সফলভাবে সংরক্ষিত হয়েছে।`,
    });
  } catch (error) {
    console.error('Save reorder API error:', error);
    return NextResponse.json(
      { error: 'সংবাদের ক্রম সংরক্ষণে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}
