'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { Play, ChevronLeft, ChevronRight, X } from 'lucide-react';

export interface VideoItem {
  id: string;
  youtubeUrl: string;
  title: string;
  categoryTag?: string;
  description?: string;
  createdAt?: string | Date;
}

interface VideoSectionProps {
  videos?: VideoItem[];
}

const FALLBACK_VIDEOS: VideoItem[] = [
  {
    id: 'kg-1',
    title: 'খুলনার সার্বিক উন্নয়ন ও উপকূলীয় অঞ্চলের বিশেষ সংবাদচিত্র — NEWSphere',
    youtubeUrl: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
  },
  {
    id: 'kg-2',
    title: 'NEWSphere ভিডিও বুলেটিন: রূপসা নদী ও খুলনা শহরের আজকের খবর',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  },
  {
    id: 'kg-3',
    title: 'সুন্দরবন সংরক্ষণ ও পরিবেশগত বিশেষ অনুসন্ধানী প্রতিবেদন',
    youtubeUrl: 'https://www.youtube.com/watch?v=L_LUpnjgPso',
  },
  {
    id: 'kg-4',
    title: 'দক্ষিণাঞ্চলের কৃষি, মৎস্য ও ব্যবসা বাণিজ্যের তাজা খবর',
    youtubeUrl: 'https://www.youtube.com/watch?v=kJQP7kiw5Fk',
  },
  {
    id: 'kg-5',
    title: 'খুলনা শহরের ইতিহাস ও রূপসা নদীর তীরবর্তী বিশেষ ভিডিওচিত্র',
    youtubeUrl: 'https://www.youtube.com/watch?v=5qap5aO4i9A',
  },
];

const getYoutubeId = (url: string) => {
  if (!url) return 'M7lc1UVf-VE';
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : 'M7lc1UVf-VE';
};

export default function VideoSection({ videos = [] }: VideoSectionProps) {
  const displayVideos = (videos && videos.length > 0 ? videos : FALLBACK_VIDEOS).slice(0, 12);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [playingVideo, setPlayingVideo] = useState<VideoItem | null>(null);

  const totalSlides = displayVideos.length;

  const slideTo = useCallback((direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const step = firstCard ? firstCard.offsetWidth + 20 : 420;
    const maxScroll = el.scrollWidth - el.clientWidth;

    if (direction === 'next') {
      if (el.scrollLeft >= maxScroll - 8) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: step, behavior: 'smooth' });
      }
    } else {
      if (el.scrollLeft <= 8) {
        el.scrollTo({ left: maxScroll, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: -step, behavior: 'smooth' });
      }
    }
  }, []);

  const jumpToIndex = (idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const targetCard = el.children[idx] as HTMLElement | undefined;
    if (targetCard) {
      el.scrollTo({ left: targetCard.offsetLeft, behavior: 'smooth' });
      setActiveIndex(idx);
    }
  };

  useEffect(() => {
    if (isPaused || playingVideo !== null || totalSlides <= 1) return;
    const timer = setInterval(() => {
      slideTo('next');
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused, playingVideo, totalSlides, slideTo]);

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    if (!firstCard) return;
    const step = firstCard.offsetWidth + 20;
    const idx = Math.round(el.scrollLeft / step);
    setActiveIndex(Math.min(Math.max(idx, 0), totalSlides - 1));
  };

  return (
    <section
      className="w-full my-6 font-sans bg-white text-[#000000] select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-[1520px] mx-auto px-2.5 sm:px-6 lg:px-8">
        {/* Header Bar with NEWSphere Logo + Channel CTA + Slider Arrows */}
        <div className="flex flex-wrap items-center justify-between border-t-2 border-[#d1d5db] pt-2 pb-1 mb-4 gap-3 w-full">
          <Link
            href="/video-gallery"
            style={{
              fontFamily: "'Bangla', 'Noto Sans Bengali', 'Hind Siliguri', sans-serif",
              fontSize: '32px',
              fontWeight: 500,
              lineHeight: '1.15',
              letterSpacing: '-0.2px',
              textAlign: 'left',
            }}
            className="text-[#000000] inline-flex items-center gap-2 hover:text-[#0693FF] transition-colors"
          >
            <img
              src="/favicon.png"
              alt=""
              aria-hidden="true"
              className="w-7 h-7 object-contain shrink-0 -mt-[2px]"
            />
            <span>ভিডিও</span>
            <span className="text-[#0693FF] font-black text-2xl sm:text-3xl leading-none">&rsaquo;</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <a
              href="https://www.youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap bg-gradient-to-r from-[#031662] to-[#0693FF] hover:from-[#041f82] hover:to-[#007be0] text-white font-bold text-xs sm:text-sm px-3.5 py-1.5 rounded-full transition shadow-xs hover:shadow"
              style={{ fontFamily: 'Bangla, sans-serif' }}
            >
              <Play size={13} className="fill-white shrink-0" />
              <span className="text-[15px] leading-none">ইউটিউব চ্যানেল</span>
            </a>

            {totalSlides > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => slideTo('prev')}
                  aria-label="আগের ভিডিও"
                  className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-[#031662] hover:border-[#031662] text-slate-700 hover:text-white flex items-center justify-center transition cursor-pointer shadow-2xs"
                >
                  <ChevronLeft size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => slideTo('next')}
                  aria-label="পরের ভিডিও"
                  className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-[#0693FF] hover:border-[#0693FF] text-slate-700 hover:text-white flex items-center justify-center transition cursor-pointer shadow-2xs"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Clean Large Cinematic Video Slider (Pure Video Thumbnails, Zero Text Clutter) */}
        <div className="relative group/slider">
          <div
            ref={trackRef}
            onScroll={handleScroll}
            className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar pb-1"
          >
            {displayVideos.map((vid, idx) => {
              const ytId = getYoutubeId(vid.youtubeUrl);
              const thumb = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;

              return (
                <div
                  key={`${vid.id}-${idx}`}
                  onClick={() => setPlayingVideo(vid)}
                  title={vid.title}
                  className="snap-start shrink-0 w-full sm:w-[48%] lg:w-[calc((100%-40px)/3)] group cursor-pointer rounded-none overflow-hidden bg-slate-950 relative aspect-video shadow-sm"
                >
                  <img
                    src={thumb}
                    alt={vid.title}
                    className="w-full h-full object-cover rounded-none group-hover:scale-105 transition-transform duration-500 ease-out block"
                  />

                  {/* Subtle Cinema Vignette */}
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />

                  {/* Sleek Centered Play Button */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#031662]/90 to-[#0693FF]/95 group-hover:scale-110 text-white flex items-center justify-center shadow-xl ring-4 ring-white/30 backdrop-blur-xs transition-all duration-300">
                      <Play size={24} className="ml-0.5 fill-white" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Clean Indicator Dots */}
        {totalSlides > 1 && (
          <div className="flex items-center justify-center gap-1.5 mt-3">
            {displayVideos.map((vid, idx) => (
              <button
                key={`vdot-${vid.id}-${idx}`}
                type="button"
                onClick={() => jumpToIndex(idx)}
                aria-label={`ভিডিও ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  activeIndex === idx ? 'w-6 bg-[#0693FF]' : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Clean Video Player Modal */}
      {playingVideo && (
        <div
          onClick={() => setPlayingVideo(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl bg-[#031662] rounded-2xl overflow-hidden shadow-2xl border border-white/15"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/15 text-white gap-3">
              <h3
                className="text-base sm:text-lg font-bold truncate"
                style={{ fontFamily: 'Bangla, sans-serif' }}
              >
                {playingVideo.title}
              </h3>
              <button
                type="button"
                onClick={() => setPlayingVideo(null)}
                aria-label="বন্ধ করুন"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#0693FF] text-white flex items-center justify-center transition shrink-0 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${getYoutubeId(playingVideo.youtubeUrl)}?autoplay=1&rel=0`}
                title={playingVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
