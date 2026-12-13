import Link from 'next/link';
import SafeImage from '@/components/safe-image';

interface BlockNewsItem {
  id: string;
  title: string;
  slug: string;
  featuredImage?: string | null;
  content: string;
  publishedAt: Date | string | null;
  reporterName?: string | null;
  authorTitle?: string | null;
}

interface CategoryBlockProps {
  title: string;
  slug: string;
  news: BlockNewsItem[];
  variant?: 'standard' | 'sports' | 'entertainment' | 'compact';
  mobileLayout?: 'grid' | 'list';
  excerptLines?: number;
}

export default function CategoryBlock({
  title,
  slug,
  news,
  variant = 'standard',
  mobileLayout,
  excerptLines = 2,
}: CategoryBlockProps) {
  if (!news || news.length === 0) return null;

  const lead = news[0];
  const secondary = news.slice(1, 5);
  const isSportsDesktop = variant === 'sports' || variant === 'entertainment';
  const resolvedMobileLayout: 'grid' | 'list' =
    mobileLayout ?? (isSportsDesktop ? 'grid' : 'list');

  const getExcerpt = (html: string, maxLen = 300) => {
    if (!html) return '';
    const text = html
      .replace(/rnrn/g, ' ')
      .replace(/\\r\\n/g, ' ')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .trim();
    return text.length > maxLen ? text.slice(0, maxLen) + ' [...]' : text;
  };

  return (
    <div className="space-y-2.5">
      {/* Category Header: Top full logo-color border line */}
      <div className="border-t-2 border-[#d1d5db] pt-1.5 pb-1 w-full">
        <Link href={`/${slug}`} className="group inline-flex items-center gap-2">
          <img
            src="/favicon.png"
            alt=""
            aria-hidden="true"
            className="w-9 h-9 object-contain shrink-0"
          />
          <h2
            style={{
              fontFamily: 'Bangla, sans-serif',
              fontSize: '32px',
              fontWeight: 500,
              lineHeight: '38.4px',
              letterSpacing: '-0.2px',
              textAlign: 'left',
            }}
            className="text-[#000000] group-hover:text-[#0693FF] transition duration-200 cursor-pointer"
          >
            {title}
          </h2>
        </Link>
      </div>

      {/* Block Content Container */}
      <div className="bg-white">
        {isSportsDesktop ? (
          /* Desktop Sports/Entertainment Layout (12-col split); Mobile follows mobileLayout ('grid' or 'list') */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Side: 1 Big Lead Story (Image + Title + Excerpt) */}
            <div className="lg:col-span-7 space-y-2 group">
              <Link
                href={`/${slug}/${lead.id}`}
                className="block aspect-[16/9] w-full overflow-hidden rounded bg-gray-100"
              >
                <SafeImage
                  src={lead.featuredImage}
                  alt={lead.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-300"
                />
              </Link>
              <Link href={`/${slug}/${lead.id}`} className="block pt-0.5 space-y-1">
                <h3
                  style={{
                    fontFamily: "'solaimanLipi', 'SolaimanLipi', 'Noto Sans Bengali', 'Hind Siliguri', sans-serif",
                    fontSize: '21px',
                    fontWeight: 700,
                    lineHeight: '26px',
                    letterSpacing: '-0.2px',
                    textAlign: 'left',
                  }}
                  className="text-[#000000] group-hover:text-[#0693FF] transition md:line-clamp-2 break-words"
                >
                  {lead.title}
                </h3>
              </Link>
              {lead.content && (
                <p
                  style={{
                    fontFamily: 'Bangla, sans-serif',
                    fontSize: '21px',
                    fontWeight: 400,
                    lineHeight: '23.1px',
                    letterSpacing: '-0.2px',
                    textAlign: 'left',
                  }}
                  className={`text-[#333333] ${excerptLines === 2 ? 'line-clamp-2' : 'line-clamp-3'} mt-1`}
                >
                  {getExcerpt(lead.content, excerptLines === 2 ? 160 : 260)}
                </p>
              )}
            </div>

            {/* Right Side on Desktop (always 2x2 grid on lg+); on mobile (< md) uses list if mobileLayout === 'list' */}
            {resolvedMobileLayout === 'list' ? (
              <>
                {/* Mobile List (< md) */}
                <div className="space-y-2 pt-1 md:hidden">
                  {secondary.map((item) => (
                    <Link
                      key={`mob-list-${item.id}`}
                      href={`/${slug}/${item.id}`}
                      className="flex gap-3 group items-center py-1 border-b border-gray-100 last:border-b-0"
                    >
                      <div className="w-[120px] h-[62px] rounded overflow-hidden bg-gray-100 shrink-0">
                        <SafeImage
                          src={item.featuredImage}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4
                          style={{
                            fontFamily: 'Bangla, sans-serif',
                            fontSize: '21px',
                            fontWeight: 400,
                            lineHeight: '23.1px',
                            letterSpacing: '-0.2px',
                            textAlign: 'left',
                          }}
                          className="text-[#000000] group-hover:text-[#0693FF] transition md:line-clamp-2 break-words"
                        >
                          {item.title}
                        </h4>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Tablet & Desktop 2x2 Grid (>= md) */}
                <div className="hidden md:grid lg:col-span-5 grid-cols-2 gap-3.5">
                  {secondary.map((item) => (
                    <div key={item.id} className="group space-y-1.5">
                      <Link
                        href={`/${slug}/${item.id}`}
                        className="block aspect-[16/9] w-full overflow-hidden rounded bg-gray-100"
                      >
                        <SafeImage
                          src={item.featuredImage}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-300"
                        />
                      </Link>
                      <Link href={`/${slug}/${item.id}`} className="block pt-0.5 min-w-0">
                        <h4
                          style={{
                            fontFamily: 'Bangla, sans-serif',
                            fontSize: '21px',
                            fontWeight: 400,
                            lineHeight: '23.1px',
                            letterSpacing: '-0.2px',
                            textAlign: 'left',
                          }}
                          className="text-[#000000] group-hover:text-[#0693FF] transition md:line-clamp-2 break-words"
                        >
                          {item.title}
                        </h4>
                      </Link>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
                {secondary.map((item) => (
                  <div key={item.id} className="group space-y-1.5">
                    <Link
                      href={`/${slug}/${item.id}`}
                      className="block aspect-[16/9] w-full overflow-hidden rounded bg-gray-100"
                    >
                      <SafeImage
                        src={item.featuredImage}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-300"
                      />
                    </Link>
                    <Link href={`/${slug}/${item.id}`} className="block pt-0.5 min-w-0">
                      <h4
                        style={{
                          fontFamily: 'Bangla, sans-serif',
                          fontSize: '21px',
                          fontWeight: 400,
                          lineHeight: '23.1px',
                          letterSpacing: '-0.2px',
                          textAlign: 'left',
                        }}
                        className="text-[#000000] group-hover:text-[#0693FF] transition md:line-clamp-2 break-words"
                      >
                        {item.title}
                      </h4>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Standard Paired Layout: Desktop is 1 Lead + 4 List Items; Mobile follows mobileLayout ('grid' or 'list') */
          <div className={resolvedMobileLayout === 'grid' ? 'space-y-4 md:space-y-3' : 'space-y-3'}>
            {/* Top Main Lead Story */}
            <div className="group space-y-2">
              <Link
                href={`/${slug}/${lead.id}`}
                className="block aspect-[16/9] md:aspect-[546/307] w-full overflow-hidden rounded bg-gray-100"
              >
                <SafeImage
                  src={lead.featuredImage}
                  alt={lead.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-300"
                />
              </Link>
              <Link href={`/${slug}/${lead.id}`} className="block pt-0.5">
                <h3
                  style={{
                    fontFamily: "'solaimanLipi', 'SolaimanLipi', 'Noto Sans Bengali', 'Hind Siliguri', Bangla, sans-serif",
                    fontSize: '21px',
                    fontWeight: 700,
                    lineHeight: '26px',
                    letterSpacing: '-0.2px',
                    textAlign: 'left',
                  }}
                  className="font-bold text-[#000000] group-hover:text-[#0693FF] transition md:line-clamp-2 break-words"
                >
                  {lead.title}
                </h3>
              </Link>
            </div>

            {resolvedMobileLayout === 'grid' ? (
              <>
                {/* Mobile View (< md): 2x2 Grid of 4 Cards matching খেলা */}
                <div className="grid grid-cols-2 gap-3.5 md:hidden">
                  {secondary.map((item) => (
                    <div key={`mob-grid-${item.id}`} className="group space-y-1.5">
                      <Link
                        href={`/${slug}/${item.id}`}
                        className="block aspect-[16/9] w-full overflow-hidden rounded bg-gray-100"
                      >
                        <SafeImage
                          src={item.featuredImage}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-300"
                        />
                      </Link>
                      <Link href={`/${slug}/${item.id}`} className="block pt-0.5 min-w-0">
                        <h4
                          style={{
                            fontFamily: 'Bangla, sans-serif',
                            fontSize: '21px',
                            fontWeight: 400,
                            lineHeight: '23.1px',
                            letterSpacing: '-0.2px',
                            textAlign: 'left',
                          }}
                          className="text-[#000000] group-hover:text-[#0693FF] transition md:line-clamp-2 break-words"
                        >
                          {item.title}
                        </h4>
                      </Link>
                    </div>
                  ))}
                </div>

                {/* Desktop View (>= md): 4 List Items */}
                <div className="hidden md:block space-y-2 pt-1">
                  {secondary.map((item) => (
                    <Link
                      key={item.id}
                      href={`/${slug}/${item.id}`}
                      className="flex gap-3 group items-center py-1 border-b border-gray-100 last:border-b-0"
                    >
                      <div className="w-[120px] h-[62px] rounded overflow-hidden bg-gray-100 shrink-0">
                        <SafeImage
                          src={item.featuredImage}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4
                          style={{
                            fontFamily: 'Bangla, sans-serif',
                            fontSize: '21px',
                            fontWeight: 400,
                            lineHeight: '23.1px',
                            letterSpacing: '-0.2px',
                            textAlign: 'left',
                          }}
                          className="text-[#000000] group-hover:text-[#0693FF] transition md:line-clamp-2 break-words"
                        >
                          {item.title}
                        </h4>
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            ) : (
              /* Both Mobile & Desktop: 4 List Items below (Left Thumbnail 120x62 + Right Title) */
              <div className="space-y-2 pt-1">
                {secondary.map((item) => (
                  <Link
                    key={item.id}
                    href={`/${slug}/${item.id}`}
                    className="flex gap-3 group items-center py-1 border-b border-gray-100 last:border-b-0"
                  >
                    <div className="w-[120px] h-[62px] rounded overflow-hidden bg-gray-100 shrink-0">
                      <SafeImage
                        src={item.featuredImage}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4
                        style={{
                          fontFamily: 'Bangla, sans-serif',
                          fontSize: '21px',
                          fontWeight: 400,
                          lineHeight: '23.1px',
                          letterSpacing: '-0.2px',
                          textAlign: 'left',
                        }}
                        className="text-[#000000] group-hover:text-[#0693FF] transition md:line-clamp-2 break-words"
                      >
                        {item.title}
                      </h4>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
