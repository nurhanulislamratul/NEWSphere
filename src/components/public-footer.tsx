import Link from 'next/link';
import Image from 'next/image';

export default async function PublicFooter() {
  return (
    <footer className="bg-[#1c1c1c] text-white font-sans mt-12 select-none w-full overflow-hidden">
      {/* Top Footer Section (Uniform Grid for Mobile and Desktop) */}
      <div className="max-w-[1400px] mx-auto px-2.5 sm:px-6 lg:px-8 py-8 border-b border-[#333]">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-x-6 gap-y-7 sm:gap-6 lg:gap-8 items-start">
          {/* Links Col 1 */}
          <div className="flex flex-col gap-2.5">
            <Link href="/bangladesh" className="text-white hover:text-[#ff4444] transition duration-300 text-[15px] sm:text-[17px] leading-tight">
              বাংলাদেশ
            </Link>
            <Link href="/khulnanchal" className="text-white hover:text-[#ff4444] transition duration-300 text-[15px] sm:text-[17px] leading-tight">
              খুলনাঞ্চল
            </Link>
            <Link href="/politics" className="text-white hover:text-[#ff4444] transition duration-300 text-[15px] sm:text-[17px] leading-tight">
              রাজনীতি
            </Link>
            <Link href="/international" className="text-white hover:text-[#ff4444] transition duration-300 text-[15px] sm:text-[17px] leading-tight">
              আন্তর্জাতিক
            </Link>
          </div>

          {/* Links Col 2 */}
          <div className="flex flex-col gap-2.5">
            <Link href="/economy" className="text-white hover:text-[#ff4444] transition duration-300 text-[15px] sm:text-[17px] leading-tight">
              অর্থনীতি
            </Link>
            <Link href="/education" className="text-white hover:text-[#ff4444] transition duration-300 text-[15px] sm:text-[17px] leading-tight">
              শিক্ষা
            </Link>
            <Link href="/sports" className="text-white hover:text-[#ff4444] transition duration-300 text-[15px] sm:text-[17px] leading-tight">
              খেলা
            </Link>
            <Link href="/entertainment" className="text-white hover:text-[#ff4444] transition duration-300 text-[15px] sm:text-[17px] leading-tight">
              বিনোদন
            </Link>
          </div>

          {/* Links Col 3 */}
          <div className="flex flex-col gap-2.5">
            <Link href="/motamot" className="text-white hover:text-[#ff4444] transition duration-300 text-[15px] sm:text-[17px] leading-tight">
              মতামত
            </Link>
            <Link href="/literature" className="text-white hover:text-[#ff4444] transition duration-300 text-[15px] sm:text-[17px] leading-tight">
              সাহিত্য
            </Link>
            <Link href="/photo-gallery" className="text-white hover:text-[#ff4444] transition duration-300 text-[15px] sm:text-[17px] leading-tight">
              ছবি
            </Link>
            <Link href="/video-gallery" className="text-white hover:text-[#ff4444] transition duration-300 text-[15px] sm:text-[17px] leading-tight">
              ভিডিও
            </Link>
          </div>

          {/* Links Col 4 */}
          <div className="flex flex-col gap-2.5">
            <Link href="/about" className="text-white hover:text-[#ff4444] transition duration-300 text-[15px] sm:text-[17px] leading-tight">
              About Us
            </Link>
            <Link href="/terms" className="text-white hover:text-[#ff4444] transition duration-300 text-[15px] sm:text-[17px] leading-tight">
              Terms of Use
            </Link>
            <Link href="/privacy" className="text-white hover:text-[#ff4444] transition duration-300 text-[15px] sm:text-[17px] leading-tight">
              Privacy Policy
            </Link>
            <Link href="/contact" className="text-white hover:text-[#ff4444] transition duration-300 text-[15px] sm:text-[17px] leading-tight">
              Contact Us
            </Link>
          </div>

          {/* Feature Links & Playstore Badge Column */}
          <div className="col-span-2 sm:col-span-1 grid grid-cols-2 sm:flex sm:flex-col gap-x-6 gap-y-3 items-center sm:items-start">
            <div className="flex flex-col gap-2.5 font-bold text-[15px] sm:text-[17px] leading-tight">
              <Link href="/converter" className="text-[#ffffff] hover:text-[#ff4444] transition duration-300 flex items-center gap-1.5">
                <span className="text-[#ed0022] font-extrabold">•</span> কনভার্টার
              </Link>
              <Link href="/greeting-cards" className="text-[#ffffff] hover:text-[#ff4444] transition duration-300 flex items-center gap-1.5">
                <span className="text-[#ed0022] font-extrabold">•</span> শুভেচ্ছা কার্ড
              </Link>
              <Link href="/jobs" className="text-[#ffffff] hover:text-[#ff4444] transition duration-300 flex items-center gap-1.5">
                <span className="text-[#ed0022] font-extrabold">•</span> NEWSphere-এ চাকরি
              </Link>
            </div>

            <div className="flex items-center justify-start">
              <a
                href="https://play.google.com/store/apps/details?id=com.kg.khl"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block transition hover:opacity-90 sm:mt-1"
              >
                <img
                  src="/google-play.png"
                  alt="Google Play"
                  className="w-[140px] sm:w-[170px] h-auto object-contain rounded max-w-full"
                />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Footer Section */}
      <div className="max-w-[1400px] mx-auto px-2.5 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row items-center gap-5 md:gap-8 text-center">
        <div className="shrink-0 flex justify-center md:justify-start lg:w-[260px]">
          <Link href="/">
            <Image
              src="/logo-footer.png"
              alt="NEWSphere"
              width={260}
              height={47}
              className="w-[190px] sm:w-[220px] md:w-[260px] h-auto object-contain"
            />
          </Link>
        </div>

        <div className="flex-1 w-full flex justify-center">
          <div className="space-y-1.5 w-fit max-w-full text-center md:text-left">
            <div className="w-fit max-w-full mx-auto md:mx-0 space-y-1.5 text-left">
              <h3 className="text-[16px] sm:text-[17px] md:text-[19px] font-bold leading-snug text-left" style={{ margin: 0 }}>
                Publisher : Professor Jalal Uddin Ahmed
              </h3>

              {/* Editor line temporarily hidden — uncomment when ready */}
              {/* <h3 className="text-[16px] sm:text-[17px] md:text-[19px] font-bold leading-snug text-left" style={{ margin: 0 }}>
                Editor :
              </h3> */}
            </div>

            <p className="text-[14px] sm:text-[15px] md:text-[17px] text-gray-200 font-normal leading-relaxed text-center md:text-left">
              House 555, Muzgunni Mahasarak, Muzgunni Residential Area, Khulna-9000.
            </p>

            <p className="text-[13px] sm:text-[15px] md:text-[17px] text-gray-200 font-normal flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-1 leading-relaxed text-center md:text-left">
              <span>Mobile : 01794744579</span>
              <span className="whitespace-nowrap">E-mail : newspherebd24@gmail.com</span>
            </p>
          </div>
        </div>

        {/* Right spacer on desktop so centered text stays perfectly centered */}
        <div className="hidden lg:block lg:w-[260px] shrink-0" aria-hidden="true" />
      </div>

      {/* Bottom Copyright Section */}
      <div className="bg-[#2c3547] py-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] border-t border-[#262f3d]">
        <div className="max-w-[1400px] mx-auto px-2.5 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-2 text-xs sm:text-sm text-gray-200 text-center md:text-left font-normal">
          <div>
            এই ওয়েবসাইটের কোনো লেখা, ছবি, অডিও, ভিডিও অনুমতি ছাড়া ব্যবহার বেআইনি।
          </div>

          <div className="whitespace-nowrap">
            © 2026 NEWSphere all rights reserved
          </div>
        </div>
      </div>
    </footer>
  );
}


