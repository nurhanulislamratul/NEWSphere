import { prisma } from '@/lib/prisma';
import PublicHeader from '@/components/public-header';
import BreakingNewsTicker from '@/components/breaking-news';
import PublicFooter from '@/components/public-footer';
import HomeHero from '@/components/home-hero';
import SidebarWidgets from '@/components/sidebar-widgets';
import CategoryBlock from '@/components/category-block';
import SpecialTopicSection from '@/components/special-topic-section';
import OpinionWidget from '@/components/opinion-widget';
import YoutubeBanner from '@/components/youtube-banner';
import AdBanner from '@/components/ad-banner';
import VideoSection from '@/components/video-section';
import PhotoSection from '@/components/photo-section';
import Link from 'next/link';
import { Camera, Video, Play } from 'lucide-react';

export const revalidate = 60; // Cache homepage for 60 seconds for super fast page loads

const parseNewsIds = (raw: any): string[] => {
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
};

export default async function HomePage() {
  // 1. Fetch Active Special Topic Configuration
  let activeSpecialTopic: any = null;
  try {
    activeSpecialTopic = await prisma.specialTopic.findFirst({
      orderBy: [{ updatedAt: 'desc' }, { order: 'asc' }],
    });

    if (!activeSpecialTopic) {
      activeSpecialTopic = {
        title: 'গেজেট প্রতিবেদন',
        bannerSubtitle: 'বিস্তারিত দেখতে কভার খবরের যেকোনো একটিতে ক্লিক করুন',
        isActive: true,
        newsIds: JSON.stringify([]),
        order: 0,
      };
    }
  } catch (err) {
    console.error('Error fetching special topic:', err);
  }

  // Define categories to fetch for category blocks matching khulnagazette.com live homepage order
  const categorySlugs = [
    'bangladesh',       // 0: বাংলাদেশ
    'politics',         // 1: রাজনীতি
    'sports',           // 2: খেলা
    'entertainment',    // 3: বিনোদন
    'khulna',           // 4: খুলনাঞ্চল
    'economy',          // 5: অর্থনীতি
    'international',    // 6: আন্তর্জাতিক
    'education',        // 7: শিক্ষা
    'islam',            // 8: ইসলাম ও জীবন
    'technology',       // 9: আইটি
    'health',           // 10: চিকিৎসা
    'literature',       // 11: সাহিত্য
    'mukto-bhabna',     // 12: মুক্ত ভাবনা
    'chitro-bichitro',  // 13: চিত্র বিচিত্র
    'social-media',     // 14: সোশ্যাল মিডিয়া
    'lifestyle',        // 15: লাইফ স্টাইল
  ];

  const slugAliases: Record<string, string[]> = {
    'bangladesh': ['bangladesh', 'বাংলাদেশ'],
    'politics': ['politics', 'election', 'khulna-city-corporation-election-2023', '12th-national-parliament-election-2023', 'রাজনীতি'],
    'sports': ['sports', 'khela', 'football-world-cup-2026', 'fifa-world-cup-2022', 'biswa-joyer-romanchokar-asor', 'খেলা'],
    'entertainment': ['entertainment', 'binodon', 'বিনোদন'],
    'khulna': ['khulna', 'khulnanchal', 'kushtia', 'chuadanga', 'jhenaidah', 'narail', 'bagerhat', 'magura', 'meherpur', 'jessore', 'satkhira', 'jessore-news', 'খুলনাঞ্চল', 'খুলনা'],
    'economy': ['economy', 'economic', 'অর্থনীতি'],
    'international': ['international', 'antorjatik', 'আন্তর্জাতিক'],
    'education': ['education', 'shikkha', 'শিক্ষা'],
    'islam': ['islam', 'islam-and-life', 'islam-life', 'ইসলাম ও জীবন', 'ইসলাম'],
    'technology': ['technology', 'it', 'আইটি', 'প্রযুক্তি'],
    'health': ['health', 'treatment', 'chikitsa', 'chikitsha', 'চিকিৎসা', 'স্বাস্থ্য'],
    'literature': ['literature', 'sahitto', 'sahitya', 'সাহিত্য'],
    'mukto-bhabna': ['mukto-bhabna', 'muktobhabna', 'free-thinking', 'motamot', 'মুক্ত ভাবনা', 'মুক্তভাবনা', 'মতামত'],
    'chitro-bichitro': ['chitro-bichitro', 'chitra-bichitra', 'weird-news', 'চিত্র বিচিত্র', 'চিত্রবিচিত্র'],
    'social-media': ['social-media', 'সোশ্যাল মিডিয়া', 'সোশ্যাল মিডিয়া'],
    'lifestyle': ['lifestyle', 'life-style', 'লাইফ স্টাইল', 'লাইফস্টাইল'],
  };

  // Standard lightweight select for homepage lists (excludes heavy content body)
  const listSelect = {
    id: true,
    title: true,
    slug: true,
    subtitle: true,
    featuredImage: true,
    publishedAt: true,
    createdAt: true,
    updatedAt: true,
    viewCount: true,
    reporterName: true,
    authorTitle: true,
    category: {
      select: {
        id: true,
        name: true,
        slug: true,
      },
    },
    subCategory: {
      select: {
        id: true,
        name: true,
        slug: true,
      },
    },
    author: {
      select: {
        name: true,
        avatar: true,
      },
    },
  };

  // Define category keywords for fallback search when a category has fewer than 5 direct matches
  const categoryKeywords: Record<string, string[]> = {
    'bangladesh': ['বাংলাদেশ', 'দেশ'],
    'politics': ['রাজনীতি', 'বিএনপি', 'আওয়ামী লীগ', 'নির্বাচন', 'উপদেষ্টা', 'সরকার'],
    'sports': ['খেলা', 'ক্রিকেট', 'ফুটবল', 'মেসি', 'বিশ্বকাপ', 'ম্যাচ'],
    'entertainment': ['বিনোদন', 'নাটক', 'সিনামা', 'চলচ্চিত্র', 'অভিনেতা', 'গান'],
    'khulna': ['খুলনা', 'যশোর', 'সাতক্ষীরা', 'বাগেরহাট', 'কুষ্টিয়া', 'চুয়াডাঙ্গা', 'ঝিনাইদহ', 'নড়াইল', 'মাগুরা', 'মেহেরপুর'],
    'economy': ['অর্থনীতি', 'ব্যাংক', 'টাকা', 'বাজেট', 'বাণিজ্য', 'রপ্তানি'],
    'international': ['আন্তর্জাতিক', 'ইউক্রেন', 'রাশিয়া', 'আমেরিকা', 'ভারত', 'চীন', 'ইসরায়েল', 'গাজা'],
    'education': ['শিক্ষা', 'পরীক্ষা', 'বিশ্ববিদ্যালয়', 'স্কুল', 'কলেজ', 'শিক্ষার্থী', 'শিক্ষক'],
    'islam': ['ইসলাম', 'নামাজ', 'রমজান', 'মক্কা', 'মসজিদ', 'হজ', 'কোরআন'],
    'technology': ['আইটি', 'প্রযুক্তি', 'স্মার্টফোন', 'ইন্টারনেট', 'ফেসবুক', 'এআই', 'রোবট'],
    'health': ['চিকিৎসা', 'হাসপাতাল', 'স্বাস্থ্য', 'রোগী', 'ডাক্তার', 'করোনা', 'ডেঙ্গু'],
    'literature': ['সাহিত্য', 'কবিতা', 'গল্প', 'উপন্যাস', 'বই', 'লেখক'],
    'mukto-bhabna': ['মুক্ত ভাবনা', 'মতামত', 'কলাম', 'ভাবনা', 'চিন্তা'],
    'chitro-bichitro': ['চিত্র বিচিত্র', 'বিচিত্র', 'অদ্ভুত', 'ঘটনা'],
    'social-media': ['সোশ্যাল মিডিয়া', 'ফেসবুক', 'ভাইরাল', 'ইউটিউব', 'ইনস্টাগ্রাম'],
    'lifestyle': ['লাইফ স্টাইল', 'জীবনযাপন', 'রুপচর্চা', 'ফ্যাশন', 'খাবার'],
  };

  const allCategoryAliases = Array.from(new Set(Object.values(slugAliases).flat()));

  const batchCategoryNewsQuery = prisma.news.findMany({
    where: {
      status: 'PUBLISHED',
      AND: [
        { featuredImage: { not: null } },
        { featuredImage: { not: '' } },
        {
          OR: [
            { category: { slug: { in: allCategoryAliases } } },
            { subCategory: { slug: { in: allCategoryAliases } } },
            { category: { name: { in: allCategoryAliases } } },
            { subCategory: { name: { in: allCategoryAliases } } },
          ],
        },
      ],
    },
    orderBy: { publishedAt: 'desc' },
    take: 120,
    select: listSelect,
  });

  const activeSpecialTopicIds = parseNewsIds(activeSpecialTopic?.newsIds);

  // Setup special topic banner news query (if there are IDs)
  const specialTopicBannerNewsQuery = (activeSpecialTopicIds.length > 0)
    ? prisma.news.findMany({
        where: { id: { in: activeSpecialTopicIds }, status: 'PUBLISHED' },
        select: {
          ...listSelect,
          content: true,
        },
      })
    : Promise.resolve([]);

  // Setup Top News Hero order query
  const topNewsConfigQuery = prisma.specialTopic.findUnique({
    where: { id: 'top_news_hero_order' },
  });

  const topCategoryNewsQuery = prisma.news.findMany({
    where: {
      status: 'PUBLISHED',
      AND: [
        { featuredImage: { not: null } },
        { featuredImage: { not: '' } },
      ],
      OR: [
        { category: { slug: { in: ['top-news', 'top_news', 'topnews'] } } },
        { category: { name: { contains: 'টপ নিউজ' } } },
        { subCategory: { slug: { in: ['top-news', 'top_news', 'topnews'] } } },
        { subCategory: { name: { contains: 'টপ নিউজ' } } },
      ],
    },
    orderBy: { publishedAt: 'desc' },
    take: 30,
    select: { ...listSelect, content: true },
  });

  // 2. Fetch all other news, ads, media, and category listings in PARALLEL
  let heroNewsFallback: any[] = [];
  let latestNews: any[] = [];
  let popularNews: any[] = [];
  let photos: any[] = [];
  let videos: any[] = [];
  let advertisements: any[] = [];
  let exclusiveNews: any[] = [];
  let specialTopicBannerNewsFetched: any[] = [];
  let topNewsConfig: any = null;
  let topCategoryNews: any[] = [];
  let batchCategoryNews: any[] = [];
  let initialCategoryResults: any[][] = [];

  try {
    const results = await Promise.all([
      // Hero news fallback ordered strictly by latest published date with valid images
      prisma.news.findMany({
        where: {
          status: 'PUBLISHED',
          NOT: { title: 'Auto Draft' },
          AND: [
            { featuredImage: { not: null } },
            { featuredImage: { not: '' } },
          ],
        },
        orderBy: { publishedAt: 'desc' },
        take: 20,
        select: {
          ...listSelect,
          content: true,
        },
      }),
      // Latest news for sidebar tabs
      prisma.news.findMany({
        where: {
          status: 'PUBLISHED',
          NOT: { title: 'Auto Draft' },
          AND: [
            { featuredImage: { not: null } },
            { featuredImage: { not: '' } },
          ],
        },
        orderBy: { publishedAt: 'desc' },
        take: 20,
        select: listSelect,
      }),
      // Popular news for sidebar tabs
      prisma.news.findMany({
        where: {
          status: 'PUBLISHED',
          AND: [
            { featuredImage: { not: null } },
            { featuredImage: { not: '' } },
          ],
        },
        orderBy: { viewCount: 'desc' },
        take: 10,
        select: listSelect,
      }),
      // Photos
      prisma.galleryPhoto.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      // Videos
      prisma.galleryVideo.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      // Advertisements
      prisma.advertisement.findMany({
        where: { status: 'ACTIVE' },
        orderBy: { createdAt: 'desc' },
      }),
      // Exclusive news: fetch strictly from 'গেজেট এক্সক্লুসিভ' category
      prisma.news.findMany({
        where: {
          status: 'PUBLISHED',
          featuredImage: { not: null },
          AND: [
            { featuredImage: { not: '' } },
            {
              OR: [
                { category: { slug: { in: ['gazette-exclusive', 'exclusive', 'gazetteexclusive'] } } },
                { category: { name: { contains: 'গেজেট এক্সক্লুসিভ' } } },
                { subCategory: { slug: { in: ['gazette-exclusive', 'exclusive', 'gazetteexclusive'] } } },
                { subCategory: { name: { contains: 'গেজেট এক্সক্লুসিভ' } } },
              ],
            }
          ]
        },
        orderBy: { publishedAt: 'desc' },
        take: 30,
        select: listSelect,
      }),
      specialTopicBannerNewsQuery,
      topNewsConfigQuery,
      topCategoryNewsQuery,
      batchCategoryNewsQuery,
    ]);

    heroNewsFallback = results[0] || [];
    latestNews = results[1] || [];
    popularNews = results[2] || [];
    photos = results[3] || [];
    videos = results[4] || [];
    advertisements = results[5] || [];
    exclusiveNews = results[6] || [];
    specialTopicBannerNewsFetched = results[7] || [];
    topNewsConfig = results[8];
    topCategoryNews = results[9] || [];
    batchCategoryNews = results[10] || [];

    initialCategoryResults = categorySlugs.map((slug) => {
      const aliases = new Set(slugAliases[slug] || [slug]);
      return batchCategoryNews
        .filter((item: any) =>
          (item.category?.slug && aliases.has(item.category.slug)) ||
          (item.subCategory?.slug && aliases.has(item.subCategory.slug)) ||
          (item.category?.name && aliases.has(item.category.name)) ||
          (item.subCategory?.name && aliases.has(item.subCategory.name))
        )
        .slice(0, 5);
    });
  } catch (err) {
    console.error('Error fetching homepage data:', err);
  }

  // 1. Determine Top 16 News for Homepage (Position 1 = Lead News, Positions 2..16 = 15 Grid News to fill 5 rows of 3 cols)
  const topNewsIds = parseNewsIds(topNewsConfig?.newsIds);
  const topNewsCandidates: any[] = [];

  // 1a. Put manually ordered savedIds first
  if (topNewsIds.length > 0) {
    for (const id of topNewsIds) {
      if (topNewsCandidates.length >= 16) break;
      const found = heroNewsFallback.find((n) => n.id === id) || topCategoryNews.find((n) => n.id === id);
      if (found && !topNewsCandidates.some((n) => n.id === found.id)) {
        topNewsCandidates.push(found);
      }
    }
  }

  // 1b. Add posts categorized under "টপ নিউজ"
  for (const item of topCategoryNews) {
    if (topNewsCandidates.length >= 16) break;
    if (!topNewsCandidates.some((n) => n.id === item.id)) {
      topNewsCandidates.push(item);
    }
  }

  // 1c. Automatic Fillup from heroNewsFallback (latest published news) until 16 items are reached
  for (const item of heroNewsFallback) {
    if (topNewsCandidates.length >= 16) break;
    if (!topNewsCandidates.some((n) => n.id === item.id)) {
      topNewsCandidates.push(item);
    }
  }

  const heroNews = topNewsCandidates.slice(0, 16);


  // Helper to serialize Date objects for client components
  const serializeList = (list: any[]) => {
    return list.map((item) => ({
      ...item,
      publishedAt: item.publishedAt ? item.publishedAt.toISOString() : null,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    }));
  };

  // Category results helper returning actual latest news for each category with DB fallback fill
  const getCategoryNews = (index: number) => {
    const res = (initialCategoryResults[index] || []).filter((item: any) => item && item.id);
    if (res.length >= 5) return res.slice(0, 5);
    const existingIds = new Set(res.map((item: any) => item.id));
    const fill = heroNewsFallback.filter((item: any) => !existingIds.has(item.id));
    return [...res, ...fill].slice(0, 5);
  };

  const bangladeshNews = getCategoryNews(0);
  const politicsNews = getCategoryNews(1);
  const sportsNews = getCategoryNews(2);
  const entertainmentNews = getCategoryNews(3);
  const khulnaNews = getCategoryNews(4);
  const economyNews = getCategoryNews(5);
  const internationalNews = getCategoryNews(6);
  const educationNews = getCategoryNews(7);
  const islamNews = getCategoryNews(8);
  const techNews = getCategoryNews(9);
  const healthNews = getCategoryNews(10);
  const literatureNews = getCategoryNews(11);
  const muktoBhabnaNews = getCategoryNews(12);
  const chitroBichitroNews = getCategoryNews(13);
  const socialMediaNews = getCategoryNews(14);
  const lifestyleNews = getCategoryNews(15);

  // Map special topic banner news maintaining admin ordering
  let specialTopicBannerNews: any[] = [];
  if (activeSpecialTopicIds.length > 0) {
    specialTopicBannerNews = activeSpecialTopicIds
      .map((id: string) => specialTopicBannerNewsFetched.find((n: any) => n.id === id))
      .filter(Boolean);
  }

  // Fallback: If special topic section is active but admin hasn't selected 5 news items, fill remaining slots from published news
  let finalSpecialTopicNews: any[] = [...specialTopicBannerNews];
  if (activeSpecialTopic?.isActive && finalSpecialTopicNews.length < 5) {
    const existingIds = new Set(finalSpecialTopicNews.map((n) => n.id));
    const fillNews = heroNewsFallback.filter((n) => !existingIds.has(n.id));
    finalSpecialTopicNews = [
      ...finalSpecialTopicNews,
      ...fillNews.slice(0, 5 - finalSpecialTopicNews.length),
    ];
  }

  // Active advertisements extraction helper
  const getAd = (pos: string) => {
    return advertisements.find((a) => a.position === pos) || null;
  };

  const topAd = getAd('top_banner');
  const sidebarAd = getAd('sidebar_banner');

  const getYoutubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };

  return (
    <div className="flex flex-col min-h-screen bg-white font-sans">
      <PublicHeader />
      <BreakingNewsTicker />

      {/* Main Container ultra-wide desktop friendly max-w-[1520px] */}
      <main className="flex-grow w-full max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 pt-3.5 pb-8 space-y-4 sm:space-y-5">
        {/* Top Ad slot */}
        <AdBanner ad={topAd} fallbackText="বিজ্ঞাপন ব্যানার" hideIfEmpty={false} className="h-20 sm:h-24" />

        {/* Main 2-Column Grid (Left Main Content 9 Cols + Right Sidebar 3 Cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* Left Column (9 Cols on LG): Hero + Category Blocks + Media Galleries */}
          <div className="lg:col-span-9 space-y-6">
            {/* 2. Main Lead Hero Section */}
            <HomeHero news={heroNews as any} />

            {/* Ad slot: After Hero */}
            <AdBanner ad={getAd('home_after_hero')} className="h-20 sm:h-24" />



            {/* 3. Red YouTube Promo Strip */}
            <YoutubeBanner />

            {/* Ad slot: Before Bangladesh & Khulna */}
            <AdBanner ad={getAd('home_before_bangladesh_khulna')} className="h-20 sm:h-24" />

            {/* 4. Category Pair 1: বাংলাদেশ & খুলনাঞ্চল */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CategoryBlock title="বাংলাদেশ" slug="bangladesh" news={bangladeshNews as any} />
              <CategoryBlock title="খুলনাঞ্চল" slug="khulna" news={khulnaNews as any} />
            </div>

            {/* Ad slot: Before Sports */}
            <AdBanner ad={getAd('home_before_sports')} className="h-20 sm:h-24" />

            {/* 5. Sports Section (Main image on left + 4 mini cards on right) */}
            <CategoryBlock
              title="খেলা"
              slug="sports"
              news={sportsNews as any}
              variant="sports"
              excerptLines={2}
            />

            {/* Ad slot: Before Entertainment */}
            <AdBanner ad={getAd('home_before_entertainment')} className="h-20 sm:h-24" />

            {/* 6. Entertainment Section */}
            <CategoryBlock
              title="বিনোদন"
              slug="entertainment"
              news={entertainmentNews as any}
              variant="sports"
              excerptLines={2}
            />

            {/* Middle Ad slot (Before Politics & Economy) */}
            <AdBanner ad={getAd('middle_banner') || getAd('home_before_politics_economy')} fallbackText="বিজ্ঞাপন স্পেস" hideIfEmpty={false} className="h-20 sm:h-24" />

            {/* 7. Category Pair 2: রাজনীতি & অর্থনীতি */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CategoryBlock title="রাজনীতি" slug="politics" news={politicsNews as any} />
              <CategoryBlock title="অর্থনীতি" slug="economy" news={economyNews as any} />
            </div>

            {/* Ad slot: Before International */}
            <AdBanner ad={getAd('home_before_international')} className="h-20 sm:h-24" />

            {/* 8. International Category */}
            <CategoryBlock
              title="আন্তর্জাতিক"
              slug="international"
              news={internationalNews as any}
              variant="sports"
              excerptLines={2}
            />

            {/* Ad slot: Before Education & Islam */}
            <AdBanner ad={getAd('home_before_education_islam')} className="h-20 sm:h-24" />

            {/* 9. Category Pair 3: শিক্ষা & ইসলাম ও জীবন */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CategoryBlock title="শিক্ষা" slug="education" news={educationNews as any} />
              <CategoryBlock title="ইসলাম ও জীবন" slug="islam" news={islamNews as any} />
            </div>

            {/* Ad slot: Before Technology */}
            <AdBanner ad={getAd('home_before_technology')} className="h-20 sm:h-24" />

            {/* 10. IT / Technology Category */}
            <CategoryBlock title="আইটি" slug="technology" news={techNews as any} variant="sports" excerptLines={2} />

            {/* Ad slot: Before Lifestyle & Health */}
            <AdBanner ad={getAd('home_before_lifestyle_health')} className="h-20 sm:h-24" />

            {/* 11. Category Pair 4: লাইফস্টাইল & চিকিৎসা */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CategoryBlock title="লাইফস্টাইল" slug="lifestyle" news={lifestyleNews as any} />
              <CategoryBlock title="চিকিৎসা" slug="health" news={healthNews as any} />
            </div>

            {/* Ad slot: Before Literature */}
            <AdBanner ad={getAd('home_before_literature')} className="h-20 sm:h-24" />

            {/* 12. Literature Category */}
            <CategoryBlock title="সাহিত্য" slug="literature" news={literatureNews as any} variant="sports" excerptLines={2} />

            {/* Ad slot: Before Chitro Bichitro & Social Media */}
            <AdBanner ad={getAd('home_before_chitro_social')} className="h-20 sm:h-24" />

            {/* 13. Category Pair 5: চিত্রবিচিত্র & সোশ্যাল মিডিয়া */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CategoryBlock title="চিত্রবিচিত্র" slug="chitro-bichitro" news={chitroBichitroNews as any} />
              <CategoryBlock title="সোশ্যাল মিডিয়া" slug="social-media" news={socialMediaNews as any} />
            </div>

            {/* Ad slot: Before Mukto Bhabna */}
            <AdBanner ad={getAd('home_before_mukto_bhabna')} className="h-20 sm:h-24" />

            {/* 14. Mukto Bhabna Category */}
            <CategoryBlock title="মুক্তভাবনা" slug="mukto-bhabna" news={muktoBhabnaNews as any} variant="sports" excerptLines={2} />

            {/* Ad slot: Before Photo Gallery */}
            <AdBanner ad={getAd('home_before_photo_gallery')} className="h-20 sm:h-24" />

            {/* Prothom Alo Style Photo Section */}
            <PhotoSection photos={serializeList(photos)} newsWithPhotos={serializeList(latestNews)} />
          </div>

          {/* Right Column (3 Cols on LG): Full Sidebar Widgets */}
          <div className="lg:col-span-3">
            <SidebarWidgets
              latestNews={serializeList(latestNews)}
              popularNews={serializeList(popularNews)}
              exclusiveNews={serializeList(exclusiveNews)}
              sidebarAd={sidebarAd}
              sidebarAds={serializeList([...advertisements].sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0)))}
              specialTopic={activeSpecialTopic}
              specialTopicNews={serializeList(finalSpecialTopicNews)}
            />
          </div>
        </div>
      </main>

      {/* Ad slot: Before Video Section */}
      <div className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 w-full my-4">
        <AdBanner ad={getAd('home_before_video_section')} className="h-20 sm:h-24" />
      </div>

      {/* Dhaka Post Style Video Section right before Footer */}
      <VideoSection videos={serializeList(videos)} />

      <PublicFooter />
    </div>
  );
}
