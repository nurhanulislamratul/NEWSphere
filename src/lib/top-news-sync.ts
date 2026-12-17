import { prisma } from '@/lib/prisma';

const TOP_NEWS_SLUGS = new Set(['top-news', 'top_news', 'topnews']);

export function isTopNewsCategoryMeta(cat?: { slug?: string | null; name?: string | null } | null): boolean {
  if (!cat) return false;
  const slug = String(cat.slug || '').trim().toLowerCase();
  const name = String(cat.name || '').trim().toLowerCase();
  return TOP_NEWS_SLUGS.has(slug) || name.includes('টপ নিউজ') || name === 'top news';
}

export function hasTopNewsTag(tags: string[]): boolean {
  return tags.some((t) => {
    const clean = String(t || '').trim().toLowerCase();
    return clean === 'টপ নিউজ' || clean === 'top news' || clean === 'top-news' || clean === 'top_news';
  });
}

function parseIds(raw: any): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return raw.split(',').filter(Boolean);
    }
  }
  return [];
}

/**
 * Adds or removes a newsId in `top_news_hero_order` so any news posted/edited with
 * the "টপ নিউজ" category checkbox automatically appears in Homepage Top News & Admin Reorder.
 * If the newsId is already present in `top_news_hero_order`, its existing Reorder rank is preserved.
 */
export async function syncPostWithTopNews(newsId: string, action: 'add' | 'remove') {
  try {
    const existing = await prisma.specialTopic.findUnique({
      where: { id: 'top_news_hero_order' },
    });
    const currentIds = parseIds(existing?.newsIds);

    let nextIds: string[];
    if (action === 'add') {
      if (currentIds.includes(newsId)) {
        // Already in Top News — preserve admin's manual Reorder position
        return;
      }
      // Add new Top News item to the front (cap at 10)
      nextIds = [newsId, ...currentIds].slice(0, 10);
    } else {
      if (!currentIds.includes(newsId)) return;
      nextIds = currentIds.filter((id) => id !== newsId);
    }

    await prisma.specialTopic.upsert({
      where: { id: 'top_news_hero_order' },
      update: { newsIds: JSON.stringify(nextIds), isActive: true },
      create: {
        id: 'top_news_hero_order',
        title: 'টপ নিউজ',
        isActive: true,
        newsIds: JSON.stringify(nextIds),
        order: 0,
      },
    });
  } catch (err) {
    console.error('Failed to sync post with top_news_hero_order:', err);
  }
}
