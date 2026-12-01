'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ADSENSE_CONFIG } from '@/lib/monetization';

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

interface ClientAdsResponse {
  settings?: {
    publisherId?: string;
    testMode?: boolean;
  };
  placements?: any[];
  adUnits?: any[];
}

// Shared client-side fetch cache (30s TTL) so multiple <AdUnit /> instances share 1 request
let clientAdsCache: { data: ClientAdsResponse; ts: number } | null = null;
let clientAdsPromise: Promise<ClientAdsResponse | null> | null = null;

export function fetchClientAdsConfig(): Promise<ClientAdsResponse | null> {
  if (clientAdsCache && Date.now() - clientAdsCache.ts < 30_000) {
    return Promise.resolve(clientAdsCache.data);
  }
  if (!clientAdsPromise) {
    clientAdsPromise = fetch('/api/v1/ads')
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

function getDeviceClasses(
  devices?: { desktop?: boolean; tablet?: boolean; mobile?: boolean },
  deviceTargeting?: string
) {
  if (deviceTargeting === 'desktop_only') return 'hidden lg:block';
  if (deviceTargeting === 'mobile_only') return 'md:hidden';
  if (!devices) return '';
  const { desktop = true, tablet = true, mobile = true } = devices;
  if (!desktop && !tablet && !mobile) return 'hidden';
  if (desktop && tablet && mobile) return '';
  if (desktop && !tablet && !mobile) return 'hidden lg:block';
  if (!desktop && tablet && !mobile) return 'hidden md:block lg:hidden';
  if (!desktop && !tablet && mobile) return 'md:hidden';
  if (desktop && tablet && !mobile) return 'hidden md:block';
  if (!desktop && tablet && mobile) return 'lg:hidden';
  if (desktop && !tablet && mobile) return 'md:max-lg:hidden';
  return '';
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
  const isPushed = useRef(false);
  const impressionTracked = useRef(false);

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
  }, []);

  // Resolve placement, assigned unit, and active waterfall tier
  const resolved = useMemo(() => {
    const publisherId = adsData?.settings?.publisherId || ADSENSE_CONFIG.publisherId;
    const testMode = Boolean(adsData?.settings?.testMode);
    const placements = adsData?.placements || [];
    const adUnits = adsData?.adUnits || [];

    const placement = placementKey
      ? placements.find((p: any) => p.key === placementKey || p.id === placementKey)
      : null;

    // Page targeting
    const isHome = pathname === '/' || pathname === '';
    const isCategory = pathname.startsWith('/category/');
    const isArchive = pathname === '/articles' || pathname.startsWith('/articles/');
    const isArticle = !isHome && !isCategory && !isArchive && !pathname.startsWith('/admin');

    let isAllowed = true;
    if (placement) {
      if (placement.status === 'PAUSED') isAllowed = false;
      const tp = placement.targetPages;
      if (tp) {
        if (isHome && tp.home === false) isAllowed = false;
        if (isArticle && tp.article === false) isAllowed = false;
        if (isCategory && tp.category === false) isAllowed = false;
        if (isArchive && tp.archive === false) isAllowed = false;
      }
    }

    // Resolve active tier or assigned unit
    const activeTier = Array.isArray(placement?.waterfall)
      ? placement.waterfall.find((t: any) => t && t.isActive !== false)
      : null;

    const linkedUnitId = activeTier?.adUnitId || placement?.assignedUnitId;
    const linkedUnit = linkedUnitId ? adUnits.find((u: any) => u.id === linkedUnitId) : null;

    if (linkedUnit && linkedUnit.isActive === false) {
      isAllowed = false;
    }

    const rawCode =
      linkedUnit?.adCodeSnippet ||
      linkedUnit?.customFallbackHtml ||
      activeTier?.slotOrCode ||
      linkedUnit?.slotId ||
      slotId ||
      '';

    const providerType = activeTier?.type || linkedUnit?.provider || 'adsense';
    const isCustom = Boolean(
      providerType === 'html' ||
        providerType === 'custom_html' ||
        providerType === 'custom_script' ||
        providerType === 'direct_sponsor' ||
        providerType === 'affiliate' ||
        providerType === 'house_ad' ||
        (typeof rawCode === 'string' && rawCode.includes('<'))
    );

    const effectiveSlotId = !isCustom && rawCode ? String(rawCode).trim() : '';
    const customHtml = isCustom && rawCode ? String(rawCode) : '';
    const targetUrl = activeTier?.targetUrl || linkedUnit?.targetUrl || '';

    return {
      publisherId,
      testMode,
      placement,
      linkedUnit,
      unitId: linkedUnit?.id || activeTier?.adUnitId || undefined,
      isAllowed,
      isCustom,
      effectiveSlotId,
      customHtml,
      targetUrl,
      deviceClasses: getDeviceClasses(placement?.devices, linkedUnit?.deviceTargeting),
    };
  }, [adsData, placementKey, pathname, slotId]);

  const shouldRender =
    loaded &&
    resolved.isAllowed &&
    Boolean(resolved.effectiveSlotId || resolved.customHtml || resolved.testMode);

  // Push AdSense slot safely (with short retry if adsbygoogle script is still loading)
  useEffect(() => {
    if (!shouldRender || resolved.isCustom || !resolved.effectiveSlotId || isPushed.current) return;
    if (typeof window === 'undefined') return;

    let attempts = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const tryPush = () => {
      if (isPushed.current) return;
      try {
        const w = window as any;
        w.adsbygoogle = w.adsbygoogle || [];
        w.adsbygoogle.push({});
        isPushed.current = true;
      } catch {
        attempts += 1;
        if (attempts < 4) {
          timer = setTimeout(tryPush, 500);
        }
      }
    };

    tryPush();
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [shouldRender, resolved.isCustom, resolved.effectiveSlotId]);

  // Track real impression once when mounted and active
  useEffect(() => {
    if (!shouldRender || impressionTracked.current) return;
    if (!resolved.effectiveSlotId && !resolved.customHtml) return;
    impressionTracked.current = true;
    trackAdEvent({
      placementKey: placementKey || 'direct_slot',
      unitId: resolved.unitId,
      eventType: 'impression',
      pagePath: pathname,
    });
  }, [shouldRender, resolved.effectiveSlotId, resolved.customHtml, resolved.unitId, placementKey, pathname]);

  // Collapse cleanly if not allowed or unconfigured (never render broken empty boxes)
  if (!shouldRender) return null;

  const isFixedDimension = Boolean(width && height);
  const containerMaxWidth = width ? (typeof width === 'number' ? `${width}px` : width) : '100%';
  const containerHeight = height ? (typeof height === 'number' ? `${height}px` : height) : undefined;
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

  return (
    <div
      className={`${defaultMargin} text-center overflow-hidden transition-all mx-auto ${resolved.deviceClasses} ${className}`.trim()}
      style={{
        width: '100%',
        maxWidth: containerMaxWidth,
      }}
      ref={adRef}
      onClick={handleAdClick}
    >
      {label && (
        <div className="text-[10px] uppercase tracking-wider text-stone-400 dark:text-slate-500 font-sans mb-1.5 select-none leading-none">
          {label}
        </div>
      )}

      <div
        className="bg-white dark:bg-[#090e18] border border-stone-200/70 dark:border-slate-800/80 rounded flex items-center justify-center relative mx-auto overflow-hidden"
        style={{
          width: isFixedDimension ? (typeof width === 'number' ? `${width}px` : width) : '100%',
          maxWidth: '100%',
          height: isFixedDimension ? containerHeight : undefined,
          minHeight: isFixedDimension ? containerHeight : effectiveMinHeight,
        }}
      >
        {resolved.isCustom && resolved.customHtml ? (
          resolved.customHtml.includes('<') ? (
            <div
              className="w-full h-full flex items-center justify-center p-2"
              dangerouslySetInnerHTML={{ __html: resolved.customHtml }}
            />
          ) : (
            <a
              href={resolved.targetUrl || '#'}
              target={resolved.targetUrl?.startsWith('http') ? '_blank' : undefined}
              rel={resolved.targetUrl?.startsWith('http') ? 'noopener noreferrer sponsored' : undefined}
              className="block w-full p-4 text-xs text-stone-700 dark:text-slate-200 hover:underline"
            >
              {resolved.customHtml}
            </a>
          )
        ) : resolved.effectiveSlotId ? (
          <ins
            className="adsbygoogle"
            style={{
              display: isFixedDimension ? 'inline-block' : 'block',
              width: isFixedDimension ? (typeof width === 'number' ? `${width}px` : width) : '100%',
              maxWidth: '100%',
              height: containerHeight || 'auto',
            }}
            data-ad-client={resolved.publisherId}
            data-ad-slot={resolved.effectiveSlotId}
            data-ad-format={isFixedDimension ? undefined : format}
            data-full-width-responsive={isFixedDimension ? 'false' : 'true'}
            {...(resolved.testMode ? { 'data-adtest': 'on' } : {})}
          />
        ) : (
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
