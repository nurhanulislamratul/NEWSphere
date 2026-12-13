'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Flame, ArrowRight } from 'lucide-react';
import SafeImage from '@/components/safe-image';

interface TabNewsItem {
  id: string;
  title: string;
  category: { name: string; slug: string };
  slug: string;
  featuredImage?: string | null;
  publishedAt: string | null;
}

interface TabsWidgetProps {
  latest: TabNewsItem[];
  popular: TabNewsItem[];
}

const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

const toBanglaRank = (index: number): string =>
  String(index + 1)
    .padStart(2, '0')
    .split('')
    .map((ch) => bnDigits[parseInt(ch, 10)] ?? ch)
    .join('');

export default function TabsWidget({ latest: initialLatest, popular: initialPopular }: TabsWidgetProps) {
  const [activeTab, setActiveTab] = useState<'latest' | 'popular'>('latest');
  const [latestList, setLatestList] = useState<TabNewsItem[]>(initialLatest);
  const [popularList, setPopularList] = useState<TabNewsItem[]>(initialPopular);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/public/latest-news', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data.latest && data.latest.length > 0) {
            setLatestList(data.latest);
          }
          if (data.popular && data.popular.length > 0) {
            setPopularList(data.popular);
          }
        }
      } catch {
        // Silent catch for smooth reading
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const rawList = activeTab === 'popular' ? popularList : latestList;
  const list = rawList.slice(0, 10);
  const isPopular = activeTab === 'popular';

  return (
    <section className="bg-white rounded-none border border-slate-200/90 shadow-2xs overflow-hidden font-sans">
      {/* Slim High-Contrast Tab Bar in NEWSphere Logo Colors */}
      <div className="relative grid grid-cols-2 bg-[#031662] select-none">
        <button
          type="button"
          onClick={() => setActiveTab('latest')}
          className={`pt-2 pb-1 px-2 flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer antialiased ${
            !isPopular
              ? 'bg-[#0565d6] text-white'
              : 'bg-[#031662] text-white hover:bg-[#06217a]'
          }`}
          style={{
            fontFamily: 'Bangla, sans-serif',
            fontSize: '20px',
            fontWeight: 400,
            lineHeight: '20px',
            letterSpacing: '0px',
          }}
        >
          <span className="relative flex h-2 w-2 shrink-0 -mt-1">
            {!isPopular && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-80" />
            )}
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                !isPopular ? 'bg-white' : 'bg-[#38bdf8]'
              }`}
            />
          </span>
          <span>সর্বশেষ</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('popular')}
          className={`pt-2 pb-1 px-2 flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer border-l border-white/20 antialiased ${
            isPopular
              ? 'bg-[#0565d6] text-white'
              : 'bg-[#031662] text-white hover:bg-[#06217a]'
          }`}
          style={{
            fontFamily: 'Bangla, sans-serif',
            fontSize: '20px',
            fontWeight: 400,
            lineHeight: '20px',
            letterSpacing: '0px',
          }}
        >
          <Flame
            size={14}
            className={`-mt-1 ${isPopular ? 'text-white fill-white/30 shrink-0' : 'text-[#0693FF] shrink-0'}`}
          />
          <span>সর্বাধিক পঠিত</span>
        </button>
      </div>

      {/* Compact Scrollable 10-Item List */}
      <div className="max-h-[430px] overflow-y-auto kg-tab-scrollbar px-2.5 py-1 bg-white">
        {list.length === 0 ? (
          <div className="text-center py-8 text-sm text-slate-400 font-medium">
            কোনো খবর পাওয়া যায়নি।
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {list.map((item, index) => {
              const isTopThree = index < 3;

              return (
                <Link
                  key={item.id}
                  href={`/${item.category?.slug || 'news'}/${item.id}`}
                  className="group flex items-center gap-2 py-2 -mx-1 px-1 rounded-lg hover:bg-[#0693FF]/[0.05] transition-colors"
                >
                  {/* Crisp Editorial Rank Numeral in NEWSphere Logo Colors */}
                  <span
                    className={`w-5 text-center shrink-0 leading-none select-none transition-colors ${
                      isTopThree
                        ? 'text-[#0693FF] font-bold'
                        : 'text-[#031662]/40 group-hover:text-[#031662] font-semibold'
                    }`}
                    style={{
                      fontFamily: 'Bangla, sans-serif',
                      fontSize: '17px',
                    }}
                  >
                    {toBanglaRank(index)}
                  </span>

                  {/* Clean 2-Line Headline */}
                  <h4
                    className="flex-1 min-w-0 text-[#111827] group-hover:text-[#031662] transition-colors line-clamp-2 break-words"
                    style={{
                      fontFamily: 'Bangla, sans-serif',
                      fontSize: '18px',
                      fontWeight: 500,
                      lineHeight: '21px',
                      letterSpacing: '-0.2px',
                      textAlign: 'left',
                      WebkitFontSmoothing: 'antialiased',
                    }}
                  >
                    {item.title}
                  </h4>

                  {/* Compact Right Thumbnail */}
                  <div className="w-[62px] h-[42px] shrink-0 overflow-hidden rounded bg-slate-100 ring-1 ring-black/5">
                    <SafeImage
                      src={item.featuredImage}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Tight Footer Action in NEWSphere Logo Colors */}
      <Link
        href="/archive"
        className="flex items-center justify-between py-1.5 px-3 bg-[#031662]/[0.04] hover:bg-gradient-to-r hover:from-[#031662] hover:to-[#0693FF] text-[#031662] hover:text-white border-t border-slate-200/80 transition-all duration-200 group"
      >
        <span
          style={{
            fontFamily: 'Bangla, sans-serif',
            fontSize: '16px',
            fontWeight: 600,
          }}
        >
          সব খবর দেখুন
        </span>
        <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
      </Link>
    </section>
  );
}
