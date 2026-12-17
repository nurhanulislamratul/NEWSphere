import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { toNewsImageUrl } from '@/lib/news-image';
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

  const byId = await prisma.category.findUnique({ where: { id: cleaned }, select: { id: true } });
  if (byId) return byId.id;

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

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const news = await prisma.news.findUnique({
      where: { id },
      include: {
        category: true,
        subCategory: true,
        tags: true,
      },
    });

    if (!news) {
      return NextResponse.json({ error: 'সংবাদটি পাওয়া যায়নি।' }, { status: 404 });
    }

    return NextResponse.json(news);
  } catch (error) {
    return NextResponse.json(
      { error: 'সংবাদ লোড করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'অননুমোদিত অ্যাক্সেস' }, { status: 401 });
    }

    const userRole = (session.user as any).role || 'REPORTER';
    if (['SUBSCRIBER', 'ADVERTISEMENT_MANAGER'].includes(userRole)) {
      return NextResponse.json({ error: 'অননুমোদিত অ্যাক্সেস' }, { status: 403 });
    }

    const { id } = params;
    
    // Check if news exists (lightweight select — never fetches 3MB Base64 featuredImage unnecessarily)
    const existingNews = await prisma.news.findUnique({
      where: { id },
      select: {
        id: true,
        authorId: true,
        categoryId: true,
        subCategoryId: true,
        status: true,
        isBreaking: true,
        isFeatured: true,
        publishedAt: true,
        tags: { include: { tag: { select: { name: true } } } },
      },
    });

    if (!existingNews) {
      return NextResponse.json({ error: 'সংবাদটি পাওয়া যায়নি।' }, { status: 404 });
    }

    // Role protection checks:
    if (['REPORTER', 'CONTRIBUTOR'].includes(userRole) && existingNews.authorId !== (session.user as any).id) {
      return NextResponse.json({ error: 'আপনি শুধুমাত্র নিজের খবর সম্পাদনা করতে পারবেন।' }, { status: 403 });
    }

    if (userRole === 'CONTRIBUTOR' && existingNews.status !== 'DRAFT') {
      return NextResponse.json({ error: 'খবরটি প্রকাশিত হয়ে গেছে, আপনি আর সম্পাদনা করতে পারবেন না।' }, { status: 403 });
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
      metaTitle,
      metaDescription,
    } = body;

    if (!title || !content || !categoryId) {
      return NextResponse.json(
        { error: 'শিরোনাম, কন্টেন্ট এবং ক্যাটাগরি আবশ্যক।' },
        { status: 400 }
      );
    }

    // Delete old tags relations
    await prisma.newsTag.deleteMany({
      where: { newsId: id },
    });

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
    let finalStatus = existingNews.status;
    let finalIsBreaking = existingNews.isBreaking;
    let finalIsFeatured = existingNews.isFeatured;

    if (canPublish) {
      finalStatus = status || existingNews.status;
      finalIsBreaking = isBreaking !== undefined ? !!isBreaking : existingNews.isBreaking;
      finalIsFeatured = isFeatured !== undefined ? !!isFeatured : existingNews.isFeatured;
    } else if (userRole === 'SUB_EDITOR') {
      if (existingNews.status === 'DRAFT' && (status === 'PUBLISHED' || status === 'SCHEDULED')) {
        finalStatus = 'DRAFT';
      } else {
        finalStatus = status || existingNews.status;
      }
      finalIsBreaking = existingNews.isBreaking;
      finalIsFeatured = existingNews.isFeatured;
    } else {
      finalStatus = 'DRAFT';
      finalIsBreaking = false;
      finalIsFeatured = false;
    }

    // Check if status is transitioning to PUBLISHED or if publishedAt was passed
    let publishedAt = existingNews.publishedAt;
    if (body.publishedAt) {
      const d = new Date(body.publishedAt);
      publishedAt = !isNaN(d.getTime()) ? d : existingNews.publishedAt;
    } else if (finalStatus === 'PUBLISHED' && !existingNews.publishedAt) {
      publishedAt = new Date();
    }

    const resolvedCategoryId = await resolveCategoryId(categoryId, false);
    if (!resolvedCategoryId) {
      return NextResponse.json(
        { error: 'সঠিক ক্যাটাগরি পাওয়া যায়নি।' },
        { status: 400 }
      );
    }
    const cleanSubCategoryId = await resolveCategoryId(subCategoryId, true);

    // If client kept the existing proxy URL unchanged, omit featuredImage from update so DB preserves original without transferring MBs
    const keepExistingImage =
      typeof featuredImage === 'string' &&
      featuredImage.startsWith(`/api/news-image/${id}`);

    const updated = await prisma.news.update({
      where: { id },
      data: {
        title: title.trim(),
        subtitle: subtitle ? subtitle.trim() : null,
        content,
        ...(!keepExistingImage ? { featuredImage: featuredImage || null } : {}),
        imageCaption: imageCaption || null,
        photoCredit: photoCredit || null,
        categoryId: resolvedCategoryId,
        subCategoryId: cleanSubCategoryId,
        reporterName: reporterName || null,
        authorTitle: authorTitle || null,
        status: finalStatus,
        isBreaking: finalIsBreaking,
        isFeatured: finalIsFeatured,
        publishedAt,
        scheduledAt: finalStatus === 'SCHEDULED' && scheduledAt ? new Date(scheduledAt) : null,
        metaTitle: metaTitle || null,
        metaDescription: metaDescription || null,
        tags: {
          create: tagConnects,
        },
      } as any,
      select: {
        id: true,
        title: true,
        subtitle: true,
        slug: true,
        categoryId: true,
        subCategoryId: true,
        status: true,
        publishedAt: true,
        updatedAt: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    // Auto-sync with Top News (Reorder) when "টপ নিউজ" category/checkbox is checked or unchecked
    try {
      const [prevCat, newCat, newSub] = await Promise.all([
        prisma.category.findUnique({ where: { id: existingNews.categoryId }, select: { id: true, slug: true, name: true } }),
        prisma.category.findUnique({ where: { id: resolvedCategoryId }, select: { id: true, slug: true, name: true } }),
        cleanSubCategoryId
          ? prisma.category.findUnique({ where: { id: cleanSubCategoryId }, select: { id: true, slug: true, name: true } })
          : Promise.resolve(null),
      ]);

      const prevTagNames = (existingNews.tags || []).map((t: any) => t?.tag?.name || '').filter(Boolean);
      const wasTopByCategory = isTopNewsCategoryMeta(prevCat) || hasTopNewsTag(prevTagNames);
      const isTopNow = isTopNewsCategoryMeta(newCat) || isTopNewsCategoryMeta(newSub) || hasTopNewsTag(uniqueTags);

      if (finalStatus === 'PUBLISHED' && isTopNow) {
        await syncPostWithTopNews(id, 'add');
      } else if (finalStatus !== 'PUBLISHED' || (wasTopByCategory && !isTopNow)) {
        await syncPostWithTopNews(id, 'remove');
      }

      revalidateTag('breaking-news');
      revalidateTag('site-version');
      revalidatePath('/', 'layout');
      revalidatePath('/');
      if (newCat) {
        revalidatePath(`/${newCat.slug}`);
        revalidatePath(`/${newCat.slug}/${updated.slug}-${updated.id}`);
        if (newSub) {
          revalidatePath(`/${newCat.slug}/${newSub.slug}`);
        }
      }
    } catch (err) {
      console.error('Revalidation / Top News sync error on update:', err);
    }

    return NextResponse.json({
      ...updated,
      featuredImage: keepExistingImage
        ? `/api/news-image/${updated.id}?v=${updated.updatedAt.getTime()}`
        : toNewsImageUrl(updated.id, featuredImage || null, updated.updatedAt),
    });
  } catch (error: any) {
    console.error('Update news error:', error);
    return NextResponse.json(
      { error: error?.message || 'সংবাদ আপডেট করার সময় সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'অননুমোদিত অ্যাক্সেস' }, { status: 401 });
    }

    const { id } = params;

    // Check if news exists (lightweight select for instant delete)
    const existingNews = await prisma.news.findUnique({
      where: { id },
      select: {
        id: true,
        slug: true,
        authorId: true,
        status: true,
        categoryId: true,
        subCategoryId: true,
      },
    });

    if (!existingNews) {
      return NextResponse.json({ error: 'সংবাদটি পাওয়া যায়নি।' }, { status: 404 });
    }

    // Role protection
    const userRole = (session.user as any).role || 'REPORTER';
    const canDeleteAny = ['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(userRole);

    if (!canDeleteAny) {
      if (userRole === 'SUB_EDITOR') {
        return NextResponse.json({ error: 'সংবাদ মুছে ফেলার অনুমতি নেই।' }, { status: 403 });
      }
      if (existingNews.authorId !== (session.user as any).id) {
        return NextResponse.json({ error: 'আপনি অন্য কারও খবর মুছে ফেলতে পারবেন না।' }, { status: 403 });
      }
      if (existingNews.status !== 'DRAFT') {
        return NextResponse.json({ error: 'প্রকাশিত সংবাদ আপনি মুছে ফেলতে পারবেন না।' }, { status: 403 });
      }
    }

    await prisma.newsTag.deleteMany({ where: { newsId: id } });
    await prisma.comment.deleteMany({ where: { newsId: id } });
    await prisma.news.delete({
      where: { id },
    });

    // Clean deleted news ID from Top News / Category Reorder / Special Topics
    try {
      const topics = await prisma.specialTopic.findMany({
        select: { id: true, newsIds: true },
      });
      for (const topic of topics) {
        if (!topic.newsIds || topic.id === 'custom_breaking_ticker') continue;
        try {
          const parsed = JSON.parse(topic.newsIds);
          if (Array.isArray(parsed) && parsed.includes(id)) {
            const cleaned = parsed.filter((nid: string) => nid !== id);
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
      console.error('Cleanup specialTopic refs on delete error:', err);
    }

    // Revalidate entire site layout + specific paths immediately
    try {
      revalidateTag('breaking-news');
      revalidateTag('site-version');
      revalidatePath('/', 'layout');
      revalidatePath('/');
      const cat = await prisma.category.findUnique({ where: { id: existingNews.categoryId } });
      if (cat) {
        revalidatePath(`/${cat.slug}`);
        revalidatePath(`/${cat.slug}/${existingNews.id}`);
        revalidatePath(`/${cat.slug}/${existingNews.slug}-${existingNews.id}`);
        if (existingNews.subCategoryId) {
          const sub = await prisma.category.findUnique({ where: { id: existingNews.subCategoryId } });
          if (sub) {
            revalidatePath(`/${cat.slug}/${sub.slug}`);
          }
        }
      }
    } catch (err) {
      console.error('Revalidation error on delete:', err);
    }

    return NextResponse.json({ message: 'সংবাদটি সফলভাবে মুছে ফেলা হয়েছে।' });
  } catch (error) {
    return NextResponse.json(
      { error: 'সংবাদ মুছে ফেলার সময় সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'অননুমোদিত অ্যাক্সেস' }, { status: 401 });
    }

    const userRole = (session.user as any).role || 'REPORTER';
    const canPublish = ['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(userRole);
    if (!canPublish) {
      return NextResponse.json({ error: 'সংবাদের স্ট্যাটাস পরিবর্তনের অনুমতি নেই।' }, { status: 403 });
    }

    const { id } = params;
    const body = await req.json();
    const { status, title, subtitle, categoryId, authorTitle } = body;

    if (status !== undefined && !['PUBLISHED', 'DRAFT', 'SCHEDULED', 'TRASHED'].includes(status)) {
      return NextResponse.json({ error: 'অকার্যকর স্ট্যাটাস।' }, { status: 400 });
    }

    const existingNews = await prisma.news.findUnique({
      where: { id },
      select: { id: true, status: true, publishedAt: true, categoryId: true },
    });
    if (!existingNews) {
      return NextResponse.json({ error: 'সংবাদটি পাওয়া যায়নি।' }, { status: 404 });
    }

    const updateData: Record<string, any> = {};

    if (typeof title === 'string' && title.trim()) {
      updateData.title = title.trim();
    }
    if (subtitle !== undefined) {
      updateData.subtitle = typeof subtitle === 'string' && subtitle.trim() ? subtitle.trim() : null;
    }
    if (authorTitle !== undefined) {
      updateData.authorTitle = typeof authorTitle === 'string' && authorTitle.trim() ? authorTitle.trim() : null;
    }
    if (categoryId) {
      const resolvedCatId = await resolveCategoryId(categoryId, false);
      if (resolvedCatId) {
        updateData.categoryId = resolvedCatId;
      }
    }
    if (status) {
      updateData.status = status;
      if (status === 'PUBLISHED' && existingNews.status !== 'PUBLISHED' && !existingNews.publishedAt) {
        updateData.publishedAt = new Date();
      }
    }

    const updated = await prisma.news.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        title: true,
        subtitle: true,
        categoryId: true,
        status: true,
        authorTitle: true,
        publishedAt: true,
        updatedAt: true,
      },
    });

    try {
      revalidateTag('breaking-news');
      revalidateTag('site-version');
      revalidatePath('/', 'layout');
      revalidatePath('/');
      const catIds = Array.from(new Set([existingNews.categoryId, updateData.categoryId].filter(Boolean)));
      for (const cid of catIds) {
        const cat = await prisma.category.findUnique({ where: { id: cid } });
        if (cat) revalidatePath(`/${cat.slug}`);
      }
    } catch (err) {
      console.error('Revalidate error:', err);
    }

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'স্ট্যাটাস আপডেট করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

