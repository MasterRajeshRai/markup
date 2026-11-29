'use client';

import React, { useEffect, useRef, useState } from 'react';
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

export function AdUnit({
  placementKey,
  slotId,
  format = 'auto',
  className = '',
  label = 'Advertisement',
  minHeight = '280px',
  width,
  height,
}: AdUnitProps) {
  const pathname = usePathname();
  const [placementData, setPlacementData] = useState<any>(null);
  const adRef = useRef<HTMLDivElement>(null);
  const isPushed = useRef(false);

  useEffect(() => {
    if (!placementKey) return;
    fetch('/api/v1/ads')
      .then((res) => res.json())
      .then((data) => {
        if (data?.placements) {
          const found = data.placements.find(
            (p: any) => p.key === placementKey || p.id === placementKey
          );
          if (found) setPlacementData(found);
        }
      })
      .catch(() => {});
  }, [placementKey]);

  // Page targeting checks
  const isHome = pathname === '/' || pathname === '';
  const isCategory = pathname?.startsWith('/category/');
  const isArchive = pathname === '/articles' || pathname?.startsWith('/articles/');
  const isArticle = pathname ? !isHome && !isCategory && !isArchive && !pathname.startsWith('/admin') : false;

  if (placementData) {
    if (placementData.status === 'PAUSED') return null;
    const targetPages = placementData.targetPages;
    if (targetPages) {
      if (isHome && targetPages.home === false) return null;
      if (isArticle && targetPages.article === false) return null;
      if (isCategory && targetPages.category === false) return null;
      if (isArchive && targetPages.archive === false) return null;
    }
  }

  // Determine effective slot ID (assigned unit from Tier 1, or fallback slotId prop)
  const tier1 = placementData?.waterfall?.[0];
  const effectiveSlotId = tier1?.slotOrCode || slotId;
  const isCustomHtml = Boolean(
    tier1?.type === 'html' ||
    tier1?.type === 'direct_sponsor' ||
    (tier1?.slotOrCode && tier1.slotOrCode.includes('<'))
  );

  const isFixedDimension = Boolean(width && height);
  const containerMaxWidth = width ? (typeof width === 'number' ? `${width}px` : width) : '100%';
  const containerHeight = height ? (typeof height === 'number' ? `${height}px` : height) : undefined;
  const effectiveMinHeight = containerHeight || minHeight;
  const deviceClasses = getDeviceClasses(placementData?.devices);

  useEffect(() => {
    // Only attempt push if in browser, window.adsbygoogle is loaded, and not already pushed
    if (typeof window !== 'undefined' && !isPushed.current && effectiveSlotId && !isCustomHtml) {
      try {
        const adsbygoogle = (window as any).adsbygoogle || [];
        adsbygoogle.push({});
        isPushed.current = true;
      } catch (e) {
        // Suppress AdSense duplicate initialization warnings in SPA transitions
      }
    }
  }, [effectiveSlotId, isCustomHtml]);

  // If className already defines margin (e.g. my-0), don't inject default my-6
  const defaultMargin = className.includes('my-') || className.includes('m-') ? '' : 'my-6';

  return (
    <div
      className={`${defaultMargin} text-center overflow-hidden transition-all mx-auto ${deviceClasses} ${className}`.trim()}
      style={{
        width: '100%',
        maxWidth: containerMaxWidth,
      }}
      ref={adRef}
    >
      {/* Policy-compliant, unambiguous advertisement indicator */}
      {label && (
        <div className="text-[10px] uppercase tracking-wider text-stone-400 dark:text-slate-500 font-sans mb-1.5 select-none leading-none">
          {label}
        </div>
      )}

      <div
        className="bg-white dark:bg-[#090e18] border border-stone-200/70 dark:border-slate-800/80 rounded flex items-center justify-center relative mx-auto overflow-hidden shadow-2xs dark:shadow-none"
        style={{
          width: isFixedDimension ? (typeof width === 'number' ? `${width}px` : width) : '100%',
          maxWidth: '100%',
          height: isFixedDimension ? containerHeight : undefined,
          minHeight: isFixedDimension ? containerHeight : effectiveMinHeight,
        }}
      >
        {isCustomHtml ? (
          <div
            className="w-full h-full flex items-center justify-center p-2"
            dangerouslySetInnerHTML={{ __html: tier1.slotOrCode }}
          />
        ) : effectiveSlotId ? (
          <ins
            className="adsbygoogle"
            style={{
              display: isFixedDimension ? 'inline-block' : 'block',
              width: isFixedDimension ? (typeof width === 'number' ? `${width}px` : width) : '100%',
              maxWidth: '100%',
              height: containerHeight || '100%',
            }}
            data-ad-client={ADSENSE_CONFIG.publisherId}
            data-ad-slot={effectiveSlotId}
            data-ad-format={isFixedDimension ? undefined : format}
            data-full-width-responsive={isFixedDimension ? 'false' : 'true'}
          />
        ) : (
          /* Neutral reserved placeholder when slot ID is not set */
          <div className="text-xs font-sans text-stone-400 dark:text-slate-500 flex flex-col items-center justify-center h-full w-full p-4 text-center">
            <span className="font-semibold text-stone-500 dark:text-slate-400 text-xs">
              Reserved Ad Placement {isFixedDimension ? `(${width} × ${height} px)` : ''}
            </span>
            <span className="text-[10px] text-stone-400 dark:text-slate-500 mt-1">
              Google AdSense • Publisher ID: {ADSENSE_CONFIG.publisherId}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
