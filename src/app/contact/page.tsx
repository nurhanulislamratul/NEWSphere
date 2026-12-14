import PublicHeader from '@/components/public-header';
import PublicFooter from '@/components/public-footer';
import { Mail, Phone, MapPin } from 'lucide-react';

export const metadata = {
  title: 'যোগাযোগ | Contact Us — NEWSphere',
};

export default function ContactPage() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <PublicHeader />
      <main className="flex-grow w-full max-w-4xl mx-auto px-2.5 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="border-b-2 border-[#d1d5db] pb-2 flex items-center gap-2.5">
          <img
            src="/favicon.png"
            alt=""
            aria-hidden="true"
            className="w-6 h-6 sm:w-7 sm:h-7 object-contain shrink-0"
          />
          <h1
            className="text-[24px] sm:text-[30px] font-bold text-[#031662] leading-tight"
            style={{ margin: 0 }}
          >
            যোগাযোগ (Contact Us)
          </h1>
        </div>

        <div
          className="bg-white p-5 sm:p-9 border border-slate-200/90 shadow-xs space-y-6 text-slate-700"
          style={{
            fontFamily: "'Noto Sans Bengali', 'Hind Siliguri', Bangla, sans-serif",
          }}
        >
          <p className="text-[17px] sm:text-[19px] leading-relaxed">
            NEWSphere-এর বার্তা বিভাগ বা বিজ্ঞাপন সংক্রান্ত যেকোনো প্রয়োজনে যোগাযোগ করুন:
          </p>

          <div className="space-y-5">
            <div className="flex items-start gap-3.5">
              <MapPin className="text-[#0693FF] shrink-0 mt-1" size={22} />
              <div>
                <p className="font-bold text-[18px] sm:text-[19px] text-[#031662]">প্রধান কার্যালয়</p>
                <p className="text-[16px] sm:text-[17px] text-slate-600 mt-0.5">
                  House 555, Muzgunni Mahasarak, Muzgunni Residential Area, Khulna-9000.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Phone className="text-[#0693FF] shrink-0 mt-1" size={22} />
              <div>
                <p className="font-bold text-[18px] sm:text-[19px] text-[#031662]">ফোন নম্বর</p>
                <p className="text-[16px] sm:text-[17px] text-slate-600 mt-0.5">01794744579</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Mail className="text-[#0693FF] shrink-0 mt-1" size={22} />
              <div>
                <p className="font-bold text-[18px] sm:text-[19px] text-[#031662]">ইমেইল ঠিকানা</p>
                <p className="text-[16px] sm:text-[17px] text-slate-600 mt-0.5">newspherebd24@gmail.com</p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
