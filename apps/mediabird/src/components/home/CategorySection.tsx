'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Clock, Plus, Loader2 } from 'lucide-react';
import { CmsArticle, CmsCategory } from '@/types';
import { formatShortDate } from '@/lib/utils';
import { AdUnit } from '@/components/monetization/AdUnit';
import { ADSENSE_CONFIG } from '@/lib/monetization';

interface CategorySectionProps {
  category: CmsCategory;
  articles: CmsArticle[];
  layout?: string;
  totalArticles?: number;
  adSlotId?: string;
}

const CATEGORY_TAGLINES: Record<string, string> = {
  culture: 'Arts, Civilization & Intellectual Inquiry',
  leisure: 'Slow Living, Wellness & Mindful Exploration',
  newscast: 'Investigative Reports & Current Affairs',
  technology: 'Computing, Artificial Intelligence & Breakthrough Devices',
  odyssey: 'Technology, Science & Human Frontiers',
  rendezvous: 'In-Depth Dialogues & Cultural Interviews',
};

export function CategorySection({
  category,
  articles: initialArticles,
  totalArticles,
  adSlotId,
}: CategorySectionProps) {
  const [articles, setArticles] = useState<CmsArticle[]>(initialArticles || []);
  const [page, setPage] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(
    totalArticles !== undefined
      ? (initialArticles?.length || 0) < totalArticles
      : true
  );
  const [error, setError] = useState<string | null>(null);

  if (!articles || articles.length === 0) return null;

  const handleLoadMore = async () => {
    if (isLoading || !hasMore) return;
    setIsLoading(true);
    setError(null);
    const nextPage = page + 1;

    try {
      const res = await fetch(
        `/api/articles?category=${encodeURIComponent(category.slug)}&page=${nextPage}&limit=5`
      );
      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }
      const json = await res.json();
      const incoming: CmsArticle[] = json.data || [];

      if (!incoming || incoming.length === 0) {
        setHasMore(false);
      } else {
        setArticles((prev) => {
          const seen = new Set(prev.map((a) => a.id || a.slug));
          const deduplicated = incoming.filter(
            (a) => !seen.has(a.id || a.slug)
          );
          if (deduplicated.length === 0) {
            setHasMore(false);
            return prev;
          }
          const updated = [...prev, ...deduplicated];
          if (totalArticles && updated.length >= totalArticles) {
            setHasMore(false);
          }
          return updated;
        });

        setPage(nextPage);

        if (json.meta && json.meta.hasNextPage === false) {
          setHasMore(false);
        }
      }
    } catch (err: any) {
      console.error(`Failed to load more articles for ${category.name}:`, err);
      setError('Unable to load more stories. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Leisure-style structure: Top 2-Card Grid + Stacked List View for all following articles
  const gridArticles = articles.slice(0, 2);
  const listArticles = articles.slice(2);
  const tagline = CATEGORY_TAGLINES[category.slug?.toLowerCase()] || '';

  return (
    <section
      className="pt-8 first:pt-0"
      aria-label={`Category ${category.name}`}
    >
      {/* 1. EDITORIAL SECTION MASTHEAD WITH TAGLINE */}
      <div className="flex items-end justify-between mb-6 pb-3.5 border-b border-stone-200/80 dark:border-slate-800/80">
        <div className="space-y-1">
          <div className="flex items-center space-x-3">
            <span className="w-1.5 h-6 sm:h-7 bg-editorial-crimson rounded-full shrink-0" />
            <h2 className="font-sans text-2xl sm:text-3xl font-black tracking-tight text-stone-900 dark:text-white">
              <Link
                href={`/category/${category.slug}`}
                className="hover:text-editorial-crimson dark:hover:text-red-400 transition-colors duration-200"
              >
                {category.name}
              </Link>
            </h2>
          </div>
          {tagline && (
            <p className="font-sans text-xs sm:text-sm text-stone-500 dark:text-slate-400 pl-4.5">
              {tagline}
            </p>
          )}
        </div>

        <Link
          href={`/category/${category.slug}`}
          className="group inline-flex items-center space-x-1.5 text-xs sm:text-sm font-sans font-bold text-editorial-crimson dark:text-red-400 hover:text-red-900 dark:hover:text-red-300 transition-colors shrink-0 pb-1"
        >
          <span>Explore All</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      </div>

      {/* 2. NEAT & CLEAN LEISURE-STYLE STRUCTURE */}
      <div className="space-y-4">
        {/* Top 2-Column Grid with Light Shadow & Border */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {gridArticles.map((art) => (
            <article
              key={art.id || art.slug}
              className="group bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg dark:hover:shadow-slate-900/50 hover:border-stone-300 dark:hover:border-slate-700 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between cursor-pointer"
            >
              <div>
                <Link
                  href={`/${art.slug}`}
                  className="block relative aspect-widescreen aspect-[1.91/1] w-full overflow-hidden bg-stone-100 dark:bg-slate-900"
                >
                  {art.data?.featured_image ? (
                    <Image
                      src={art.data.featured_image}
                      alt={art.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-stone-200 dark:bg-slate-800 text-stone-400 dark:text-slate-500 font-sans text-sm">
                      Media Bird
                    </div>
                  )}
                  <div className="absolute top-3 left-3 z-10">
                    <span className="px-3 py-1 rounded-full bg-editorial-crimson/95 backdrop-blur-xs text-white font-sans text-[10px] uppercase font-bold tracking-wider shadow-sm border border-white/10">
                      {category.name}
                    </span>
                  </div>
                </Link>

                <div className="p-5 space-y-2">
                  <div className="flex items-center space-x-2 text-xs font-sans text-stone-400 dark:text-slate-500">
                    <span className="font-semibold text-stone-600 dark:text-slate-400">
                      {art.data?.byline || category.name}
                    </span>
                    <span>•</span>
                    <span>{formatShortDate(art.publishedAt || art.createdAt)}</span>
                    <span>•</span>
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3 h-3 text-stone-400 dark:text-slate-500" />
                      <span>{art.data?.read_time || 4} min</span>
                    </span>
                  </div>

                  <h3 className="font-sans text-[20px] font-bold text-stone-900 dark:text-slate-100 leading-snug line-clamp-2 group-hover:text-editorial-crimson dark:group-hover:text-red-400 transition-colors duration-200">
                    <Link href={`/${art.slug}`}>{art.title}</Link>
                  </h3>

                  {art.data?.summary && (
                    <p className="font-sans text-[16px] text-stone-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {art.data.summary}
                    </p>
                  )}
                </div>
              </div>

              <div className="px-5 pb-5 pt-0 flex items-center justify-end text-xs font-sans">
                <span className="text-editorial-crimson dark:text-red-400 font-bold inline-flex items-center space-x-1 group-hover:underline">
                  <span>Read Story</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* Stacked List View: Neat, Clean, Light Border & Shadow */}
        {listArticles.length > 0 && (
          <div className="space-y-3.5">
            {listArticles.map((art) => (
              <article
                key={art.id || art.slug}
                className="group bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-3.5 sm:p-4 shadow-xs hover:shadow-md dark:hover:shadow-slate-900/50 hover:border-stone-300 dark:hover:border-slate-700 hover:-translate-y-0.5 transition-all duration-300 flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-5 cursor-pointer"
              >
                <Link
                  href={`/${art.slug}`}
                  className="block relative w-full sm:w-44 aspect-widescreen aspect-[1.91/1] shrink-0 rounded-xl overflow-hidden bg-stone-100 dark:bg-slate-900"
                >
                  {art.data?.featured_image ? (
                    <Image
                      src={art.data.featured_image}
                      alt={art.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 180px"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-stone-200 dark:bg-slate-800 text-stone-400 dark:text-slate-500 text-xs">
                      MB
                    </div>
                  )}
                </Link>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center space-x-2 text-xs font-sans text-stone-400 dark:text-slate-500">
                    <span className="font-bold text-editorial-crimson dark:text-red-400 uppercase tracking-wider text-[11px]">
                      {category.name}
                    </span>
                    <span>•</span>
                    <span>{formatShortDate(art.publishedAt || art.createdAt)}</span>
                    <span>•</span>
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3 h-3 text-stone-400 dark:text-slate-500" />
                      <span>{art.data?.read_time || 4} min</span>
                    </span>
                  </div>

                  <h4 className="font-sans text-[20px] font-bold text-stone-900 dark:text-slate-100 leading-snug line-clamp-2 group-hover:text-editorial-crimson dark:group-hover:text-red-400 transition-colors duration-200">
                    <Link href={`/${art.slug}`}>{art.title}</Link>
                  </h4>

                  {art.data?.summary && (
                    <p className="font-sans text-[16px] text-stone-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {art.data.summary}
                    </p>
                  )}
                </div>

                <div className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-stone-50 dark:bg-slate-900 group-hover:bg-editorial-crimson group-hover:text-white border border-stone-200/60 dark:border-slate-800 text-stone-400 dark:text-slate-400 transition-all duration-300 shrink-0">
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </div>
              </article>
            ))}
          </div>
        )}

        {/* 3. LOAD MORE CONTROLS */}
        <div className="pt-3 flex flex-col items-center justify-center space-y-2">
          {hasMore ? (
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={isLoading}
              className="inline-flex items-center justify-center space-x-2 px-6 py-2.5 sm:py-3 rounded-full border border-stone-300 dark:border-slate-700 bg-white dark:bg-[#0e1626] hover:bg-stone-50 dark:hover:bg-slate-800 text-stone-800 dark:text-slate-200 text-xs sm:text-sm font-sans font-bold uppercase tracking-wider shadow-2xs hover:shadow-md hover:border-editorial-crimson/50 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed group"
              aria-label={`Load more ${category.name} stories`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-editorial-crimson" />
                  <span>Loading {category.name} Stories...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 text-editorial-crimson group-hover:rotate-90 transition-transform duration-200" />
                  <span>Load More {category.name} Stories</span>
                </>
              )}
            </button>
          ) : (
            <div className="text-center py-2 text-xs font-sans text-stone-500 dark:text-slate-400">
              <span>All latest {category.name} stories loaded. </span>
              <Link
                href={`/category/${category.slug}`}
                className="font-bold text-editorial-crimson dark:text-red-400 hover:underline inline-flex items-center space-x-1 ml-1"
              >
                <span>Explore Complete {category.name} Archive</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {error && (
            <div className="text-center text-xs text-red-600 dark:text-red-400">
              <span>{error} </span>
              <button
                type="button"
                onClick={handleLoadMore}
                className="underline font-bold ml-1 hover:text-red-800 cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}
        </div>

        {/* 4. SECTION CLOSING AD PLACEMENT */}
        <div className="ad-slot-wrapper pt-6">
          <div className="bg-stone-50/70 dark:bg-[#0e1626]/80 border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-4 shadow-2xs dark:shadow-none transition-colors">
            <AdUnit
              placementKey="home_section_breaks"
              slotId={adSlotId || ADSENSE_CONFIG.slots.categoryInFeed}
              className="my-0 w-full"
              label={`Editorial In-Feed Advertisement • ${category.name}`}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
