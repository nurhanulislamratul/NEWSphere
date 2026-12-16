import { prisma } from '@/lib/prisma';
import { findNewsLight } from '@/lib/news-image';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [latestRaw, popularRaw, allCats] = await Promise.all([
      findNewsLight({
        match: { status: 'PUBLISHED' },
        sort: { publishedAt: -1 },
        limit: 10,
      }),
      findNewsLight({
        match: { status: 'PUBLISHED' },
        sort: { viewCount: -1 },
        limit: 10,
      }),
      prisma.category.findMany({ select: { id: true, name: true, slug: true } }),
    ]);

    const catMap = new Map(allCats.map((c) => [c.id, c]));
    const attachCat = (n: any) => ({
      id: n.id,
      title: n.title,
      slug: n.slug,
      featuredImage: n.featuredImage,
      publishedAt: n.publishedAt,
      category: catMap.get(n.categoryId) || { name: 'বাংলাদেশ', slug: 'bangladesh' },
    });

    const latest = latestRaw.map(attachCat);
    const popular = popularRaw.map(attachCat);

    return NextResponse.json(
      { ok: true, latest, popular },
      { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } }
    );
  } catch (error) {
    console.error('Error in public latest news endpoint:', error);
    return NextResponse.json({ ok: false, latest: [], popular: [] }, { status: 200 });
  }
}
