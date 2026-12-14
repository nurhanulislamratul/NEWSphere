import TabsWidget from '@/components/tabs-widget';
import CalendarArchiveWidget from './calendar-archive-widget';
import PrayerWidget from './prayer-widget';
import AdBanner from './ad-banner';
import AppPromoBanner from './app-promo-banner';
import FacebookWidget from './facebook-widget';

interface SidebarWidgetsProps {
  latestNews: any[];
  popularNews: any[];
  exclusiveNews?: any[];
  sidebarAd?: any;
  sidebarAds?: any[];
  isEpaperPage?: boolean;
  availableDates?: string[];
  specialTopic?: any;
  specialTopicNews?: any[];
}

function RenderAdItem({ ad }: { ad: any }) {
  if (!ad) return null;

  if (ad.adType === 'HTML_SCRIPT') {
    return (
      <div className="bg-white rounded border border-gray-200 shadow-2xs overflow-hidden p-2 my-2">
        <div dangerouslySetInnerHTML={{ __html: ad.codeSnippet || '' }} />
      </div>
    );
  }

  if (ad.adType === 'TEXT_IMAGE') {
    return (
      <div className="bg-white rounded border border-gray-200 shadow-2xs overflow-hidden p-3.5 space-y-2.5 font-sans my-2">
        <h4 className="font-bold text-[17px] text-slate-900 leading-snug">{ad.title}</h4>
        {ad.imageUrl && (
          <img src={ad.imageUrl} alt={ad.title} className="w-full h-auto rounded-xs object-cover" />
        )}
        {ad.description && (
          <p className="text-slate-600 text-xs leading-relaxed font-medium">{ad.description}</p>
        )}
        {ad.targetUrl && (
          <a
            href={ad.targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 bg-[#0056b3] text-white font-bold text-xs py-1.5 px-3 rounded-md hover:bg-blue-700 transition"
          >
            <span>বিস্তারিত দেখুন</span>
            <span>➔</span>
          </a>
        )}
      </div>
    );
  }

  // Default IMAGE type
  return (
    <div className="bg-white rounded border border-gray-200 shadow-2xs overflow-hidden font-sans my-2">
      {ad.title && ad.title !== 'বিজ্ঞাপন ব্যানার' && (
        <div className="bg-[#353d4c] text-white py-1 px-2.5 text-center font-normal text-[15px] border-b border-gray-200 truncate">
          {ad.title}
        </div>
      )}
      <a
        href={ad.targetUrl || '#'}
        target="_blank"
        rel="noopener noreferrer"
        className="block relative w-full overflow-hidden bg-slate-100 group"
      >
        <img
          src={ad.imageUrl}
          alt={ad.title}
          className="w-full h-auto object-cover group-hover:scale-105 transition duration-500 block"
        />
      </a>
    </div>
  );
}

export default function SidebarWidgets({
  latestNews,
  popularNews,
  exclusiveNews = [],
  sidebarAd,
  sidebarAds = [],
  isEpaperPage = false,
  availableDates = [],
  specialTopic,
  specialTopicNews = [],
}: SidebarWidgetsProps) {
  const topAds = sidebarAds.filter(a => a.position === 'sidebar_widget_top');
  const middleAds = sidebarAds.filter(a => a.position === 'sidebar_widget_middle');
  const bottomAds = sidebarAds.filter(a => a.position === 'sidebar_widget_bottom' || a.position === 'sidebar_banner');
  return (
    <div className="space-y-5">
      {/* 1. TABS WIDGET (সর্বশেষ | সর্বাধিক পঠিত - 1st) */}
      <TabsWidget latest={latestNews} popular={popularNews} />

      {/* SIDEBAR ADS ABOVE ARCHIVE (Food Maker & Zayna Boutique) */}
      <div className="space-y-3">
        <div className="w-full overflow-hidden rounded-none border border-slate-200/90 bg-white">
          <img
            src="/images/food_maker_ad.jpg"
            alt="Food Maker - Fatema Akter বিজ্ঞাপন"
            className="w-full h-auto block"
          />
        </div>
        <div className="w-full overflow-hidden rounded-none border border-slate-200/90 bg-white">
          <img
            src="/images/zayna_boutique_ad.jpg"
            alt="Zayna Boutique বিজ্ঞাপন"
            className="w-full h-auto block"
          />
        </div>
      </div>

      {/* 2. CALENDAR ARCHIVE WIDGET (আর্কাইভ - Right below Ads) */}
      <CalendarArchiveWidget
        title="আর্কাইভ"
        targetPath="/archive"
        availableDates={availableDates}
      />

      {/* 2. APP DOWNLOAD BANNER (NEWSphere-এর app পেতে ক্লিক করুন) */}
      <AppPromoBanner />


      {/* DYNAMIC TOP SIDEBAR ADS */}
      {topAds.map(ad => (
        <RenderAdItem key={ad.id} ad={ad} />
      ))}

      {/* 4. PRAYER TIMES WIDGET (নামাজের সময়সূচি - 4th) */}
      <PrayerWidget />

      {/* DYNAMIC MIDDLE SIDEBAR ADS */}
      {middleAds.map(ad => (
        <RenderAdItem key={ad.id} ad={ad} />
      ))}

      {/* 6. LIKE US ON FACEBOOK WIDGET (6th) */}
      <FacebookWidget />

      {/* DYNAMIC BOTTOM SIDEBAR ADS */}
      {bottomAds.map(ad => (
        <RenderAdItem key={ad.id} ad={ad} />
      ))}

      {/* 8. SIDEBAR ADVERTISEMENT */}
      <AdBanner ad={sidebarAd} fallbackText="বিজ্ঞাপন স্পেস" className="h-48" />

      {/* 9. YOUTUBE SUBSCRIBE BANNER IN NEWSPHERE LOGO COLORS */}
      <a
        href="https://www.youtube.com"
        target="_blank"
        rel="noopener noreferrer"
        className="w-full bg-gradient-to-r from-[#031662] via-[#043096] to-[#0565d6] hover:from-[#041f82] hover:to-[#0675e3] text-white py-2 px-2.5 rounded-none shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-center gap-2 border border-[#0565d6]/40 group relative overflow-hidden antialiased whitespace-nowrap"
        style={{
          fontFamily: 'Bangla, sans-serif',
          fontSize: '18px',
          fontWeight: 400,
          lineHeight: '22px',
          letterSpacing: '0px',
        }}
      >
        {/* Subtle Ambient Highlight */}
        <div className="pointer-events-none absolute -top-6 -right-6 w-20 h-20 rounded-full bg-white/15 blur-xl" />

        {/* Circular Animated Play Node */}
        <div className="relative w-6 h-6 shrink-0 flex items-center justify-center select-none z-10">
          <div className="absolute inset-0 border border-dashed border-white/75 rounded-full animate-[spin_8s_linear_infinite]" />
          <div className="absolute inset-0.5 border border-sky-200/80 rounded-full animate-ping opacity-70" style={{ animationDuration: '2s' }} />
          <div className="w-4 h-4 bg-white text-[#031662] rounded-full flex items-center justify-center shadow-sm relative z-10">
            <svg className="w-2.5 h-2.5 fill-current ml-0.5" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>

        <span className="relative z-10 font-normal tracking-normal whitespace-nowrap antialiased">ইউটিউব চ্যানেলে সাবস্ক্রাইব করুন</span>
      </a>
    </div>
  );
}
