'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  ClientAdsResponse,
  doesViewportMatchDevice,
  resolveAdSpec,
} from '@/lib/ad-helpers';
import { ExecutableAdHtml } from './ExecutableAdHtml';

interface AdUnitProps {
  placementKey?: string;
  slotId?: string;
  format?: 'auto' | 'fluid' | 'rectangle' | 'horizontal';
  className?: string;
  /** Optional outer card/wrapper styling that disappears cleanly whenever the ad collapses or is empty. */
  cardClassName?: string;
  label?: string;
  minHeight?: string;
  width?: number | string;
  height?: number | string;
}

// Shared client-side fetch cache (5s TTL) so multiple <AdUnit /> instances share 1 request
// while still reflecting admin placement changes almost immediately on navigation/reload.
let clientAdsCache: { data: ClientAdsResponse; ts: number } | null = null;
let clientAdsPromise: Promise<ClientAdsResponse | null> | null = null;

export function fetchClientAdsConfig(forceRefresh = false): Promise<ClientAdsResponse | null> {
  if (!forceRefresh && clientAdsCache && Date.now() - clientAdsCache.ts < 5_000) {
    return Promise.resolve(clientAdsCache.data);
  }
  if (!clientAdsPromise || forceRefresh) {
    clientAdsPromise = fetch('/api/v1/ads', {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) clientAdsCache = { data, ts: Date.now() };
        return data;
      })
      .catch(() => null)
      .finally(() => {
        clientAdsPromise = null;
      });
  }
  return clientAdsPromise;
}

export function trackAdEvent(payload: {
  placementKey: string;
  unitId?: string;
  eventType: 'impression' | 'click';
  pagePath: string;
}) {
  if (typeof window === 'undefined') return;
  const deviceType = window.innerWidth < 768 ? 'mobile' : 'desktop';
  const body = JSON.stringify({
    action: 'track',
    ...payload,
    deviceType,
  });

  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      navigator.sendBeacon('/api/v1/ads', blob);
    } else {
      fetch('/api/v1/ads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Non-fatal
  }
}

export function AdUnit({
  placementKey,
  slotId,
  format = 'auto',
  className = '',
  cardClassName = '',
  label = 'Advertisement',
  minHeight = '90px',
  width,
  height,
}: AdUnitProps) {
  const pathname = usePathname() || '/';
  const [adsData, setAdsData] = useState<ClientAdsResponse | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [viewportWidth, setViewportWidth] = useState<number>(0);
  const [parentWidth, setParentWidth] = useState<number>(0);
  const adRef = useRef<HTMLDivElement>(null);
  const insRef = useRef<HTMLModElement>(null);
  const pushedKeyRef = useRef<string | null>(null);
  const trackedKeyRef = useRef<string | null>(null);
  const [unfilled, setUnfilled] = useState(false);

  // Track viewport width so non-matching devices never mount hidden `<ins>` elements
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const update = () => setViewportWidth(window.innerWidth);
    update();
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    setUnfilled(false);
  }, [pathname, placementKey, slotId]);

  useEffect(() => {
    let active = true;
    fetchClientAdsConfig().then((data) => {
      if (!active) return;
      if (data) setAdsData(data);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [pathname]);

  const resolved = useMemo(
    () =>
      resolveAdSpec({
        adsData,
        placementKey,
        slotIdProp: slotId,
        pathname,
        defaultHomeAllowed: true,
        fallbackLabel: label,
      }),
    [adsData, placementKey, slotId, pathname, label]
  );

  const deviceMatches =
    viewportWidth > 0 &&
    doesViewportMatchDevice(
      viewportWidth,
      resolved.placement?.devices,
      resolved.linkedUnit?.deviceTargeting
    );

  const shouldRender =
    loaded && deviceMatches && resolved.isAllowed && resolved.renderMode !== 'none';
  const baseInstanceKey = `${resolved.publisherId}_${resolved.effectiveSlotId}_${resolved.unitId || 'none'}_${pathname}`;

  // Measure rendered container width so fixed ads wider than their column (e.g. 970px in a 640px article column)
  // gracefully adapt to responsive sizing instead of getting clipped/rejected by AdSense.
  useEffect(() => {
    if (!shouldRender) return;
    const el = adRef.current;
    if (!el) return;

    const measure = () => {
      const parent = el.parentElement;
      const w = el.clientWidth || parent?.clientWidth || 0;
      if (w > 0) setParentWidth(w);
    };
    measure();

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el.parentElement || el);
    return () => ro.disconnect();
  }, [shouldRender, baseInstanceKey]);

  const effectiveWidth = resolved.fixedWidth ?? width;
  const effectiveHeight = resolved.fixedHeight ?? height;
  const numericFixedWidth =
    typeof resolved.fixedWidth === 'number'
      ? resolved.fixedWidth
      : typeof width === 'number'
      ? width
      : undefined;

  // Wait until parentWidth is known before locking a fixed pixel width > 0
  const widthReady = !numericFixedWidth || parentWidth > 0;
  const fitsContainer = !numericFixedWidth || parentWidth + 4 >= numericFixedWidth;
  const isFixedDimension = Boolean(
    widthReady &&
      fitsContainer &&
      effectiveWidth &&
      effectiveHeight &&
      (resolved.fixedWidth || !resolved.fullWidthResponsive)
  );
  const renderInstanceKey = `${baseInstanceKey}_${isFixedDimension ? 'fixed' : 'fluid'}`;

  // Push AdSense slot safely once `<ins>` is mounted, visible, measured, and fits container width
  useEffect(() => {
    if (!shouldRender || !widthReady || resolved.renderMode !== 'adsense' || !resolved.effectiveSlotId) return;
    if (typeof window === 'undefined') return;
    if (pushedKeyRef.current === renderInstanceKey) return;

    let cancelled = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let observer: ResizeObserver | null = null;

    const tryPush = () => {
      if (cancelled || pushedKeyRef.current === renderInstanceKey) return;
      const insEl = insRef.current;
      if (!insEl) {
        if (attempts < 15) {
          attempts += 1;
          timer = setTimeout(tryPush, 300);
        }
        return;
      }

      // Guard against duplicate pushes across React StrictMode / client transitions
      if (
        insEl.getAttribute('data-adsbygoogle-status') === 'done' ||
        insEl.getAttribute('data-ad-pushed') === '1'
      ) {
        pushedKeyRef.current = renderInstanceKey;
        return;
      }

      const availableWidth = insEl.offsetWidth || insEl.parentElement?.offsetWidth || 0;
      if (availableWidth === 0) {
        if (typeof ResizeObserver !== 'undefined' && !observer) {
          observer = new ResizeObserver(() => {
            if ((insEl.offsetWidth || insEl.parentElement?.offsetWidth || 0) > 0) {
              observer?.disconnect();
              observer = null;
              tryPush();
            }
          });
          observer.observe(insEl.parentElement || insEl);
        }
        if (attempts < 10) {
          attempts += 1;
          timer = setTimeout(tryPush, 350);
        }
        return;
      }

      try {
        insEl.setAttribute('data-ad-pushed', '1');
        const w = window as any;
        w.adsbygoogle = w.adsbygoogle || [];
        w.adsbygoogle.push({});
        pushedKeyRef.current = renderInstanceKey;
      } catch (err) {
        insEl.removeAttribute('data-ad-pushed');
        console.warn('[AdUnit] adsbygoogle.push error for', placementKey, err);
        attempts += 1;
        if (attempts < 10) {
          timer = setTimeout(tryPush, 500);
        }
      }
    };

    // Defer slightly by one frame so layout width measurement settles before AdSense inspects availableWidth
    timer = setTimeout(tryPush, 60);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      if (observer) observer.disconnect();
    };
  }, [shouldRender, widthReady, resolved.renderMode, resolved.effectiveSlotId, placementKey, renderInstanceKey, isFixedDimension]);

  // Track real impression once per rendered unit + pathname
  useEffect(() => {
    if (!shouldRender || !widthReady || resolved.renderMode === 'preview') return;
    if (trackedKeyRef.current === baseInstanceKey) return;
    trackedKeyRef.current = baseInstanceKey;
    trackAdEvent({
      placementKey: placementKey || 'direct_slot',
      unitId: resolved.unitId,
      eventType: 'impression',
      pagePath: pathname,
    });
  }, [shouldRender, widthReady, resolved.renderMode, resolved.unitId, placementKey, pathname, baseInstanceKey]);

  // Observe Google AdSense `data-ad-status="unfilled"` or inline `display: none` so empty boxes & labels collapse cleanly
  useEffect(() => {
    if (!shouldRender || resolved.renderMode !== 'adsense' || resolved.testMode) return;
    const insEl = insRef.current;
    if (!insEl || typeof MutationObserver === 'undefined') return;

    const checkStatus = () => {
      const status = insEl.getAttribute('data-ad-status');
      const hiddenByGoogle = insEl.style.display === 'none';
      if (status === 'unfilled' || hiddenByGoogle) {
        setUnfilled(true);
      } else if (status === 'filled') {
        setUnfilled(false);
      }
    };

    checkStatus();
    const mo = new MutationObserver(checkStatus);
    mo.observe(insEl, { attributes: true, attributeFilter: ['data-ad-status', 'style'] });
    return () => mo.disconnect();
  }, [shouldRender, resolved.renderMode, resolved.testMode, renderInstanceKey]);

  // Collapse completely (including any card border and label) if paused, wrong device, unconfigured, or unfilled
  if (!shouldRender || (unfilled && !resolved.testMode)) return null;

  const containerMaxWidth =
    isFixedDimension && effectiveWidth
      ? typeof effectiveWidth === 'number'
        ? `${effectiveWidth}px`
        : effectiveWidth
      : '100%';
  const containerHeight =
    isFixedDimension && effectiveHeight
      ? typeof effectiveHeight === 'number'
        ? `${effectiveHeight}px`
        : effectiveHeight
      : undefined;
  const effectiveMinHeight = containerHeight || minHeight;
  const defaultMargin = className.includes('my-') || className.includes('m-') ? '' : 'my-6';

  const handleAdClick = () => {
    trackAdEvent({
      placementKey: placementKey || 'direct_slot',
      unitId: resolved.unitId,
      eventType: 'click',
      pagePath: pathname,
    });
  };

  const finalFormat = isFixedDimension
    ? undefined
    : resolved.adFormat || (resolved.linkedUnit?.format === 'multiplex' ? 'autorelaxed' : format);
  const displayLabel = resolved.labelOverride !== undefined ? resolved.labelOverride : label;

  const innerContent = (
    <div
      className={`${cardClassName ? '' : defaultMargin} text-center transition-all mx-auto ${
        resolved.renderMode === 'adsense' ? 'overflow-visible' : 'overflow-hidden'
      } ${cardClassName ? '' : className}`.trim()}
      style={{
        width: '100%',
        maxWidth: containerMaxWidth,
      }}
      ref={adRef}
      onClick={handleAdClick}
      data-ad-placement={placementKey || 'direct_slot'}
    >
      {displayLabel && (
        <div className="text-[10px] uppercase tracking-wider text-stone-400 dark:text-slate-500 font-sans mb-1.5 select-none leading-none">
          {displayLabel}
        </div>
      )}

      <div
        className={
          resolved.renderMode === 'adsense'
            ? 'bg-transparent block mx-auto text-center overflow-visible'
            : 'bg-white dark:bg-[#090e18] border border-stone-200/70 dark:border-slate-800/80 rounded flex items-center justify-center relative mx-auto overflow-hidden'
        }
        style={{
          width: isFixedDimension ? containerMaxWidth : '100%',
          maxWidth: '100%',
          height: isFixedDimension ? containerHeight : undefined,
          minHeight:
            resolved.renderMode === 'adsense' && !isFixedDimension
              ? undefined
              : isFixedDimension
              ? containerHeight
              : effectiveMinHeight,
        }}
      >
        {resolved.renderMode === 'custom_html' && (
          <ExecutableAdHtml
            html={resolved.customHtml}
            className="w-full h-full flex items-center justify-center p-2"
          />
        )}

        {resolved.renderMode === 'text_link' && (
          <a
            href={resolved.targetUrl || '#'}
            target={resolved.targetUrl?.startsWith('http') ? '_blank' : undefined}
            rel={resolved.targetUrl?.startsWith('http') ? 'noopener noreferrer sponsored' : undefined}
            className="block w-full p-4 text-xs text-stone-700 dark:text-slate-200 hover:underline"
          >
            {resolved.customHtml}
          </a>
        )}

        {resolved.renderMode === 'adsense' && widthReady && (
          <ins
            key={renderInstanceKey}
            ref={insRef}
            className="adsbygoogle"
            style={{
              display: isFixedDimension ? 'inline-block' : 'block',
              width: isFixedDimension ? containerMaxWidth : '100%',
              maxWidth: '100%',
              height: isFixedDimension ? containerHeight : undefined,
            }}
            data-ad-client={resolved.publisherId}
            data-ad-slot={resolved.effectiveSlotId}
            {...(finalFormat ? { 'data-ad-format': finalFormat } : {})}
            {...(resolved.adLayout ? { 'data-ad-layout': resolved.adLayout } : {})}
            {...(resolved.adLayoutKey ? { 'data-ad-layout-key': resolved.adLayoutKey } : {})}
            {...(!isFixedDimension
              ? { 'data-full-width-responsive': resolved.fullWidthResponsive ? 'true' : 'false' }
              : {})}
            {...(resolved.testMode ? { 'data-adtest': 'on' } : {})}
          />
        )}

        {resolved.renderMode === 'preview' && (
          <div className="text-xs font-sans text-stone-400 dark:text-slate-500 flex flex-col items-center justify-center h-full w-full p-4 text-center">
            <span className="font-semibold text-stone-500 dark:text-slate-400 text-xs">
              Ad Preview ({placementKey || 'slot'})
            </span>
            <span className="text-[10px] mt-1 font-mono">{resolved.publisherId}</span>
          </div>
        )}
      </div>
    </div>
  );

  if (cardClassName) {
    return (
      <div className={`${cardClassName} ${className}`.trim()} data-ad-card={placementKey || 'direct_slot'}>
        {innerContent}
      </div>
    );
  }

  return innerContent;
}
