'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Silently checks a lightweight 20-byte CDN-cached version endpoint every 10 seconds.
 * If new news, edits, deletions, reorders, or breaking news are published,
 * triggers Next.js soft `router.refresh()` in the background with zero page reload,
 * zero flicker, and zero scroll jump.
 */
export default function SilentAutoRefresh({ intervalMs = 10000 }: { intervalMs?: number }) {
  const router = useRouter();
  const lastVersionRef = useRef<string | null>(null);
  const inFlightRef = useRef(false);

  useEffect(() => {
    let active = true;

    const checkForUpdates = async () => {
      if (!active || inFlightRef.current) return;
      if (typeof document !== 'undefined' && document.hidden) return;

      // Avoid interrupting if user is typing in a search box / form input
      const activeEl = typeof document !== 'undefined' ? document.activeElement : null;
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          (activeEl as HTMLElement).isContentEditable)
      ) {
        return;
      }

      inFlightRef.current = true;
      try {
        const res = await fetch('/api/public/version', { cache: 'no-cache' });
        if (!res.ok) return;
        const data = await res.json();
        const nextVersion = typeof data?.v === 'string' ? data.v : null;
        if (!nextVersion) return;

        if (lastVersionRef.current === null) {
          lastVersionRef.current = nextVersion;
        } else if (lastVersionRef.current !== nextVersion) {
          lastVersionRef.current = nextVersion;
          router.refresh();
        }
      } catch {
        // Silent background check — never disturb reader
      } finally {
        inFlightRef.current = false;
      }
    };

    // Establish initial version baseline immediately, then poll silently every 10s
    checkForUpdates();
    const timer = setInterval(checkForUpdates, intervalMs);

    // Also check immediately when reader returns to this browser tab
    const handleVisibility = () => {
      if (typeof document !== 'undefined' && !document.hidden) {
        checkForUpdates();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [router, intervalMs]);

  return null;
}
