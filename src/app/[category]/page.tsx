import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import PublicHeader from '@/components/public-header';
import PublicFooter from '@/components/public-footer';
import SidebarWidgets from '@/components/sidebar-widgets';
import SafeImage from '@/components/safe-image';
import TabsWidget from '@/components/tabs-widget';
import PrayerWidget from '@/components/prayer-widget';
import Link from 'next/link';
import { getReporterTitle } from '@/lib/reporter-helper';

export const revalidate = 60; // Cache for 60 seconds (ISR)

interface CategoryPageProps {
  params: {
    category: string;
  };
  searchParams: {
    page?: string;
  };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { category } = params;

  const slugAliases: Record<string, string[]> = {
    'bangladesh': ['bangladesh', 'বাংলাদেশ'],
    'politics': ['politics', 'election', 'khulna-city-corporation-election-2023', '12th-national-parliament-election-2023', 'রাজনীতি'],
    'sports': ['sports', 'khela', 'football-world-cup-2026', 'fifa-world-cup-2022', 'biswa-joyer-romanchokar-asor', 'খেলা'],
    'khela': ['sports', 'khela', 'খেলা'],
    'entertainment': ['entertainment', 'binodon', 'বিনোদন'],
    'binodon': ['entertainment', 'binodon', 'বিনোদন'],
    'khulna': ['khulna', 'খুলনা'],
    'khulnanchal': ['khulnanchal', 'khulna', 'kushtia', 'chuadanga', 'jhenaidah', 'narail', 'bagerhat', 'magura', 'meherpur', 'jessore', 'satkhira', 'খুলনাঞ্চল'],
    'kushtia': ['kushtia', 'কুষ্টিয়া', 'কুষ্টিয়া'],
    'chuadanga': ['chuadanga', 'চুয়াডাঙ্গা', 'চুয়াডাঙ্গা'],
    'jhenaidah': ['jhenaidah', 'ঝিনাইদহ'],
    'narail': ['narail', 'নড়াইল', 'নড়াইল'],
    'bagerhat': ['bagerhat', 'বাগেরহাট'],
    'magura': ['magura', 'মাগুরা'],
    'meherpur': ['meherpur', 'মেহেরপুর'],
    'jessore': ['jessore', 'jessore-news', 'যশোর', 'যশোর'],
    'jessore-news': ['jessore', 'jessore-news', 'যশোর', 'যশোর'],
    'satkhira': ['satkhira', 'সাতক্ষীরা'],
    'economy': ['economy', 'অর্থনীতি'],
    'international': ['international', 'antorjatik', 'আন্তর্জাতিক'],
    'antorjatik': ['international', 'antorjatik', 'আন্তর্জাতিক'],
    'education': ['education', 'shikkha', 'শিক্ষা'],
    'shikkha': ['education', 'shikkha', 'শিক্ষা'],
    'islam': ['islam', 'islam-and-life', 'islam-life', 'ইসলাম ও জীবন', 'ইসলাম'],
    'islam-and-life': ['islam', 'islam-and-life', 'islam-life', 'ইসলাম ও জীবন', 'ইসলাম'],
    'technology': ['technology', 'it', 'আইটি', 'প্রযুক্তি'],
    'it': ['technology', 'it', 'আইটি', 'প্রযুক্তি'],
    'health': ['health', 'chikitsa', 'chikitsha', 'চিকিৎসা', 'স্বাস্থ্য'],
    'chikitsa': ['health', 'chikitsa', 'chikitsha', 'চিকিৎসা', 'স্বাস্থ্য'],
    'chikitsha': ['health', 'chikitsa', 'chikitsha', 'চিকিৎসা', 'স্বাস্থ্য'],
    'literature': ['literature', 'sahitto', 'sahitya', 'সাহিত্য'],
    'sahitto': ['literature', 'sahitto', 'sahitya', 'সাহিত্য'],
    'sahitya': ['literature', 'sahitto', 'sahitya', 'সাহিত্য'],
    'mukto-bhabna': ['mukto-bhabna', 'muktobhabna', 'free-thinking', 'motamot', 'মুক্ত ভাবনা', 'মুক্তভাবনা', 'মতামত'],
    'muktobhabna': ['mukto-bhabna', 'muktobhabna', 'free-thinking', 'motamot', 'মুক্ত ভাবনা', 'মুক্তভাবনা', 'মতামত'],
    'motamot': ['mukto-bhabna', 'muktobhabna', 'free-thinking', 'motamot', 'মুক্ত ভাবনা', 'মুক্তভাবনা', 'মতামত'],
    'chitro-bichitro': ['chitro-bichitro', 'weird-news', 'chitra-bichitra', 'চিত্র বিচিত্র', 'চিত্রবিচিত্র'],
    'chitra-bichitra': ['chitro-bichitro', 'weird-news', 'chitra-bichitra', 'চিত্র বিচিত্র', 'চিত্রবিচিত্র'],
    'weird-news': ['chitro-bichitro', 'weird-news', 'chitra-bichitra', 'চিত্র বিচিত্র', 'চিত্রবিচিত্র'],
    'social-media': ['social-media', 'সোশ্যাল মিডিয়া', 'সোশ্যাল মিডিয়া'],
    'lifestyle': ['lifestyle', 'life-style', 'লাইফ স্টাইল', 'লাইফস্টাইল'],
    'life-style': ['lifestyle', 'life-style', 'লাইফ স্টাইল', 'লাইফস্টাইল'],
    'gazette-exclusive': ['gazette-exclusive', 'গেজেট এক্সক্লুসিভ'],
    'anniversary-supplement': ['borshopurti-crodpotro', 'anniversary-supplement', 'crodpotro'],
    'borshopurti-crodpotro': ['borshopurti-crodpotro', 'anniversary-supplement', 'crodpotro'],
    'crodpotro': ['borshopurti-crodpotro', 'anniversary-supplement', 'crodpotro'],
    'udbodhoni-crodpotro': ['udbodhoni-crodpotro'],
  };

  const targetAliases = slugAliases[category] || [category];

  // 1. Fetch current category details matching slug or alias
  const cat = await prisma.category.findFirst({
    where: {
      OR: [
        { slug: { in: targetAliases } },
        { slug: category }
      ]
    },
    include: {
      subCategories: {
        orderBy: { order: 'asc' },
      },
    },
  });

  if (!cat) {
    notFound();
  }

  // 2. Paginated Fetch of all news items in category (including subcategories and aliases)
  const page = parseInt(searchParams.page || '1');
  const limit = 18;
  const skip = (page - 1) * limit;

  // Get matching category ids (both parent, subcategories, and alias categories)
  const allMatchingCats = await prisma.category.findMany({
    where: {
      OR: [
        { id: cat.id },
        { parentId: cat.id },
        { slug: { in: targetAliases } }
      ]
    },
    select: { id: true }
  });

  const matchingCatIds = allMatchingCats.map((c) => c.id);

  const newsWhereCondition = {
    status: 'PUBLISHED',
    OR: [
      { categoryId: { in: matchingCatIds } },
      { subCategoryId: { in: matchingCatIds } },
    ],
  };

  const listSelect = {
    id: true,
    title: true,
    featuredImage: true,
    publishedAt: true,
    createdAt: true,
    updatedAt: true,
    reporterName: true,
    authorTitle: true,
    category: {
      select: {
        id: true,
        name: true,
        slug: true,
      },
    },
  };

  // 2. Parallel fetch articles, count, latest news & popular news with safe fallback logic
  let articles: any[] = [];
  let total = 0;
  let latestNews: any[] = [];
  let popularNews: any[] = [];
  let sidebarAd: any = null;

  try {
    const results = await Promise.all([
      prisma.news.findMany({
        where: newsWhereCondition,
        orderBy: { publishedAt: 'desc' },
        skip,
        take: limit,
        select: listSelect,
      }),
      prisma.news.count({
        where: newsWhereCondition,
      }),
      prisma.news.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { publishedAt: 'desc' },
        take: 6,
        select: listSelect,
      }),
      prisma.news.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { viewCount: 'desc' },
        take: 6,
        select: listSelect,
      }),
      prisma.advertisement.findFirst({
        where: { position: 'sidebar_banner', status: 'ACTIVE' },
      }).catch(() => null),
    ]);
    articles = results[0];
    total = results[1];
    latestNews = results[2];
    popularNews = results[3];
    sidebarAd = results[4];
  } catch (dbError) {
    console.error('Database connection error in CategoryPage, retrying once...', dbError);
    try {
      articles = await prisma.news.findMany({
        where: newsWhereCondition,
        orderBy: { publishedAt: 'desc' },
        skip,
        take: limit,
        select: listSelect,
      });
      total = await prisma.news.count({ where: newsWhereCondition });
      latestNews = await prisma.news.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { publishedAt: 'desc' },
        take: 6,
        select: listSelect,
      });
      popularNews = await prisma.news.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { viewCount: 'desc' },
        take: 6,
        select: listSelect,
      });
    } catch (retryErr) {
      console.error('Retry database fetch failed in CategoryPage:', retryErr);
    }
  }

  const totalPages = Math.ceil(total / limit);

  const serializeList = (list: any[]) => {
    return list.map((item) => ({
      ...item,
      publishedAt: item.publishedAt ? item.publishedAt.toISOString() : null,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    }));
  };

  return (
    <div className="flex flex-col min-h-screen bg-white font-sans text-gray-900">
      <PublicHeader />

      <main className="flex-grow w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Content columns (Left 9 Cols + Right 3 Cols Sidebar) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Category title + 3-Col News grid + Pagination */}
          <div className="lg:col-span-9 space-y-6">
            
            {/* Category Header with Red Underline */}
            <div className="border-b-2 border-[#FF0000] pb-1.5 mb-6">
              <h1 className="text-[24px] sm:text-[28px] font-bold text-[#000000] leading-none">
                {cat.name}
              </h1>
            </div>

            {/* Subcategories bar if available */}
            {cat.subCategories && cat.subCategories.length > 0 && (
              <div className="flex flex-wrap gap-2 pb-4 border-b border-gray-200 -mt-2 mb-4">
                <span className="text-xs text-gray-500 font-bold self-center mr-1">উপ-বিভাগ:</span>
                {cat.subCategories.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/${cat.slug}/${sub.slug}`}
                    className="text-xs font-semibold bg-gray-100 border border-gray-200 text-gray-800 hover:bg-[#e60023] hover:text-white px-3 py-1 rounded transition"
                  >
                    {sub.name}
                  </Link>
                ))}
              </div>
            )}

            {/* Articles List/Grid: 1-column horizontal row list on mobile, 3-column stacked grid on desktop */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-x-4 sm:gap-y-5">
              {articles.map((item, index) => {
                const isFirstRow = index < 3;
                return (
                  <div 
                    key={item.id} 
                    className={`group flex flex-row sm:flex-col items-center sm:items-start gap-3 sm:gap-2 border-b border-gray-100 sm:border-b-0 pb-3 sm:pb-0 last:border-b-0 ${!isFirstRow ? 'sm:border-t sm:border-gray-200/80 sm:pt-3.5' : ''}`}
                  >
                    <Link 
                      href={`/${item.category?.slug || category}/${item.id}`} 
                      className="block w-28 aspect-[354/199] sm:w-full sm:h-auto sm:aspect-[354/199] shrink-0 overflow-hidden rounded bg-gray-100"
                    >
                      <SafeImage 
                        src={item.featuredImage} 
                        alt={item.title} 
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-300" 
                      />
                    </Link>
                    
                    <div className="block pt-0.5 flex-1 min-w-0 space-y-1">
                      <Link href={`/${item.category?.slug || category}/${item.id}`}>
                        <h3 
                          className="text-[22px] font-bold text-[#000000] hover:text-[rgb(0,0,116)] transition leading-[26.4px] tracking-[-0.2px] line-clamp-2 break-words"
                          style={{
                            fontFamily: 'Bangla, sans-serif',
                            fontSize: '22px',
                            fontWeight: 700,
                            lineHeight: '26.4px',
                            letterSpacing: '-0.2px',
                          }}
                        >
                          {item.title}
                        </h3>
                      </Link>
                      <div className="text-[13px] text-gray-500 font-medium pt-0.5">
                        {getReporterTitle(item)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {articles.length === 0 && (
              <div className="text-center py-16 text-gray-400 text-base font-medium">এই বিভাগে কোনো সংবাদ পাওয়া যায়নি।</div>
            )}

            {/* Dynamic WP-Style Pagination Bar for all pages */}
            {totalPages > 1 && (() => {
              const getPaginationRange = (current: number, total: number) => {
                const range: (number | string)[] = [];
                const start = Math.max(1, current - 2);
                const end = Math.min(total, current + 2);

                if (start > 1) {
                  range.push(1);
                  if (start > 2) range.push('...');
                }

                for (let i = start; i <= end; i++) {
                  range.push(i);
                }

                if (end < total) {
                  if (end < total - 1) range.push('...');
                  range.push(total);
                }

                return range;
              };

              const paginationItems = getPaginationRange(page, totalPages);

              return (
                <div className="flex items-center gap-1.5 pt-8 text-[13px] text-[#444444] font-medium flex-wrap select-none">
                  <span className="mr-1 text-gray-600 font-semibold">পৃষ্ঠা সমূহ :</span>
                  
                  {page > 1 && (
                    <Link
                      href={`/${category}?page=${page - 1}`}
                      className="bg-[#eeeeee] text-[#333333] hover:bg-[#e60023] hover:text-white px-2.5 py-1 text-sm font-semibold rounded transition mr-1"
                    >
                      «
                    </Link>
                  )}

                  {paginationItems.map((item, idx) => {
                    if (typeof item === 'string') {
                      return (
                        <span key={`dots-${idx}`} className="px-1 text-gray-500 font-bold">
                          ...
                        </span>
                      );
                    }
                    return (
                      <Link
                        key={item}
                        href={`/${category}?page=${item}`}
                        className={`px-2.5 py-1 text-sm font-semibold rounded transition ${
                          item === page
                            ? 'bg-[#888888] text-white'
                            : 'bg-[#eeeeee] text-[#333333] hover:bg-[#e60023] hover:text-white'
                        }`}
                      >
                        {item}
                      </Link>
                    );
                  })}

                  {page < totalPages && (
                    <Link
                      href={`/${category}?page=${page + 1}`}
                      className="bg-[#eeeeee] text-[#333333] hover:bg-[#e60023] hover:text-white px-2.5 py-1 text-sm font-semibold rounded transition ml-1"
                    >
                      »
                    </Link>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Right Column: Sidebar Widgets matching screenshot */}
          <div className="lg:col-span-3 space-y-6">
            <TabsWidget 
              latest={serializeList(latestNews)} 
              popular={serializeList(popularNews)} 
            />

            {/* App Download Promo Box */}
            <div className="bg-white rounded border border-[#1e293b]/30 shadow-xs overflow-hidden">
              <div 
                className="bg-[#243048] text-white py-2 px-3 text-center font-normal flex items-center justify-center gap-2 whitespace-nowrap"
                style={{
                  fontFamily: 'Bangla, sans-serif',
                  fontSize: '18px',
                  fontWeight: 400,
                  lineHeight: '22px',
                  letterSpacing: '-0.2px',
                }}
              >
                <span>NEWSphere-এর app পেতে ক্লিক করুন</span>
              </div>
              <a
                href="https://play.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="block relative w-full overflow-hidden bg-slate-100 group p-1 border-t border-gray-200"
              >
                <img
                  src="/uploads/sidebar/app_banner.jpg"
                  alt="NEWSphere অ্যাপ ডাউনলোড"
                  className="w-full h-auto object-cover block group-hover:scale-[1.01] transition duration-300"
                />
              </a>
            </div>

            <PrayerWidget />
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
