import { prisma } from '@/lib/prisma';
import { findNewsLight, toNewsImageUrl } from '@/lib/news-image';
import { notFound, redirect } from 'next/navigation';
import PublicHeader from '@/components/public-header';
import PublicFooter from '@/components/public-footer';
import TabsWidget from '@/components/tabs-widget';
import PrayerWidget from '@/components/prayer-widget';
import ViewsIncrement from '@/components/views-increment';
import CommentSection from '@/components/comment-section';
import SocialShareBar from '@/components/social-share-bar';
import AppPromoBanner from '@/components/app-promo-banner';
import Link from 'next/link';
import { Calendar, Home, Clock } from 'lucide-react';
import SidebarWidgets from '@/components/sidebar-widgets';
import SafeImage from '@/components/safe-image';
import AdBanner from '@/components/ad-banner';
import { Metadata } from 'next';
import { getReporterTitle } from '@/lib/reporter-helper';
import CategoryPage from '../page';

export const revalidate = 600; // 10-min Vercel Edge ISR (instantly purged on admin changes)

interface RouteProps {
  params: {
    category: string;
    slugAndId: string;
  };
  searchParams: {
    page?: string;
  };
}

function formatContent(html?: string): string {
  if (!html) return '';
  let cleaned = html
    // Remove newlines sitting between HTML block tags so they don't turn into extra <br/> gaps
    .replace(/>\s*(?:\r?\n)+\s*</g, '><')
    .replace(/rnrn/g, '<br/>')
    .replace(/\\r\\n\\r\\n/g, '<br/>')
    .replace(/\\r\\n/g, '<br/>')
    .replace(/\r?\n\r?\n+/g, '<br/>')
    .replace(/\r?\n/g, '<br/>')
    // Strip empty paragraphs (e.g. <p></p>, <p><br></p>, <p>&nbsp;</p>) that create oversized vertical gaps
    .replace(/<p[^>]*>\s*(?:<br\s*\/?>|&nbsp;|\u00a0|\s)*\s*<\/p>/gi, '')
    // Collapse consecutive <br/> tags into a single clean break
    .replace(/(?:<br\s*\/?>\s*){2,}/gi, '<br/>')
    // Remove stray <br/> directly before or after closing/opening paragraph tags
    .replace(/(?:<br\s*\/?>\s*)+<\/p>/gi, '</p>')
    .replace(/<p([^>]*)>(?:\s*<br\s*\/?>)+/gi, '<p$1>');

  return cleaned;
}

function formatBengaliDateTime(dateInput?: Date | string | null) {
  if (!dateInput) return { dateStr: '', timeStr: '' };
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return { dateStr: '', timeStr: '' };
  
  const toBengaliNumber = (num: number | string) => {
    const digits: Record<string, string> = { '0':'০','1':'১','2':'২','3':'৩','4':'৪','5':'৫','6':'৬','7':'৭','8':'৮','9':'৯' };
    return num.toString().split('').map(c => digits[c] || c).join('');
  };

  const months = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
  ];

  // Convert to Bangladesh Time (Asia/Dhaka timezone)
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false
  });

  const parts = formatter.formatToParts(d);
  const getPart = (type: string) => parts.find(p => p.type === type)?.value || '0';

  const year = parseInt(getPart('year'), 10);
  const monthIdx = parseInt(getPart('month'), 10) - 1;
  const day = parseInt(getPart('day'), 10);
  const hours = parseInt(getPart('hour'), 10);
  const minutes = parseInt(getPart('minute'), 10);

  const monthName = months[monthIdx] || '';
  const dayNum = toBengaliNumber(day);
  const yearNum = toBengaliNumber(year);

  // Determine period (পূর্বাহ্ণ / অপরাহ্ণ)
  const period = hours >= 12 ? 'অপরাহ্ণ' : 'পূর্বাহ্ণ';
  let hours12 = hours % 12;
  if (hours12 === 0) hours12 = 12;

  const hoursStr = toBengaliNumber(hours12);
  const minutesStr = toBengaliNumber(minutes < 10 ? `0${minutes}` : minutes);

  return {
    dateStr: `${monthName} ${dayNum}, ${yearNum}`,
    timeStr: `${hoursStr}:${minutesStr} ${period}`
  };
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { category, slugAndId } = params;

  // 0. Check if slugAndId is a subcategory
  const targetSubCatMeta = await prisma.category.findFirst({
    where: { slug: slugAndId },
  });
  if (targetSubCatMeta) {
    return {
      title: `${targetSubCatMeta.name} | NEWSphere`,
      description: `${targetSubCatMeta.name} বিভাগের সর্বশেষ সংবাদ`,
    };
  }

  let candidateId = slugAndId;
  if (slugAndId.length >= 36) {
    candidateId = slugAndId.slice(-36);
  }

  const news = await prisma.news.findFirst({
    where: {
      OR: [
        { id: candidateId },
        { id: slugAndId },
        { slug: slugAndId },
      ],
    },
    include: { category: true, author: true, tags: { include: { tag: true } } },
  });

  if (!news) {
    return {
      title: 'সংবাদ পাওয়া যায়নি | NEWSphere',
      description: 'অনুরোধকৃত সংবাদটি পাওয়া যায়নি।',
    };
  }

  const baseUrl = process.env.NEXTAUTH_URL && !process.env.NEXTAUTH_URL.includes('localhost')
    ? process.env.NEXTAUTH_URL.replace(/\/$/, '')
    : 'https://www.newspherebd.com';
  const articleTitle = `${news.title} | NEWSphere`;
  const description = news.metaDescription || news.subtitle || news.title;
  const resolvedImg = toNewsImageUrl(news.id, news.featuredImage, news.updatedAt);
  const imageUrl = resolvedImg
    ? (resolvedImg.startsWith('http') ? resolvedImg : `${baseUrl}${resolvedImg}`)
    : `${baseUrl}/logo.png`;
  const canonicalUrl = `${baseUrl}/${news.category?.slug || 'news'}/${news.id}`;

  return {
    title: articleTitle,
    description: description,
    keywords: news.tags?.map(t => t?.tag?.name).filter((name): name is string => Boolean(name)) || [news.category?.name || 'সংবাদ', 'NEWSphere'],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: news.title,
      description: description,
      url: canonicalUrl,
      siteName: 'NEWSphere',
      type: 'article',
      publishedTime: news.publishedAt?.toISOString(),
      modifiedTime: news.updatedAt.toISOString(),
      authors: [getReporterTitle(news)],
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: news.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: news.title,
      description: description,
      images: [imageUrl],
    },
  };
}

export default async function DynamicRouteResolver({ params, searchParams }: RouteProps) {
  const { category, slugAndId } = params;

  // Extract candidate ID from slugAndId (A UUID is 36 characters long)
  let candidateId = slugAndId;
  if (slugAndId.length >= 36) {
    candidateId = slugAndId.slice(-36);
  }

  // 1. Attempt to fetch published news by ID or Slug
  let news: any = null;
  try {
    news = await prisma.news.findFirst({
      where: {
        OR: [
          { id: candidateId },
          { id: slugAndId },
          { slug: slugAndId },
        ],
      },
      include: {
        category: true,
        subCategory: true,
        author: true,
        tags: { include: { tag: true } },
      },
    });
  } catch (err) {
    console.error('Error finding news item:', err);
  }

  // 2. If news not found, check if slugAndId is actually a category/subcategory slug or alias (e.g. /category/khela, /category/economic)
  if (!news) {
    const slugAliases: Record<string, string[]> = {
      'bangladesh': ['bangladesh'],
      'politics': ['politics', 'rajniti'],
      'rajniti': ['politics', 'rajniti'],
      'sports': ['sports', 'khela'],
      'khela': ['sports', 'khela'],
      'entertainment': ['entertainment', 'binodon'],
      'binodon': ['entertainment', 'binodon'],
      'khulna': ['khulna', 'khulnanchal'],
      'khulnanchal': ['khulna', 'khulnanchal'],
      'economy': ['economy', 'economic', 'orthoniti'],
      'economic': ['economy', 'economic', 'orthoniti'],
      'orthoniti': ['economy', 'economic', 'orthoniti'],
      'international': ['international', 'antorjatik', 'antarjatik'],
      'antorjatik': ['international', 'antorjatik', 'antarjatik'],
      'antarjatik': ['international', 'antorjatik', 'antarjatik'],
      'education': ['education', 'shikkha'],
      'shikkha': ['education', 'shikkha'],
      'islam': ['islam', 'islam-and-life', 'islam-life'],
      'islam-and-life': ['islam', 'islam-and-life', 'islam-life'],
      'islam-life': ['islam', 'islam-and-life', 'islam-life'],
      'technology': ['technology', 'it'],
      'it': ['technology', 'it'],
      'health': ['health', 'chikitsa', 'chikitsha'],
      'chikitsa': ['health', 'chikitsa', 'chikitsha'],
      'chikitsha': ['health', 'chikitsa', 'chikitsha'],
      'literature': ['literature', 'sahitto', 'sahitya'],
      'sahitto': ['literature', 'sahitto', 'sahitya'],
      'sahitya': ['literature', 'sahitto', 'sahitya'],
      'mukto-bhabna': ['mukto-bhabna', 'muktobhabna', 'free-thinking', 'motamot'],
      'muktobhabna': ['mukto-bhabna', 'muktobhabna', 'free-thinking', 'motamot'],
      'free-thinking': ['mukto-bhabna', 'muktobhabna', 'free-thinking', 'motamot'],
      'motamot': ['mukto-bhabna', 'muktobhabna', 'free-thinking', 'motamot'],
      'chitro-bichitro': ['chitro-bichitro', 'weird-news', 'chitra-bichitra'],
      'chitra-bichitra': ['chitro-bichitro', 'weird-news', 'chitra-bichitra'],
      'weird-news': ['chitro-bichitro', 'weird-news', 'chitra-bichitra'],
      'social-media': ['social-media'],
      'lifestyle': ['lifestyle', 'life-style'],
      'life-style': ['lifestyle', 'life-style'],
      'gazette-exclusive': ['gazette-exclusive'],
    };

    const targetAliases = slugAliases[slugAndId] || [slugAndId];
    const targetSubCatRoute = await prisma.category.findFirst({
      where: {
        OR: [
          { slug: { in: targetAliases } },
          { slug: slugAndId }
        ]
      },
    });

    if (targetSubCatRoute) {
      return redirect(`/${targetSubCatRoute.slug}`);
    }
    return notFound();
  }

  if (news && news.status === 'PUBLISHED') {
    // Convert inline base64 featuredImage on main article to cached binary URL
    news = {
      ...news,
      featuredImage: toNewsImageUrl(news.id, news.featuredImage, news.updatedAt),
    };

    // Run all supporting queries in PARALLEL via zero-Base64 MongoDB projection
    const [relatedRaw, latestRaw, popularRaw, sidebarAd, allCats, topNewsConfig] = await Promise.all([
      findNewsLight({
        match: {
          categoryId: news.categoryId,
          status: 'PUBLISHED',
          _id: { $ne: news.id },
        },
        sort: { publishedAt: -1 },
        limit: 12,
      }),
      findNewsLight({
        match: { status: 'PUBLISHED' },
        sort: { publishedAt: -1 },
        limit: 20,
      }),
      findNewsLight({
        match: { status: 'PUBLISHED' },
        sort: { viewCount: -1 },
        limit: 10,
      }),
      prisma.advertisement.findFirst({
        where: { position: 'sidebar_banner', status: 'ACTIVE' },
      }),
      prisma.category.findMany({ select: { id: true, name: true, slug: true } }),
      prisma.specialTopic.findUnique({ where: { id: 'top_news_hero_order' } }).catch(() => null),
    ]);

    // Check if this news is selected as Top News from Admin Dashboard (Reorder / Top News category / tag)
    let savedTopIds: string[] = [];
    if (topNewsConfig?.newsIds) {
      try {
        const parsed = JSON.parse(topNewsConfig.newsIds);
        if (Array.isArray(parsed)) savedTopIds = parsed;
      } catch {
        savedTopIds = String(topNewsConfig.newsIds).split(',').filter(Boolean);
      }
    }
    const newsTagNames: string[] = (news.tags || [])
      .map((t: any) => String(t?.tag?.name || t?.name || '').trim().toLowerCase())
      .filter(Boolean);
    const isTopNewsSelected =
      savedTopIds.includes(news.id) ||
      ['top-news', 'top_news', 'topnews'].includes(String(news.category?.slug || '').toLowerCase()) ||
      String(news.category?.name || '').includes('টপ নিউজ') ||
      newsTagNames.some((n) => n === 'টপ নিউজ' || n === 'top news' || n === 'top-news');

    // Build clean, deduplicated breadcrumb items (e.g. টপ নিউজ, বাংলাদেশ)
    const breadcrumbItems: { name: string; href: string }[] = [];
    const seenNames = new Set<string>();
    const pushCrumb = (name: string | undefined | null, href: string) => {
      const clean = String(name || '').trim();
      if (!clean || seenNames.has(clean.toLowerCase())) return;
      seenNames.add(clean.toLowerCase());
      breadcrumbItems.push({ name: clean, href });
    };

    if (isTopNewsSelected) {
      pushCrumb('টপ নিউজ', '/');
    }
    if (news.category?.name) {
      pushCrumb(news.category.name, `/${news.category.slug || 'news'}`);
    }
    if (news.subCategory?.name) {
      pushCrumb(
        news.subCategory.name,
        `/${news.category?.slug || 'news'}/${news.subCategory.slug || ''}`
      );
    }
    if (breadcrumbItems.length === 0) {
      pushCrumb('সংবাদ', '/');
    }

    const catMap = new Map(allCats.map((c) => [c.id, c]));
    const attachCat = (n: any) => ({
      ...n,
      category: catMap.get(n.categoryId) || { id: n.categoryId, name: 'বাংলাদেশ', slug: 'bangladesh' },
    });

    const relatedNews = relatedRaw.map(attachCat);
    const latestNews = latestRaw.map(attachCat);
    const popularNews = popularRaw.map(attachCat);
    const exclusiveSlugs = new Set(['gazette-exclusive', 'exclusive', 'gazetteexclusive']);
    const exclusiveNews = latestNews
      .filter(
        (n: any) =>
          exclusiveSlugs.has(n.category?.slug) ||
          String(n.category?.name || '').includes('গেজেট এক্সক্লুসিভ')
      )
      .slice(0, 6);

    const serializeList = (list: any[]) => {
      return list.map((item) => ({
        ...item,
        publishedAt: item.publishedAt ? item.publishedAt.toISOString() : null,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
      }));
    };

    const siteBaseUrl =
      process.env.NEXTAUTH_URL && !process.env.NEXTAUTH_URL.includes('localhost')
        ? process.env.NEXTAUTH_URL.replace(/\/$/, '')
        : 'https://www.newspherebd.com';

    const absoluteImg = news.featuredImage
      ? (news.featuredImage.startsWith('http') ? news.featuredImage : `${siteBaseUrl}${news.featuredImage}`)
      : null;

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      'headline': news.title,
      'description': news.metaDescription || news.subtitle || news.title,
      'image': absoluteImg ? [absoluteImg] : [],
      'datePublished': news.publishedAt?.toISOString(),
      'dateModified': news.updatedAt.toISOString(),
      'author': [{
        '@type': 'Person',
        'name': getReporterTitle(news),
      }],
      'publisher': {
        '@type': 'Organization',
        'name': 'NEWSphere',
        'logo': {
          '@type': 'ImageObject',
          'url': `${siteBaseUrl}/logo.png`,
        }
      }
    };

    const articleUrl = `${siteBaseUrl}/${news.category?.slug || 'news'}/${news.id}`;

    const { dateStr, timeStr } = formatBengaliDateTime(news.publishedAt || news.createdAt);

    return (
      <div className="flex flex-col min-h-screen bg-white font-sans text-gray-900">
        <PublicHeader />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ViewsIncrement newsId={news.id} />

        <main className="flex-grow w-full max-w-[1520px] mx-auto px-2.5 sm:px-6 lg:px-8 py-4 space-y-4">
          {/* Top Double Line Divider */}
          <div className="w-full h-1.5 border-y border-gray-200/80 bg-gray-50/50 mb-2"></div>

          {/* Breadcrumb Bar: Home » টপ নিউজ, বাংলাদেশ */}
          <div className="bg-[#eef0ff] px-3.5 sm:px-4 py-2 text-[16px] sm:text-[18px] text-[#1e293b] flex flex-wrap items-center gap-1.5 select-none mb-3 border border-[#e3e6fb]">
            <Link href="/" className="hover:text-[#0693FF] inline-flex items-center text-[#374151] transition" aria-label="হোম">
              <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" aria-hidden="true">
                <path d="M12 3.172 2.293 12.879a1 1 0 1 0 1.414 1.414L5 13v7a1 1 0 0 0 1 1h4.5v-5.5h3V21H18a1 1 0 0 0 1-1v-7l1.293 1.293a1 1 0 0 0 1.414-1.414L12 3.172Z" />
              </svg>
            </Link>
            <span className="text-[#111827] font-bold mx-0.5 leading-none">»</span>
            <span className="inline-flex flex-wrap items-center font-normal">
              {breadcrumbItems.map((crumb, idx) => (
                <span key={`${crumb.name}-${idx}`} className="inline-flex items-center">
                  {idx > 0 && <span className="mr-1.5 text-[#334155]">,</span>}
                  <Link
                    href={crumb.href}
                    className="hover:text-[#0693FF] text-[#1e293b] transition"
                    style={{ fontFamily: 'Bangla, sans-serif' }}
                  >
                    {crumb.name}
                  </Link>
                </span>
              ))}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left Column: Article Details + Share Bar + Content + More News Grid */}
            <article className="lg:col-span-8 space-y-4" itemScope itemType="https://schema.org/NewsArticle">
              <meta itemProp="headline" content={news.title} />
              <meta itemProp="datePublished" content={news.publishedAt ? new Date(news.publishedAt).toISOString() : new Date(news.createdAt).toISOString()} />
              <meta itemProp="dateModified" content={new Date(news.updatedAt).toISOString()} />

              <div className="space-y-3">
                
                {/* Title */}
                <h1 itemProp="headline" className="text-[22px] sm:text-[28px] lg:text-[32px] font-bold text-[#000000] leading-[1.3] tracking-normal mb-3 break-words">
                  {news.title}
                </h1>

                {/* News Header Metadata Box matching uploaded image */}
                <div className="w-full border-t border-b border-[#ddd] py-2.5 my-3 space-y-2">
                  {/* Tagline / Category Desk / News Author Title */}
                  <h2 
                    className="text-black"
                    style={{
                      fontFamily: 'Bangla, sans-serif',
                      fontSize: '22px',
                      fontWeight: 500,
                      lineHeight: '26.4px',
                      letterSpacing: '-0.2px',
                      textAlign: 'left',
                    }}
                  >
                    {getReporterTitle(news)}
                  </h2>

                  {/* Metadata Row (Left: Author, Date, Time | Right: Social Share Buttons + Print) */}
                  <div className="flex flex-wrap items-center justify-between gap-3 text-black">
                    <div 
                      className="flex flex-wrap items-center gap-3 text-black"
                      style={{
                        fontFamily: 'Bangla, sans-serif',
                        fontSize: '18px',
                        fontWeight: 500,
                        lineHeight: '22px',
                        letterSpacing: '-0.2px',
                        textAlign: 'left',
                      }}
                    >
                      {dateStr && (
                        <span className="flex items-center gap-1.5 text-black">
                          <Calendar size={18} className="text-black fill-black shrink-0" />
                          <span className="text-black">{dateStr}</span>
                        </span>
                      )}

                      {timeStr && (
                        <span className="flex items-center gap-1.5 text-black">
                          <Clock size={18} className="text-black fill-black shrink-0" />
                          <span className="text-black">{timeStr}</span>
                        </span>
                      )}
                    </div>

                    {/* Social Share Buttons */}
                    <SocialShareBar title={news.title} url={articleUrl} />
                  </div>
                </div>

                {/* Featured Image */}
                <figure className="space-y-1.5 my-3" itemProp="image" itemScope itemType="https://schema.org/ImageObject">
                  <div className="w-full rounded overflow-hidden relative bg-gray-50 border border-gray-100 shadow-2xs">
                    <SafeImage
                      src={news.featuredImage}
                      alt={news.title}
                      itemProp="url"
                      loading="eager"
                      className="w-full h-auto object-cover max-h-[500px]"
                    />
                  </div>
                </figure>

                {/* Article Main Content */}
                <div 
                  itemProp="articleBody"
                  className="prose max-w-none break-words [&_img]:rounded [&_img]:my-3 [&_iframe]:w-full [&_iframe]:aspect-video"
                  dangerouslySetInnerHTML={{ __html: formatContent(news.content) }}
                />

                {/* Tags */}
                {news.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 sm:gap-2 pt-3 sm:pt-4 border-t border-gray-150 mt-5 sm:mt-6">
                    {news.tags.map((t: any) => (
                      <span key={t.tag.id} className="text-[11px] sm:text-xs bg-gray-100 text-gray-800 px-2.5 py-0.5 sm:py-1 rounded border border-gray-200 font-bold">
                        # {t.tag.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* "আরও সংবাদ" (More News) Grid Section */}
              {relatedNews.length > 0 && (
                <div className="space-y-3 sm:space-y-4 pt-3 sm:pt-4 mt-6 sm:mt-8">
                  <div className="border-b-2 border-[#d1d5db] pb-1">
                    <h2 className="text-[20px] sm:text-[24px] font-bold text-[#000000]">
                      আরও সংবাদ
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-x-4 sm:gap-y-5">
                    {relatedNews.map((item, idx) => {
                      const isFirstRow = idx < 3;
                      return (
                        <div 
                          key={`related-${item.id}-${idx}`} 
                          className={`bg-white group flex flex-row sm:flex-col items-center sm:items-start gap-3 sm:gap-2 border-b border-gray-100 sm:border-b-0 pb-3 sm:pb-0 last:border-b-0 ${!isFirstRow ? 'sm:border-t sm:border-gray-200/80 sm:pt-3.5' : ''}`}
                        >
                          <Link href={`/${item.category?.slug || 'news'}/${item.id}`} className="block w-28 aspect-[354/199] sm:w-full sm:h-auto sm:aspect-[354/199] shrink-0 overflow-hidden rounded bg-gray-100">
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
                </div>
              )}

              {/* Comments Section */}
              <div className="pt-6 border-t border-gray-200">
                <CommentSection newsId={news.id} />
              </div>
            </article>

            {/* Right Column: Sidebar Widgets */}
            <div className="lg:col-span-4">
              <SidebarWidgets
                latestNews={serializeList(latestNews)}
                popularNews={serializeList(popularNews)}
                exclusiveNews={serializeList(exclusiveNews)}
                sidebarAd={sidebarAd}
              />
            </div>
          </div>
        </main>

        <PublicFooter />
      </div>
    );
  }

  // =========================================================================
  // CASE B: RENDER SUBCATEGORY LIST PAGE
  // =========================================================================
  const parentCat = await prisma.category.findUnique({
    where: { slug: category },
  });

  if (!parentCat) {
    notFound();
  }

  const subCat = await prisma.category.findFirst({
    where: {
      slug: slugAndId,
      parentId: parentCat.id,
    },
  });

  if (!subCat) {
    notFound();
  }

  const page = parseInt(searchParams.page || '1');
  const limit = 12;
  const skip = (page - 1) * limit;

  const [articlesRaw, total, latestRaw, popularRaw, allCats] = await Promise.all([
    findNewsLight({
      match: {
        subCategoryId: subCat.id,
        status: 'PUBLISHED',
      },
      sort: { publishedAt: -1 },
      skip,
      limit,
    }),
    prisma.news.count({
      where: {
        subCategoryId: subCat.id,
        status: 'PUBLISHED',
      },
    }),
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

  const catMapSub = new Map(allCats.map((c) => [c.id, c]));
  const attachCatSub = (n: any) => ({
    ...n,
    category: catMapSub.get(n.categoryId) || { id: n.categoryId, name: parentCat.name, slug: parentCat.slug },
  });

  const articles = articlesRaw.map(attachCatSub);
  const totalPages = Math.ceil(total / limit);
  const latestNews = latestRaw.map(attachCatSub);
  const popularNews = popularRaw.map(attachCatSub);

  const serializeList = (list: any[]) => {
    return list.map((item) => ({
      ...item,
      publishedAt: item.publishedAt ? item.publishedAt.toISOString() : null,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    }));
  };

  return (
    <div className="flex flex-col min-h-screen bg-white font-sans">
      <PublicHeader />
      <main className="flex-grow w-full max-w-[1400px] mx-auto px-2.5 sm:px-6 lg:px-8 py-5 space-y-4">
        {/* Breadcrumb Bar */}
        <div className="bg-[#eeeef8] px-4 py-2 rounded text-sm text-[#444455] flex items-center gap-2 select-none mb-4 font-medium border border-[#e0e4f8]">
          <Link href="/" className="hover:text-red-600 flex items-center gap-1">
            <i className="fa fa-home text-gray-800"></i>
          </Link>
          <span className="text-gray-600 font-bold">»</span>
          <Link href={`/${parentCat.slug}`} className="hover:text-red-600 font-bold text-gray-800">
            {parentCat.name}
          </Link>
          <span className="text-gray-600 font-bold">,</span>
          <span className="font-bold text-gray-900">{subCat.name}</span>
        </div>

        {/* Content Columns (9 Cols Left + 3 Cols Right Sidebar) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-9 space-y-6">
            
            {/* Category Title Header */}
            <div className="border-b-2 border-[#d1d5db] pb-1 mb-4">
              <h1 className="text-[22px] sm:text-[26px] font-bold text-[#000000] leading-none flex items-center gap-2" style={{ margin: 0 }}>
                <img
                  src="/favicon.png"
                  alt=""
                  aria-hidden="true"
                  className="w-6 h-6 sm:w-7 sm:h-7 object-contain shrink-0 -mt-[1px]"
                />
                <span>{parentCat.name} › {subCat.name}</span>
              </h1>
            </div>

            {/* 3-Column Articles Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-x-4 sm:gap-y-5">
              {articles.map((item, index) => {
                const isFirstRow = index < 3;
                return (
                  <div 
                    key={item.id} 
                    className={`bg-white group flex flex-row sm:flex-col items-center sm:items-start gap-3 sm:gap-2 border-b border-gray-100 sm:border-b-0 pb-3 sm:pb-0 last:border-b-0 ${!isFirstRow ? 'sm:border-t sm:border-gray-200/80 sm:pt-3.5' : ''}`}
                  >
                    <Link href={`/${category}/${item.id}`} className="block w-28 aspect-[354/199] sm:w-full sm:h-auto sm:aspect-[354/199] shrink-0 overflow-hidden rounded bg-gray-100">
                      <SafeImage
                        src={item.featuredImage}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-300"
                      />
                    </Link>
                    <Link href={`/${category}/${item.id}`} className="block pt-0.5 flex-1 min-w-0">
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
              <div className="text-center py-12 text-gray-400 text-base font-medium">এই বিভাগে কোনো সংবাদ পাওয়া যায়নি।</div>
            )}

            {/* Numeric Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 pt-6 border-t border-gray-200">
                {page > 1 && (
                  <Link
                    href={`/${category}/${slugAndId}?page=${page - 1}`}
                    className="bg-white border border-gray-300 text-gray-700 text-sm font-bold px-4 py-2 rounded hover:bg-red-600 hover:text-white transition"
                  >
                    « পূর্ববর্তী
                  </Link>
                )}
                <span className="px-4 py-2 text-sm font-bold text-gray-700 select-none">
                  পৃষ্ঠা {page} / {totalPages}
                </span>
                {page < totalPages && (
                  <Link
                    href={`/${category}/${slugAndId}?page=${page + 1}`}
                    className="bg-white border border-gray-300 text-gray-700 text-sm font-bold px-4 py-2 rounded hover:bg-red-600 hover:text-white transition"
                  >
                    পরবর্তী »
                  </Link>
                )}
              </div>
            )}
          </div>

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
