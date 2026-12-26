'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, ArrowRight } from 'lucide-react';
import { CmsArticle } from '@/types';
import { AdUnit } from '@/components/monetization/AdUnit';
import { ADSENSE_CONFIG } from '@/lib/monetization';
import { formatShortDate } from '@/lib/utils';
import { AmazonAffiliateSidebarWidget } from '@/components/affiliate/AmazonAffiliateSidebarWidget';

interface HomeStickySidebarProps {
  trendingArticles?: CmsArticle[];
}

const VERTICAL_CHANNELS = [
  { name: 'Culture', slug: 'culture', desc: 'Arts, Civilization & Ideas' },
  { name: 'Leisure', slug: 'leisure', desc: 'Slow Living, Wellness & Travel' },
  { name: 'Newscast', slug: 'newscast', desc: 'Investigative & Current Affairs' },
  { name: 'Odyssey', slug: 'odyssey', desc: 'Technology & Human Frontiers' },
  { name: 'Rendezvous', slug: 'rendezvous', desc: 'Dialogues & In-Depth Interviews' },
];

export function HomeStickySidebar({ trendingArticles = [] }: HomeStickySidebarProps) {
  const topArticle = trendingArticles[0];
  const supportingBriefings = trendingArticles.slice(1, 5);

  return (
    <aside className="w-full h-full relative space-y-8" aria-label="Editorial Sidebar & Advertisements">
      {/* 1. AMAZON AFFILIATE WIDGETS (Replaces Editor's Briefing) */}
      <AmazonAffiliateSidebarWidget />

      {/* 2. CHANNELS & TOPIC PILLARS EXPLORER */}
      <div className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-4 sm:p-4.5 shadow-xs dark:shadow-none transition-colors">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-100 dark:border-slate-800/80">
          <div className="flex items-center space-x-2.5">
            <span className="w-1.5 h-5 bg-editorial-crimson rounded-full shrink-0" />
            <h3 className="font-sans text-base sm:text-lg font-black tracking-tight text-stone-900 dark:text-white">
              Explore Channels
            </h3>
          </div>
          <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-stone-400 dark:text-slate-400 bg-stone-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
            5 Verticals
          </span>
        </div>

        <div className="space-y-0.5">
          {VERTICAL_CHANNELS.map((ch) => (
            <Link
              key={ch.slug}
              href={`/category/${ch.slug}`}
              className="group flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-stone-50/90 dark:hover:bg-slate-850/50 hover:bg-slate-100/60 dark:hover:bg-slate-800/50 transition-all duration-200"
            >
              <div>
                <span className="font-sans font-bold text-[14px] text-stone-900 dark:text-slate-100 group-hover:text-editorial-crimson dark:group-hover:text-red-400 transition-colors block">
                  {ch.name}
                </span>
                <span className="text-[12.5px] font-sans text-stone-500 dark:text-slate-400 block mt-0.5">
                  {ch.desc}
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-stone-300 dark:text-slate-600 group-hover:text-editorial-crimson dark:group-hover:text-red-400 group-hover:translate-x-1 transition-all duration-200" />
            </Link>
          ))}
        </div>
      </div>

      {/* 3. STICKY GOOGLE ADSENSE 300 × 600 PX HALF-PAGE BILLBOARD */}
      <div className="sticky top-24 z-20 space-y-6">
        <div className="ad-slot-wrapper bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-2.5 sm:p-3 shadow-xs dark:shadow-none transition-colors flex flex-col items-center justify-center">
          <AdUnit
            placementKey="home_sidebar_sticky"
            slotId={ADSENSE_CONFIG.slots.footerAbove}
            width={300}
            height={600}
            className="my-0 w-full"
            label="Advertisement • 300 × 600 Half-Page"
          />
        </div>
      </div>
    </aside>
  );
}
