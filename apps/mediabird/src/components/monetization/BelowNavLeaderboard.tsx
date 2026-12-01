'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { ADSENSE_CONFIG } from '@/lib/monetization';
import { fetchClientAdsConfig, trackAdEvent } from './AdUnit';

export type BelowNavAdSize = '970x250' | '970x90' | '728x90' | 'auto';

interface BelowNavLeaderboardProps {
  slotId?: string;
  className?: string;
  defaultSize?: BelowNavAdSize;
}

function getDeviceClasses(devices?: { desktop?: boolean; tablet?: boolean; mobile?: boolean }) {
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

export function BelowNavLeaderboard({
  slotId,
  className = '',
  defaultSize = '970x90',
}: BelowNavLeaderboardProps) {
  const pathname = usePathname() || '/';
  const [adsData, setAdsData] = useState<any>(null);
  const [loaded, setLoaded] = useState(false);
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

  const resolved = useMemo(() => {
    const publisherId = adsData?.settings?.publisherId || ADSENSE_CONFIG.publisherId;
    const testMode = Boolean(adsData?.settings?.testMode);
    const placements = adsData?.placements || [];
    const adUnits = adsData?.adUnits || [];

    const placement = placements.find((p: any) => p.key === 'below_nav_leaderboard') || null;

    const isHome = pathname === '/' || pathname === '';
    const isCategory = pathname.startsWith('/category/');
    const isArchive = pathname === '/articles' || pathname.startsWith('/articles/');
    const isArticle = !isHome && !isCategory && !isArchive && !pathname.startsWith('/admin');

    const targetPages = placement?.targetPages ?? {
      home: false,
      article: true,
      category: true,
      archive: true,
      other: false,
    };

    let isAllowed = true;
    if (placement?.status === 'PAUSED') isAllowed = false;
    if (isHome && !targetPages.home) isAllowed = false;
    if (isArticle && !targetPages.article) isAllowed = false;
    if (isCategory && !targetPages.category) isAllowed = false;
    if (isArchive && !targetPages.archive) isAllowed = false;

    const activeTier = Array.isArray(placement?.waterfall)
      ? placement.waterfall.find((t: any) => t && t.isActive !== false)
      : null;

    const linkedUnitId = activeTier?.adUnitId || placement?.assignedUnitId;
    const linkedUnit = linkedUnitId ? adUnits.find((u: any) => u.id === linkedUnitId) : null;
    if (linkedUnit && linkedUnit.isActive === false) isAllowed = false;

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

    return {
      publisherId,
      testMode,
      isAllowed,
      isCustom,
      effectiveSlotId: !isCustom && rawCode ? String(rawCode).trim() : '',
      customHtml: isCustom && rawCode ? String(rawCode) : '',
      targetUrl: activeTier?.targetUrl || linkedUnit?.targetUrl || '',
      unitId: linkedUnit?.id || activeTier?.adUnitId || undefined,
      deviceClasses: getDeviceClasses(placement?.devices),
    };
  }, [adsData, pathname, slotId]);

  const shouldRender =
    loaded &&
    resolved.isAllowed &&
    Boolean(resolved.effectiveSlotId || resolved.customHtml || resolved.testMode);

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
        if (attempts < 4) timer = setTimeout(tryPush, 500);
      }
    };

    tryPush();
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [shouldRender, resolved.isCustom, resolved.effectiveSlotId]);

  useEffect(() => {
    if (!shouldRender || impressionTracked.current) return;
    if (!resolved.effectiveSlotId && !resolved.customHtml) return;
    impressionTracked.current = true;
    trackAdEvent({
      placementKey: 'below_nav_leaderboard',
      unitId: resolved.unitId,
      eventType: 'impression',
      pagePath: pathname,
    });
  }, [shouldRender, resolved.effectiveSlotId, resolved.customHtml, resolved.unitId, pathname]);

  if (!shouldRender) return null;

  const maxWidth = defaultSize === '728x90' ? '728px' : '970px';
  const minHeight = defaultSize === '970x250' ? '90px' : '90px';

  return (
    <aside
      aria-label="Header Advertisement"
      className={`w-full bg-[#fcfbfa] dark:bg-[#070c18] border-b border-stone-200/70 dark:border-slate-800/80 py-2.5 sm:py-3 transition-colors ${resolved.deviceClasses} ${className}`}
      onClick={() =>
        trackAdEvent({
          placementKey: 'below_nav_leaderboard',
          unitId: resolved.unitId,
          eventType: 'click',
          pagePath: pathname,
        })
      }
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
        <div className="w-full flex items-center justify-center mb-1.5 select-none text-center">
          <span className="text-[10px] uppercase tracking-wider text-stone-400 dark:text-slate-500 font-sans font-medium">
            Advertisement
          </span>
        </div>

        <div
          className="relative w-full mx-auto overflow-hidden rounded flex items-center justify-center"
          style={{ maxWidth, minHeight }}
        >
          {resolved.isCustom && resolved.customHtml ? (
            resolved.customHtml.includes('<') ? (
              <div
                className="w-full flex items-center justify-center"
                dangerouslySetInnerHTML={{ __html: resolved.customHtml }}
              />
            ) : (
              <a
                href={resolved.targetUrl || '#'}
                target={resolved.targetUrl?.startsWith('http') ? '_blank' : undefined}
                rel={resolved.targetUrl?.startsWith('http') ? 'noopener noreferrer sponsored' : undefined}
                className="block w-full p-3 text-center text-xs text-stone-700 dark:text-slate-200 hover:underline"
              >
                {resolved.customHtml}
              </a>
            )
          ) : resolved.effectiveSlotId ? (
            <ins
              className="adsbygoogle"
              style={{
                display: 'block',
                width: '100%',
                maxWidth,
                margin: '0 auto',
              }}
              data-ad-client={resolved.publisherId}
              data-ad-slot={resolved.effectiveSlotId}
              data-ad-format="horizontal"
              data-full-width-responsive="true"
              {...(resolved.testMode ? { 'data-adtest': 'on' } : {})}
            />
          ) : (
            <div className="w-full p-3 text-center text-xs text-stone-400 border border-dashed border-stone-300 dark:border-slate-700 rounded">
              Below Navigation Leaderboard Preview ({resolved.publisherId})
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
