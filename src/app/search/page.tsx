import { prisma } from '@/lib/prisma';
import { findNewsLight } from '@/lib/news-image';
import PublicHeader from '@/components/public-header';
import PublicFooter from '@/components/public-footer';
import TabsWidget from '@/components/tabs-widget';
import PrayerWidget from '@/components/prayer-widget';
import Link from 'next/link';
import { getReporterTitle } from '@/lib/reporter-helper';
import SafeImage from '@/components/safe-image';

export const dynamic = 'force-dynamic';
export const revalidate = 0; // Live queries for search

interface SearchPageProps {
  searchParams: {
    q?: string;
    page?: string;
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const query = searchParams.q || '';
  const page = parseInt(searchParams.page || '1');
  const limit = 12;
  const skip = (page - 1) * limit;

  // Search logic
  const where = {
    status: 'PUBLISHED',
    OR: [
      { title: { contains: query } },
      { subtitle: { contains: query } },
      { content: { contains: query } },
    ],
  };

  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const mongoSearchMatch: Record<string, any> = {
    status: 'PUBLISHED',
    ...(escapedQuery
      ? {
          $or: [
            { title: { $regex: escapedQuery, $options: 'i' } },
            { subtitle: { $regex: escapedQuery, $options: 'i' } },
            { content: { $regex: escapedQuery, $options: 'i' } },
          ],
        }
      : {}),
  };

  const [articlesRaw, total, latestRaw, popularRaw, allCats] = await Promise.all([
    findNewsLight({
      match: mongoSearchMatch,
      sort: { publishedAt: -1 },
      skip,
      limit,
    }),
    prisma.news.count({ where }),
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
    ...n,
    category: catMap.get(n.categoryId) || { id: n.categoryId, name: 'বাংলাদেশ', slug: 'bangladesh' },
  });

  const articles = articlesRaw.map(attachCat);
  const totalPages = Math.ceil(total / limit);
  const latestNews = latestRaw.map(attachCat);
  const popularNews = popularRaw.map(attachCat);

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
      
      <main className="flex-grow w-full max-w-[1400px] mx-auto px-2.5 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main search results listing (9 Cols) */}
          <div className="lg:col-span-9 space-y-6">
            <div className="border-b-2 border-[#d1d5db] pb-1.5 mb-6">
              <h1 className="text-[22px] sm:text-[26px] font-bold text-[#000000]">
                অনুসন্ধান ফলাফল: "{query}" ({total}টি খবর পাওয়া গেছে)
              </h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-x-4 sm:gap-y-5">
              {articles.map((item, index) => {
                const isFirstRow = index < 3;
                return (
                  <div 
                    key={item.id} 
                    className={`group flex flex-row sm:flex-col items-center sm:items-start gap-3 sm:gap-2 border-b border-gray-100 sm:border-b-0 pb-3 sm:pb-0 last:border-b-0 ${!isFirstRow ? 'sm:border-t sm:border-gray-200/80 sm:pt-3.5' : ''}`}
                  >
                    <Link href={`/${item.category?.slug || 'news'}/${item.id}`} className="block w-28 aspect-[354/199] sm:w-full sm:h-auto sm:aspect-[354/199] shrink-0 overflow-hidden bg-gray-100 rounded">
                      <SafeImage
                        src={item.featuredImage}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-300"
                      />
                    </Link>
                    <Link href={`/${item.category?.slug || 'news'}/${item.id}`} className="block pt-0.5 flex-1 min-w-0">
                      <h3 
                        className="text-[22px] font-bold text-[#000000] hover:text-[rgb(0,0,116)] transition leading-[26.4px] tracking-[-0.2px] break-words"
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
                  </div>
                );
              })}
            </div>

            {articles.length === 0 && (
              <div className="text-center py-16 text-gray-400 text-base font-medium">
                দুঃখিত, কোনো সংবাদ পাওয়া যায়নি। ভিন্ন কিছু লিখে অনুসন্ধান করুন।
              </div>
            )}

            {/* Dynamic Pagination Bar */}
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
                      href={`/search?q=${encodeURIComponent(query)}&page=${page - 1}`}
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
                        href={`/search?q=${encodeURIComponent(query)}&page=${item}`}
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
                      href={`/search?q=${encodeURIComponent(query)}&page=${page + 1}`}
                      className="bg-[#eeeeee] text-[#333333] hover:bg-[#e60023] hover:text-white px-2.5 py-1 text-sm font-semibold rounded transition ml-1"
                    >
                      »
                    </Link>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Sidebar (3 Cols) */}
          <div className="lg:col-span-3 space-y-6">
            <TabsWidget latest={serializeList(latestNews)} popular={serializeList(popularNews)} />
            <PrayerWidget />
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
