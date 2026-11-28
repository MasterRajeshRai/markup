'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Sparkles,
  Calendar,
  Clock,
  Home as HomeIcon,
  ChevronRight,
  Hash,
  Loader2,
  ArrowDown,
} from 'lucide-react';
import { CmsArticle } from '@/types';
import { formatDate, calculateReadingTime } from '@/lib/utils';
import { BlockRenderer } from './BlockRenderer';
import { ArticleOutline } from './ArticleOutline';
import { ExecutiveSummary } from './ExecutiveSummary';
import { ArticleDiscussionSection } from './ArticleDiscussionSection';
import { AdUnit } from '@/components/monetization/AdUnit';
import { ADSENSE_CONFIG } from '@/lib/monetization';

interface AutoLoadNextArticleProps {
  currentSlug: string;
  categorySlug: string;
  categoryName: string;
  siteUrl?: string;
}

interface StreamArticleItem {
  article: CmsArticle;
  relatedArticles: CmsArticle[];
}

export function AutoLoadNextArticle({
  currentSlug,
  categorySlug,
  categoryName,
  siteUrl = 'https://www.mediabirdmag.com',
}: AutoLoadNextArticleProps) {
  const [streamItems, setStreamItems] = useState<StreamArticleItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [seenSlugs, setSeenSlugs] = useState<string[]>([currentSlug]);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const isFetchingRef = useRef<boolean>(false);

  // 1. Fetch next article with related stories
  const loadNext = useCallback(async () => {
    if (isFetchingRef.current || !hasMore) return;
    isFetchingRef.current = true;
    setLoading(true);

    try {
      const excludeParam = seenSlugs.join(',');
      const res = await fetch(
        `/api/articles/next?slug=${encodeURIComponent(
          currentSlug
        )}&category=${encodeURIComponent(categorySlug)}&exclude=${encodeURIComponent(
          excludeParam
        )}`
      );

      if (!res.ok) {
        setHasMore(false);
        return;
      }

      const data = await res.json();
      if (!data?.article) {
        setHasMore(false);
        return;
      }

      const nextArt: CmsArticle = data.article;
      const related: CmsArticle[] = data.relatedArticles || [];

      setStreamItems((prev) => [...prev, { article: nextArt, relatedArticles: related }]);
      setSeenSlugs((prev) => [...prev, nextArt.slug]);
    } catch (err) {
      console.error('Failed to auto load next article:', err);
      setHasMore(false);
    } finally {
      setLoading(false);
      isFetchingRef.current = false;
    }
  }, [currentSlug, categorySlug, seenSlugs, hasMore]);

  // 2. IntersectionObserver on sentinel to trigger auto-load
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first && first.isIntersecting && !isFetchingRef.current && hasMore) {
          loadNext();
        }
      },
      { rootMargin: '500px 0px 500px 0px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadNext, hasMore]);

  // 3. Track active article in stream to update browser URL and Document Title
  useEffect(() => {
    if (typeof window === 'undefined' || streamItems.length === 0) return;

    const articleElements = document.querySelectorAll('[data-stream-slug]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const slug = entry.target.getAttribute('data-stream-slug');
            const title = entry.target.getAttribute('data-stream-title');
            if (slug && window.location.pathname !== `/${slug}`) {
              window.history.replaceState(null, title || '', `/${slug}`);
              if (title) {
                document.title = `${title} — Media Bird Magazine`;
              }
            }
          }
        });
      },
      { threshold: 0.15 }
    );

    articleElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [streamItems]);

  return (
    <div className="w-full mt-16 sm:mt-24 space-y-24 sm:space-y-32">
      {/* Render each continuous stream article with FULL 3-COLUMN LAYOUT */}
      {streamItems.map(({ article: art, relatedArticles }, artIdx) => {
        const artCatName = art.data?.category || categoryName;
        const artCatSlug = art.data?.category_slug || categorySlug;
        const readTime =
          art.data?.read_time ||
          calculateReadingTime(art.blocks?.[0]?.data?.html);
        const publishedDate = formatDate(art.publishedAt || art.createdAt);
        const authorName =
          art.data?.byline || art.author?.name || 'Team Mediabird Magazine';
        const authorRole =
          art.data?.author_role || `Contributing Writer • ${artCatName}`;
        const authorInitials =
          authorName
            .split(' ')
            .filter(Boolean)
            .map((n: string) => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase() || 'MB';

        return (
          <article
            key={art.id || art.slug}
            data-stream-slug={art.slug}
            data-stream-title={art.title}
            className="w-full max-w-[1440px] mx-auto pt-12 sm:pt-16 border-t-4 border-editorial-crimson/30 dark:border-editorial-crimson/40"
          >
            {/* Stream Eyebrow Indicator */}
            <div className="flex items-center justify-between pb-6 mb-6 border-b border-stone-200/80 dark:border-slate-800/80">
              <div className="flex items-center space-x-2 text-xs font-sans font-extrabold uppercase tracking-widest text-editorial-crimson dark:text-red-400">
                <Sparkles className="w-4 h-4" />
                <span>Next Story</span>
                <span>•</span>
                <span>Story #{artIdx + 2} in Feed</span>
              </div>
              <Link
                href={`/${art.slug}`}
                className="text-xs font-sans font-bold text-stone-500 hover:text-editorial-crimson dark:text-slate-400 dark:hover:text-red-400 transition-colors"
              >
                Permalink
              </Link>
            </div>

            {/* 1. TOP HEADER HERO CARD (MATCHING DEFAULT POST) */}
            <header className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-3xl p-6 sm:p-8 lg:p-10 mb-8 sm:mb-10 shadow-sm dark:shadow-xl relative overflow-hidden backdrop-blur-sm transition-colors duration-200">
              {/* Atmospheric ambient glow */}
              <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 bg-editorial-crimson/5 dark:bg-editorial-crimson/10 rounded-full blur-3xl pointer-events-none" />

              {/* Breadcrumb Navigation */}
              <nav
                className="flex items-center space-x-2 text-xs font-sans text-stone-500 dark:text-slate-400 mb-6 flex-wrap gap-y-1 relative z-10"
                aria-label="Breadcrumb"
              >
                <Link
                  href="/"
                  className="flex items-center space-x-1.5 text-stone-500 hover:text-stone-900 dark:text-slate-400 dark:hover:text-white transition-colors"
                >
                  <HomeIcon className="w-3.5 h-3.5 text-stone-400 dark:text-slate-400" />
                  <span>Home</span>
                </Link>
                <ChevronRight className="w-3 h-3 text-stone-300 dark:text-slate-600 shrink-0" />
                <Link
                  href={`/category/${artCatSlug}`}
                  className="text-stone-500 hover:text-editorial-crimson dark:text-slate-400 dark:hover:text-red-400 transition-colors uppercase font-semibold tracking-wider text-[11px]"
                >
                  {artCatName}
                </Link>
                <ChevronRight className="w-3 h-3 text-stone-300 dark:text-slate-600 shrink-0" />
                <span className="text-stone-700 dark:text-slate-300 font-medium line-clamp-1 max-w-xs sm:max-w-md lg:max-w-xl">
                  {art.title}
                </span>
              </nav>

              {/* Topic & Format Badges */}
              <div className="flex flex-wrap items-center gap-2.5 mb-5 relative z-10">
                <Link
                  href={`/category/${artCatSlug}`}
                  className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-stone-100 dark:bg-slate-800/90 border border-stone-200 dark:border-slate-700/80 text-xs font-sans font-bold text-stone-700 dark:text-slate-200 hover:border-editorial-crimson hover:text-editorial-crimson dark:hover:text-red-400 transition-colors shadow-xs"
                >
                  <Hash className="w-3 h-3 text-editorial-crimson" />
                  <span>{artCatName}</span>
                </Link>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-stone-100/70 dark:bg-slate-800/50 border border-stone-200/70 dark:border-slate-700/50 text-xs font-sans font-semibold text-stone-600 dark:text-slate-300 shadow-xs">
                  {readTime > 6 ? 'Deep Dive Analysis' : 'Step-by-Step Guide'}
                </span>
              </div>

              {/* Headline */}
              <h1 className="font-sans text-2xl sm:text-3xl lg:text-4xl xl:text-[40px] font-extrabold tracking-tight text-stone-900 dark:text-white leading-[1.22] mb-4 relative z-10">
                {art.title}
              </h1>

              {/* Subtitle / Lead Excerpt */}
              {art.data?.summary && (
                <p className="font-sans text-base sm:text-lg text-stone-600 dark:text-slate-300 leading-relaxed max-w-4xl mb-7 relative z-10">
                  {art.data.summary}
                </p>
              )}

              {/* Author Meta Box */}
              <div className="bg-stone-50/90 dark:bg-[#131c30]/90 border border-stone-200/80 dark:border-slate-700/60 rounded-2xl p-4 sm:px-6 sm:py-4 flex flex-wrap items-center justify-between gap-4 relative z-10 shadow-xs dark:shadow-inner transition-colors">
                <div className="flex items-center space-x-3.5">
                  <div className="w-11 h-11 rounded-full bg-editorial-crimson/15 dark:bg-editorial-crimson/25 text-editorial-crimson dark:text-red-300 border border-editorial-crimson/30 dark:border-editorial-crimson/40 flex items-center justify-center font-bold text-sm shadow-xs shrink-0 select-none">
                    {authorInitials}
                  </div>
                  <div>
                    <h4 className="font-sans font-bold text-stone-900 dark:text-white text-sm sm:text-base leading-tight">
                      {authorName}
                    </h4>
                    <p className="font-sans text-xs text-stone-500 dark:text-slate-400 leading-tight mt-0.5">
                      {authorRole}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs font-sans text-stone-500 dark:text-slate-400">
                  <div className="flex items-center space-x-1.5">
                    <Calendar className="w-4 h-4 text-stone-400 dark:text-slate-400" />
                    <time dateTime={art.publishedAt}>Published: {publishedDate}</time>
                  </div>
                  <span>•</span>
                  <div className="flex items-center space-x-1.5">
                    <Clock className="w-4 h-4 text-stone-400 dark:text-slate-400" />
                    <span>{readTime} min read</span>
                  </div>
                </div>
              </div>
            </header>

            {/* 2. EXACT 3-COLUMN MAIN CONTENT GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[250px_minmax(0,1fr)_340px] gap-8 xl:gap-9 w-full">
              {/* 2.1 LEFT COLUMN: STICKY OUTLINE & SOCIAL SHARE */}
              <aside className="hidden xl:block xl:order-1 w-full">
                <div className="sticky top-24 z-20">
                  <ArticleOutline
                    articleTitle={art.title}
                    articleUrl={`${siteUrl}/${art.slug}`}
                    commentCount={0}
                    contentSelector={`[data-stream-slug="${art.slug}"] .editorial-content`}
                  />
                </div>
              </aside>

              {/* 2.2 CENTER COLUMN: COVER, SUMMARY, BODY, DISCUSSION */}
              <div className="order-1 xl:order-2 min-w-0 w-full">
                {/* Featured Image */}
                {art.data?.featured_image && (
                  <figure className="mb-8">
                    <div className="relative aspect-[16/9] sm:aspect-[21/10] w-full rounded-2xl overflow-hidden shadow-sm dark:shadow-xl border border-stone-200/80 dark:border-slate-800/80 bg-stone-100 dark:bg-slate-900">
                      <Image
                        src={art.data.featured_image}
                        alt={art.data.featured_image_alt || art.title}
                        fill
                        sizes="(max-width: 1200px) 100vw, 850px"
                        className="object-cover"
                      />
                    </div>
                    {art.data.featured_image_alt && (
                      <figcaption className="text-xs text-stone-500 dark:text-slate-400 text-center mt-2.5 italic font-sans">
                        {art.data.featured_image_alt}
                      </figcaption>
                    )}
                  </figure>
                )}

                {/* AI Executive Summary */}
                <ExecutiveSummary
                  summary={art.data?.summary}
                  title={art.title}
                  category={artCatName}
                />

                {/* Article Content Body with interactive FAQ Accordion */}
                <div className="bg-white dark:bg-[#0e1626]/60 border border-stone-200/90 dark:border-slate-800/60 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm dark:shadow-lg backdrop-blur-sm transition-colors duration-200">
                  <BlockRenderer
                    blocks={art.blocks}
                    categorySlug={artCatSlug}
                  />

                  {/* Dynamic in-content ad for this post */}
                  <div className="my-10 p-4 rounded-2xl bg-stone-50/80 dark:bg-[#090e18] border border-stone-200/80 dark:border-slate-800/80 shadow-xs dark:shadow-md transition-colors">
                    <AdUnit
                      key={`ad-stream-incontent-${art.slug}`}
                      slotId={ADSENSE_CONFIG.slots.articleInContent1}
                      minHeight="280px"
                      label={`Advertisement • Story #${artIdx + 2}`}
                    />
                  </div>

                  {/* Bottom Ad Unit for this post */}
                  <div className="my-10 p-4 rounded-2xl bg-stone-50/80 dark:bg-[#090e18] border border-stone-200/80 dark:border-slate-800/80 shadow-xs dark:shadow-md transition-colors">
                    <AdUnit
                      key={`ad-stream-bottom-${art.slug}`}
                      slotId={ADSENSE_CONFIG.slots.articleInContent2}
                      minHeight="280px"
                      label="Sponsored Content"
                    />
                  </div>

                  {/* Author Bio Card */}
                  <div className="mt-12 p-6 bg-stone-50 dark:bg-[#090e18] border border-stone-200/80 dark:border-slate-800/80 rounded-2xl flex items-start space-x-4 shadow-xs transition-colors">
                    <div className="w-12 h-12 rounded-full bg-editorial-crimson/15 dark:bg-editorial-crimson/25 text-editorial-crimson dark:text-red-300 border border-editorial-crimson/30 dark:border-editorial-crimson/40 font-sans font-bold text-xl flex items-center justify-center shrink-0 select-none">
                      {authorInitials.charAt(0)}
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-sans text-base sm:text-lg font-bold text-stone-900 dark:text-white">
                        {authorName}
                      </h4>
                      <p className="font-sans text-xs text-stone-600 dark:text-slate-400 leading-relaxed">
                        Contributing writer for Media Bird Magazine. Covering cultural shifts, investigative journalism, and intellectual inquiry with depth and slow deliberation.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Discussion Section & Comment Modal for Streamed Article */}
                <ArticleDiscussionSection
                  articleTitle={art.title}
                  articleSlug={art.slug}
                />
              </div>

              {/* 2.3 RIGHT COLUMN: "MORE LIKE THIS" & STICKY 300x600 AD */}
              <aside className="order-2 xl:order-3 w-full space-y-6">
                {/* Card: MORE LIKE THIS */}
                {relatedArticles && relatedArticles.length > 0 && (
                  <div className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm dark:shadow-lg space-y-4 transition-colors">
                    <div className="flex items-center space-x-2.5 pb-3 border-b border-stone-200/80 dark:border-slate-800/80">
                      <span className="w-1.5 h-4 bg-editorial-crimson rounded-full shrink-0" />
                      <h3 className="font-sans text-xs uppercase tracking-wider font-extrabold text-stone-800 dark:text-slate-300">
                        More Like This
                      </h3>
                    </div>

                    <div className="divide-y divide-stone-200/80 dark:divide-slate-800/80">
                      {relatedArticles.map((rel: any) => (
                        <article key={rel.id || rel.slug} className="py-3 first:pt-1 last:pb-1 group">
                          <div className="flex items-center space-x-2 text-[10px] font-sans text-stone-400 dark:text-slate-500 mb-1">
                            <span className="text-editorial-crimson dark:text-red-400 uppercase font-bold tracking-wider">
                              {rel.data?.category || artCatName}
                            </span>
                            <span>•</span>
                            <span>{rel.data?.read_time || 4} min read</span>
                          </div>
                          <h4 className="font-sans text-sm font-bold text-stone-800 dark:text-slate-200 group-hover:text-editorial-crimson dark:group-hover:text-red-400 transition-colors line-clamp-2 leading-snug">
                            <Link href={`/${rel.slug}`}>{rel.title}</Link>
                          </h4>
                        </article>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sticky 300 × 600 px Half-Page AdSense Billboard for this post */}
                <div className="sticky top-24 z-20 space-y-4">
                  <div className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-4 shadow-sm dark:shadow-lg text-center transition-colors">
                    <AdUnit
                      key={`ad-stream-sidebar-${art.slug}`}
                      slotId={ADSENSE_CONFIG.slots.articleSidebar}
                      width={300}
                      height={600}
                      className="my-0 w-full"
                      label={`Advertisement • Story #${artIdx + 2} (300 × 600)`}
                    />
                  </div>
                </div>
              </aside>
            </div>
          </article>
        );
      })}

      {/* Sentinel & Loading Trigger */}
      <div ref={sentinelRef} className="py-10 text-center">
        {loading ? (
          <div className="inline-flex items-center space-x-3 px-6 py-3 rounded-full bg-white dark:bg-[#0e1626] border border-stone-200 dark:border-slate-800 shadow-md animate-pulse">
            <Loader2 className="w-5 h-5 text-editorial-crimson animate-spin" />
            <span className="font-sans text-xs font-bold text-stone-700 dark:text-slate-300">
              Loading next story...
            </span>
          </div>
        ) : hasMore ? (
          <div className="inline-flex items-center space-x-2 text-xs font-sans font-bold uppercase tracking-widest text-stone-400 dark:text-slate-500">
            <ArrowDown className="w-4 h-4 text-editorial-crimson animate-bounce" />
            <span>Scroll down for next story</span>
          </div>
        ) : (
          <p className="text-xs font-sans text-stone-400 dark:text-slate-500 italic">
            You have reached the end of recommended stories.
          </p>
        )}
      </div>
    </div>
  );
}
