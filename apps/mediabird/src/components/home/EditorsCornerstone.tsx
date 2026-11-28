'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { CmsArticle } from '@/types';

interface EditorsCornerstoneProps {
  articles: CmsArticle[];
}

const VIEW_METRICS = [
  '1.4M VIEWS',
  '1.2M VIEWS',
  '1.5M VIEWS',
  '1.1M VIEWS',
  '980K VIEWS',
  '1.3M VIEWS',
  '1.6M VIEWS',
  '1.1M VIEWS',
  '890K VIEWS',
  '1.2M VIEWS',
];

const CARDS_PER_PAGE = 4;

export function EditorsCornerstone({ articles }: EditorsCornerstoneProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const top10 = articles.slice(0, 10);
  if (top10.length === 0) return null;

  // Chunk top 10 articles into pages of 4 items each (no horizontal scrollbar)
  const pages: CmsArticle[][] = [];
  for (let i = 0; i < top10.length; i += CARDS_PER_PAGE) {
    pages.push(top10.slice(i, i + CARDS_PER_PAGE));
  }
  const totalPages = pages.length;

  const prevPage = () => {
    setCurrentPage((prev) => Math.max(0, prev - 1));
  };

  const nextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    if (deltaX > 50) {
      prevPage();
    } else if (deltaX < -50) {
      nextPage();
    }
    touchStartX.current = null;
  };

  return (
    <section className="mb-16 mt-4" aria-label="Trending and Cornerstone Stories">
      {/* 1. SECTION MASTHEAD WITH CONTROLS IN HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4 pb-4 border-b border-stone-200/80 dark:border-slate-800/80">
        <div>
          {/* Top Flame Pill Badge */}
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-red-50 dark:bg-red-950/40 border border-red-100/90 dark:border-red-900/40 rounded-full text-xs font-bold text-editorial-crimson dark:text-red-400 tracking-wider uppercase mb-2 select-none shadow-2xs">
            <Flame className="w-3.5 h-3.5 fill-editorial-crimson dark:fill-red-400 text-editorial-crimson dark:text-red-400" />
            <span>Trending Now</span>
          </div>

          {/* Section Heading */}
          <h2 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-stone-900 dark:text-white">
            Editor’s Cornerstone
          </h2>

          {/* Section Subtitle */}
          <p className="font-sans text-sm sm:text-base text-stone-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
            The top dispatches, critical essays, and cultural updates capturing readers’ attention today.
          </p>
        </div>

        {/* Carousel Controls in Masthead */}
        <div className="flex items-center space-x-3 shrink-0">
          <button
            onClick={prevPage}
            disabled={currentPage === 0}
            aria-label="Previous trending stories"
            className="w-10 h-10 rounded-full border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-center text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white hover:border-stone-400 dark:hover:border-slate-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-xs hover:shadow-md cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center space-x-1.5">
            {pages.map((_, pIdx) => {
              const isActive = currentPage === pIdx;
              return (
                <button
                  key={pIdx}
                  onClick={() => setCurrentPage(pIdx)}
                  aria-label={`Go to page ${pIdx + 1}`}
                  className={`transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'w-7 h-2 rounded-full bg-editorial-crimson'
                      : 'w-2 h-2 rounded-full bg-stone-300 dark:bg-slate-700 hover:bg-stone-400 dark:hover:bg-slate-600'
                  }`}
                />
              );
            })}
          </div>

          <button
            onClick={nextPage}
            disabled={currentPage >= totalPages - 1}
            aria-label="Next trending stories"
            className="w-10 h-10 rounded-full border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-center text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white hover:border-stone-400 dark:hover:border-slate-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-xs hover:shadow-md cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 2. NON-SCROLLING 4-CARD CAROUSEL SLIDER */}
      <div
        className="w-full overflow-hidden select-none focus:outline-none"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') prevPage();
          if (e.key === 'ArrowRight') nextPage();
        }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-label="Trending stories carousel"
      >
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${currentPage * 100}%)` }}
        >
          {pages.map((pageArticles, pageIdx) => (
            <div
              key={pageIdx}
              className="w-full shrink-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {pageArticles.map((art, itemIdx) => {
                const rankNumber = pageIdx * CARDS_PER_PAGE + itemIdx + 1;
                const categoryName = (
                  art.data?.category ||
                  art.taxonomies?.[0]?.name ||
                  'CULTURE'
                ).toUpperCase();
                const imageUrl = art.data?.featured_image;
                const imageAlt = art.data?.featured_image_alt || art.title;
                const summary = art.data?.summary || '';
                const views = VIEW_METRICS[(rankNumber - 1) % VIEW_METRICS.length];

                return (
                  <article
                    key={art.id}
                    className="group bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg dark:hover:shadow-slate-900/50 hover:border-stone-300 dark:hover:border-slate-700 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between cursor-pointer"
                  >
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        {/* Image Container with Top-Left Rank Badge */}
                        <Link
                          href={`/${art.slug}`}
                          className="block relative aspect-widescreen aspect-[1.91/1] w-full overflow-hidden bg-stone-100 dark:bg-slate-900"
                        >
                          {imageUrl ? (
                            <Image
                              src={imageUrl}
                              alt={imageAlt}
                              fill
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-stone-200 dark:bg-slate-800 text-stone-400 dark:text-slate-500 font-sans text-sm font-bold">
                              Media Bird
                            </div>
                          )}

                          {/* Rank Badge (#1, #2, #3, ...) */}
                          <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-stone-900/80 backdrop-blur-md text-white flex items-center justify-center font-sans font-extrabold text-xs shadow-md z-10 select-none tracking-wider border border-white/20">
                            #{rankNumber}
                          </div>
                        </Link>

                        <div className="p-5 space-y-2">
                          {/* Metadata: Category & Views */}
                          <div className="flex items-center text-xs tracking-wider uppercase font-sans">
                            <span className="font-bold text-editorial-crimson dark:text-red-400">{categoryName}</span>
                            <span className="mx-2 text-stone-300 dark:text-slate-700">•</span>
                            <span className="font-medium text-stone-400 dark:text-slate-500">{views}</span>
                          </div>

                          {/* Story Title */}
                          <h3 className="font-sans text-[20px] font-bold text-stone-900 dark:text-slate-100 leading-snug line-clamp-2 group-hover:text-editorial-crimson dark:group-hover:text-red-400 transition-colors duration-200">
                            <Link href={`/${art.slug}`}>
                              {art.title}
                            </Link>
                          </h3>

                          {/* Story Summary Excerpt */}
                          {summary && (
                            <p className="font-sans text-[16px] text-stone-600 dark:text-slate-400 line-clamp-2 leading-relaxed mt-2 font-normal">
                              {summary}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="px-5 pb-5 pt-0 flex items-center justify-between text-xs font-sans text-stone-400 dark:text-slate-500 border-t border-stone-100 dark:border-slate-800/80 pt-3 mt-1">
                        <span className="truncate max-w-[150px]">{art.data?.byline || 'Editorial Staff'}</span>
                        <span className="text-editorial-crimson dark:text-red-400 font-bold inline-flex items-center space-x-1 group-hover:underline shrink-0">
                          <span>Read Story →</span>
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
