import React from 'react';
import Link from 'next/link';
import { CmsArticle } from '@/types';
import { AdUnit } from '@/components/monetization/AdUnit';
import { ADSENSE_CONFIG } from '@/lib/monetization';

interface SinglePostSidebarProps {
  title?: string;
  articles?: CmsArticle[];
  className?: string;
}

export function SinglePostSidebar({
  title = 'More Like This',
  articles = [],
  className = '',
}: SinglePostSidebarProps) {
  return (
    <aside className={`w-full space-y-6 ${className}`.trim()} aria-label="Editorial Sidebar">
      {/* 1. "MORE LIKE THIS" / TRENDING ARTICLES CARD */}
      {articles.length > 0 && (
        <div className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-4 sm:p-4.5 shadow-sm dark:shadow-lg space-y-3.5 transition-colors">
          <div className="flex items-center space-x-2.5 pb-2.5 border-b border-stone-200/80 dark:border-slate-800/80">
            <span className="w-1.5 h-4 bg-editorial-crimson rounded-full shrink-0" />
            <h3 className="font-sans text-xs uppercase tracking-wider font-extrabold text-stone-800 dark:text-slate-300">
              {title}
            </h3>
          </div>

          <div className="divide-y divide-stone-200/80 dark:divide-slate-800/80">
            {articles.map((art) => {
              const catName = art.data?.category || art.taxonomies?.[0]?.name || 'Culture';
              const readTime = art.data?.read_time || 4;

              return (
                <article key={art.id} className="py-2.5 first:pt-1 last:pb-1 group">
                  <div className="flex items-center space-x-2 text-[10px] font-sans text-stone-400 dark:text-slate-500 mb-1">
                    <span className="text-editorial-crimson dark:text-red-400 uppercase font-bold tracking-wider">
                      {catName}
                    </span>
                    <span>•</span>
                    <span>{readTime} min read</span>
                  </div>
                  <h4 className="font-sans text-sm font-bold text-stone-800 dark:text-slate-200 group-hover:text-editorial-crimson dark:group-hover:text-red-400 transition-colors line-clamp-2 leading-snug">
                    <Link href={`/${art.slug}`}>{art.title}</Link>
                  </h4>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. STICKY 300 × 600 PX HALF-PAGE ADSENSE BILLBOARD */}
      <div className="sticky top-24 z-20 space-y-4">
        <div className="ad-slot-wrapper bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-2.5 sm:p-3 shadow-sm dark:shadow-lg text-center transition-colors flex flex-col items-center justify-center">
          <AdUnit
            slotId={ADSENSE_CONFIG.slots.articleSidebar}
            placementKey="article_sidebar"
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
