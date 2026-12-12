'use client';

import React, { useState, useEffect } from 'react';

export function normalizeImgUrl(url?: string | null, fallback = '/default-news.jpg'): string {
  if (!url || typeof url !== 'string' || !url.trim()) return fallback;
  let clean = url.trim();

  // Ensure relative local paths start with /
  if (!clean.startsWith('http://') && !clean.startsWith('https://') && !clean.startsWith('data:') && !clean.startsWith('/')) {
    clean = '/' + clean;
  }

  // Convert /uploads/ paths to jsDelivr GitHub CDN URL if NEXT_PUBLIC_GITHUB_CDN_URL is configured
  const githubCdnBase = process.env.NEXT_PUBLIC_GITHUB_CDN_URL;
  if (githubCdnBase && clean.startsWith('/uploads/')) {
    clean = `${githubCdnBase.replace(/\/$/, '')}${clean}`;
  }

  return clean;
}

interface SafeImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string | null;
  fallbackSrc?: string;
}

export default function SafeImage({
  src,
  fallbackSrc = '/default-news.jpg',
  alt = '',
  className = '',
  ...props
}: SafeImageProps) {
  const initial = normalizeImgUrl(src, fallbackSrc);
  const [imgSrc, setImgSrc] = useState<string>(initial);
  const [triedLive, setTriedLive] = useState<boolean>(false);

  useEffect(() => {
    setImgSrc(normalizeImgUrl(src, fallbackSrc));
    setTriedLive(false);
  }, [src, fallbackSrc]);

  const handleError = () => {
    if (!triedLive && imgSrc && imgSrc.startsWith('/uploads/')) {
      setTriedLive(true);
      setImgSrc(`https://khulnagazette.com/wp-content${imgSrc}`);
    } else if (imgSrc !== fallbackSrc) {
      setImgSrc(fallbackSrc);
    }
  };

  return (
    <img
      loading={props.loading || 'lazy'}
      decoding={props.decoding || 'async'}
      {...props}
      src={imgSrc || fallbackSrc}
      alt={alt}
      className={className}
      onError={handleError}
    />
  );
}
