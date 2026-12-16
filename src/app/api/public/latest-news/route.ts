import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const flatSelect = {
      id: true,
      title: true,
      slug: true,
      featuredImage: true,
      publishedAt: true,
      categoryId: true,
    };

    const [latestRaw, popularRaw, allCats] = await Promise.all([
      prisma.news.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { publishedAt: 'desc' },
        take: 10,
        select: flatSelect,
      }),
      prisma.news.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { viewCount: 'desc' },
        take: 10,
        select: flatSelect,
      }),
      prisma.category.findMany({ select: { id: true, name: true, slug: true } }),
    ]);

    const catMap = new Map(allCats.map((c) => [c.id, c]));
    const attachCat = (n: any) => ({
      ...n,
      category: catMap.get(n.categoryId) || { name: 'বাংলাদেশ', slug: 'bangladesh' },
    });

    const latest = latestRaw.map(attachCat);
    const popular = popularRaw.map(attachCat);

    return NextResponse.json(
      { ok: true, latest, popular },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    );
  } catch (error) {
    console.error('Error in public latest news endpoint:', error);
    return NextResponse.json({ ok: false, latest: [], popular: [] }, { status: 200 });
  }
}
