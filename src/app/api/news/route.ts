import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { findNewsLight, toNewsImageUrl } from '@/lib/news-image';
import { isTopNewsCategoryMeta, hasTopNewsTag, syncPostWithTopNews } from '@/lib/top-news-sync';
import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';

export const dynamic = 'force-dynamic';

async function resolveCategoryId(rawId: string | null | undefined, allowNull = false): Promise<string | null> {
  const cleaned = typeof rawId === 'string' ? rawId.trim() : '';
  if (!cleaned) {
    if (allowNull) return null;
    const fallback = await prisma.category.findFirst({ where: { slug: 'bangladesh' } })
      || await prisma.category.findFirst();
    return fallback ? fallback.id : null;
  }

  // 1. Direct ID match
  const byId = await prisma.category.findUnique({ where: { id: cleaned }, select: { id: true } });
  if (byId) return byId.id;

  // 2. Fallback slug match (e.g. 'cat-khulnanchal' -> 'khulnanchal', 'sub-khulna' -> 'khulna')
  const strippedSlug = cleaned.replace(/^(cat-|sub-)/i, '');
  const bySlug = await prisma.category.findFirst({
    where: { slug: { in: [cleaned, strippedSlug] } },
    select: { id: true },
  });
  if (bySlug) return bySlug.id;

  if (allowNull) return null;

  const fallback = await prisma.category.findFirst({ where: { slug: 'bangladesh' } })
    || await prisma.category.findFirst();
  return fallback ? fallback.id : null;
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'অননুমোদিত অ্যাক্সেস' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get('categoryId');
    const status = searchParams.get('status');
    const query = searchParams.get('query') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    const where: any = {};
    if (categoryId) {
      where.OR = [
        { categoryId: categoryId },
        { subCategoryId: categoryId }
      ];
    }
    if (status) {
      where.status = status;
    }
    if (query) {
      where.OR = [
        { title: { contains: query } },
        { content: { contains: query } }
      ];
    }

    const userRole = (session.user as any).role || 'REPORTER';
    if (['SUBSCRIBER', 'ADVERTISEMENT_MANAGER'].includes(userRole)) {
      return NextResponse.json({ error: 'অননুমোদিত অ্যাক্সেস' }, { status: 403 });
    }

    // Role protection: Reporters and Contributors can only view their own news in the admin panel
    if (['REPORTER', 'CONTRIBUTOR'].includes(userRole)) {
      where.authorId = (session.user as any).id;
    }

    const authorFilter = ['REPORTER', 'CONTRIBUTOR'].includes(userRole) ? { authorId: (session.user as any).id } : {};

    const mongoMatch: Record<string, any> = {};
    const andClauses: any[] = [];
    if (categoryId) {
      andClauses.push({ $or: [{ categoryId }, { subCategoryId: categoryId }] });
    }
    if (status) {
      mongoMatch.status = status;
    }
    if (query) {
      const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      andClauses.push({
        $or: [
          { title: { $regex: escaped, $options: 'i' } },
          { content: { $regex: escaped, $options: 'i' } },
        ],
      });
    }
    if (['REPORTER', 'CONTRIBUTOR'].includes(userRole)) {
      mongoMatch.authorId = (session.user as any).id;
    }
    if (andClauses.length > 0) {
      mongoMatch.$and = andClauses;
    }

    const [total, publishedCount, draftCount, rawItems, allCategories, allUsers] = await Promise.all([
      prisma.news.count({ where }),
      prisma.news.count({ where: { ...authorFilter, status: 'PUBLISHED' } }),
      prisma.news.count({ where: { ...authorFilter, status: 'DRAFT' } }),
      findNewsLight({
        match: mongoMatch,
        sort: { createdAt: -1, publishedAt: -1 },
        skip,
        limit,
      }),
      prisma.category.findMany(),
      prisma.user.findMany({ select: { id: true, name: true, email: true } }),
    ]);

    const categoryMap = new Map(allCategories.map((c) => [c.id, c]));
    const userMap = new Map(allUsers.map((u) => [u.id, u]));

    const items = rawItems.map((item) => ({
      ...item,
      category: categoryMap.get(item.categoryId) || { id: item.categoryId, name: 'Uncategorized', slug: 'bangladesh' },
      subCategory: item.subCategoryId ? (categoryMap.get(item.subCategoryId) || null) : null,
      author: userMap.get(item.authorId) || { name: 'NEWSphere ডেস্ক', email: '' },
    }));

    return NextResponse.json({ items, total, publishedCount, draftCount, page, limit });
  } catch (error) {
    console.error('Fetch news API error:', error);
    return NextResponse.json(
      { error: 'সংবাদ তালিকা লোড করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'অননুমোদিত অ্যাক্সেস' }, { status: 401 });
    }
    const userRole = (session.user as any).role || 'REPORTER';
    if (['SUBSCRIBER', 'ADVERTISEMENT_MANAGER'].includes(userRole)) {
      return NextResponse.json({ error: 'অননুমোদিত অ্যাক্সেস' }, { status: 403 });
    }

    const body = await req.json();
    const {
      title,
      subtitle,
      content,
      featuredImage,
      imageCaption,
      photoCredit,
      categoryId,
      subCategoryId,
      reporterName,
      authorTitle,
      status,
      isBreaking,
      isFeatured,
      tags = [],
      scheduledAt,
      publishedAt,
      metaTitle,
      metaDescription,
    } = body;

    if (!title || !content || !categoryId) {
      return NextResponse.json(
        { error: 'শিরোনাম, কন্টেন্ট এবং ক্যাটাগরি আবশ্যক।' },
        { status: 400 }
      );
    }

    // Generate unique slug
    let baseSlug = title
      .toLowerCase()
      .replace(/[^\u0980-\u09FFa-z0-9\s]/g, '') // Keep Bengali, letters, numbers, spaces
      .trim()
      .replace(/\s+/g, '-');
    
    if (!baseSlug) {
      baseSlug = `news-${Date.now()}`;
    }

    let slug = baseSlug;
    let counter = 1;
    while (true) {
      const existing = await prisma.news.findUnique({ where: { slug }, select: { id: true } });
      if (!existing) break;
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    // Sanitize and deduplicate tags
    const uniqueTags = Array.from(
      new Set(
        (Array.isArray(tags) ? tags : [])
          .map((t: any) => String(t).trim())
          .filter((t: string) => t.length > 0)
      )
    );

    // Resolve or create Tag records safely without triggering unique slug collisions or transactions
    const tagConnects: { tagId: string }[] = [];
    for (const name of uniqueTags) {
      let slugName = name.toLowerCase().replace(/\s+/g, '-');
      if (!slugName) slugName = `tag-${Date.now()}`;

      let tagRecord = await prisma.tag.findFirst({
        where: { OR: [{ name }, { slug: slugName }] },
        select: { id: true },
      });
      if (!tagRecord) {
        try {
          tagRecord = await prisma.tag.create({
            data: { name, slug: slugName },
            select: { id: true },
          });
        } catch {
          tagRecord = await prisma.tag.findFirst({
            where: { OR: [{ name }, { slug: slugName }] },
            select: { id: true },
          });
        }
      }
      if (tagRecord && !tagConnects.some((tc) => tc.tagId === tagRecord!.id)) {
        tagConnects.push({ tagId: tagRecord.id });
      }
    }

    const canPublish = ['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'AUTHOR'].includes(userRole);
    const finalStatus = canPublish ? (status || 'PUBLISHED') : 'DRAFT';
    const finalIsBreaking = canPublish ? !!isBreaking : false;
    const finalIsFeatured = canPublish ? !!isFeatured : false;

    // Parse dates safely
    let parsedPublishedAt: Date | null = null;
    if (finalStatus === 'PUBLISHED') {
      if (publishedAt) {
        const d = new Date(publishedAt);
        parsedPublishedAt = !isNaN(d.getTime()) ? d : new Date();
      } else {
        parsedPublishedAt = new Date();
      }
    }

    let parsedScheduledAt: Date | null = null;
    if (finalStatus === 'SCHEDULED' && scheduledAt) {
      const d = new Date(scheduledAt);
      parsedScheduledAt = !isNaN(d.getTime()) ? d : null;
    }

    const resolvedCategoryId = await resolveCategoryId(categoryId, false);
    if (!resolvedCategoryId) {
      return NextResponse.json(
        { error: 'সঠিক ক্যাটাগরি পাওয়া যায়নি।' },
        { status: 400 }
      );
    }
    const cleanSubCategoryId = await resolveCategoryId(subCategoryId, true);

    const news = await prisma.news.create({
      data: {
        title: title.trim(),
        subtitle: subtitle ? subtitle.trim() : null,
        slug,
        content,
        featuredImage: featuredImage || null,
        imageCaption: imageCaption || null,
        photoCredit: photoCredit || null,
        categoryId: resolvedCategoryId,
        subCategoryId: cleanSubCategoryId,
        authorId: (session.user as any).id,
        reporterName: reporterName || null,
        authorTitle: authorTitle || null,
        status: finalStatus,
        isBreaking: finalIsBreaking,
        isFeatured: finalIsFeatured,
        publishedAt: parsedPublishedAt,
        scheduledAt: parsedScheduledAt,
        metaTitle: metaTitle || null,
        metaDescription: metaDescription || null,
        tags: {
          create: tagConnects,
        },
      } as any,
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    // Auto-sync with Top News (Reorder) if "টপ নিউজ" category/checkbox was selected
    if (finalStatus === 'PUBLISHED') {
      try {
        const [cat, sub] = await Promise.all([
          prisma.category.findUnique({ where: { id: resolvedCategoryId }, select: { id: true, slug: true, name: true } }),
          cleanSubCategoryId
            ? prisma.category.findUnique({ where: { id: cleanSubCategoryId }, select: { id: true, slug: true, name: true } })
            : Promise.resolve(null),
        ]);

        const isTopSelected =
          isTopNewsCategoryMeta(cat) ||
          isTopNewsCategoryMeta(sub) ||
          hasTopNewsTag(uniqueTags);

        if (isTopSelected) {
          await syncPostWithTopNews(news.id, 'add');
        }

        revalidateTag('breaking-news');
        revalidateTag('site-version');
        revalidatePath('/', 'layout');
        revalidatePath('/');
        if (cat && cat.slug) {
          const catPath = cat.slug.startsWith('/') ? cat.slug : `/${cat.slug}`;
          revalidatePath(catPath);
          if (sub && sub.slug) {
            const subSlugClean = sub.slug.startsWith('/') ? sub.slug.slice(1) : sub.slug;
            revalidatePath(`${catPath}/${subSlugClean}`);
          }
        }
      } catch (err) {
        console.error('Revalidation / Top News sync error:', err);
      }
    }

    return NextResponse.json({
      ...news,
      featuredImage: toNewsImageUrl(news.id, news.featuredImage, news.updatedAt),
    });
  } catch (error: any) {
    console.error('Create news API error:', error);
    return NextResponse.json(
      { error: error?.message || 'সংবাদ আপলোড করার সময় সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'অননুমোদিত অ্যাক্সেস' }, { status: 401 });
    }

    const userRole = (session.user as any).role || 'REPORTER';
    if (['SUBSCRIBER', 'ADVERTISEMENT_MANAGER', 'CONTRIBUTOR'].includes(userRole)) {
      return NextResponse.json({ error: 'পোস্ট মুছার অনুমতি নেই।' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const { ids, deleteAll, categoryId, status, query } = body as {
      ids?: string[];
      deleteAll?: boolean;
      categoryId?: string;
      status?: string;
      query?: string;
    };

    const where: any = {};

    if (deleteAll) {
      if (categoryId) {
        where.OR = [{ categoryId }, { subCategoryId: categoryId }];
      }
      if (status) {
        where.status = status;
      }
      if (query) {
        where.AND = [
          {
            OR: [
              { title: { contains: query } },
              { content: { contains: query } },
            ],
          },
        ];
      }
      if (userRole === 'REPORTER') {
        where.authorId = (session.user as any).id;
      }
    } else if (Array.isArray(ids) && ids.length > 0) {
      where.id = { in: ids };
      if (userRole === 'REPORTER') {
        where.authorId = (session.user as any).id;
      }
    } else {
      return NextResponse.json({ error: 'কোনো পোস্ট নির্বাচন করা হয়নি।' }, { status: 400 });
    }

    const targets = await prisma.news.findMany({
      where,
      select: { id: true },
    });

    const targetIds = targets.map((t) => t.id);
    if (targetIds.length === 0) {
      return NextResponse.json({ deletedCount: 0 });
    }

    await prisma.newsTag.deleteMany({ where: { newsId: { in: targetIds } } });
    await prisma.comment.deleteMany({ where: { newsId: { in: targetIds } } });
    const result = await prisma.news.deleteMany({ where: { id: { in: targetIds } } });

    // Clean deleted news IDs from Top News / Category Reorder / Special Topics
    try {
      const deletedSet = new Set(targetIds);
      const topics = await prisma.specialTopic.findMany({
        select: { id: true, newsIds: true },
      });
      for (const topic of topics) {
        if (!topic.newsIds || topic.id === 'custom_breaking_ticker') continue;
        try {
          const parsed = JSON.parse(topic.newsIds);
          if (Array.isArray(parsed) && parsed.some((nid: string) => deletedSet.has(nid))) {
            const cleaned = parsed.filter((nid: string) => !deletedSet.has(nid));
            await prisma.specialTopic.update({
              where: { id: topic.id },
              data: { newsIds: JSON.stringify(cleaned) },
            });
          }
        } catch {
          // Ignore non-JSON topic data
        }
      }
    } catch (err) {
      console.error('Cleanup specialTopic refs on bulk delete error:', err);
    }

    revalidateTag('breaking-news');
        revalidateTag('site-version');
        revalidatePath('/', 'layout');
    revalidatePath('/');
    return NextResponse.json({ deletedCount: result.count });
  } catch (error) {
    console.error('Bulk delete news API error:', error);
    return NextResponse.json(
      { error: 'পোস্টগুলো মুছে ফেলতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}
