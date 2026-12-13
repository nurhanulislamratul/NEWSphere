'use client';

export default function AppPromoBanner() {
  const playStoreUrl = 'https://play.google.com';

  return (
    <section className="w-full bg-white rounded-none border border-slate-200/90 shadow-2xs overflow-hidden select-none font-sans">
      {/* Slim High-Contrast Centered Header matching NEWSphere Logo Colors */}
      <div className="bg-gradient-to-r from-[#031662] via-[#043096] to-[#0565d6] text-white py-1 px-3 flex items-center justify-center">
        <h3
          className="text-center text-white whitespace-nowrap antialiased"
          style={{
            fontFamily: 'Bangla, sans-serif',
            fontSize: '20px',
            fontWeight: 400,
            lineHeight: '24px',
            letterSpacing: '0px',
          }}
        >
          NEWSphere app পেতে ক্লিক করুন
        </h3>
      </div>

      {/* Uploaded NEWSphere App Promo Image */}
      <a
        href={playStoreUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block w-full overflow-hidden bg-white group"
      >
        <img
          src="/uploads/sidebar/newsphere_app_banner.jpg"
          alt="NEWSphere app পেতে ক্লিক করুন"
          className="w-full h-auto block object-cover group-hover:scale-[1.015] transition-transform duration-300"
        />
      </a>
    </section>
  );
}
