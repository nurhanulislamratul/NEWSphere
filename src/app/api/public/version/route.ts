import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { unstable_cache } from 'next/cache';

const getContentVersion = unstable_cache(
  async () => {
    const [latestNews, newsCount, latestTopic] = await Promise.all([
      prisma.news.findFirst({
        where: { status: 'PUBLISHED' },
        orderBy: { updatedAt: 'desc' },
        select: { updatedAt: true },
      }),
      prisma.news.count({ where: { status: 'PUBLISHED' } }),
      prisma.specialTopic.findFirst({
        orderBy: { updatedAt: 'desc' },
        select: { updatedAt: true },
      }),
    ]);

    const newsTs = latestNews?.updatedAt ? new Date(latestNews.updatedAt).getTime() : 0;
    const topicTs = latestTopic?.updatedAt ? new Date(latestTopic.updatedAt).getTime() : 0;
    return `${Math.max(newsTs, topicTs)}-${newsCount}`;
  },
  ['site-content-version'],
  { revalidate: 10, tags: ['site-version'] }
);

export async function GET() {
  try {
    const v = await getContentVersion();
    return NextResponse.json(
      { v },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=10, stale-while-revalidate=20',
        },
      }
    );
  } catch {
    return NextResponse.json({ v: null }, { status: 200 });
  }
}
