export default function YoutubeBanner() {
  return (
    <section className="w-full my-0 font-sans select-none flex justify-center">
      <div className="w-full py-3 px-4 sm:px-6 bg-gradient-to-r from-[#031662] via-[#04369a] to-[#0693FF] text-white shadow-[0_4px_18px_rgba(3,22,98,0.22)] border border-[#0693FF]/35 relative overflow-hidden group rounded-none flex items-center justify-between min-h-[72px]">
        {/* Subtle Ambient Glows */}
        <div className="pointer-events-none absolute -top-16 -left-16 w-48 h-48 bg-[#0693FF]/25 rounded-full blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -right-12 w-52 h-52 bg-white/15 rounded-full blur-3xl" />

        {/* Content Container */}
        <div className="relative z-10 w-full flex flex-col lg:flex-row items-center justify-between gap-3 lg:gap-5 text-center lg:text-left">
          {/* Left Block: NEWSphere Media Network Badge */}
          <div className="flex flex-row items-center gap-3 shrink-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 bg-white rounded-xl flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform duration-300 relative p-1.5">
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#38bdf8] opacity-85" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-[#e60023] border-2 border-white" />
              </span>
              <img
                src="/favicon.png"
                alt="NEWSphere"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="text-left">
              <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-sky-200 leading-none">
                Live Broadcast
              </span>
              <span
                className="block text-[16px] sm:text-[17px] text-white font-bold tracking-tight leading-snug mt-0.5"
                style={{ fontFamily: 'Bangla, sans-serif' }}
              >
                NEWSphere মিডিয়া নেটওয়ার্ক
              </span>
            </div>
          </div>

          {/* Subtle Vertical Divider */}
          <div className="hidden lg:block w-[1px] h-9 bg-gradient-to-b from-transparent via-white/30 to-transparent shrink-0" />

          {/* Center Block: Broadcast Node + Headline */}
          <div className="flex-1 flex flex-row items-center justify-center lg:justify-start gap-3 max-w-xl">
            <div className="relative w-9 h-9 shrink-0 hidden md:flex items-center justify-center">
              <div className="absolute inset-0 border border-dashed border-sky-200/70 rounded-full animate-[spin_10s_linear_infinite]" />
              <div
                className="absolute inset-0.5 border border-white/60 rounded-full animate-ping opacity-60"
                style={{ animationDuration: '2.2s' }}
              />
              <div className="w-6 h-6 bg-white text-[#031662] rounded-full flex items-center justify-center shadow-sm relative z-10">
                <svg className="w-3.5 h-3.5 fill-current ml-0.5" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>

            <div className="space-y-0.5 text-center lg:text-left">
              <h2
                className="text-[20px] sm:text-[22px] lg:text-[24px] font-bold text-white leading-tight tracking-tight"
                style={{ fontFamily: 'Bangla, sans-serif' }}
              >
                খবরের লাইভ ব্রডকাস্ট দেখতে সাথে থাকুন
              </h2>
              <p
                className="text-[13px] sm:text-[14.5px] text-sky-100/95 font-medium leading-tight max-w-lg mx-auto lg:mx-0"
                style={{ fontFamily: 'Bangla, sans-serif' }}
              >
                মাঠপর্যায়ের বিশেষ বুলেটিন, সরাসরি টকশো ও ব্রেকিং নিউজ সরাসরি পেতে সাবস্ক্রাইব করুন।
              </p>
            </div>
          </div>

          {/* Right Block: Crisp White YouTube Subscribe CTA */}
          <div className="shrink-0 w-full sm:w-auto">
            <a
              href="https://www.youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 whitespace-nowrap bg-white hover:bg-sky-50 text-[#031662] font-bold text-[15px] sm:text-[16px] py-2 px-5 rounded-lg shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 relative overflow-hidden group/btn"
              style={{ fontFamily: 'Bangla, sans-serif' }}
            >
              <svg
                className="w-4 h-4 fill-[#e60023] shrink-0 group-hover/btn:scale-110 transition-transform duration-200"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M23.498 6.163a3.003 3.003 0 00-2.11-2.11C19.517 3.545 12 3.545 12 3.545s-7.517 0-9.388.508a3.003 3.003 0 00-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 002.11 2.11c1.871.508 9.388.508 9.388.508s7.517 0 9.388-.508a3.003 3.003 0 002.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
              <span>সাবস্ক্রাইব করুন</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
