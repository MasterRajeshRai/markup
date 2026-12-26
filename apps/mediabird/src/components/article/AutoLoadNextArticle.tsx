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
  MessageSquare,
} from 'lucide-react';
import { CmsArticle } from '@/types';
import { formatDate, calculateReadingTime, cleanExcerpt, normalizeImageUrl } from '@/lib/utils';
import { getAuthorHref } from '@/lib/authors';
import { BlockRenderer } from './BlockRenderer';
import { ArticleOutline } from './ArticleOutline';
import { ExecutiveSummary } from './ExecutiveSummary';
import { ArticleDiscussionSection } from './ArticleDiscussionSection';
import { SinglePostSidebar } from './SinglePostSidebar';
import { AdUnit } from '@/components/monetization/AdUnit';
import { ADSENSE_CONFIG } from '@/lib/monetization';

interface AutoLoadNextArticleProps {
  currentSlug: string;
  currentTitle?: string;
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
  currentTitle,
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

  // 3. Track active article in stream to dynamically update browser URL and Document Title
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let ticking = false;

    const checkActiveArticle = () => {
      const articleElements = Array.from(
        document.querySelectorAll<HTMLElement>('[data-stream-slug]')
      );
      if (articleElements.length === 0) return;

      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      const readingLine = viewportHeight * 0.35; // Reading line positioned at upper 35% of viewport

      let activeElement: HTMLElement | null = null;
      let minDistance = Infinity;

      for (const el of articleElements) {
        const rect = el.getBoundingClientRect();
        // Check if reading line falls within this article
        if (rect.top <= readingLine && rect.bottom >= readingLine) {
          activeElement = el;
          break;
        }

        // Closest fallback if between margins
        const distance = Math.abs(rect.top - readingLine);
        if (distance < minDistance) {
          minDistance = distance;
          activeElement = el;
        }
      }

      if (activeElement) {
        const slug = activeElement.getAttribute('data-stream-slug');
        const title = activeElement.getAttribute('data-stream-title');
        if (slug) {
          const targetPath = `/${slug}`;
          if (window.location.pathname !== targetPath) {
            window.history.replaceState(null, title || '', targetPath);
            if (title) {
              document.title = `${title} — Media Bird Magazine`;
            }
          }
        }
      }
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          checkActiveArticle();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    // Initial check on mount
    checkActiveArticle();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [streamItems, currentSlug, currentTitle]);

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

        const cleanSummary = cleanExcerpt(art.data?.summary || art.seo?.description);

        return (
          <article
            key={art.id || art.slug}
            data-stream-slug={art.slug}
            data-stream-title={art.title}
            className="w-full max-w-[1440px] mx-auto pt-10 sm:pt-14 border-t-4 border-editorial-crimson/30 dark:border-editorial-crimson/40"
          >
            {/* Stream Eyebrow Indicator */}
            <div className="flex items-center justify-between pb-4 mb-4 sm:mb-5 border-b border-stone-200/80 dark:border-slate-800/80">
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

            {/* 1. TOP HEADER HERO CARD (MINIMAL, COMPACT EDITORIAL MASTHEAD) */}
            <header className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/80 dark:border-slate-800/80 rounded-xl sm:rounded-2xl p-3.5 sm:p-4.5 lg:p-5 mb-5 sm:mb-6 shadow-xs relative overflow-hidden backdrop-blur-sm transition-colors duration-200">
              {/* Subtle atmospheric ambient glow */}
              <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-editorial-crimson/5 dark:bg-editorial-crimson/10 rounded-full blur-3xl pointer-events-none" />

              {/* 1.1 Top Row: Breadcrumbs & Badges in Single Unified Compact Line */}
              <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-3 gap-y-2 mb-2 sm:mb-2.5 pb-2 border-b border-stone-100 dark:border-slate-800/60 relative z-10">
                {/* Breadcrumb Navigation */}
                <nav
                  className="flex items-center space-x-1 sm:space-x-1.5 text-[11px] sm:text-xs font-sans text-stone-500 dark:text-slate-400 min-w-0"
                  aria-label="Breadcrumb"
                >
                  <Link
                    href="/"
                    className="flex items-center space-x-1 text-stone-500 hover:text-stone-900 dark:text-slate-400 dark:hover:text-white transition-colors shrink-0"
                  >
                    <HomeIcon className="w-3.5 h-3.5 text-stone-400 dark:text-slate-400" />
                    <span>Home</span>
                  </Link>
                  <ChevronRight className="w-3 h-3 text-stone-300 dark:text-slate-600 shrink-0" />
                  <Link
                    href={`/category/${artCatSlug}`}
                    className="text-editorial-crimson dark:text-red-400 hover:underline uppercase font-bold tracking-wider text-[10.5px] sm:text-[11px] shrink-0"
                  >
                    {artCatName}
                  </Link>
                  <ChevronRight className="w-3 h-3 text-stone-300 dark:text-slate-600 shrink-0 hidden md:inline" />
                  <span className="text-stone-600 dark:text-slate-300 font-medium truncate max-w-[200px] lg:max-w-md hidden md:inline">
                    {art.title}
                  </span>
                </nav>

                {/* Topic & Format Badges */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <Link
                    href={`/category/${artCatSlug}`}
                    className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-stone-100 dark:bg-slate-800 border border-stone-200/80 dark:border-slate-700/80 text-[10px] font-sans font-bold text-stone-700 dark:text-slate-200 hover:border-editorial-crimson hover:text-editorial-crimson transition-colors"
                  >
                    <Hash className="w-2.5 h-2.5 text-editorial-crimson" />
                    <span>{artCatName}</span>
                  </Link>

                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-stone-50 dark:bg-slate-800/60 border border-stone-200/60 dark:border-slate-700/60 text-[10px] font-sans font-medium text-stone-600 dark:text-slate-300">
                    {readTime > 6 ? 'Deep Dive Analysis' : 'Step-by-Step Guide'}
                  </span>
                </div>
              </div>

              {/* 1.2 Headline (H1) & Lead Excerpt (Aligned in unified width and vertical rhythm) */}
              <div className="w-full relative z-10 space-y-2 mb-3 sm:mb-3.5">
                <h1 className="font-sans text-xl sm:text-2xl lg:text-[26px] xl:text-[28px] font-extrabold tracking-tight text-stone-900 dark:text-white leading-[1.24] m-0">
                  {art.title}
                </h1>

                {cleanSummary && (
                  <p className="font-sans text-[13.5px] sm:text-[14.5px] text-stone-600 dark:text-slate-300 leading-relaxed m-0 w-full font-normal text-pretty">
                    {cleanSummary}
                  </p>
                )}
              </div>

              {/* 1.3 Horizontal Author Meta Box (Minimal, Sleek Rounded Container Matching Screenshot) */}
              <div className="bg-stone-50/80 dark:bg-slate-800/40 border border-stone-200/60 dark:border-slate-800/70 rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-wrap items-center justify-between gap-2.5 relative z-10 transition-colors">
                {/* Left: Author Profile */}
                <Link
                  href={getAuthorHref(authorName)}
                  className="flex items-center space-x-2.5 group/author"
                >
                  {art.author?.avatarUrl ? (
                    <div className="relative w-8 h-8 rounded-full overflow-hidden border border-editorial-crimson/30 dark:border-editorial-crimson/40 shrink-0 group-hover/author:border-editorial-crimson transition-colors">
                      <Image
                        src={art.author.avatarUrl}
                        alt={authorName}
                        fill
                        sizes="32px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-stone-900 dark:bg-stone-950 text-editorial-crimson dark:text-red-400 border border-editorial-crimson/30 dark:border-editorial-crimson/40 flex items-center justify-center font-bold text-xs shrink-0 select-none shadow-xs">
                      {authorInitials}
                    </div>
                  )}
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:space-x-2">
                    <h4 className="font-sans font-bold text-stone-900 dark:text-white group-hover/author:text-editorial-crimson dark:group-hover/author:text-red-400 transition-colors text-xs leading-tight">
                      {authorName}
                    </h4>
                    <p className="font-sans text-[11px] text-stone-500 dark:text-slate-400 leading-tight">
                      {authorRole}
                    </p>
                  </div>
                </Link>

                {/* Right: Meta Indicators */}
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5 text-[11px] font-sans text-stone-500 dark:text-slate-400">
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5 text-stone-400 dark:text-slate-400" />
                    <time dateTime={art.publishedAt}>Published: {publishedDate}</time>
                  </div>
                  <span className="text-stone-300 dark:text-slate-700 hidden sm:inline">•</span>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5 text-stone-400 dark:text-slate-400" />
                    <span>{readTime} min read</span>
                  </div>
                  <span className="text-stone-300 dark:text-slate-700 hidden sm:inline">•</span>
                  <a
                    href="#discussion"
                    className="flex items-center space-x-1 hover:text-editorial-crimson dark:hover:text-red-400 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-stone-400 dark:text-slate-400" />
                    <span>0 Comments</span>
                  </a>
                </div>
              </div>
            </header>

            {/* 2. EXACT 3-COLUMN MAIN CONTENT GRID (270px Left Sidebar, 320px Right Sidebar) */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[270px_minmax(0,1fr)_320px] gap-7 xl:gap-8 w-full">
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
                        src={normalizeImageUrl(art.data.featured_image)}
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
                  <AdUnit
                    key={`ad-stream-incontent-${art.slug}`}
                    slotId={ADSENSE_CONFIG.slots.articleInContent1}
                    placementKey="in_article"
                    minHeight="280px"
                    className="my-10"
                    cardClassName="p-3 sm:p-4 rounded-2xl bg-stone-50/80 dark:bg-[#090e18] border border-stone-200/80 dark:border-slate-800/80 shadow-xs dark:shadow-md transition-colors"
                    label={`Advertisement • Story #${artIdx + 2}`}
                  />

                  {/* Bottom Ad Unit for this post */}
                  <AdUnit
                    key={`ad-stream-bottom-${art.slug}`}
                    slotId={ADSENSE_CONFIG.slots.articleInContent2}
                    placementKey="article_in_content_2"
                    minHeight="280px"
                    className="my-10"
                    cardClassName="p-3 sm:p-4 rounded-2xl bg-stone-50/80 dark:bg-[#090e18] border border-stone-200/80 dark:border-slate-800/80 shadow-xs dark:shadow-md transition-colors"
                    label="Sponsored Content"
                  />

                  {/* Author Bio Card */}
                  <div className="mt-12 p-6 bg-stone-50 dark:bg-[#090e18] border border-stone-200/80 dark:border-slate-800/80 rounded-2xl flex items-start space-x-4 shadow-xs transition-colors">
                    <Link href={getAuthorHref(authorName)} className="shrink-0">
                      <div className="w-12 h-12 rounded-full bg-editorial-crimson/15 dark:bg-editorial-crimson/25 text-editorial-crimson dark:text-red-300 border border-editorial-crimson/30 dark:border-editorial-crimson/40 font-sans font-bold text-xl flex items-center justify-center select-none">
                        {authorInitials.charAt(0)}
                      </div>
                    </Link>
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-sans text-base sm:text-lg font-bold text-stone-900 dark:text-white">
                          <Link
                            href={getAuthorHref(authorName)}
                            className="hover:text-editorial-crimson dark:hover:text-red-400 transition-colors"
                          >
                            {authorName}
                          </Link>
                        </h4>
                        <Link
                          href={getAuthorHref(authorName)}
                          className="text-[11px] font-sans font-bold uppercase tracking-wider text-editorial-crimson dark:text-red-400 hover:underline underline-offset-4"
                        >
                          View all stories →
                        </Link>
                      </div>
                      <p className="font-sans text-xs text-stone-600 dark:text-slate-400 leading-relaxed">
                        {art.author?.bio ||
                          'Contributing writer for Media Bird Magazine. Covering cultural shifts, investigative journalism, and intellectual inquiry with depth and slow deliberation.'}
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
              <SinglePostSidebar
                title="More Like This"
                articles={relatedArticles}
                className="order-2 xl:order-3"
              />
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
