import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&#8216;/g, '‘')
    .replace(/&#8217;/g, '’')
    .replace(/&#8220;/g, '“')
    .replace(/&#8221;/g, '”')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&#038;/g, '&')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, '')
    .trim();
}

function cleanArticleHtml(html: string): string {
  return html
    .replace(/খুলনা গেজেট/g, 'NEWSphere')
    .replace(/Khulna Gazette/gi, 'NEWSphere')
    .trim();
}

const TARGET_FETCH_PLAN: { wpSlug: string; localSlug: string; count: number; isSub?: boolean }[] = [
  { wpSlug: 'bangladesh', localSlug: 'bangladesh', count: 8 },
  { wpSlug: 'khulnanchal', localSlug: 'khulnanchal', count: 8 },
  { wpSlug: 'khulna', localSlug: 'khulna', count: 6, isSub: true },
  { wpSlug: 'politics', localSlug: 'politics', count: 6 },
  { wpSlug: 'economic', localSlug: 'economy', count: 6 },
  { wpSlug: 'international', localSlug: 'international', count: 6 },
  { wpSlug: 'khela', localSlug: 'sports', count: 6 },
  { wpSlug: 'entertainment', localSlug: 'entertainment', count: 6 },
  { wpSlug: 'education', localSlug: 'education', count: 5 },
  { wpSlug: 'islam-and-life', localSlug: 'islam-and-life', count: 5 },
  { wpSlug: 'it', localSlug: 'it', count: 5 },
  { wpSlug: 'treatment', localSlug: 'health', count: 5 },
  { wpSlug: 'life-style', localSlug: 'lifestyle', count: 5 },
  { wpSlug: 'literature', localSlug: 'literature', count: 5 },
  { wpSlug: 'free-thinking', localSlug: 'muktobhabna', count: 5 },
  { wpSlug: 'chitra-bichitra', localSlug: 'weird-news', count: 5 },
  { wpSlug: 'social-media', localSlug: 'social-media', count: 5 },
  { wpSlug: 'gazette-exclusive', localSlug: 'gazette-exclusive', count: 5 },
];

async function fetchJson(url: string) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'NEWSphere-Importer/1.0' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function main() {
  console.log('Starting real news import from khulnagazette.com into MongoDB...');

  const admin = await prisma.user.findUnique({
    where: { email: 'admin@newsphere.com' },
  });
  if (!admin) {
    throw new Error('Admin user not found. Run prisma db seed first.');
  }

  const localCategories = await prisma.category.findMany();
  const localCatBySlug = new Map(localCategories.map((c) => [c.slug, c]));
  const khulnanchalCat = localCatBySlug.get('khulnanchal');

  const wpCats: any[] = await fetchJson('https://khulnagazette.com/wp-json/wp/v2/categories?per_page=100');
  const wpCatBySlug = new Map<string, number>();
  for (const c of wpCats) {
    wpCatBySlug.set(decodeURIComponent(c.slug).toLowerCase(), c.id);
    wpCatBySlug.set(c.slug.toLowerCase(), c.id);
  }

  console.log(`Found ${wpCats.length} remote categories.`);

  const seenWpIds = new Set<number>();
  const importedIds: string[] = [];
  const galleryCandidates: { imageUrl: string; caption: string }[] = [];
  let totalInserted = 0;

  for (const plan of TARGET_FETCH_PLAN) {
    const wpCatId = wpCatBySlug.get(plan.wpSlug);
    const localCat = localCatBySlug.get(plan.localSlug);
    if (!wpCatId || !localCat) {
      console.log(`Skipping ${plan.wpSlug} (wpCatId=${wpCatId}, localCat=${!!localCat})`);
      continue;
    }

    try {
      const posts: any[] = await fetchJson(
        `https://khulnagazette.com/wp-json/wp/v2/posts?categories=${wpCatId}&per_page=${plan.count}&_embed=1`
      );

      let catAdded = 0;
      for (const post of posts) {
        if (seenWpIds.has(post.id)) continue;

        const media = post._embedded?.['wp:featuredmedia']?.[0];
        const imageUrl: string | null =
          media?.media_details?.sizes?.large?.source_url ||
          media?.media_details?.sizes?.medium_large?.source_url ||
          media?.source_url ||
          null;

        if (!imageUrl || imageUrl.includes('placeholder')) continue;

        const title = decodeHtmlEntities(post.title?.rendered || '').replace(/খুলনা গেজেট/g, 'NEWSphere');
        if (!title) continue;

        const rawContent = post.content?.rendered || '';
        const content = cleanArticleHtml(rawContent);
        const excerpt = decodeHtmlEntities(post.excerpt?.rendered || '').replace(/খুলনা গেজেট/g, 'NEWSphere');
        const subtitle = excerpt ? excerpt.slice(0, 180) : null;

        const slug = `news-${post.id}`;
        const publishedAt = post.date_gmt ? new Date(post.date_gmt + 'Z') : new Date();
        const viewCount = Math.floor(Math.random() * 1400) + 120;

        const categoryId = plan.isSub && khulnanchalCat ? khulnanchalCat.id : localCat.id;
        const subCategoryId = plan.isSub ? localCat.id : null;

        const created = await prisma.news.upsert({
          where: { slug },
          update: {
            title,
            subtitle,
            content,
            featuredImage: imageUrl,
            categoryId,
            subCategoryId,
            status: 'PUBLISHED',
            publishedAt,
          },
          create: {
            title,
            subtitle,
            slug,
            content,
            featuredImage: imageUrl,
            imageCaption: title,
            photoCredit: 'NEWSphere ডেস্ক',
            categoryId,
            subCategoryId,
            authorId: admin.id,
            reporterName: 'NEWSphere ডেস্ক',
            authorTitle: 'নিজস্ব প্রতিবেদক',
            status: 'PUBLISHED',
            isBreaking: totalInserted < 8,
            isFeatured: totalInserted < 12,
            publishedAt,
            viewCount,
            order: totalInserted,
            metaTitle: `${title} | NEWSphere`,
            metaDescription: subtitle || title,
          },
        });

        seenWpIds.add(post.id);
        importedIds.push(created.id);
        if (galleryCandidates.length < 10) {
          galleryCandidates.push({ imageUrl, caption: title });
        }
        totalInserted++;
        catAdded++;
      }

      console.log(`Imported ${catAdded} real posts for [${plan.localSlug}]`);
    } catch (err: any) {
      console.error(`Failed fetching ${plan.wpSlug}:`, err?.message || err);
    }
  }

  if (importedIds.length > 0) {
    const topIds = importedIds.slice(0, 12);
    await prisma.topNews.upsert({
      where: { id: 'top_news' },
      update: { newsIds: JSON.stringify(topIds) },
      create: { id: 'top_news', newsIds: JSON.stringify(topIds) },
    });
    console.log(`Configured TopNews with ${topIds.length} articles.`);

    const existingTopic = await prisma.specialTopic.findFirst();
    const specialIds = importedIds.slice(0, 6);
    if (existingTopic) {
      await prisma.specialTopic.update({
        where: { id: existingTopic.id },
        data: {
          title: 'NEWSphere বিশেষ প্রতিবেদন',
          bannerSubtitle: 'সর্বশেষ গুরুত্বপূর্ণ সংবাদ ও বিশ্লেষণ একসাথে পড়ুন',
          isActive: true,
          newsIds: JSON.stringify(specialIds),
        },
      });
    } else {
      await prisma.specialTopic.create({
        data: {
          title: 'NEWSphere বিশেষ প্রতিবেদন',
          bannerSubtitle: 'সর্বশেষ গুরুত্বপূর্ণ সংবাদ ও বিশ্লেষণ একসাথে পড়ুন',
          isActive: true,
          newsIds: JSON.stringify(specialIds),
          order: 1,
        },
      });
    }
    console.log('Configured SpecialTopic.');
  }

  const existingPhotos = await prisma.galleryPhoto.count();
  if (existingPhotos === 0 && galleryCandidates.length > 0) {
    for (let i = 0; i < galleryCandidates.length; i++) {
      await prisma.galleryPhoto.create({
        data: {
          imageUrl: galleryCandidates[i].imageUrl,
          caption: galleryCandidates[i].caption,
          credit: 'NEWSphere ফটো ডেস্ক',
          order: i + 1,
        },
      });
    }
    console.log(`Seeded ${galleryCandidates.length} GalleryPhoto items.`);
  }

  console.log(`\nDONE! Total real news articles imported into MongoDB: ${totalInserted}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
