'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import type { ServiceItem } from '@/lib/cms-client';
import { ServiceCard } from './service-card';

export function RelatedServicesCarousel({
  services,
}: {
  services: ServiceItem[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(services.length > 1);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanPrev(scrollLeft > 4);
    setCanNext(scrollLeft < scrollWidth - clientWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [updateScrollState]);

  const scrollByCard = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const stride = firstCard ? firstCard.offsetWidth + 24 : el.clientWidth * 0.85;
    el.scrollBy({ left: dir * stride, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 sm:space-y-10">
      {/* Header + Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div>
          <span className="section-label">Related Services</span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#00296b] dark:text-white mt-1.5 font-display">
            You may also need
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-gray-600 dark:text-slate-400">
            Browse all {services.length} other practice areas across tax, audit, corporate law, and advisory.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/services"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#00296b] dark:text-white hover:text-[#00509d] dark:hover:text-blue-200 transition-colors group mr-2"
          >
            <span>All 9 services</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>

          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              disabled={!canPrev}
              aria-label="Previous related services"
              className="h-10 w-10 rounded-full border border-[#00296b]/15 dark:border-white/15 bg-white dark:bg-[#15171c] text-[#00296b] dark:text-white hover:bg-[#00296b] hover:border-[#00296b] hover:text-white dark:hover:bg-white dark:hover:border-white dark:hover:text-[#00296b] disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition-colors shadow-xs"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              disabled={!canNext}
              aria-label="Next related services"
              className="h-10 w-10 rounded-full border border-[#00296b]/15 dark:border-white/15 bg-white dark:bg-[#15171c] text-[#00296b] dark:text-white hover:bg-[#00296b] hover:border-[#00296b] hover:text-white dark:hover:bg-white dark:hover:border-white dark:hover:text-[#00296b] disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition-colors shadow-xs"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Scroll-Snap Carousel Track */}
      <div
        ref={trackRef}
        onScroll={updateScrollState}
        className="flex gap-4 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-smooth -mx-4 px-4 sm:mx-0 sm:px-0 pb-3 -mb-3"
      >
        {services.map((svc) => (
          <div
            key={svc.id}
            className="snap-start shrink-0 w-[84%] max-w-[330px] sm:max-w-none sm:w-[47%] lg:w-[calc((100%-48px)/3)] flex flex-col"
          >
            <ServiceCard service={svc} variant="compact" />
          </div>
        ))}
      </div>

      {/* Mobile All Services Link */}
      <div className="sm:hidden pt-1">
        <Link
          href="/services"
          className="inline-flex items-center gap-1 text-xs font-bold text-[#00296b] dark:text-white"
        >
          <span>All 9 services</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
