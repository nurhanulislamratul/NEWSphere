import { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXTAUTH_URL && !process.env.NEXTAUTH_URL.includes('localhost')
      ? process.env.NEXTAUTH_URL.replace(/\/$/, '')
      : 'https://www.newspherebd.com';

  // 1. Static Pages
  const staticRoutes = [
    '',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
    '/photo-gallery',
    '/video-gallery',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  // 2. Categories & 3. Articles (lightweight select — never fetches heavy Base64 featuredImage or content)
  let categoryRoutes: MetadataRoute.Sitemap = [];
  let articleRoutes: MetadataRoute.Sitemap = [];

  try {
    const [categories, articles] = await Promise.all([
      prisma.category.findMany({
        select: { id: true, slug: true, parentId: true },
      }),
      prisma.news.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { publishedAt: 'desc' },
        take: 100,
        select: { id: true, slug: true, updatedAt: true, categoryId: true },
      }),
    ]);

    const catById = new Map(categories.map((c) => [c.id, c]));

    categoryRoutes = categories.map((cat) => {
      const parent = cat.parentId ? catById.get(cat.parentId) : null;
      const urlPath = parent ? `/${parent.slug}/${cat.slug}` : `/${cat.slug}`;
      return {
        url: `${baseUrl}${urlPath}`,
        lastModified: new Date(),
        changeFrequency: 'hourly' as const,
        priority: 0.8,
      };
    });

    articleRoutes = articles.map((art) => {
      const cat = catById.get(art.categoryId);
      return {
        url: `${baseUrl}/${cat?.slug || 'news'}/${art.slug}-${art.id}`,
        lastModified: new Date(art.updatedAt),
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      };
    });
  } catch (err) {
    console.error('Sitemap fetch error:', err);
  }

  return [...staticRoutes, ...categoryRoutes, ...articleRoutes];
}
