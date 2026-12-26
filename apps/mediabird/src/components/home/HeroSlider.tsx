'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Clock,
  Calendar,
  User,
  ArrowRight,
  Megaphone,
} from 'lucide-react';
import { CmsArticle } from '@/types';
import { formatShortDate, formatDate } from '@/lib/utils';
import { getAuthorHref } from '@/lib/authors';
import { AdUnit, fetchClientAdsConfig } from '@/components/monetization/AdUnit';
import { ClientAdsResponse, resolveAdSpec } from '@/lib/ad-helpers';

const HERO_AD_PLACEMENT_KEY = 'hero_section_between_slides';

type HeroSlideItem =
  | { kind: 'article'; key: string; article: CmsArticle }
  | { kind: 'ad'; key: string };

interface HeroSliderProps {
  articles: CmsArticle[];
  autoPlayInterval?: number; // default 6000ms
}

export function HeroSlider({
  articles,
  autoPlayInterval = 6000,
}: HeroSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [adsData, setAdsData] = useState<ClientAdsResponse | null>(null);
  const [adSlideVisited, setAdSlideVisited] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    fetchClientAdsConfig().then((data) => {
      if (active && data) setAdsData(data);
    });
    return () => {
      active = false;
    };
  }, []);

  // Only include Slide #3 Ad when the "Hero Section Beween Slides" placement is active & configured
  const heroAdEnabled = useMemo(() => {
    if (!adsData) return false;
    const spec = resolveAdSpec({
      adsData,
      placementKey: HERO_AD_PLACEMENT_KEY,
      pathname: '/',
      defaultHomeAllowed: true,
      fallbackLabel: '',
    });
    return spec.isAllowed && spec.renderMode !== 'none';
  }, [adsData]);

  // Build 5 balanced slides: Article 1, Article 2, [Slide 3 Ad if active], Article 3, Article 4 (or 5 articles if ad disabled)
  const slides: HeroSlideItem[] = useMemo(() => {
    const baseArticles = heroAdEnabled ? articles.slice(0, 4) : articles.slice(0, 5);
    const items: HeroSlideItem[] = [];

    baseArticles.forEach((article, idx) => {
      if (heroAdEnabled && idx === 2) {
        items.push({ kind: 'ad', key: 'hero_ad_slide_3' });
      }
      items.push({ kind: 'article', key: article.id, article });
    });

    // If only 2 articles exist and ad is enabled, append ad as slide 3
    if (heroAdEnabled && baseArticles.length === 2) {
      items.push({ kind: 'ad', key: 'hero_ad_slide_3' });
    }

    return items;
  }, [articles, heroAdEnabled]);

  const total = slides.length;
  const safeIndex = total > 0 ? currentIndex % total : 0;
  const activeSlide = slides[safeIndex];

  // Track once the visitor visits Slide #3 so the AdSense slot mounts crisply at full width
  useEffect(() => {
    if (activeSlide?.kind === 'ad' && !adSlideVisited) {
      setAdSlideVisited(true);
    }
  }, [activeSlide, adSlideVisited]);

  // Advance to next slide
  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % Math.max(1, total));
  }, [total]);

  // Go to previous slide
  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + Math.max(1, total)) % Math.max(1, total));
  }, [total]);

  // Jump to specific slide
  const handleSelect = (index: number) => {
    setCurrentIndex(index);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev]);

  // Auto-play timer (give the sponsored slide a slightly longer pause so readers can see it clearly)
  useEffect(() => {
    if (!isPlaying || total <= 1) return;
    const delay = activeSlide?.kind === 'ad' ? Math.max(autoPlayInterval, 8000) : autoPlayInterval;
    const timer = setTimeout(() => {
      handleNext();
    }, delay);

    return () => clearTimeout(timer);
  }, [isPlaying, autoPlayInterval, total, handleNext, activeSlide, safeIndex]);

  // Touch Swipe Handlers for Mobile & Tablet
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;

    if (distance > minSwipeDistance) {
      handleNext();
    } else if (distance < -minSwipeDistance) {
      handlePrev();
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  if (total === 0 || !activeSlide) return null;

  const isAdActive = activeSlide.kind === 'ad';
  const activeArticle = activeSlide.kind === 'article' ? activeSlide.article : null;
  const activeCategory = activeArticle
    ? activeArticle.data?.category || activeArticle.taxonomies?.[0]?.name || 'UNCATEGORIZED'
    : 'SPONSORED';

  return (
    <section
      className="w-full relative group overflow-hidden bg-stone-900 select-none m-0 p-0 min-h-[620px] sm:min-h-[700px] lg:min-h-[760px] flex flex-col justify-between"
      aria-roledescription="carousel"
      aria-label="Top Featured Stories"
      onMouseEnter={() => setIsPlaying(false)}
      onMouseLeave={() => setIsPlaying(true)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* 1. BACKGROUND LAYERS (Featured images for article slides, crisp editorial backdrop for ad slide) */}
      {slides.map((slide, idx) => {
        const isCurrent = idx === safeIndex;

        if (slide.kind === 'ad') {
          return (
            <div
              key={slide.key}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                isCurrent ? 'opacity-100 z-0' : 'opacity-0 -z-10 pointer-events-none'
              }`}
              aria-hidden={!isCurrent}
            >
              <div className="w-full h-full bg-[#090d16] relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(147,27,28,0.28),_transparent_62%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(59,130,246,0.14),_transparent_58%)]" />
                <div
                  className="absolute inset-0 opacity-[0.07]"
                  style={{
                    backgroundImage:
                      'radial-gradient(rgba(255,255,255,0.85) 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                  }}
                />
              </div>
            </div>
          );
        }

        const img = slide.article.data?.featured_image;
        return (
          <div
            key={slide.key}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              isCurrent ? 'opacity-100 z-0' : 'opacity-0 -z-10 pointer-events-none'
            }`}
          >
            {img ? (
              <Image
                src={img}
                alt={slide.article.data?.featured_image_alt || slide.article.title}
                fill
                priority={idx === 0}
                sizes="100vw"
                className="object-cover object-center transform scale-100 transition-transform duration-1000 ease-out"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-b from-stone-600 via-stone-500 to-stone-700 flex items-center justify-center">
                <FileText className="w-28 h-28 sm:w-40 sm:h-40 text-white/15 stroke-1" />
              </div>
            )}
          </div>
        );
      })}

      {/* 2. LAYERED GRADIENT SCRIM (Softer on Ad slide so creative stays vivid & razor-sharp) */}
      <div
        className={`absolute inset-0 z-10 pointer-events-none transition-opacity duration-500 ${
          isAdActive
            ? 'opacity-35 bg-gradient-to-t from-black/80 via-transparent to-black/40'
            : 'opacity-100 bg-gradient-to-t from-black/90 via-black/45 to-black/50'
        }`}
      />
      {!isAdActive && (
        <div className="absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-black/15 via-black/40 to-black/75 pointer-events-none" />
      )}

      {/* 3. CHEVRON NAVIGATION */}
      <button
        type="button"
        onClick={handlePrev}
        className="absolute left-3 sm:left-6 lg:left-8 top-[42%] sm:top-[44%] -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/45 hover:bg-editorial-crimson text-white/85 hover:text-white backdrop-blur-md border border-white/20 shadow-xl flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer focus:outline-none"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
      </button>

      <button
        type="button"
        onClick={handleNext}
        className="absolute right-3 sm:right-6 lg:right-8 top-[42%] sm:top-[44%] -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/45 hover:bg-editorial-crimson text-white/85 hover:text-white backdrop-blur-md border border-white/20 shadow-xl flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer focus:outline-none"
        aria-label="Next slide"
      >
        <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
      </button>

      {/* 4. MAIN ACTIVE SLIDE CONTENT */}
      {isAdActive ? (
        <div className="relative z-20 w-full max-w-[1280px] mx-auto px-14 sm:px-20 lg:px-24 pt-12 sm:pt-16 pb-48 sm:pb-52 flex-1 flex flex-col items-center justify-center">
          {/* Minimal uncluttered label pill */}
          <div className="mb-3 sm:mb-4 inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[10px] sm:text-[11px] font-sans font-bold uppercase tracking-[0.22em] text-stone-200">
            <Megaphone className="w-3 h-3 text-amber-400" />
            <span>Sponsored • Advertisement</span>
          </div>

          {/* Crisp, high-resolution, unscaled responsive AdSense canvas */}
          {adSlideVisited && (
            <AdUnit
              placementKey={HERO_AD_PLACEMENT_KEY}
              format="auto"
              minHeight="280px"
              className="my-0 w-full"
              cardClassName="w-full max-w-[1080px] min-h-[250px] sm:min-h-[300px] lg:min-h-[360px] rounded-2xl bg-white dark:bg-[#0c1322] border border-white/20 shadow-[0_24px_80px_rgba(0,0,0,0.55)] p-3 sm:p-5 lg:p-6 flex items-center justify-center"
              label=""
            />
          )}
        </div>
      ) : (
        activeArticle && (
          <div className="relative z-20 w-full max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-20 pt-16 sm:pt-24 pb-48 sm:pb-52 flex flex-col items-center justify-center text-center">
            <div className="max-w-4xl mx-auto space-y-4 sm:space-y-5 text-center flex flex-col items-center">
              {/* Category Pill */}
              <div>
                <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-editorial-crimson text-white text-[11px] sm:text-xs font-sans font-extrabold uppercase tracking-[0.25em] shadow-lg border border-white/20">
                  {activeCategory}
                </span>
              </div>

              {/* Large Headline */}
              <h1 className="font-sans text-2xl sm:text-4xl md:text-5xl lg:text-[52px] font-bold text-white leading-tight sm:leading-[1.14] tracking-tight drop-shadow-[0_2px_14px_rgba(0,0,0,0.8)] max-w-4xl mx-auto">
                <Link
                  href={`/${activeArticle.slug}`}
                  className="hover:text-stone-200 transition-colors"
                >
                  {activeArticle.title}
                </Link>
              </h1>

              {/* Subtitle / Excerpt */}
              {activeArticle.data?.summary && (
                <p className="font-sans text-stone-200/95 text-sm sm:text-base md:text-lg max-w-2xl mx-auto line-clamp-2 leading-relaxed drop-shadow font-normal">
                  {activeArticle.data.summary}
                </p>
              )}

              {/* Centered Byline & Metadata Bar */}
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 text-xs sm:text-sm font-sans text-stone-300 drop-shadow pt-0.5">
                <Link
                  href={getAuthorHref(activeArticle.data?.byline || activeArticle.author?.name || 'Team Mediabird Magazine')}
                  className="flex items-center space-x-1.5 font-medium text-stone-200 hover:text-white transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-editorial-crimson" />
                  <span className="hover:underline underline-offset-4">
                    {activeArticle.data?.byline || activeArticle.author?.name || 'Team Mediabird Magazine'}
                  </span>
                </Link>
                <span>•</span>
                <div className="flex items-center space-x-1.5">
                  <Calendar className="w-3.5 h-3.5 text-stone-400" />
                  <span>{formatDate(activeArticle.publishedAt || activeArticle.createdAt)}</span>
                </div>
                <span>•</span>
                <div className="flex items-center space-x-1.5">
                  <Clock className="w-3.5 h-3.5 text-stone-400" />
                  <span>{activeArticle.data?.read_time || 4} min read</span>
                </div>
              </div>

              {/* Read CTA Button */}
              <div className="pt-2">
                <Link
                  href={`/${activeArticle.slug}`}
                  className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-full bg-white text-stone-900 hover:bg-editorial-crimson hover:text-white font-sans text-xs sm:text-sm font-bold uppercase tracking-wider transition-all duration-300 shadow-xl hover:scale-105 group/cta"
                >
                  <span>Read Full Story</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover/cta:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        )
      )}

      {/* 5. BOTTOM "LATEST DISPATCHES" NAVIGATION CARD */}
      <div className="absolute bottom-5 sm:bottom-7 left-4 right-4 sm:left-8 sm:right-8 z-30 max-w-6xl mx-auto">
        <div className="bg-[#931b1c] rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-2xl text-white border border-white/10">
          {/* DESKTOP & TABLET: Clean 5-column grid without any horizontal scroll */}
          <div className="hidden md:block">
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                <span className="text-[11px] font-sans font-bold tracking-[0.25em] uppercase text-white/90">
                  LATEST DISPATCHES
                </span>
              </div>
              <div className="text-[11px] font-sans font-semibold tracking-wider text-white/70">
                0{safeIndex + 1} / 0{total}
              </div>
            </div>

            <div className="grid grid-cols-5 gap-2.5 lg:gap-3.5">
              {slides.map((slide, idx) => {
                const isCurrent = idx === safeIndex;

                if (slide.kind === 'ad') {
                  return (
                    <button
                      key={slide.key}
                      type="button"
                      onClick={() => handleSelect(idx)}
                      className={`flex items-start space-x-3 p-2.5 rounded-xl transition-all duration-200 text-left cursor-pointer w-full relative group ${
                        isCurrent
                          ? 'bg-black/35 ring-1 ring-amber-300/60 shadow-inner'
                          : 'bg-black/15 hover:bg-white/10'
                      }`}
                      aria-label={`Go to slide ${idx + 1}: Sponsored Advertisement`}
                    >
                      <div className="w-12 h-12 lg:w-13 lg:h-13 rounded-lg bg-amber-400/20 border border-amber-300/40 overflow-hidden shrink-0 flex items-center justify-center shadow-sm">
                        <Megaphone className="w-5 h-5 text-amber-300" />
                      </div>
                      <div className="flex-1 min-w-0 pr-0.5">
                        <p className="font-sans text-[12px] sm:text-[13px] font-bold text-white line-clamp-2 leading-snug">
                          Featured Sponsor Spotlight
                        </p>
                        <div className="flex items-center space-x-1.5 text-[10px] font-medium text-amber-200 uppercase tracking-wider mt-1 truncate">
                          <span className="font-bold">SPONSORED</span>
                          <span>•</span>
                          <span>AD</span>
                        </div>
                      </div>
                    </button>
                  );
                }

                const { article } = slide;
                const cat =
                  article.data?.category ||
                  article.taxonomies?.[0]?.name ||
                  'UNCATEGORIZED';
                const date = formatShortDate(article.publishedAt || article.createdAt);
                const img = article.data?.featured_image;

                return (
                  <button
                    key={slide.key}
                    type="button"
                    onClick={() => handleSelect(idx)}
                    className={`flex items-start space-x-3 p-2.5 rounded-xl transition-all duration-200 text-left cursor-pointer w-full relative group ${
                      isCurrent
                        ? 'bg-black/35 ring-1 ring-white/30 shadow-inner'
                        : 'hover:bg-white/10'
                    }`}
                    aria-label={`Go to slide ${idx + 1}: ${article.title}`}
                  >
                    <div className="w-12 h-12 lg:w-13 lg:h-13 rounded-lg bg-white overflow-hidden shrink-0 flex items-center justify-center shadow-sm">
                      {img ? (
                        <Image
                          src={img}
                          alt={article.title}
                          width={52}
                          height={52}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <FileText className="w-6 h-6 text-stone-400 stroke-1" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 pr-0.5">
                      <p className="font-sans text-[12px] sm:text-[13px] font-bold text-white line-clamp-2 leading-snug group-hover:text-stone-100 transition-colors">
                        {article.title}
                      </p>
                      <div className="flex items-center space-x-1.5 text-[10px] font-medium text-white/70 uppercase tracking-wider mt-1 truncate">
                        <span className="font-semibold text-white/95">{cat}</span>
                        <span>•</span>
                        <span>{date}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* MOBILE: Compact selector tabs + active story/ad summary */}
          <div className="md:hidden space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-sans font-bold tracking-[0.25em] uppercase text-white/80">
                LATEST DISPATCHES
              </span>
              <div className="flex items-center space-x-1.5">
                {slides.map((slide, idx) => {
                  const isCurrent = idx === safeIndex;
                  return (
                    <button
                      key={slide.key}
                      type="button"
                      onClick={() => handleSelect(idx)}
                      className={`px-2 py-0.5 text-[11px] font-sans font-bold rounded-md transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-white text-[#931b1c]'
                          : slide.kind === 'ad'
                          ? 'text-amber-200 ring-1 ring-amber-300/40 hover:bg-white/10'
                          : 'text-white/80 hover:bg-white/10'
                      }`}
                      aria-label={
                        slide.kind === 'ad'
                          ? `Go to sponsored slide ${idx + 1}`
                          : `Go to story ${idx + 1}`
                      }
                    >
                      {slide.kind === 'ad' ? 'AD' : `0${idx + 1}`}
                    </button>
                  );
                })}
              </div>
            </div>

            {activeSlide.kind === 'ad' ? (
              <div className="flex items-center space-x-3 p-2 bg-black/25 rounded-xl">
                <div className="w-12 h-12 rounded-lg bg-amber-400/20 border border-amber-300/40 shrink-0 flex items-center justify-center">
                  <Megaphone className="w-5 h-5 text-amber-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-sans text-xs font-bold text-white line-clamp-1 leading-tight">
                    Featured Sponsor Spotlight
                  </p>
                  <div className="text-[10px] font-medium text-amber-200 uppercase tracking-wider mt-0.5">
                    Sponsored Advertisement
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3 p-2 bg-black/25 rounded-xl">
                <div className="w-12 h-12 rounded-lg bg-white overflow-hidden shrink-0 flex items-center justify-center shadow-sm">
                  {activeSlide.article.data?.featured_image ? (
                    <Image
                      src={activeSlide.article.data.featured_image}
                      alt={activeSlide.article.title}
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FileText className="w-6 h-6 text-stone-400 stroke-1" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-sans text-xs font-bold text-white line-clamp-2 leading-tight">
                    {activeSlide.article.title}
                  </p>
                  <div className="text-[10px] font-medium text-white/70 uppercase tracking-wider mt-0.5 truncate">
                    <span className="font-semibold text-white/90">{activeCategory}</span>
                    <span className="mx-1">•</span>
                    <span>
                      {formatShortDate(activeSlide.article.publishedAt || activeSlide.article.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
