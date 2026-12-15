'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown, Search } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';

interface Category {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  order: number;
  subCategories?: Category[];
}

interface PublicHeaderClientProps {
  categories: Category[];
  formattedDate: string;
}

function getBengaliFullDateClient() {
  const date = new Date();
  const days = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
  const months = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
  ];
  
  const toBengaliNumber = (num: number | string) => {
    const numbers: Record<string, string> = {
      '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯'
    };
    return num.toString().split('').map(digit => numbers[digit] || digit).join('');
  };

  const dayName = days[date.getDay()];
  const dateNum = toBengaliNumber(date.getDate());
  const monthName = months[date.getMonth()];
  const yearNum = toBengaliNumber(date.getFullYear());

  const gregorianPart = `${dayName} । ${dateNum} ${monthName} ${yearNum}`;

  let bYear = date.getFullYear() - 593;
  if (date.getMonth() < 3 || (date.getMonth() === 3 && date.getDate() < 14)) {
    bYear = date.getFullYear() - 594;
  }

  const monthStarts = [
    { name: 'মাঘ', m: 0, d: 15 },
    { name: 'ফাল্গুন', m: 1, d: 14 },
    { name: 'চৈত্র', m: 2, d: 15 },
    { name: 'বৈশাখ', m: 3, d: 14 },
    { name: 'জ্যৈষ্ঠ', m: 4, d: 15 },
    { name: 'আষাঢ়', m: 5, d: 15 },
    { name: 'শ্রাবণ', m: 6, d: 16 },
    { name: 'ভাদ্র', m: 7, d: 16 },
    { name: 'আশ্বিন', m: 8, d: 16 },
    { name: 'কার্তিক', m: 9, d: 17 },
    { name: 'অগ্রহায়ণ', m: 10, d: 16 },
    { name: 'পৌষ', m: 11, d: 16 },
  ];

  let bMonthName = '';
  let bDay = 1;
  const d1 = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  for (let i = 11; i >= 0; i--) {
    const start = monthStarts[i];
    const startDate = new Date(date.getFullYear(), start.m, start.d);
    if (d1 >= startDate) {
      bMonthName = start.name;
      const diffTime = d1.getTime() - startDate.getTime();
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
      bDay = diffDays + 1;
      break;
    }
  }

  if (!bMonthName) {
    bMonthName = 'পৌষ';
    const startDate = new Date(date.getFullYear() - 1, 11, 16);
    const diffTime = d1.getTime() - startDate.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    bDay = diffDays + 1;
  }

  const bengaliPart = `${toBengaliNumber(bDay)} ${bMonthName} ${toBengaliNumber(bYear)}`;

  return `${gregorianPart} । ${bengaliPart}`;
}

export default function PublicHeaderClient({ categories, formattedDate }: PublicHeaderClientProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentDate, setCurrentDate] = useState(formattedDate);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setCurrentDate(getBengaliFullDateClient());
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Defined Navigation Bar Items strictly matching khulnagazette.com order:
  // 1. বাংলাদেশ 2. খুলনাঞ্চল 3. খেলা 4. বিনোদন 5. রাজনীতি 6. আন্তর্জাতিক 7. অর্থনীতি 8. শিক্ষা 9. মুক্ত ভাবনা 10. ইসলাম ও জীবন 11. NEWSphere এক্সক্লুসিভ
  const navOrderMap: Record<string, number> = {
    'bangladesh': 1,
    'khulna': 2,
    'khulnanchal': 2,
    'sports': 3,
    'khela': 3,
    'entertainment': 4,
    'binodon': 4,
    'politics': 5,
    'rajniti': 5,
    'international': 6,
    'antarjatik': 6,
    'economy': 7,
    'economic': 7,
    'orthoniti': 7,
    'education': 8,
    'shikkha': 8,
    'mukto-bhabna': 9,
    'free-thinking': 9,
    'islam': 10,
    'islam-and-life': 10,
    'gazette-exclusive': 11,
  };

  const sortedCategories = [...categories].sort((a, b) => {
    const orderA = navOrderMap[a.slug] || a.order || 99;
    const orderB = navOrderMap[b.slug] || b.order || 99;
    return orderA - orderB;
  });

  const mainNavCats = sortedCategories.filter((c) => {
    const orderVal = navOrderMap[c.slug] || c.order || 99;
    return orderVal <= 10 && c.slug !== 'gazette-exclusive';
  });

  const moreCats = sortedCategories.filter((c) => {
    const orderVal = navOrderMap[c.slug] || c.order || 99;
    return orderVal > 11;
  });

  const exclusiveCat = categories.find((c) => c.slug === 'gazette-exclusive') || {
    id: 'exclusive',
    name: 'NEWSphere এক্সক্লুসিভ',
    slug: 'gazette-exclusive',
    parentId: null,
    order: 11
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const toggleDropdown = (id: string) => {
    if (activeDropdown === id) {
      setActiveDropdown(null);
    } else {
      setActiveDropdown(id);
    }
  };

  return (
    <header className="w-full bg-white font-sans border-b border-[#e5e5e5]">
      {/* ================= TOP HEADER matching user exact mobile & desktop specification ================= */}
      {/* Mobile Top Header (100% Match with khulnagazette.com mobile screen) */}
      <div className="lg:hidden px-2.5 sm:px-4 py-2.5 flex items-center justify-between border-b border-gray-100">
        {/* Left: Hamburger Icon */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="text-[#222222] hover:text-[#0693FF] focus:outline-none p-1 cursor-pointer flex items-center justify-center"
          title="মেনু"
          aria-label="মেনু"
        >
          {mobileOpen ? (
            <svg className="w-[24px] h-[24px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
              <line x1="5" y1="5" x2="19" y2="19" />
              <line x1="19" y1="5" x2="5" y2="19" />
            </svg>
          ) : (
            <svg className="w-[24px] h-[24px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
              <line x1="3" y1="6.5" x2="21" y2="6.5" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="17.5" x2="21" y2="17.5" />
            </svg>
          )}
        </button>

        {/* Center: Mobile Logo */}
        <Link href="/" className="flex justify-center">
          <img
            src="/logo.png"
            alt="NEWSphere"
            className="w-[215px] sm:w-[255px] max-w-[calc(100vw-96px)] h-auto object-contain"
          />
        </Link>

        {/* Right: Search Icon */}
        <div className="flex items-center gap-2.5">
          <button onClick={() => setSearchOpen(!searchOpen)} className="text-[#222222] hover:text-[#0693FF] p-1" title="Search">
            <i className="fa fa-search text-[21px]"></i>
          </button>
        </div>
      </div>

      {/* Desktop Top Header (Ultra-wide desktop responsive 1520px) */}
      <div className="hidden lg:flex max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 py-4 justify-between items-center">
        {/* Left Side: Hamburger Menu + Location/Date */}
        <div className="left flex items-center gap-6 w-[31%] justify-start">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="text-[#222222] hover:text-[#0693FF] focus:outline-none p-1 cursor-pointer transition flex items-center justify-center"
            title="মেনু"
            aria-label="মেনু"
          >
            {mobileOpen ? (
              <svg className="w-[30px] h-[30px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <line x1="5" y1="5" x2="19" y2="19" />
                <line x1="19" y1="5" x2="5" y2="19" />
              </svg>
            ) : (
              <svg className="w-[30px] h-[30px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <line x1="3" y1="6.5" x2="21" y2="6.5" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="17.5" x2="21" y2="17.5" />
              </svg>
            )}
          </button>

          <div className="date select-none text-left">
            {(() => {
              const parts = currentDate.split(' । ');
              const dayPart = parts[0] || '';
              const datePart = parts.slice(1).join(' । ');
              return (
                <>
                  <div
                    suppressHydrationWarning
                    className="text-[19px] font-normal text-[#111111] text-left"
                    style={{
                      fontFamily: 'Bangla, sans-serif',
                      fontSize: '19px',
                      fontWeight: 400,
                      lineHeight: '23px',
                      letterSpacing: '-0.2px',
                      textAlign: 'left',
                      margin: 0,
                    }}
                  >
                    {dayPart}
                  </div>
                  <p
                    suppressHydrationWarning
                    className="mt-0.5 text-[#111111] text-[19px] font-normal text-left whitespace-nowrap"
                    style={{
                      fontFamily: 'Bangla, sans-serif',
                      fontSize: '19px',
                      fontWeight: 400,
                      lineHeight: '23px',
                      letterSpacing: '-0.2px',
                      textAlign: 'left',
                      margin: 0,
                    }}
                  >
                    {datePart}
                  </p>
                </>
              );
            })()}
          </div>
        </div>

        {/* Logo Center */}
        <div className="logo w-[38%] text-center flex justify-center">
          <Link href="/">
            <img
              src="/logo.png"
              alt="NEWSphere"
              className="w-[330px] xl:w-[350px] max-w-full h-auto object-contain"
            />
          </Link>
        </div>

        {/* Right Side: Social + Search */}
        <div className="right w-[31%] flex flex-col items-end justify-center">
          <div className="social flex items-center gap-6 text-[#222222] leading-none">
            <a
              href="https://www.facebook.com/61597165270945/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1877F2] transition flex items-center justify-center"
              title="Facebook"
              aria-label="Facebook"
            >
              <svg className="w-[24px] h-[24px] fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
              </svg>
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-black transition flex items-center justify-center"
              title="X"
              aria-label="X"
            >
              <svg className="w-[22px] h-[22px] fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href="https://www.youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FF0000] transition flex items-center justify-center"
              title="YouTube"
              aria-label="YouTube"
            >
              <svg className="w-[27px] h-[27px] fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </a>
            <a
              href="https://www.instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#E4405F] transition flex items-center justify-center"
              title="Instagram"
              aria-label="Instagram"
            >
              <svg className="w-[23px] h-[23px] fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
              </svg>
            </a>
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="hover:text-[#0693FF] cursor-pointer focus:outline-none flex items-center justify-center"
              title="Search"
              aria-label="Search"
            >
              <svg className="w-[24px] h-[24px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7.5" />
                <line x1="20.5" y1="20.5" x2="16.5" y2="16.5" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* ================= NAVBAR (Clean, compact NEWSphere navigation) ================= */}
      <nav className="navbar border-t border-[#efefef] bg-white sticky top-0 z-40 hidden md:block">
        <ul className="max-w-[1400px] mx-auto flex items-center justify-center gap-4 lg:gap-7 xl:gap-8 py-3 px-4 sm:px-6 lg:px-8 list-none whitespace-nowrap select-none overflow-visible">
          
          {/* Home Active Icon */}
          <li className={`cursor-pointer transition hover:text-[#0693FF] ${pathname === '/' ? 'active text-[#0693FF] text-[22px]' : 'text-[20px] text-[#000000]'}`}>
            <Link href="/" className="flex items-center justify-center" title="হোম">
              <i className={`fa fa-home ${pathname === '/' ? 'border-b-2 border-[#0693FF] pb-1.5' : ''}`}></i>
            </Link>
          </li>

          {/* Main Clean Navbar Categories (8 core links) */}
          <li className={`text-[18px] lg:text-[20px] cursor-pointer transition hover:text-[#0693FF] py-1 ${pathname === '/bangladesh' ? 'active text-[#0693FF] font-bold' : 'text-[#111111]'}`}>
            <Link href="/bangladesh" className={`${pathname === '/bangladesh' ? 'border-b-2 border-[#0693FF] pb-2' : ''}`}>
              বাংলাদেশ
            </Link>
          </li>

          {/* খুলনাঞ্চল Dropdown */}
          <li className="relative group text-[18px] lg:text-[20px] cursor-pointer transition hover:text-[#0693FF] text-[#111111] py-1">
            <div className="flex items-center gap-1">
              <Link href="/khulnanchal" className={`${pathname?.startsWith('/khulnanchal') ? 'border-b-2 border-[#0693FF] pb-2 text-[#0693FF] font-bold' : ''}`}>
                খুলনাঞ্চল
              </Link>
              <i className="fa fa-caret-down text-xs text-gray-600 group-hover:text-[#0693FF] inline-block ml-0.5"></i>
            </div>
            <div className="absolute left-0 top-full mt-1 w-48 bg-white text-[#222222] shadow-xl py-2 hidden group-hover:block transition duration-150 z-50 rounded border border-gray-200 text-base">
              <Link href="/khulnanchal/khulna" className="block px-4 py-1.5 hover:bg-[#0693FF] hover:text-white text-[16px] font-medium text-[#333333] transition">খুলনা</Link>
              <Link href="/khulnanchal/kushtia" className="block px-4 py-1.5 hover:bg-[#0693FF] hover:text-white text-[16px] font-medium text-[#333333] transition">কুষ্টিয়া</Link>
              <Link href="/khulnanchal/chuadanga" className="block px-4 py-1.5 hover:bg-[#0693FF] hover:text-white text-[16px] font-medium text-[#333333] transition">চুয়াডাঙ্গা</Link>
              <Link href="/khulnanchal/jhenaidah" className="block px-4 py-1.5 hover:bg-[#0693FF] hover:text-white text-[16px] font-medium text-[#333333] transition">ঝিনাইদহ</Link>
              <Link href="/khulnanchal/narail" className="block px-4 py-1.5 hover:bg-[#0693FF] hover:text-white text-[16px] font-medium text-[#333333] transition">নড়াইল</Link>
              <Link href="/khulnanchal/bagerhat" className="block px-4 py-1.5 hover:bg-[#0693FF] hover:text-white text-[16px] font-medium text-[#333333] transition">বাগেরহাট</Link>
              <Link href="/khulnanchal/magura" className="block px-4 py-1.5 hover:bg-[#0693FF] hover:text-white text-[16px] font-medium text-[#333333] transition">মাগুরা</Link>
              <Link href="/khulnanchal/meherpur" className="block px-4 py-1.5 hover:bg-[#0693FF] hover:text-white text-[16px] font-medium text-[#333333] transition">মেহেরপুর</Link>
              <Link href="/khulnanchal/jessore" className="block px-4 py-1.5 hover:bg-[#0693FF] hover:text-white text-[16px] font-medium text-[#333333] transition">যশোর</Link>
              <Link href="/khulnanchal/satkhira" className="block px-4 py-1.5 hover:bg-[#0693FF] hover:text-white text-[16px] font-medium text-[#333333] transition">সাতক্ষীরা</Link>
            </div>
          </li>

          <li className={`text-[18px] lg:text-[20px] cursor-pointer transition hover:text-[#0693FF] py-1 ${pathname === '/politics' ? 'active text-[#0693FF] font-bold' : 'text-[#111111]'}`}>
            <Link href="/politics" className={`${pathname === '/politics' ? 'border-b-2 border-[#0693FF] pb-2' : ''}`}>
              রাজনীতি
            </Link>
          </li>

          <li className={`text-[18px] lg:text-[20px] cursor-pointer transition hover:text-[#0693FF] py-1 ${pathname === '/international' ? 'active text-[#0693FF] font-bold' : 'text-[#111111]'}`}>
            <Link href="/international" className={`${pathname === '/international' ? 'border-b-2 border-[#0693FF] pb-2' : ''}`}>
              আন্তর্জাতিক
            </Link>
          </li>

          <li className={`text-[18px] lg:text-[20px] cursor-pointer transition hover:text-[#0693FF] py-1 ${pathname === '/economy' ? 'active text-[#0693FF] font-bold' : 'text-[#111111]'}`}>
            <Link href="/economy" className={`${pathname === '/economy' ? 'border-b-2 border-[#0693FF] pb-2' : ''}`}>
              অর্থনীতি
            </Link>
          </li>

          <li className={`text-[18px] lg:text-[20px] cursor-pointer transition hover:text-[#0693FF] py-1 ${pathname === '/education' ? 'active text-[#0693FF] font-bold' : 'text-[#111111]'}`}>
            <Link href="/education" className={`${pathname === '/education' ? 'border-b-2 border-[#0693FF] pb-2' : ''}`}>
              শিক্ষা
            </Link>
          </li>

          <li className={`text-[18px] lg:text-[20px] cursor-pointer transition hover:text-[#0693FF] py-1 ${pathname === '/sports' ? 'active text-[#0693FF] font-bold' : 'text-[#111111]'}`}>
            <Link href="/sports" className={`${pathname === '/sports' ? 'border-b-2 border-[#0693FF] pb-2' : ''}`}>
              খেলা
            </Link>
          </li>

          <li className={`text-[18px] lg:text-[20px] cursor-pointer transition hover:text-[#0693FF] py-1 ${pathname === '/entertainment' ? 'active text-[#0693FF] font-bold' : 'text-[#111111]'}`}>
            <Link href="/entertainment" className={`${pathname === '/entertainment' ? 'border-b-2 border-[#0693FF] pb-2' : ''}`}>
              বিনোদন
            </Link>
          </li>

          {/* More Dropdown */}
          <li className="relative group text-[18px] lg:text-[20px] cursor-pointer transition hover:text-[#0693FF] text-[#111111] py-1">
            <div className={`flex items-center gap-1 ${pathname === '/motamot' || pathname === '/literature' || pathname === '/photo-gallery' || pathname === '/video-gallery' ? 'text-[#0693FF] font-bold border-b-2 border-[#0693FF] pb-1.5' : ''}`}>
              <span>আরও</span>
              <i className="fa fa-caret-down text-xs text-gray-600 group-hover:text-[#0693FF] inline-block ml-0.5"></i>
            </div>
            <div className="absolute right-0 top-full mt-1 w-48 bg-white text-[#222222] shadow-xl py-2 hidden group-hover:block transition z-50 rounded border border-gray-200 text-base">
              <Link href="/motamot" className={`block px-4 py-1.5 hover:bg-[#0693FF] hover:text-white text-[16px] font-medium transition ${pathname === '/motamot' ? 'text-[#0693FF] font-bold' : 'text-[#333333]'}`}>মতামত</Link>
              <Link href="/literature" className={`block px-4 py-1.5 hover:bg-[#0693FF] hover:text-white text-[16px] font-medium transition ${pathname === '/literature' ? 'text-[#0693FF] font-bold' : 'text-[#333333]'}`}>সাহিত্য</Link>
              <Link href="/photo-gallery" className={`block px-4 py-1.5 hover:bg-[#0693FF] hover:text-white text-[16px] font-medium transition ${pathname === '/photo-gallery' ? 'text-[#0693FF] font-bold' : 'text-[#333333]'}`}>ছবি</Link>
              <Link href="/video-gallery" className={`block px-4 py-1.5 hover:bg-[#0693FF] hover:text-white text-[16px] font-medium transition ${pathname === '/video-gallery' ? 'text-[#0693FF] font-bold' : 'text-[#333333]'}`}>ভিডিও</Link>
            </div>
          </li>
        </ul>
      </nav>

      {/* Floating Search Input Form */}
      {searchOpen && (
        <div className="bg-gray-50 py-3 border-b border-gray-200">
          <div className="w-full max-w-full px-4 sm:px-8 lg:px-12">
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="কি খুঁজছেন লিখুন এবং এন্টার চাপুন..."
                className="w-full bg-white border border-gray-300 text-[#262626] rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-[#0693FF]"
                autoFocus
              />
              <button
                type="submit"
                className="bg-[#031662] hover:bg-[#0693FF] text-white px-6 rounded-lg text-[17px] sm:text-[18px] font-black transition cursor-pointer shrink-0 text-center antialiased"
                style={{ fontFamily: 'Bangla, sans-serif' }}
              >
                খুঁজুন
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Drawer Navigation Overlay (Exact Match with khulnagazette.com Screenshot) */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 flex justify-start animate-fadeIn"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          {/* Main Slide-out Drawer Panel */}
          <div className="w-[82%] max-w-[340px] bg-white h-full overflow-y-auto shadow-2xl flex flex-col justify-start relative">
            
            {/* Top Light Grey Header with Red Home Icon */}
            <div className="bg-[#e5e5e5] px-5 py-4 flex items-center justify-start border-b border-gray-300">
              <Link href="/" onClick={() => setMobileOpen(false)} className="text-[#0693FF] text-[24px]">
                <i className="fa fa-home"></i>
              </Link>
            </div>

            {/* Nav Menu Links List */}
            <div className="px-5 py-3 divide-y divide-gray-100 font-sans">
              <Link
                href="/bangladesh"
                onClick={() => setMobileOpen(false)}
                className="block py-3 text-[19px] font-bold text-[#222222] hover:text-[#0693FF]"
              >
                বাংলাদেশ
              </Link>

              {/* খুলনাঞ্চল with Caret Down */}
              <div>
                <button
                  onClick={() => toggleDropdown('khulna')}
                  className="w-full flex items-center justify-between py-3 text-[19px] font-bold text-[#222222] hover:text-[#0693FF] text-left focus:outline-none"
                >
                  <span>খুলনাঞ্চল</span>
                  <i className={`fa fa-caret-down text-sm transition transform ${activeDropdown === 'khulna' ? 'rotate-180' : ''}`}></i>
                </button>
                {activeDropdown === 'khulna' && (
                  <div className="pl-4 pb-2 space-y-2 text-[17px] font-medium text-gray-700">
                    <Link href="/khulnanchal/khulna" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#0693FF]">খুলনা</Link>
                    <Link href="/khulnanchal/kushtia" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#0693FF]">কুষ্টিয়া</Link>
                    <Link href="/khulnanchal/chuadanga" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#0693FF]">চুয়াডাঙ্গা</Link>
                    <Link href="/khulnanchal/jhenaidah" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#0693FF]">ঝিনাইদহ</Link>
                    <Link href="/khulnanchal/narail" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#0693FF]">নড়াইল</Link>
                    <Link href="/khulnanchal/bagerhat" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#0693FF]">বাগেরহাট</Link>
                    <Link href="/khulnanchal/magura" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#0693FF]">মাগুরা</Link>
                    <Link href="/khulnanchal/meherpur" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#0693FF]">মেহেরপুর</Link>
                    <Link href="/khulnanchal/jessore" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#0693FF]">যশোর</Link>
                    <Link href="/khulnanchal/satkhira" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#0693FF]">সাতক্ষীরা</Link>
                  </div>
                )}
              </div>

              <Link href="/politics" onClick={() => setMobileOpen(false)} className="block py-3 text-[19px] font-bold text-[#222222] hover:text-[#0693FF]">
                রাজনীতি
              </Link>
              <Link href="/international" onClick={() => setMobileOpen(false)} className="block py-3 text-[19px] font-bold text-[#222222] hover:text-[#0693FF]">
                আন্তর্জাতিক
              </Link>
              <Link href="/economy" onClick={() => setMobileOpen(false)} className="block py-3 text-[19px] font-bold text-[#222222] hover:text-[#0693FF]">
                অর্থনীতি
              </Link>
              <Link href="/education" onClick={() => setMobileOpen(false)} className="block py-3 text-[19px] font-bold text-[#222222] hover:text-[#0693FF]">
                শিক্ষা
              </Link>
              <Link href="/sports" onClick={() => setMobileOpen(false)} className="block py-3 text-[19px] font-bold text-[#222222] hover:text-[#0693FF]">
                খেলা
              </Link>
              <Link href="/entertainment" onClick={() => setMobileOpen(false)} className="block py-3 text-[19px] font-bold text-[#222222] hover:text-[#0693FF]">
                বিনোদন
              </Link>

              {/* আরও with Caret Down */}
              <div>
                <button
                  onClick={() => toggleDropdown('more')}
                  className="w-full flex items-center justify-between py-3 text-[19px] font-bold text-[#222222] hover:text-[#0693FF] text-left focus:outline-none"
                >
                  <span>আরও</span>
                  <i className={`fa fa-caret-down text-sm transition transform ${activeDropdown === 'more' ? 'rotate-180' : ''}`}></i>
                </button>
                {activeDropdown === 'more' && (
                  <div className="pl-4 pb-2 space-y-2 text-[17px] font-medium text-gray-700">
                    <Link href="/motamot" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#0693FF]">মতামত</Link>
                    <Link href="/literature" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#0693FF]">সাহিত্য</Link>
                    <Link href="/photo-gallery" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#0693FF]">ছবি</Link>
                    <Link href="/video-gallery" onClick={() => setMobileOpen(false)} className="block py-1 hover:text-[#0693FF]">ভিডিও</Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Top Right Circle Close Button (X) Outside Drawer */}
          <div className="pt-6 pl-4">
            <button
              onClick={() => setMobileOpen(false)}
              className="w-10 h-10 rounded-full border border-gray-400 bg-white/90 text-gray-700 hover:text-black flex items-center justify-center shadow-lg cursor-pointer"
              title="বন্ধ করুন"
            >
              <i className="fa fa-times text-xl"></i>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
