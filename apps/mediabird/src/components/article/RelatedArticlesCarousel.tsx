'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Clock, Sparkles, ArrowRight } from 'lucide-react';
import { CmsArticle } from '@/types';
import { formatShortDate, normalizeImageUrl } from '@/lib/utils';
import { getAuthorHref } from '@/lib/authors';

interface RelatedArticlesCarouselProps {
  articles: CmsArticle[];
  currentCategory?: string;
  title?: string;
}

export function RelatedArticlesCarousel({
  articles,
  currentCategory = 'Editorial',
  title = 'Recommended Reading & Related Stories',
}: RelatedArticlesCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (!articles || articles.length === 0) return null;

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 380;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section
      aria-label="Related Stories Carousel"
      className="mt-14 sm:mt-18 pt-10 border-t border-stone-200/90 dark:border-slate-800/80 w-full"
    >
      {/* Carousel Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <div className="flex items-center space-x-2 text-[11px] font-sans font-extrabold uppercase tracking-widest text-editorial-crimson dark:text-red-400 mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Continue Exploring</span>
            <span>•</span>
            <span>{currentCategory}</span>
          </div>
          <h2 className="font-sans text-2xl sm:text-3xl font-black text-stone-900 dark:text-white tracking-tight">
            {title}
          </h2>
        </div>

        {/* Navigation Arrow Controls */}
        <div className="flex items-center space-x-2 shrink-0">
          <button
            type="button"
            onClick={() => handleScroll('left')}
            aria-label="Previous related stories"
            className="w-9 h-9 rounded-full bg-white dark:bg-slate-800/90 border border-stone-200 dark:border-slate-700/80 text-stone-700 dark:text-slate-300 hover:bg-editorial-crimson hover:text-white dark:hover:bg-editorial-crimson dark:hover:text-white flex items-center justify-center transition-all shadow-xs cursor-pointer group"
          >
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          </button>
          <button
            type="button"
            onClick={() => handleScroll('right')}
            aria-label="Next related stories"
            className="w-9 h-9 rounded-full bg-white dark:bg-slate-800/90 border border-stone-200 dark:border-slate-700/80 text-stone-700 dark:text-slate-300 hover:bg-editorial-crimson hover:text-white dark:hover:bg-editorial-crimson dark:hover:text-white flex items-center justify-center transition-all shadow-xs cursor-pointer group"
          >
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* Carousel Track */}
      <div
        ref={scrollRef}
        className="flex gap-5 sm:gap-6 overflow-x-auto snap-x snap-mandatory pb-4 pt-1 px-1 scroll-smooth no-scrollbar"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {articles.map((art) => {
          const category = art.data?.category || art.taxonomies?.[0]?.name || currentCategory;
          const readTime = art.data?.read_time || 4;
          const date = formatShortDate(art.publishedAt || art.createdAt);
          const author = art.data?.byline || art.author?.name || 'Media Bird';

          return (
            <article
              key={art.id || art.slug}
              className="w-[280px] sm:w-[320px] md:w-[350px] shrink-0 snap-start flex flex-col bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl dark:shadow-md dark:hover:shadow-2xl transition-all duration-200 group"
            >
              {/* Thumbnail with overlay badge */}
              <Link
                href={`/${art.slug}`}
                className="relative aspect-[16/10] w-full bg-stone-100 dark:bg-slate-900 overflow-hidden block"
              >
                {art.data?.featured_image ? (
                  <Image
                    src={normalizeImageUrl(art.data.featured_image)}
                    alt={art.data.featured_image_alt || art.title}
                    fill
                    sizes="(max-width: 768px) 280px, 350px"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-stone-100 dark:bg-slate-800 text-stone-400 dark:text-slate-600 text-xs font-sans">
                    Media Bird Magazine
                  </div>
                )}
                <div className="absolute top-3 left-3 z-10">
                  <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-sans font-bold uppercase tracking-wider">
                    {category}
                  </span>
                </div>
              </Link>

              {/* Card Content */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-2 text-[11px] font-sans text-stone-400 dark:text-slate-500 mb-2">
                    <span>{date}</span>
                    <span>•</span>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{readTime} min read</span>
                    </div>
                  </div>

                  <h3 className="font-sans text-base sm:text-lg font-bold text-stone-900 dark:text-white group-hover:text-editorial-crimson dark:group-hover:text-red-400 transition-colors line-clamp-2 leading-snug">
                    <Link href={`/${art.slug}`}>{art.title}</Link>
                  </h3>

                  {art.data?.summary && (
                    <p className="font-sans text-xs text-stone-600 dark:text-slate-400 leading-relaxed mt-2 line-clamp-2">
                      {art.data.summary}
                    </p>
                  )}
                </div>

                {/* Card Footer */}
                <div className="mt-4 pt-3.5 border-t border-stone-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-sans">
                  <Link
                    href={getAuthorHref(author)}
                    className="text-stone-500 dark:text-slate-400 hover:text-editorial-crimson dark:hover:text-red-400 hover:underline underline-offset-2 font-medium truncate max-w-[180px] transition-colors"
                  >
                    {author}
                  </Link>
                  <Link
                    href={`/${art.slug}`}
                    className="text-editorial-crimson dark:text-red-400 font-bold inline-flex items-center space-x-1 group-hover:translate-x-1 transition-transform"
                  >
                    <span>Read</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
