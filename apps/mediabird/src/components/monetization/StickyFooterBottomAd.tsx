'use client';

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { AdUnit } from './AdUnit';

/**
 * Dismissible Desktop/Tablet Sticky Footer Bottom anchor ad (`sticky_footer_bottom` placement).
 * Only mounts on tablet/desktop viewports (>= 768px) so mobile viewports never mount a hidden
 * `<ins class="adsbygoogle">` element in the DOM. Collapses completely when unfilled/unassigned.
 */
export function StickyFooterBottomAd() {
  const [dismissed, setDismissed] = useState(false);
  const [isDesktopOrTablet, setIsDesktopOrTablet] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const update = () => setIsDesktopOrTablet(window.innerWidth >= 768);
    update();
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);

  if (dismissed || !isDesktopOrTablet) return null;

  return (
    <div
      className="ad-slot-wrapper fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#070b14]/95 backdrop-blur-md border-t border-stone-200 dark:border-slate-800 shadow-[0_-6px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_-6px_24px_rgba(0,0,0,0.45)] px-3 py-1.5"
      aria-label="Sticky Footer Advertisement"
    >
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Close advertisement"
        className="absolute -top-6 right-3 h-6 w-6 rounded-t-md bg-white/95 dark:bg-[#070b14]/95 border border-b-0 border-stone-200 dark:border-slate-800 flex items-center justify-center text-stone-500 hover:text-stone-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
      <div className="max-w-[1440px] mx-auto flex items-center justify-center">
        <AdUnit
          placementKey="sticky_footer_bottom"
          minHeight="90px"
          className="my-0 w-full flex flex-col items-center justify-center"
          label=""
        />
      </div>
    </div>
  );
}
