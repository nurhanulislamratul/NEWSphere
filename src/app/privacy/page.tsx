import PublicHeader from '@/components/public-header';
import PublicFooter from '@/components/public-footer';

export const metadata = {
  title: 'গোপনীয়তা নীতি | Privacy Policy — NEWSphere',
};

export default function PrivacyPage() {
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
            গোপনীয়তা নীতি (Privacy Policy)
          </h1>
        </div>

        <article
          className="bg-white p-5 sm:p-9 border border-slate-200/90 shadow-xs space-y-5 text-slate-700 text-[17px] sm:text-[19px] leading-[1.85] text-justify sm:text-left"
          style={{
            fontFamily: "'Noto Sans Bengali', 'Hind Siliguri', Bangla, sans-serif",
          }}
        >
          <p>
            NEWSphere-এ আমরা আমাদের ভিজিটরদের গোপনীয়তা রক্ষা করতে বদ্ধপরিকর। এই গোপনীয়তা নীতির মাধ্যমে আমরা কীভাবে আপনার তথ্য সংগ্রহ ও ব্যবহার করি তা সংক্ষেপে আলোচনা করা হলো।
          </p>

          <div className="space-y-2 pt-2">
            <h2
              className="text-[20px] sm:text-[22px] font-bold text-[#031662] leading-snug"
              style={{
                fontFamily: "'Noto Sans Bengali', 'Hind Siliguri', Bangla, sans-serif",
                margin: 0,
              }}
            >
              ১. তথ্য সংগ্রহ
            </h2>
            <p>
              আমরা সাধারণত আমাদের সাইটে মন্তব্য করার সময় আপনার নাম ও ইমেইল সংরক্ষণ করি। এই তথ্য শুধুমাত্র স্প্যাম প্রতিরোধ ও আপনার সাথে যোগাযোগের জন্য ব্যবহৃত হয়।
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
              ২. কুকিজ ও ট্র্যাকিং
            </h2>
            <p>
              সাইটের পারফরম্যান্স ও ট্রাফিক অ্যানালিটিক্সের জন্য আমরা কুকিজ ব্যবহার করতে পারি, যা আপনার ব্রাউজিং অভিজ্ঞতাকে সহজ ও উন্নত করে।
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
              ৩. তৃতীয় পক্ষের সাথে শেয়ার
            </h2>
            <p>
              আমরা আপনার ব্যক্তিগত তথ্য বা ইমেইল ঠিকানা কোনো তৃতীয় পক্ষের কাছে বিক্রি বা ভাড়া দিই না।
            </p>
          </div>
        </article>
      </main>
      <PublicFooter />
    </div>
  );
}
