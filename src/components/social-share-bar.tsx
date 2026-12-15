'use client';

import React from 'react';
import { Printer } from 'lucide-react';

interface SocialShareBarProps {
  title: string;
  url: string;
}

export default function SocialShareBar({ title, url }: SocialShareBarProps) {
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="flex items-center gap-1 select-none shrink-0 print:hidden">
      {/* Facebook */}
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="w-[26px] h-[26px] bg-[#4B669D] hover:opacity-90 text-white flex items-center justify-center no-underline rounded-none transition"
        title="Facebook"
        aria-label="Share on Facebook"
      >
        <svg className="w-[14px] h-[14px] fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
        </svg>
      </a>

      {/* X (formerly Twitter) */}
      <a
        href={`https://x.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className="w-[26px] h-[26px] bg-[#010101] hover:opacity-90 text-white flex items-center justify-center no-underline rounded-none transition"
        title="X"
        aria-label="Share on X"
      >
        <svg className="w-[13px] h-[13px] fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </a>

      {/* Instagram */}
      <a
        href={`https://www.instagram.com/`}
        target="_blank"
        rel="noopener noreferrer"
        className="w-[26px] h-[26px] bg-[#633DC4] hover:opacity-90 text-white flex items-center justify-center no-underline rounded-none transition"
        title="Instagram"
        aria-label="Instagram"
      >
        <svg className="w-[14px] h-[14px] fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
        </svg>
      </a>

      {/* WhatsApp */}
      <a
        href={`https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="w-[26px] h-[26px] bg-[#25A856] hover:opacity-90 text-white flex items-center justify-center text-[15px] no-underline rounded-none transition"
        title="WhatsApp"
      >
        <i className="fa-brands fa-whatsapp"></i>
      </a>

      {/* Messenger */}
      <a
        href={`https://www.facebook.com/dialog/send?link=${encodedUrl}&app_id=291494419107518&redirect_uri=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="w-[26px] h-[26px] bg-[#3276B5] hover:opacity-90 text-white flex items-center justify-center text-[15px] no-underline rounded-none transition"
        title="Messenger"
      >
        <i className="fa-brands fa-facebook-messenger"></i>
      </a>

      {/* Print Icon Button */}
      <button
        onClick={handlePrint}
        className="ml-[7px] cursor-pointer bg-transparent border-0 p-0 flex items-center justify-center hover:opacity-80 transition"
        title="প্রিন্ট করুন"
      >
        <span className="text-[#555] text-[26px] leading-none">
          <i className="fa-solid fa-print"></i>
        </span>
      </button>
    </div>
  );
}
