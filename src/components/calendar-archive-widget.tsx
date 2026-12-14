'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const banglaMonths = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

const weekDaysBn = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র', 'শনি'];

const toBanglaNum = (num: number | string): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return num
    .toString()
    .split('')
    .map((char) => (/\d/.test(char) ? bnDigits[parseInt(char, 10)] : char))
    .join('');
};

interface CalendarArchiveWidgetProps {
  title?: string;
  targetPath?: string;
  availableDates?: string[];
  onSelectDate?: (dateStr: string) => void;
}

function CalendarArchiveWidgetContent({
  title = 'আর্কাইভ',
  targetPath = '/archive',
  onSelectDate,
}: CalendarArchiveWidgetProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dateParam = searchParams?.get('date');

  const [currentYear, setCurrentYear] = useState<number>(2026);
  const [currentMonth, setCurrentMonth] = useState<number>(11);
  const [selectedDay, setSelectedDay] = useState<number>(13);
  const [todayInfo, setTodayInfo] = useState<{ y: number; m: number; d: number } | null>(null);

  const minYear = 2020;

  useEffect(() => {
    const today = new Date();
    setTodayInfo({
      y: today.getFullYear(),
      m: today.getMonth(),
      d: today.getDate(),
    });

    if (dateParam && dateParam.match(/^\d{4}-\d{2}-\d{2}$/)) {
      const [y, m, d] = dateParam.split('-').map(Number);
      setCurrentYear(Math.max(y, minYear));
      setCurrentMonth(m - 1);
      setSelectedDay(d);
      return;
    }

    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const windowDate = urlParams.get('date');
      if (windowDate && windowDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
        const [y, m, d] = windowDate.split('-').map(Number);
        setCurrentYear(Math.max(y, minYear));
        setCurrentMonth(m - 1);
        setSelectedDay(d);
        return;
      }
    }

    setCurrentYear(Math.max(today.getFullYear(), minYear));
    setCurrentMonth(today.getMonth());
    setSelectedDay(today.getDate());
  }, [dateParam]);

  const currentMaxYear = Math.max(new Date().getFullYear(), currentYear);
  const yearCount = Math.max(1, currentMaxYear - minYear + 1);
  const years = Array.from({ length: yearCount }, (_, i) => minYear + i);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      if (currentYear > minYear) {
        setCurrentMonth(11);
        setCurrentYear((prev) => prev - 1);
      }
    } else {
      setCurrentMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((prev) => prev + 1);
    } else {
      setCurrentMonth((prev) => prev + 1);
    }
  };

  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const daysInCurrentMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

  const safeSelectedDay = Math.min(selectedDay, daysInCurrentMonth);

  const days: { day: number; isCurrentMonth: boolean }[] = [];

  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    days.push({ day: daysInPrevMonth - i, isCurrentMonth: false });
  }
  for (let d = 1; d <= daysInCurrentMonth; d++) {
    days.push({ day: d, isCurrentMonth: true });
  }
  const remainingCells = (7 - (days.length % 7)) % 7;
  for (let n = 1; n <= remainingCells; n++) {
    days.push({ day: n, isCurrentMonth: false });
  }

  const navigateToDate = (dayNum: number) => {
    const monthFormatted = String(currentMonth + 1).padStart(2, '0');
    const dayFormatted = String(dayNum).padStart(2, '0');
    const dateStr = `${currentYear}-${monthFormatted}-${dayFormatted}`;
    if (onSelectDate) onSelectDate(dateStr);
    router.push(`${targetPath}?date=${dateStr}`);
  };

  return (
    <section className="w-full bg-white rounded-none border border-slate-200/90 shadow-2xs overflow-hidden select-none font-sans">
      {/* Slim High-Contrast Centered Logo-Color Header */}
      <div className="bg-gradient-to-r from-[#031662] via-[#043096] to-[#0565d6] px-3 py-1.5 flex items-center justify-center">
        <div
          className="text-white text-center antialiased"
          style={{
            fontFamily: 'Bangla, sans-serif',
            fontSize: '24px',
            fontWeight: 400,
            lineHeight: '26px',
            letterSpacing: '0px',
            margin: 0,
          }}
        >
          {title}
        </div>
      </div>

      {/* Tight Calendar Body */}
      <div className="p-2.5 space-y-2">
        {/* Month & Year Controls */}
        <div className="flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="w-7 h-7 rounded-lg border border-slate-200 hover:border-[#0a1540] hover:bg-[#0a1540] text-slate-600 hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
            aria-label="Previous Month"
          >
            <ChevronLeft size={15} />
          </button>

          <div className="grid grid-cols-2 gap-1 flex-1">
            <select
              value={currentMonth}
              onChange={(e) => setCurrentMonth(Number(e.target.value))}
              aria-label="মাস নির্বাচন করুন"
              className="w-full bg-slate-100 hover:bg-slate-200/70 rounded-md px-1.5 py-1 text-[17px] font-normal text-[#031662] outline-none cursor-pointer text-center transition"
              style={{ fontFamily: 'Bangla, sans-serif' }}
            >
              {banglaMonths.map((month, index) => (
                <option key={month} value={index}>
                  {month}
                </option>
              ))}
            </select>

            <select
              value={currentYear}
              onChange={(e) => setCurrentYear(Number(e.target.value))}
              aria-label="বছর নির্বাচন করুন"
              className="w-full bg-slate-100 hover:bg-slate-200/70 rounded-md px-1.5 py-1 text-[17px] font-normal text-[#031662] outline-none cursor-pointer text-center transition"
              style={{ fontFamily: 'Bangla, sans-serif' }}
            >
              {years.map((yr) => (
                <option key={yr} value={yr}>
                  {toBanglaNum(yr)}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleNextMonth}
            className="w-7 h-7 rounded-lg border border-slate-200 hover:border-[#0a1540] hover:bg-[#0a1540] text-slate-600 hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
            aria-label="Next Month"
          >
            <ChevronRight size={15} />
          </button>
        </div>

        {/* Compact Calendar Grid */}
        <div className="rounded-lg bg-slate-50/70 border border-slate-200/70 p-1.5">
          <div className="grid grid-cols-7 text-center mb-1 pb-1 border-b border-slate-200/70">
            {weekDaysBn.map((day, idx) => (
              <div
                key={day}
                className={`text-[15px] font-normal leading-none ${
                  idx === 5 ? 'text-[#e60023]' : 'text-slate-600'
                }`}
                style={{ fontFamily: 'Bangla, sans-serif' }}
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5 text-center">
            {days.map((item, idx) => {
              if (!item.isCurrentMonth) {
                return (
                  <div
                    key={idx}
                    className="h-7 flex items-center justify-center text-[16px] text-slate-300 pointer-events-none"
                    style={{ fontFamily: 'Bangla, sans-serif' }}
                  >
                    {toBanglaNum(item.day)}
                  </div>
                );
              }

              const isSelected = safeSelectedDay === item.day;
              const isToday =
                todayInfo !== null &&
                todayInfo.y === currentYear &&
                todayInfo.m === currentMonth &&
                todayInfo.d === item.day;
              const isFriday = idx % 7 === 5;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSelectedDay(item.day);
                    navigateToDate(item.day);
                  }}
                  className={`h-7 rounded-md text-[17px] flex items-center justify-center transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#031662] text-white font-normal shadow-2xs'
                      : isToday
                        ? 'bg-red-50 text-[#e60023] font-normal ring-1 ring-[#e60023]/50 hover:bg-[#e60023] hover:text-white'
                        : isFriday
                          ? 'text-[#e60023]/90 font-normal hover:bg-red-50'
                          : 'text-slate-800 font-normal hover:bg-white hover:text-[#031662]'
                  }`}
                  style={{ fontFamily: 'Bangla, sans-serif' }}
                >
                  {toBanglaNum(item.day)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Search CTA with Wave-Animated "খুঁজুন" (No Magnify Icon) */}
        <button
          type="button"
          onClick={() => navigateToDate(safeSelectedDay)}
          className="group relative overflow-hidden w-full bg-gradient-to-r from-[#031662] via-[#043096] to-[#0565d6] hover:from-[#041f82] hover:to-[#0675e3] text-white h-10 px-3 rounded-none transition-all duration-200 cursor-pointer flex items-center justify-center"
        >
          {/* Flowing Wave Light Sweep */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-[-20deg] animate-wave-sweep"
          />

          <span
            className="relative z-10 inline-flex items-center justify-center leading-none pt-[3px]"
            style={{
              fontFamily: 'Bangla, sans-serif',
              fontSize: '22px',
              fontWeight: 400,
              letterSpacing: '0px',
            }}
            aria-label="খুঁজুন"
          >
            {['খুঁ', 'জু', 'ন'].map((char, i) => (
              <span
                key={char}
                className="animate-bn-wave"
                style={{ animationDelay: `${i * 0.18}s` }}
              >
                {char}
              </span>
            ))}
          </span>
        </button>
      </div>
    </section>
  );
}

export default function CalendarArchiveWidget(props: CalendarArchiveWidgetProps) {
  return (
    <Suspense
      fallback={
        <div className="bg-white border border-slate-200 rounded-none p-3 h-56 animate-pulse shrink-0" />
      }
    >
      <CalendarArchiveWidgetContent {...props} />
    </Suspense>
  );
}
