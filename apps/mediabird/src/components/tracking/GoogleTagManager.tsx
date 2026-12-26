'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { FrontendGtmConfig, pushToDataLayer } from '@/lib/gtm';

interface GoogleTagManagerTrackerProps {
  config: FrontendGtmConfig;
}

/**
 * Client-side enhanced DataLayer tracker for Next.js App Router:
 * - SPA virtual page views (virtual_page_view)
 * - Scroll depth milestones (25%, 50%, 75%, 90%)
 * - Engaged article reading time (30s, 60s, 120s)
 * - Outbound & Amazon affiliate click events
 * - Ad slot click attribution
 * - Site search queries
 */
export function GoogleTagManagerTracker({ config }: GoogleTagManagerTrackerProps) {
  const pathname = usePathname() || '/';
  const searchParams = useSearchParams();
  const scrollFiredRef = useRef<Set<number>>(new Set());
  const readTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const dl = config.dataLayerName || 'dataLayer';
  const debug = Boolean(config.debugMode);
  const events = config.enhancedEvents;

  const isExcluded = (config.excludePaths || []).some((prefix) =>
    prefix && pathname.startsWith(prefix)
  );

  // 1. Virtual page view & search query tracking
  useEffect(() => {
    if (isExcluded) return;
    const searchStr = searchParams?.toString();
    const fullPath = searchStr ? `${pathname}?${searchStr}` : pathname;

    if (events.spaPageViews) {
      pushToDataLayer(
        'virtual_page_view',
        {
          page_path: fullPath,
          page_title: typeof document !== 'undefined' ? document.title : '',
          page_location: typeof window !== 'undefined' ? window.location.href : '',
          page_referrer: typeof document !== 'undefined' ? document.referrer : '',
        },
        dl,
        debug
      );
    }

    if (events.searchQueries && pathname === '/search') {
      const q = searchParams?.get('q');
      if (q) {
        pushToDataLayer('site_search', { search_term: q }, dl, debug);
      }
    }
  }, [pathname, searchParams, isExcluded, events.spaPageViews, events.searchQueries, dl, debug]);

  // 2. Scroll depth tracking (25, 50, 75, 90%)
  useEffect(() => {
    if (isExcluded || !events.scrollDepth) return;
    scrollFiredRef.current = new Set();

    const thresholds = [25, 50, 75, 90];
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const pct = Math.min(100, Math.round((window.scrollY / scrollable) * 100));

      for (const t of thresholds) {
        if (pct >= t && !scrollFiredRef.current.has(t)) {
          scrollFiredRef.current.add(t);
          pushToDataLayer(
            'scroll_depth',
            { percent_scrolled: t, page_path: pathname },
            dl,
            debug
          );
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname, isExcluded, events.scrollDepth, dl, debug]);

  // 3. Article engaged read time milestones (30s, 60s, 120s)
  useEffect(() => {
    readTimersRef.current.forEach(clearTimeout);
    readTimersRef.current = [];
    if (isExcluded || !events.articleReadTime || pathname === '/') return;

    [30, 60, 120].forEach((sec) => {
      const t = setTimeout(() => {
        if (document.visibilityState === 'visible') {
          pushToDataLayer(
            'article_read_milestone',
            { seconds_engaged: sec, page_path: pathname },
            dl,
            debug
          );
        }
      }, sec * 1000);
      readTimersRef.current.push(t);
    });

    return () => {
      readTimersRef.current.forEach(clearTimeout);
      readTimersRef.current = [];
    };
  }, [pathname, isExcluded, events.articleReadTime, dl, debug]);

  // 4. Outbound links, Amazon affiliate clicks & ad slot click tracking
  useEffect(() => {
    if (isExcluded || (!events.outboundLinks && !events.adInteractions)) return;

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (events.adInteractions) {
        const adEl = target.closest('[data-ad-placement]') as HTMLElement | null;
        if (adEl) {
          pushToDataLayer(
            'ad_interaction',
            {
              placement_key: adEl.getAttribute('data-ad-placement') || 'unknown',
              page_path: pathname,
            },
            dl,
            debug
          );
        }
      }

      if (events.outboundLinks) {
        const anchor = target.closest('a[href]') as HTMLAnchorElement | null;
        if (!anchor) return;
        const href = anchor.getAttribute('href') || '';
        if (!/^https?:\/\//i.test(href)) return;

        try {
          const parsed = new URL(href);
          if (parsed.hostname === window.location.hostname) return;
          const isAffiliate =
            /(^|\.)amazon\.[a-z.]+$/i.test(parsed.hostname) ||
            /(^|\.)amzn\.(to|in|eu|asia)$/i.test(parsed.hostname) ||
            (anchor.getAttribute('rel') || '').includes('sponsored');

          pushToDataLayer(
            isAffiliate ? 'affiliate_click' : 'outbound_click',
            {
              link_url: href,
              link_domain: parsed.hostname,
              link_text: (anchor.textContent || '').trim().slice(0, 80),
              is_affiliate: isAffiliate,
              page_path: pathname,
            },
            dl,
            debug
          );
        } catch {
          // ignore invalid URLs
        }
      }
    };

    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [pathname, isExcluded, events.outboundLinks, events.adInteractions, dl, debug]);

  return null;
}
