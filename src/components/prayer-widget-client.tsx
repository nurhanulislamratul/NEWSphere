'use client';

import { useState, useEffect } from 'react';

interface Timings {
  fajr: string;
  sunrise: string;
  zohr: string;
  asr: string;
  magrib: string;
  esha: string;
}

interface PrayerWidgetClientProps {
  timings: Timings;
  hijriDate?: string;
  gregorianDate?: string;
}

const toBengaliNumber = (numStr: string) => {
  const bnNums: Record<string, string> = {
    '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪',
    '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯'
  };
  return numStr.replace(/[0-9]/g, (w) => bnNums[w] || w);
};

const toEnglishNumber = (numStr: string) => {
  const bnNums: Record<string, string> = {
    '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
    '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9'
  };
  return numStr.replace(/[০-৯]/g, (w) => bnNums[w] || w);
};

export default function PrayerWidgetClient({ timings: initialTimings }: PrayerWidgetClientProps) {
  const [timings] = useState<Timings>(initialTimings);

  useEffect(() => {
    // Timings are pre-loaded server-side cleanly from database/Live BD API
  }, []);

  const parseTo12hBengali = (val: string, name: string) => {
    if (!val) return '--:--';
    let cleanVal = toEnglishNumber(val).trim();
    const isPm = cleanVal.toLowerCase().includes('pm');
    const isAm = cleanVal.toLowerCase().includes('am');
    cleanVal = cleanVal.replace(/(am|pm)/i, '').trim();

    const [hStr, mStr] = cleanVal.split(':');
    let h = parseInt(hStr, 10);
    const m = mStr || '00';

    if (isNaN(h)) return val;

    if (isPm && h < 12) h += 12;
    if (isAm && h === 12) h = 0;

    if (!isPm && !isAm) {
      if (name === 'zohr' && h < 12) h += 12;
      if (name === 'asr' && h < 12) h += 12;
      if (name === 'magrib' && h < 12) h += 12;
      if (name === 'esha' && h < 12) h += 12;
    }

    if (h > 12) h -= 12;
    if (h === 0) h = 12;

    return `${toBengaliNumber(h.toString())}:${toBengaliNumber(m)}`;
  };

  const list = [
    { name: 'ফজর', time: parseTo12hBengali(timings.fajr, 'fajr') },
    { name: 'সূর্যোদয়', time: parseTo12hBengali(timings.sunrise, 'sunrise') },
    { name: 'যোহর', time: parseTo12hBengali(timings.zohr, 'zohr') },
    { name: 'আছর', time: parseTo12hBengali(timings.asr, 'asr') },
    { name: 'মাগরিব', time: parseTo12hBengali(timings.magrib, 'magrib') },
    { name: 'এশা', time: parseTo12hBengali(timings.esha, 'esha') },
  ];

  return (
    <section className="w-full bg-white rounded-none border border-slate-200/90 shadow-2xs overflow-hidden select-none font-sans">
      {/* Slim High-Contrast Centered Header with NEWSphere Logo Colors */}
      <div className="bg-gradient-to-r from-[#031662] via-[#043096] to-[#0565d6] text-white px-3 py-1.5 flex items-center justify-center">
        <div
          className="text-center text-white antialiased"
          style={{
            fontFamily: 'Bangla, sans-serif',
            fontSize: '22px',
            fontWeight: 400,
            lineHeight: '24px',
            letterSpacing: '0px',
            margin: 0,
          }}
        >
          নামাজের সময়সূচি
        </div>
      </div>

      {/* Compact Prayer Time Rows in NEWSphere Logo Palette */}
      <div className="bg-white p-2.5 space-y-1.5">
        {list.map((item) => (
          <div key={item.name} className="flex items-center justify-between gap-2">
            {/* Left Name Pill */}
            <div
              className="bg-[#031662]/[0.05] border border-[#031662]/10 text-[#031662] font-bold text-[16px] py-1 px-2 flex-1 rounded-lg text-center leading-tight"
              style={{ fontFamily: 'Bangla, sans-serif' }}
            >
              {item.name}
            </div>

            {/* Right Time Pill */}
            <div
              className="bg-[#0693FF]/10 border border-[#0693FF]/25 text-[#0068cc] font-bold text-[16px] py-1 px-2 flex-1 rounded-lg text-center leading-tight"
              style={{ fontFamily: 'Bangla, sans-serif' }}
            >
              {item.time}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
