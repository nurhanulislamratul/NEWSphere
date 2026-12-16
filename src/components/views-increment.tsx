'use client';

import { useEffect } from 'react';

interface ViewsIncrementProps {
  newsId: string;
}

export default function ViewsIncrement({ newsId }: ViewsIncrementProps) {
  useEffect(() => {
    if (!newsId) return;
    const storageKey = `ns_viewed_${newsId}`;
    try {
      if (typeof window !== 'undefined' && sessionStorage.getItem(storageKey)) {
        return; // Already counted once this session — avoids redundant MongoDB writes
      }
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(storageKey, '1');
      }
    } catch {
      // Ignore storage restrictions
    }

    const incrementViews = async () => {
      try {
        await fetch(`/api/news/${newsId}/views`, { method: 'POST' }).catch(() => {});
      } catch {
        // Silent background view tracking error handle
      }
    };
    incrementViews();
  }, [newsId]);

  return null;
}
