import PublicHeader from '@/components/public-header';
import PublicFooter from '@/components/public-footer';

export const metadata = {
  title: 'আমাদের সম্পর্কে | About Us — NEWSphere',
  description: 'শিরোনামের বাইরে, সীমানার ঊর্ধ্বে। Beyond Headlines. Beyond Boundaries.',
};

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <PublicHeader />

      <main className="flex-grow w-full max-w-4xl mx-auto px-2.5 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Page Heading */}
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
            আমাদের সম্পর্কে / About Us
          </h1>
        </div>

        {/* Bangla Section */}
        <article
          className="bg-white p-4 sm:p-9 border border-slate-200/90 shadow-xs space-y-5 text-slate-800"
          style={{
            fontFamily: "'Noto Sans Bengali', 'Hind Siliguri', Bangla, sans-serif",
          }}
        >
          <div className="border-l-4 border-[#0693FF] pl-4">
            <h2
              className="text-xl sm:text-2xl font-bold text-[#031662] leading-snug"
              style={{
                fontFamily: "'Noto Sans Bengali', 'Hind Siliguri', Bangla, sans-serif",
                margin: 0,
              }}
            >
              শিরোনামের বাইরে, সীমানার ঊর্ধ্বে।
            </h2>
          </div>

          <div className="space-y-4 text-[16px] sm:text-[17px] leading-[1.85] text-slate-700 text-justify sm:text-left">
            <p>
              NEWSphere একটি স্বাধীন, দ্বিভাষিক ডিজিটাল সংবাদমাধ্যম, যার অঙ্গীকার বাংলা ও ইংরেজিতে বিশ্বাসযোগ্য সাংবাদিকতা, অর্থবহ বিশ্লেষণ এবং বহুমাত্রিক দৃষ্টিভঙ্গি তুলে ধরা। আমরা বিশ্বাস করি, নির্ভরযোগ্য তথ্যপ্রাপ্তি একটি সচেতন ও দায়িত্বশীল সমাজের অন্যতম ভিত্তি। ভাষা কিংবা ভৌগোলিক সীমানা যেন মানুষ এবং তার জীবনকে প্রভাবিত করা ঘটনাবলির মাঝখানে দেয়াল হয়ে না দাঁড়ায়। আমাদের নামেই রয়েছে সেই আকাঙ্ক্ষার প্রতিফলন ; এমন এক ক্ষেত্র , যেখানে সংবাদ, চিন্তা, সংস্কৃতি ও মতামত সীমানা পেরিয়ে একত্র হয়। আশ-পাশের ঘটনা থেকে পৃথিবীর অন্য প্রান্তে নেওয়া সিদ্ধান্ত পর্যন্ত, সবকিছুর পারস্পরিক সম্পর্ক আমরা তুলে ধরতে চাই।
            </p>

            <p>
              স্থানীয় বাস্তবতাকে আন্তর্জাতিক প্রেক্ষাপটে দেখলে বোঝা যায়, দূরের কোনো পরিবর্তনও কীভাবে আমাদের দৈনন্দিন জীবনে প্রভাব ফেলে। আজকের তথ্যজগৎ গুজব, চটকদার শিরোনাম, অতিরঞ্জন ও বিভক্তিমূলক বয়ানে ভারাক্রান্ত। অনেক খবর যাচাই হওয়ার আগেই ছড়িয়ে পড়ে, যা সহজেই ভুলভাবে উপস্থাপিত হয়। এই বাস্তবতায় NEWSphere-এর মূলনীতি অত্যন্ত পরিষ্কার ; সংবাদ মানুষকে জানাবে, প্রভাবিত বা বিভ্রান্ত করবে না। শিরোনামের আড়ালে থাকা গল্পটিই আমরা সামনে আনতে চাই। আমাদের উদ্দেশ্য তথ্য জানানো, নতুন দৃষ্টিভঙ্গি উন্মোচন করা এবং মানুষকে সচেতন ও ক্ষমতায়িত করা।
            </p>

            <p>
              আমাদের কাছে সাংবাদিকতা মানে শুধু কী ঘটেছে তা জানানো নয়। কেন ঘটেছে, কারা প্রভাবিত হচ্ছেন, সামনে কী হতে পারে এবং পুরো বিষয়টি বুঝতে কোন প্রেক্ষাপট জানা দরকার, সেসবও আমরা ব্যাখ্যা করতে চাই। সর্বশেষ খবর, অনুসন্ধানী প্রতিবেদন, সংবাদ বিশ্লেষণ, তথ্যভিত্তিক ব্যাখ্যা, তথ্য যাচাই, মতামত এবং মানুষের বাস্তব অভিজ্ঞতা, সংগ্রাম ও সাফল্যের গল্প থাকবে আমাদের আয়োজনে। বিষয়ের গুরুত্ব বিবেচনায় রেখে ছবি, ভিডিও, অডিও, গ্রাফিক্স ও ইন্টারঅ্যাকটিভ উপস্থাপনার মাধ্যমে জটিল বিষয়কে আমরা সহজ ও আকর্ষণীয় করে তুলতে চাই। বাংলা ও ইংরেজি আমাদের কাছে সমান গুরুত্বপূর্ণ দু’টি সম্পাদকীয় ভাষা। তাই শুধু আক্ষরিক অনুবাদ নয়, প্রতিটি ভাষার পাঠকের জন্য স্বাভাবিক ও বোধগম্য উপস্থাপনাই আমাদের লক্ষ্য; আর উভয় ক্ষেত্রেই অনুসরণ করা হবে একই নৈতিক ও যাচাইয়ের মানদণ্ড।
            </p>

            <p>
              আমাদের কাছে দ্রুততার চেয়ে নির্ভুলতা আগে। প্রতিটি প্রতিবেদনের ভিত্তি হবে যাচাইযোগ্য তথ্য ও নির্ভরযোগ্য সূত্র। প্রমাণহীন কোনো দাবিকে আমরা প্রতিষ্ঠিত সত্য হিসেবে উপস্থাপন করব না। তথ্য ও মতামতের পার্থক্য বজায় রাখা হবে, বিজ্ঞাপন এবং স্পনসরকৃত কনটেন্টও স্পষ্টভাবে চিহ্নিত থাকবে। কোনো ভুল হলে তা স্বীকার করে দ্রুত সংশোধন করতে আমরা অঙ্গীকারবদ্ধ।
            </p>

            <p>
              আস্থা কেবল দাবি করে পাওয়া যায় না; ধারাবাহিক চর্চার মাধ্যমে তা অর্জন করতে হয়। তাই রাজনৈতিক, বাণিজ্যিক, আদর্শিক কিংবা ব্যক্তিগত স্বার্থের অনুচিত প্রভাব থেকে সম্পাদকীয় সিদ্ধান্তকে মুক্ত রাখতে এবং পাঠকের মনোযোগ আকর্ষণের চেয়ে জনস্বার্থকে বড় করে দেখতে আমরা সচেষ্ট। কোনো একটি দৃষ্টিভঙ্গিতে পুরো বাস্তবতা ধরা পড়ে না। সে কারণে তথ্যের মানদণ্ডে আপস না করে আমরা বিভিন্ন সম্প্রদায়, সামাজিক পটভূমি ও পেশার প্রাসঙ্গিক কণ্ঠস্বরকে স্বাগত জানাই।
            </p>

            <p>
              ব্যক্তিগত গোপনীয়তার প্রতি শ্রদ্ধা, ঝুঁকিগ্রস্থ মানুষের সুরক্ষা এবং সংবেদনশীল বিষয়ে সতর্ক প্রতিবেদনও আমাদের দায়িত্বের অংশ। আপনাকে কী ভাবতে হবে তা বলে দেওয়া আমাদের উদ্দেশ্য নয়। বরং আমরা চাই, আপনি প্রচলিত ধারণাকে প্রশ্ন করুন, প্রমাণ বিচার করুন এবং নিজেই সিদ্ধান্তে পৌঁছান।
            </p>

            <p>
              যুগের চাহিদার সাথে মিল রেখে ভবিষ্যতে একটি বহুমাত্রিক গণমাধ্যম প্রতিষ্ঠান হয়ে ওঠার স্বপ্ন দেখি আমরা। প্রযুক্তি আমাদের তথ্য অনুসন্ধান, যাচাই ও প্রচারের সক্ষমতা বাড়াবে, তবে সাংবাদিকতার বিচারবুদ্ধির বিকল্প হবে না। আপনি শিক্ষার্থী, পেশাজীবী, শিক্ষক, গবেষক, উদ্যোক্তা কিংবা বিশ্ব সম্পর্কে কৌতূহলী যে-কেউ হোন, NEWSphere আপনার জন্য। নির্ভরযোগ্য তথ্য, বিস্তৃত দৃষ্টিভঙ্গি ও আরও স্পষ্ট উপলব্ধির এই যাত্রায় আমাদের সঙ্গী হোন। শিরোনামের বাইরে, সীমানার ঊর্ধ্বে- চলুন বিশ্বকে নতুন করে দেখি।
            </p>
          </div>
        </article>

        {/* English Section */}
        <article
          className="bg-white p-4 sm:p-9 border border-slate-200/90 shadow-xs space-y-5 text-slate-800"
          style={{
            fontFamily: "'Plus Jakarta Sans', 'Noto Sans Bengali', sans-serif",
          }}
        >
          <div className="border-l-4 border-[#031662] pl-4">
            <h2
              className="text-xl sm:text-2xl font-bold text-[#031662] leading-snug"
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                margin: 0,
              }}
            >
              Beyond Headlines. Beyond Boundaries.
            </h2>
          </div>

          <div className="space-y-4 text-[15.5px] sm:text-[16.5px] leading-[1.8] text-slate-700 text-justify sm:text-left">
            <p>
              NEWSphere is an independent, bilingual digital news platform committed to credible journalism, meaningful analysis and diverse perspectives in Bangla and English. We believe that access to reliable information is one of the foundations of an aware and responsible society. Neither language nor geography should build a wall between people and the events shaping their lives. Our name reflects that ambition ; a sphere where news, ideas, cultures and opinions cross borders and come together. From happenings in your neighborhood to decisions taken on the other side of the world, we want to show how they are all connected.
            </p>

            <p>
              Viewing local realities in an international context reveals how even distant changes can affect our daily lives. Today’s information landscape is weighed down by rumor, clickbait, exaggeration and divisive narratives. Many stories spread before they have been verified, that are presented inappropriately . Against this backdrop, NEWSphere’s guiding principle is simple ; news should inform people, not manipulate or mislead them. We want to bring forward the story behind the headline. Our purpose is to inform, open up new perspectives and help people become more aware and empowered.
            </p>

            <p>
              For us, journalism means more than reporting what happened. We also want to explain why it happened, who is affected, what may follow and what background is needed to understand the whole picture. Our offerings will include breaking news, investigative reports, news analysis, explainers, fact-checks, opinion and stories of people’s real experiences, struggles and achievements. Through photography, video, audio, graphics and interactive storytelling, we aim to make complex subjects clear and engaging considering the significance of the fact. Bangla and English are equally important editorial languages to us. Instead of translating word for word, we aim to present stories naturally and understandably for readers of each language, following the same ethical and verification standards in both.
            </p>

            <p>
              For us, accuracy comes before speed. Every report will be grounded in verifiable information and reliable sources. We will not present any unproven claim as established truth. Facts will be kept distinct from opinion, and advertisements and sponsored content will be clearly identified. When we make a mistake, we are committed to acknowledging it and correcting it promptly.
            </p>

            <p>
              Trust cannot be won merely by claiming it; it must be earned through consistent practice. We therefore strive to keep editorial decisions free from improper political, commercial, ideological or personal influence, and to value the public interest above the pursuit of attention. No single viewpoint can capture the whole of reality. So, without compromising factual standards, we welcome relevant voices from different communities, social backgrounds and professions.
            </p>

            <p>
              Respecting privacy, protecting vulnerable people and reporting sensitive issues with care are also part of our responsibility. It is not our aim to tell you what to think. Rather, we want you to question assumptions, weigh the evidence and reach your own conclusions.
            </p>

            <p>
              In line with the demands of the modern age, in the near future, we dream of becoming a versatile media organization . Technology will enhance our ability to research, verify and share information, but it will not replace journalistic judgment. Whether you are a student, young professional, teacher, researcher, entrepreneur or anyone curious about the world, NEWSphere is for you. Join us on this journey towards reliable information, broader perspectives and clearer understanding. Beyond headlines, beyond boundaries, let us see the world anew.
            </p>
          </div>
        </article>
      </main>

      <PublicFooter />
    </div>
  );
}
