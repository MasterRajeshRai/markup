'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { ADSENSE_CONFIG } from '@/lib/monetization';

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
  slotId = ADSENSE_CONFIG.slots.belowNav,
  className = '',
  defaultSize = '970x250',
}: BelowNavLeaderboardProps) {
  const pathname = usePathname();
  const [selectedSize, setSelectedSize] = useState<BelowNavAdSize>(defaultSize);
  const [isClient, setIsClient] = useState(false);
  const [isDev, setIsDev] = useState(false);
  const [placementConfig, setPlacementConfig] = useState<{
    status?: string;
    targetPages?: { home: boolean; article: boolean; category: boolean; archive: boolean; other: boolean };
    devices?: { desktop: boolean; tablet: boolean; mobile: boolean };
  } | null>(null);
  const adRef = useRef<HTMLDivElement>(null);
  const isPushed = useRef(false);

  useEffect(() => {
    setIsClient(true);
    setIsDev(
      process.env.NODE_ENV !== 'production' ||
      (typeof window !== 'undefined' && window.location.hostname === 'localhost')
    );

    // Fetch placement targeting rules from API
    fetch('/api/v1/ads')
      .then((res) => res.json())
      .then((data) => {
        if (data?.placements) {
          const found = data.placements.find((p: any) => p.key === 'below_nav_leaderboard');
          if (found) setPlacementConfig(found);
        }
      })
      .catch(() => {});

    // Push ad request if in browser and window.adsbygoogle is available
    if (typeof window !== 'undefined' && !isPushed.current && slotId) {
      try {
        const adsbygoogle = (window as any).adsbygoogle || [];
        adsbygoogle.push({});
        isPushed.current = true;
      } catch (e) {
        // Suppress redundant AdSense push warnings during SPA navigation
      }
    }
  }, [slotId]);

  // Page targeting logic: Don't show below navigation ad on home page by default
  const isHome = pathname === '/' || pathname === '';
  const isCategory = pathname?.startsWith('/category/');
  const isArchive = pathname === '/articles' || pathname?.startsWith('/articles/');
  const isArticle = pathname ? !isHome && !isCategory && !isArchive && !pathname.startsWith('/admin') : false;

  const targetPages = placementConfig?.targetPages ?? {
    home: false, // Default: Hidden on home page
    article: true,
    category: true,
    archive: true,
    other: false,
  };

  // If placement is paused, or not allowed on this page, suppress rendering
  if (placementConfig?.status === 'PAUSED') return null;
  if (isHome && !targetPages.home) return null;
  if (isArticle && !targetPages.article) return null;
  if (isCategory && !targetPages.category) return null;
  if (isArchive && !targetPages.archive) return null;

  const deviceClasses = getDeviceClasses(placementConfig?.devices);

  // Dimension mapping for multi-size slot
  const getDimensions = (size: BelowNavAdSize) => {
    switch (size) {
      case '970x250':
        return {
          width: 970,
          height: 250,
          label: '970 × 250 px (Billboard - Default)',
          aspectClass: 'min-h-[140px] sm:min-h-[200px] lg:min-h-[250px]',
        };
      case '970x90':
        return {
          width: 970,
          height: 90,
          label: '970 × 90 px (Super Leaderboard)',
          aspectClass: 'min-h-[90px]',
        };
      case '728x90':
        return {
          width: 728,
          height: 90,
          label: '728 × 90 px (Standard Leaderboard)',
          aspectClass: 'min-h-[90px]',
        };
      case 'auto':
      default:
        return {
          width: '100%',
          height: 'auto',
          label: 'Responsive Multi-Size (970x250 / 970x90 / 728x90)',
          aspectClass: 'min-h-[90px] lg:min-h-[250px]',
        };
    }
  };

  const dim = getDimensions(selectedSize);

  return (
    <aside
      aria-label="Header Advertisement"
      className={`w-full bg-[#fcfbfa] dark:bg-[#070c18] border-b border-stone-200/70 dark:border-slate-800/80 py-2.5 sm:py-3.5 transition-colors ${deviceClasses} ${className}`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
        {/* Policy-compliant, clean advertisement label & size specification */}
        <div className="w-full flex items-center justify-center gap-2 mb-1.5 select-none text-center">
          <span className="text-[10px] uppercase tracking-wider text-stone-400 dark:text-slate-500 font-sans font-medium">
            Advertisement
          </span>
          <span className="text-stone-300 dark:text-slate-700 text-[10px] hidden sm:inline">•</span>
          <span className="text-[10px] text-stone-400/80 dark:text-slate-500/80 font-mono hidden sm:inline">
            Default 970×250 | Also Serving 970×90 &amp; 728×90
          </span>
        </div>

        {/* Ad Container Box (Strict CLS containment) */}
        <div
          ref={adRef}
          className={`relative w-full mx-auto overflow-hidden rounded bg-white dark:bg-[#090f1d] border border-stone-200/70 dark:border-slate-800/80 shadow-2xs dark:shadow-none transition-all duration-300 flex flex-col items-center justify-center ${dim.aspectClass}`}
          style={{
            maxWidth: typeof dim.width === 'number' ? `${dim.width}px` : '100%',
            height: typeof dim.height === 'number' ? `${dim.height}px` : undefined,
          }}
        >
          {/* AdSense Slot Insertion Tag */}
          {slotId && (
            <ins
              className="adsbygoogle relative z-10"
              style={{
                display: 'block',
                width: '100%',
                maxWidth: typeof dim.width === 'number' ? `${dim.width}px` : '100%',
                height: typeof dim.height === 'number' ? `${dim.height}px` : '100%',
                margin: '0 auto',
              }}
              data-ad-client={ADSENSE_CONFIG.publisherId}
              data-ad-slot={slotId}
              data-ad-format={selectedSize === 'auto' ? 'horizontal,rectangle' : undefined}
              data-full-width-responsive="false"
            />
          )}

          {/* Reserved Fallback Placement (shown when ad is pending fill or in development) */}
          <div className="absolute inset-0 z-0 flex flex-col items-center justify-center p-3 sm:p-4 text-center select-none bg-stone-50/50 dark:bg-[#090f1d]">
            <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-1">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-sans font-semibold bg-stone-100 dark:bg-slate-800 text-stone-600 dark:text-slate-300 border border-stone-200/80 dark:border-slate-700/80">
                Below-Navigation Ad Placement
              </span>
              <span className="text-[10.5px] font-mono font-medium text-editorial-crimson dark:text-red-400">
                {dim.label}
              </span>
            </div>

            <p className="text-[11px] text-stone-500 dark:text-slate-400 max-w-lg leading-tight">
              Google AdSense • Publisher ID:{' '}
              <span className="font-mono text-stone-600 dark:text-slate-300 font-medium">
                {ADSENSE_CONFIG.publisherId}
              </span>
              {slotId && (
                <span className="ml-1 text-stone-400 dark:text-slate-500">
                  (Slot: <code className="font-mono">{slotId}</code>)
                </span>
              )}
            </p>

            {/* In-place interactive size simulator for development / preview */}
            {isClient && isDev && (
              <div className="mt-2 pt-2 border-t border-stone-200/60 dark:border-slate-800/80 flex flex-wrap items-center justify-center gap-1.5 text-[10px]">
                <span className="text-stone-400 dark:text-slate-500 font-sans mr-0.5">Switch Size:</span>
                {(['970x250', '970x90', '728x90', 'auto'] as BelowNavAdSize[]).map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-2 py-0.5 rounded font-mono font-medium transition-all ${
                      selectedSize === size
                        ? 'bg-editorial-crimson text-white shadow-xs'
                        : 'bg-stone-100 hover:bg-stone-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-stone-600 dark:text-slate-300'
                    }`}
                  >
                    {size === '970x250'
                      ? '970×250 (Default)'
                      : size === '970x90'
                      ? '970×90'
                      : size === '728x90'
                      ? '728×90'
                      : 'Auto / Fluid'}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
