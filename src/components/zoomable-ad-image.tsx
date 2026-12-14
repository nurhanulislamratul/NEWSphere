'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface ZoomableAdImageProps {
  src: string;
  alt: string;
  targetUrl?: string | null;
  wrapperClassName?: string;
  imgClassName?: string;
  onAdClick?: () => void;
}

export default function ZoomableAdImage({
  src,
  alt,
  targetUrl,
  wrapperClassName = 'w-full overflow-hidden rounded-none border border-slate-200/90 bg-white',
  imgClassName = 'w-full h-auto block',
  onAdClick,
}: ZoomableAdImageProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [isWideBanner, setIsWideBanner] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const hasValidTarget = Boolean(targetUrl && targetUrl.trim() !== '' && targetUrl.trim() !== '#');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const openMobileZoom = (e: React.MouseEvent) => {
    const isMobileView = typeof window !== 'undefined' && window.innerWidth < 1024;
    if (isMobileView) {
      e.preventDefault();
      e.stopPropagation();
      onAdClick?.();
      setIsOpen(true);
    } else {
      onAdClick?.();
    }
  };

  const handleModalImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.naturalWidth && img.naturalHeight) {
      const ratio = img.naturalWidth / img.naturalHeight;
      if (ratio > 3.2) {
        setIsWideBanner(true);
        setZoom(2.2);
      } else {
        setIsWideBanner(false);
        setZoom(1);
      }
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setZoom(1);
  };

  const handleZoomIn = () => setZoom((z) => Math.min(3.5, Number((z + 0.5).toFixed(1))));
  const handleZoomOut = () => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))));
  const handleToggleTapZoom = () => {
    if (isWideBanner) {
      setZoom((z) => (z > 1.2 ? 1 : 2.2));
    } else {
      setZoom((z) => (z > 1.1 ? 1 : 1.8));
    }
  };

  const content = (
    <img
      src={src}
      alt={alt}
      className={imgClassName}
    />
  );

  return (
    <>
      <div className={wrapperClassName}>
        {hasValidTarget ? (
          <a
            href={targetUrl as string}
            target="_blank"
            rel="noopener noreferrer"
            onClick={openMobileZoom}
            className="block w-full h-full cursor-zoom-in lg:cursor-pointer"
          >
            {content}
          </a>
        ) : (
          <div
            role="button"
            tabIndex={0}
            aria-label={`${alt} বড় করে দেখুন`}
            onClick={openMobileZoom}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                  setIsOpen(true);
                }
              }
            }}
            className="block w-full h-full cursor-zoom-in lg:cursor-default active:opacity-95 transition-opacity"
          >
            {content}
          </div>
        )}
      </div>

      {mounted && isOpen && createPortal(
        <div
          className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-sm flex flex-col justify-between animate-ad-backdrop"
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-label={alt}
        >
          {/* Top Controls Bar */}
          <div
            className="flex items-center justify-between px-3 py-2.5 bg-black/70 border-b border-white/10 text-white shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-xs font-semibold tracking-wide text-white/90 bg-[#031662] px-2.5 py-1 border border-[#0693FF]/40">
              বিজ্ঞাপন
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoom <= 1}
                aria-label="জুম কমান"
                className="w-8 h-8 flex items-center justify-center bg-white/10 hover:bg-white/20 disabled:opacity-35 text-white text-lg font-bold border border-white/15 transition"
              >
                −
              </button>
              <span className="text-xs font-semibold min-w-[42px] text-center text-white/90">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoom >= 3.5}
                aria-label="জুম বাড়ান"
                className="w-8 h-8 flex items-center justify-center bg-white/10 hover:bg-white/20 disabled:opacity-35 text-white text-lg font-bold border border-white/15 transition"
              >
                +
              </button>
              <button
                type="button"
                onClick={handleClose}
                aria-label="বন্ধ করুন"
                className="w-8 h-8 ml-1 flex items-center justify-center bg-white text-slate-900 hover:bg-slate-200 text-lg font-bold transition"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Zoomable Ad Viewport */}
          <div
            ref={scrollRef}
            className="flex-1 w-full overflow-auto flex items-center px-3 py-6"
            onClick={handleClose}
          >
            <div
              className={`${zoom <= 1 ? 'mx-auto' : ''} my-auto animate-ad-zoom-in transition-[width] duration-200 ease-out shrink-0`}
              style={{ width: `${Math.round(zoom * 100)}%` }}
              onClick={(e) => {
                e.stopPropagation();
                handleToggleTapZoom();
              }}
            >
              <img
                src={src}
                alt={alt}
                onLoad={handleModalImageLoad}
                className="w-full h-auto block bg-white shadow-2xl border border-white/20 select-none"
              />
            </div>
          </div>

          {/* Bottom Bar */}
          <div
            className="px-3 py-3 bg-black/70 border-t border-white/10 flex flex-col items-center gap-2 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[11px] text-white/75 text-center m-0">
              {zoom > 1
                ? 'ডানে-বামে স্লাইড করে দেখুন • ছবিতে ট্যাপ করে জুম পরিবর্তন করুন'
                : 'ছবিতে ট্যাপ করে আরও বড় করে দেখুন'}
            </p>
            {hasValidTarget && (
              <a
                href={targetUrl as string}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#031662] to-[#0565d6] text-white text-xs font-semibold px-4 py-1.5 border border-[#0693FF]/40"
              >
                <span>বিস্তারিত দেখুন</span>
                <span>↗</span>
              </a>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
