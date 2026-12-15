'use client';

import { useEffect, useState } from 'react';

const FACEBOOK_PAGE_URL = 'https://www.facebook.com/61597165270945/';

export default function FacebookWidget() {
  const [followersText, setFollowersText] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/facebook/stats')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.followersText) {
          setFollowersText(data.followersText);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(FACEBOOK_PAGE_URL)}`;

  return (
    <div className="rounded-none overflow-hidden border border-slate-200/90 bg-white shadow-2xs font-sans select-none">
      {/* Slim High-Contrast Centered Header Bar matching NEWSphere Logo Colors */}
      <div className="bg-gradient-to-r from-[#031662] via-[#042c8a] to-[#055ec9] px-3 py-1.5 flex items-center justify-center gap-1.5 text-white antialiased">
        <svg className="w-3.5 h-3.5 fill-white shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
        <span className="text-[13.5px] font-bold tracking-tight leading-none">
          Like Us on Facebook
        </span>
      </div>

      {/* Cropped Facebook-Page-Style Cover Preview */}
      <a
        href={FACEBOOK_PAGE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="block relative w-full h-[92px] overflow-hidden bg-[#031662] group"
      >
        <img
          src="/images/newsphere_fb_cover.jpg"
          alt="NEWSphere ফেসবুক কভার"
          className="w-full h-full object-cover object-[center_28%] group-hover:scale-[1.03] transition-transform duration-300 block"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/45 to-transparent" />
      </a>

      {/* Overlapping Circular Avatar + Page Info + Equal-Size English Action Buttons */}
      <div className="px-3 pb-3 pt-2">
        <div className="flex items-center gap-2.5">
          <a
            href={FACEBOOK_PAGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 -mt-7 w-12 h-12 rounded-full bg-white p-1 shadow-md ring-2 ring-white shrink-0 flex items-center justify-center hover:scale-105 transition-transform"
          >
            <img src="/favicon.png" alt="NEWSphere" className="w-full h-full object-contain rounded-full" />
            <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#1877f2] ring-2 ring-white flex items-center justify-center">
              <svg className="w-2.5 h-2.5 text-white fill-none stroke-current" strokeWidth="3" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </span>
          </a>

          <div className="min-w-0 flex-1">
            <a
              href={FACEBOOK_PAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[15px] font-black text-[#031662] hover:text-[#0693FF] transition-colors leading-tight block truncate"
            >
              NEWSphere
            </a>
            <div className="text-[11.5px] font-semibold text-slate-500 leading-tight mt-0.5">
              {followersText || 'Official Facebook Page'}
            </div>
          </div>
        </div>

        {/* Equal-Size Follow & Share Buttons */}
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <a
            href={FACEBOOK_PAGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-9 bg-[#1877f2] hover:bg-[#1464d0] text-white text-[13.5px] font-semibold px-3 rounded-none transition flex items-center justify-center gap-1.5 leading-none"
            title="Follow NEWSphere on Facebook"
          >
            <svg className="w-3.5 h-3.5 fill-white shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
            <span>Follow</span>
          </a>

          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-9 bg-blue-50 hover:bg-blue-100 text-[#1877f2] border border-blue-200/90 text-[13.5px] font-semibold px-3 rounded-none transition flex items-center justify-center gap-1.5 leading-none"
            title="Share NEWSphere Facebook Page"
          >
            <svg className="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 11.25l-7.5-7.5v4.5C6 9 3 15.75 3 20.25c2.25-3.75 6-4.5 10.5-4.5v4.5l7.5-7.5z" />
            </svg>
            <span>Share</span>
          </a>
        </div>
      </div>
    </div>
  );
}
