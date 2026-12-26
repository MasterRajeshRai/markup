'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { AdUnit } from './AdUnit';

/**
 * Dismissible Mobile Sticky Footer Anchor ad (`mobile_sticky_footer` placement).
 * Automatically hidden on desktop/tablet and collapsed whenever unconfigured/unfilled.
 */
export function MobileStickyFooterAd() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="ad-slot-wrapper md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#070b14]/95 backdrop-blur-md border-t border-stone-200 dark:border-slate-800 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-2 py-1.5">
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Close advertisement"
        className="absolute -top-6 right-2 h-6 w-6 rounded-t-md bg-white/95 dark:bg-[#070b14]/95 border border-b-0 border-stone-200 dark:border-slate-800 flex items-center justify-center text-stone-500 hover:text-stone-900 dark:hover:text-white cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
      <AdUnit
        placementKey="mobile_sticky_footer"
        width={320}
        height={50}
        minHeight="50px"
        className="my-0"
        label=""
      />
    </div>
  );
}
