'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { usePathname } from 'next/navigation';
import {
  ClientAdsResponse,
  doesViewportMatchDevice,
  resolveAdSpec,
} from '@/lib/ad-helpers';
import { fetchClientAdsConfig, trackAdEvent } from './AdUnit';
import { ExecutableAdHtml } from './ExecutableAdHtml';

export type BelowNavAdSize = '970x250' | '970x90' | '728x90' | 'auto';

interface BelowNavLeaderboardProps {
  slotId?: string;
  className?: string;
  defaultSize?: BelowNavAdSize;
}

export function BelowNavLeaderboard({
  slotId,
  className = '',
  defaultSize = '970x90',
}: BelowNavLeaderboardProps) {
  const pathname = usePathname() || '/';
  const [adsData, setAdsData] = useState<ClientAdsResponse | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [viewportWidth, setViewportWidth] = useState<number>(0);
  const insRef = useRef<HTMLModElement>(null);
  const pushedKeyRef = useRef<string | null>(null);
  const trackedKeyRef = useRef<string | null>(null);
  const [unfilled, setUnfilled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const update = () => setViewportWidth(window.innerWidth);
    update();
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    setUnfilled(false);
  }, [pathname, slotId]);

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
        placementKey: 'below_nav_leaderboard',
        slotIdProp: slotId,
        pathname,
        defaultHomeAllowed: false,
        fallbackLabel: 'Advertisement',
      }),
    [adsData, pathname, slotId]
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
  const renderInstanceKey = `below_nav_${resolved.publisherId}_${resolved.effectiveSlotId}_${resolved.unitId || 'none'}_${pathname}`;

  const fitsFixedWidth =
    !resolved.fixedWidth || viewportWidth === 0 || viewportWidth - 32 >= resolved.fixedWidth;
  const isFixedDimension = Boolean(fitsFixedWidth && resolved.fixedWidth && resolved.fixedHeight);

  useEffect(() => {
    if (!shouldRender || resolved.renderMode !== 'adsense' || !resolved.effectiveSlotId) return;
    if (typeof window === 'undefined') return;
    if (pushedKeyRef.current === renderInstanceKey) return;

    let cancelled = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;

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

      if (
        insEl.getAttribute('data-adsbygoogle-status') === 'done' ||
        insEl.getAttribute('data-ad-pushed') === '1'
      ) {
        pushedKeyRef.current = renderInstanceKey;
        return;
      }

      const availableWidth = insEl.offsetWidth || insEl.parentElement?.offsetWidth || 0;
      if (availableWidth === 0) {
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
        console.warn('[BelowNavLeaderboard] adsbygoogle.push error:', err);
        attempts += 1;
        if (attempts < 10) timer = setTimeout(tryPush, 500);
      }
    };

    timer = setTimeout(tryPush, 60);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [shouldRender, resolved.renderMode, resolved.effectiveSlotId, renderInstanceKey, isFixedDimension]);

  useEffect(() => {
    if (!shouldRender || resolved.renderMode === 'preview') return;
    if (trackedKeyRef.current === renderInstanceKey) return;
    trackedKeyRef.current = renderInstanceKey;
    trackAdEvent({
      placementKey: 'below_nav_leaderboard',
      unitId: resolved.unitId,
      eventType: 'impression',
      pagePath: pathname,
    });
  }, [shouldRender, resolved.renderMode, resolved.unitId, pathname, renderInstanceKey]);

  useEffect(() => {
    if (!shouldRender || resolved.renderMode !== 'adsense' || resolved.testMode) return;
    const insEl = insRef.current;
    if (!insEl || typeof MutationObserver === 'undefined') return;

    const checkStatus = () => {
      const status = insEl.getAttribute('data-ad-status');
      const hiddenByGoogle = insEl.style.display === 'none';
      if (status === 'unfilled' || hiddenByGoogle) setUnfilled(true);
      else if (status === 'filled') setUnfilled(false);
    };

    checkStatus();
    const mo = new MutationObserver(checkStatus);
    mo.observe(insEl, { attributes: true, attributeFilter: ['data-ad-status', 'style'] });
    return () => mo.disconnect();
  }, [shouldRender, resolved.renderMode, resolved.testMode, renderInstanceKey]);

  if (!shouldRender || (unfilled && !resolved.testMode)) return null;

  const maxWidth =
    isFixedDimension && resolved.fixedWidth
      ? `${resolved.fixedWidth}px`
      : defaultSize === '728x90'
      ? '728px'
      : '970px';
  const minHeight = isFixedDimension && resolved.fixedHeight ? `${resolved.fixedHeight}px` : '90px';
  const displayLabel = resolved.labelOverride !== undefined ? resolved.labelOverride : 'Advertisement';

  return (
    <aside
      aria-label="Header Advertisement"
      className={`w-full bg-[#fcfbfa] dark:bg-[#070c18] border-b border-stone-200/70 dark:border-slate-800/80 py-2.5 sm:py-3 transition-colors ${className}`}
      data-ad-placement="below_nav_leaderboard"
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
        {displayLabel && (
          <div className="w-full flex items-center justify-center mb-1.5 select-none text-center">
            <span className="text-[10px] uppercase tracking-wider text-stone-400 dark:text-slate-500 font-sans font-medium">
              {displayLabel}
            </span>
          </div>
        )}

        <div
          className={
            resolved.renderMode === 'adsense'
              ? 'relative w-full mx-auto overflow-visible block text-center'
              : 'relative w-full mx-auto overflow-hidden rounded flex items-center justify-center'
          }
          style={{
            maxWidth: isFixedDimension ? maxWidth : '100%',
            minHeight: resolved.renderMode === 'adsense' && !isFixedDimension ? undefined : minHeight,
          }}
        >
          {resolved.renderMode === 'custom_html' && (
            <ExecutableAdHtml
              html={resolved.customHtml}
              className="w-full flex items-center justify-center"
            />
          )}

          {resolved.renderMode === 'text_link' && (
            <a
              href={resolved.targetUrl || '#'}
              target={resolved.targetUrl?.startsWith('http') ? '_blank' : undefined}
              rel={resolved.targetUrl?.startsWith('http') ? 'noopener noreferrer sponsored' : undefined}
              className="block w-full p-3 text-center text-xs text-stone-700 dark:text-slate-200 hover:underline"
            >
              {resolved.customHtml}
            </a>
          )}

          {resolved.renderMode === 'adsense' && (
            <ins
              key={`${renderInstanceKey}_${isFixedDimension ? 'fixed' : 'fluid'}`}
              ref={insRef}
              className="adsbygoogle"
              style={{
                display: isFixedDimension ? 'inline-block' : 'block',
                width: isFixedDimension && resolved.fixedWidth ? `${resolved.fixedWidth}px` : '100%',
                maxWidth: '100%',
                height: isFixedDimension && resolved.fixedHeight ? `${resolved.fixedHeight}px` : undefined,
              }}
              data-ad-client={resolved.publisherId}
              data-ad-slot={resolved.effectiveSlotId}
              {...(!isFixedDimension
                ? { 'data-ad-format': resolved.adFormat || 'auto', 'data-full-width-responsive': 'true' }
                : {})}
              {...(resolved.testMode ? { 'data-adtest': 'on' } : {})}
            />
          )}

          {resolved.renderMode === 'preview' && (
            <div className="text-xs font-sans text-stone-400 dark:text-slate-500 flex flex-col items-center justify-center w-full p-3 text-center border border-dashed border-stone-300 dark:border-slate-700 rounded">
              <span className="font-semibold text-xs">Ad Preview (below_nav_leaderboard)</span>
              <span className="text-[10px] mt-0.5 font-mono">{resolved.publisherId}</span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
