import PublicHeader from '@/components/public-header';
import PublicFooter from '@/components/public-footer';

export const metadata = {
  title: 'ব্যবহারের শর্তাবলী | Terms of Use — NEWSphere',
};

export default function TermsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <PublicHeader />
      <main className="flex-grow w-full max-w-4xl mx-auto px-2.5 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="border-b-2 border-[#d1d5db] pb-2 flex items-center gap-2.5">
          <img
            src="/favicon.png"
            alt=""
            aria-hidden="true"
            className="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0"
          />
          <h1
            className="text-[24px] sm:text-[30px] font-bold text-[#031662] leading-tight"
            style={{ margin: 0 }}
          >
            ব্যবহারের শর্তাবলী (Terms of Use)
          </h1>
        </div>

        <article
          className="bg-white p-5 sm:p-9 border border-slate-200/90 shadow-xs space-y-5 text-slate-700 text-[17px] sm:text-[19px] leading-[1.85] text-justify sm:text-left"
          style={{
            fontFamily: "'Noto Sans Bengali', 'Hind Siliguri', Bangla, sans-serif",
          }}
        >
          <p>
            NEWSphere-এ আপনাকে স্বাগতম। এই নিউজ পোর্টালটি ব্যবহার করার মাধ্যমে আপনি নিম্নলিখিত শর্তাবলী মেনে চলছেন বলে গণ্য হবে:
          </p>

          <div className="space-y-2 pt-2">
            <h2
              className="text-[20px] sm:text-[22px] font-bold text-[#031662] leading-snug"
              style={{
                fontFamily: "'Noto Sans Bengali', 'Hind Siliguri', Bangla, sans-serif",
                margin: 0,
              }}
            >
              ১. মেধা স্বত্ব ও কপিরাইট
            </h2>
            <p>
              NEWSphere-এ প্রকাশিত সকল সংবাদ, ছবি, ভিডিও এবং অন্যান্য কন্টেন্ট NEWSphere-এর নিজস্ব সম্পদ। অনুমতি ব্যতীত কোনো কন্টেন্ট হুবহু কপি বা অন্য কোথাও পুনরায় প্রকাশ করা আইনত দণ্ডনীয়।
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <h2
              className="text-[20px] sm:text-[22px] font-bold text-[#031662] leading-snug"
              style={{
                fontFamily: "'Noto Sans Bengali', 'Hind Siliguri', Bangla, sans-serif",
                margin: 0,
              }}
            >
              ২. কন্টেন্টের ব্যবহার
            </h2>
            <p>
              আপনি আমাদের কন্টেন্ট শুধুমাত্র ব্যক্তিগত ও অ-ব্যবসায়িক প্রয়োজনে পড়তে ও শেয়ার করতে পারেন। তবে সূত্র উল্লেখ ব্যতিরেকে কোনো অংশ ব্যবহার করা যাবে না।
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <h2
              className="text-[20px] sm:text-[22px] font-bold text-[#031662] leading-snug"
              style={{
                fontFamily: "'Noto Sans Bengali', 'Hind Siliguri', Bangla, sans-serif",
                margin: 0,
              }}
            >
              ৩. মন্তব্য নীতিমালা
            </h2>
            <p>
              খবরের নিচে মন্তব্য করার সময় কোনো অশালীন, মানহানিকর, উস্কানিমূলক বা বেআইনি ভাষা ব্যবহার করা যাবে না। অশালীন মন্তব্যগুলো এডমিন প্যানেল কর্তৃক মুছে ফেলা হবে।
            </p>
          </div>
        </article>
      </main>
      <PublicFooter />
    </div>
  );
}
