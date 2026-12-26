'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  ClientAdsResponse,
  resolveAdSpec,
} from '@/lib/ad-helpers';
import { ExecutableAdHtml } from './ExecutableAdHtml';

interface AdUnitProps {
  placementKey?: string;
  slotId?: string;
  format?: 'auto' | 'fluid' | 'rectangle' | 'horizontal';
  className?: string;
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
  label = 'Advertisement',
  minHeight = '90px',
  width,
  height,
}: AdUnitProps) {
  const pathname = usePathname() || '/';
  const [adsData, setAdsData] = useState<ClientAdsResponse | null>(null);
  const [loaded, setLoaded] = useState(false);
  const adRef = useRef<HTMLDivElement>(null);
  const insRef = useRef<HTMLModElement>(null);
  const pushedKeyRef = useRef<string | null>(null);
  const trackedKeyRef = useRef<string | null>(null);
  const [unfilled, setUnfilled] = useState(false);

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

  const shouldRender = loaded && resolved.isAllowed && resolved.renderMode !== 'none';
  const renderInstanceKey = `${resolved.publisherId}_${resolved.effectiveSlotId}_${resolved.unitId || 'none'}_${pathname}`;

  // Push AdSense slot safely once `<ins>` is mounted with non-zero width
  useEffect(() => {
    if (!shouldRender || resolved.renderMode !== 'adsense' || !resolved.effectiveSlotId) return;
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
          timer = setTimeout(tryPush, 350);
        }
        return;
      }

      // Skip if AdSense already filled this exact node
      if (insEl.getAttribute('data-adsbygoogle-status') === 'done') {
        pushedKeyRef.current = renderInstanceKey;
        return;
      }

      // AdSense throws availableWidth=0 if the container is hidden or collapsed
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
          timer = setTimeout(tryPush, 400);
        }
        return;
      }

      try {
        const w = window as any;
        w.adsbygoogle = w.adsbygoogle || [];
        w.adsbygoogle.push({});
        pushedKeyRef.current = renderInstanceKey;
      } catch {
        attempts += 1;
        if (attempts < 15) {
          timer = setTimeout(tryPush, 450);
        }
      }
    };

    tryPush();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      if (observer) observer.disconnect();
    };
  }, [shouldRender, resolved.renderMode, resolved.effectiveSlotId, renderInstanceKey]);

  // Track real impression once per rendered unit + pathname
  useEffect(() => {
    if (!shouldRender || resolved.renderMode === 'preview') return;
    if (trackedKeyRef.current === renderInstanceKey) return;
    trackedKeyRef.current = renderInstanceKey;
    trackAdEvent({
      placementKey: placementKey || 'direct_slot',
      unitId: resolved.unitId,
      eventType: 'impression',
      pagePath: pathname,
    });
  }, [shouldRender, resolved.renderMode, resolved.unitId, placementKey, pathname, renderInstanceKey]);

  // Observe Google AdSense `data-ad-status="unfilled"` so empty boxes collapse cleanly
  useEffect(() => {
    if (!shouldRender || resolved.renderMode !== 'adsense' || resolved.testMode) return;
    const insEl = insRef.current;
    if (!insEl || typeof MutationObserver === 'undefined') return;

    const checkStatus = () => {
      const status = insEl.getAttribute('data-ad-status');
      if (status === 'unfilled') {
        setUnfilled(true);
      } else if (status === 'filled') {
        setUnfilled(false);
      }
    };

    checkStatus();
    const mo = new MutationObserver(checkStatus);
    mo.observe(insEl, { attributes: true, attributeFilter: ['data-ad-status'] });
    return () => mo.disconnect();
  }, [shouldRender, resolved.renderMode, resolved.testMode, renderInstanceKey]);

  // Collapse cleanly if paused, page-excluded, unconfigured, or unfilled by AdSense
  if (!shouldRender || (unfilled && !resolved.testMode)) return null;

  const effectiveWidth = resolved.fixedWidth ?? width;
  const effectiveHeight = resolved.fixedHeight ?? height;
  const isFixedDimension = Boolean(
    effectiveWidth && effectiveHeight && (resolved.fixedWidth || !resolved.fullWidthResponsive)
  );
  const containerMaxWidth = effectiveWidth
    ? typeof effectiveWidth === 'number'
      ? `${effectiveWidth}px`
      : effectiveWidth
    : '100%';
  const containerHeight = effectiveHeight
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

  const finalFormat = resolved.adFormat || (isFixedDimension ? undefined : format);
  const displayLabel = resolved.labelOverride !== undefined ? resolved.labelOverride : label;

  return (
    <div
      className={`${defaultMargin} text-center overflow-hidden transition-all mx-auto ${resolved.deviceClasses} ${className}`.trim()}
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
            ? 'bg-white dark:bg-[#090e18] rounded block mx-auto overflow-hidden text-center'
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

        {resolved.renderMode === 'adsense' && (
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
            data-full-width-responsive={
              isFixedDimension ? 'false' : resolved.fullWidthResponsive ? 'true' : 'false'
            }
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
}
