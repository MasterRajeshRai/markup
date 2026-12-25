'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Calculator,
  Receipt,
  Shield,
  Rocket,
  Landmark,
  Globe,
  Check,
} from 'lucide-react';
import { ServiceAnimatedVisual } from './service-animated-visual';
import { InteractiveParticleGlobe } from './interactive-particle-globe';

interface SlideItem {
  key: string;
  visualSlug: string;
  label: string;
  icon: React.ElementType;
  badge: string;
  headlineLead: string;
  headlineAccent: string;
  headlineTail: string;
  body: string;
  highlights: string[];
  cta: { label: string; href: string };
  secondary: { label: string; href: string };
}

const SLIDES: SlideItem[] = [
  {
    key: 'all-services',
    visualSlug: 'globe',
    label: 'All Services',
    icon: Globe,
    badge: '9 Integrated Practice Areas · New Delhi & NCR',
    headlineLead: 'Complete Taxation, Audit &',
    headlineAccent: 'Corporate Advisory',
    headlineTail: 'Under One Roof',
    body: 'Explore our interactive practice globe spanning Income Tax, GST, Statutory Audit, MCA Incorporation, ROC Secretarial, Accounting, Payroll & TDS, Valuations, and Startup Support.',
    highlights: ['9 Core Practice Disciplines', 'ICAI & ICSI Dual Leadership'],
    cta: { label: 'Explore All Services', href: '/services' },
    secondary: { label: 'Book a Consultation', href: '/contact' },
  },
  {
    key: 'overview',
    visualSlug: 'overview',
    label: 'Our Firm',
    icon: Landmark,
    badge: 'Institutional CA Practice · New Delhi',
    headlineLead: 'Precision Financial Governance &',
    headlineAccent: 'Partner-Led Compliance',
    headlineTail: 'for Growing Enterprises',
    body: 'Deepesh Varshney & Co. unites statutory audit rigor with senior corporate secretarial governance under one roof—delivering clarity at every milestone.',
    highlights: ['ICAI & ICSI Dual Practice', 'Direct Partner Stewardship'],
    cta: { label: 'Book a Consultation', href: '/contact' },
    secondary: { label: 'Explore Services', href: '/services' },
  },
  {
    key: 'tax',
    visualSlug: 'income-tax-advisory',
    label: 'Income Tax',
    icon: Calculator,
    badge: 'Direct Taxation · CBDT Guidelines',
    headlineLead: 'Structured Direct Tax Planning &',
    headlineAccent: 'Faceless Scrutiny Defense',
    headlineTail: 'for Leaders & Corporates',
    body: 'Reconciled AIS/26AS verification, capital gains structuring, and documented representation across Section 143(1) and Section 148 proceedings.',
    highlights: ['Old vs. New Regime Review', 'Written Scrutiny Replies'],
    cta: { label: 'Direct Tax Scope', href: '/services/income-tax-advisory' },
    secondary: { label: 'Schedule Review', href: '/contact?service=Income+Tax+%26+Advisory' },
  },
  {
    key: 'gst',
    visualSlug: 'gst-compliance',
    label: 'GST',
    icon: Receipt,
    badge: 'Indirect Tax · CGST / SGST / IGST',
    headlineLead: 'Multi-State GST Compliance &',
    headlineAccent: 'Reconciled ITC Protection',
    headlineTail: 'for Indian Businesses',
    body: 'Invoice-level GSTR-2B matching, timely monthly GSTR-1 & 3B filings, and annual GSTR-9/9C audits that keep vendor credits clean and defensible.',
    highlights: ['Rule 37A Verification', 'ASMT-10 Notice Replies'],
    cta: { label: 'GST Practice Scope', href: '/services/gst-compliance' },
    secondary: { label: 'Discuss GST Query', href: '/contact?service=GST+Compliance' },
  },
  {
    key: 'audit',
    visualSlug: 'audit-assurance',
    label: 'Audit & Assurance',
    icon: Shield,
    badge: 'Companies Act 2013 · Sec 44AB',
    headlineLead: 'Statutory & Tax Assurance to',
    headlineAccent: 'Rigorous Audit Standards',
    headlineTail: 'with Partner Sign-Off',
    body: 'Independent Companies Act statutory audits, Section 44AB tax audits, CARO 2020 reporting, and internal financial controls testing led directly by partners.',
    highlights: ['Form 3CA/3CB & 3CD', 'UDIN Certified Packs'],
    cta: { label: 'Audit Scope', href: '/services/audit-assurance' },
    secondary: { label: 'Consult Auditor', href: '/contact?service=Audit+%26+Assurance' },
  },
  {
    key: 'startup',
    visualSlug: 'startup-sme-support',
    label: 'Startups & CFO',
    icon: Rocket,
    badge: 'Startup India · DPIIT & Virtual CFO',
    headlineLead: 'Fast-Track Entity Setup &',
    headlineAccent: 'Investor-Ready Governance',
    headlineTail: 'for Scaling Founders',
    body: 'From SPICe+ MCA incorporation and DPIIT 80-IAC documentation to ESOP structuring and ongoing Virtual CFO reporting for growing ventures.',
    highlights: ['SPICe+ Incorporation', 'Board MIS & Runway'],
    cta: { label: 'Startup Support', href: '/services/startup-sme-support' },
    secondary: { label: 'Start an Entity', href: '/contact?service=Startup+%26+SME+Support' },
  },
];

const INTERVAL_MS = 8500;

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [reduced, setReduced] = useState(false);
  const touchX = useRef<number | null>(null);
  const touchY = useRef<number | null>(null);
  const tabListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    if (mq.matches) setPlaying(false);
    const onChange = (e: MediaQueryListEvent) => {
      setReduced(e.matches);
      if (e.matches) setPlaying(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const go = useCallback((i: number) => {
    setIndex((i + SLIDES.length) % SLIDES.length);
  }, []);

  // Auto-center active tab pill on mobile when swiping slides
  useEffect(() => {
    const list = tabListRef.current;
    if (!list) return;
    const activeTab = list.querySelector('[aria-selected="true"]') as HTMLElement | null;
    if (!activeTab) return;
    const targetLeft = activeTab.offsetLeft - list.clientWidth / 2 + activeTab.clientWidth / 2;
    list.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [index]);

  const running = playing && !hovered && !reduced;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setIndex((i) => (i + 1) % SLIDES.length);
    }, INTERVAL_MS);
    return () => clearInterval(t);
  }, [running]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(index - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(index + 1);
    }
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0]?.clientX ?? null;
    touchY.current = e.touches[0]?.clientY ?? null;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null || touchY.current === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
    const dy = (e.changedTouches[0]?.clientY ?? touchY.current) - touchY.current;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      go(dx < 0 ? index + 1 : index - 1);
    }
    touchX.current = null;
    touchY.current = null;
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Deevars Core Practice Highlights"
      className="relative bg-white dark:bg-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden transition-colors duration-300"
      onKeyDown={onKeyDown}
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Subtle Ambient Background Wash */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 right-0 w-[44rem] h-[44rem] rounded-full bg-[#00509d]/[0.06] dark:bg-[#00509d]/[0.14] blur-3xl" />
        <div className="absolute -bottom-40 -left-24 w-[38rem] h-[38rem] rounded-full bg-[#00296b]/[0.04] dark:bg-[#00296b]/[0.18] blur-3xl" />
      </div>

      {/* Main Split Hero Content — Stacked Crossfade Grid (Zero Jump) */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-7 sm:pt-12 lg:pt-14 pb-7 sm:pb-12 overflow-x-clip">
        <div className="grid">
          {SLIDES.map((slide, i) => {
            const isActive = i === index;
            const isBefore = i < index || (index === 0 && i === SLIDES.length - 1);
            const slideState = isActive
              ? 'hs-slide-active'
              : isBefore
                ? 'hs-slide-prev'
                : 'hs-slide-inactive';

            return (
              <div
                key={slide.key}
                role="group"
                aria-roledescription="slide"
                aria-hidden={!isActive}
                aria-label={`${i + 1} of ${SLIDES.length}: ${slide.label}`}
                className={`col-start-1 row-start-1 min-w-0 grid lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-12 xl:gap-14 items-center hs-slide ${slideState}`}
              >
                {/* Left Column: Refined Editorial Typography */}
                <div className="lg:col-span-6 space-y-4 sm:space-y-6 min-w-0">
                  <div className="hs-stagger hs-s1 inline-flex items-center gap-2 max-w-full px-3 py-1 rounded-full bg-[#00296b]/[0.05] dark:bg-white/[0.06] border border-[#00296b]/12 dark:border-white/12 text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.13em] sm:tracking-[0.15em] text-[#003f88] dark:text-slate-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00296b] dark:bg-white shrink-0" />
                    <span className="truncate">{slide.badge}</span>
                  </div>

                  <h1 className="hs-stagger hs-s2 text-[26px] sm:text-[32px] lg:text-[38px] xl:text-[42px] tracking-[-0.018em] leading-[1.22] text-[#00296b] dark:text-white font-display">
                    <span className="font-medium">{slide.headlineLead}</span>{' '}
                    <em className="font-editorial font-semibold text-[1.09em] tracking-[-0.01em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1">
                      {slide.headlineAccent}
                    </em>{' '}
                    <span className="font-bold text-[#00296b]/90 dark:text-slate-100">
                      {slide.headlineTail}
                    </span>
                  </h1>

                  <p className="hs-stagger hs-s3 text-[13.5px] sm:text-[14.5px] lg:text-[15.5px] font-medium text-slate-600 dark:text-slate-300 leading-[1.68] max-w-[52ch]">
                    {slide.body}
                  </p>

                  {/* Clean Action Buttons */}
                  <div className="hs-stagger hs-s4 flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                    <Link
                      href={slide.cta.href}
                      tabIndex={isActive ? 0 : -1}
                      className="group flex-1 sm:flex-none justify-center inline-flex items-center gap-2 px-4 sm:px-5 py-3 rounded-xl bg-[#00296b] hover:bg-[#003f88] dark:bg-white dark:hover:bg-blue-50 text-white dark:text-[#00296b] text-xs sm:text-[13px] font-bold shadow-[0_14px_30px_-14px_rgba(0,41,107,0.5)] hover:-translate-y-0.5 transition-all whitespace-nowrap"
                    >
                      <span>{slide.cta.label}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                    <Link
                      href={slide.secondary.href}
                      tabIndex={isActive ? 0 : -1}
                      className="flex-1 sm:flex-none justify-center inline-flex items-center gap-1.5 px-4 sm:px-5 py-3 rounded-xl border border-[#00296b]/18 dark:border-white/20 hover:border-[#00296b] dark:hover:border-white text-[#00296b] dark:text-white text-xs sm:text-[13px] font-semibold transition-colors whitespace-nowrap"
                    >
                      <span>{slide.secondary.label}</span>
                    </Link>
                  </div>

                  {/* Quiet Factual Highlights */}
                  <div className="hs-stagger hs-s5 flex flex-wrap items-center gap-x-6 gap-y-2 pt-1.5 text-xs font-medium italic text-slate-500 dark:text-slate-400">
                    {slide.highlights.map((h) => (
                      <span key={h} className="inline-flex items-center gap-2 not-italic">
                        <Check className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200 stroke-[2.5]" />
                        <span className="italic">{h}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right Column: Interactive 9-Service Globe or Transparent Animated SVG Showcase */}
                <div className="lg:col-span-6 hs-visual">
                  {slide.visualSlug === 'globe' ? (
                    <div className="relative w-full flex items-center justify-center py-1">
                      <InteractiveParticleGlobe compact />
                    </div>
                  ) : (
                    <div className="relative aspect-[480/340] w-full max-w-[44rem] mx-auto">
                      <ServiceAnimatedVisual slug={slide.visualSlug} transparent />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile Swipe Dots Hint */}
      <div className="sm:hidden flex items-center justify-center gap-1.5 pb-3" aria-hidden="true">
        {SLIDES.map((slide, i) => (
          <button
            key={`dot-${slide.key}`}
            type="button"
            onClick={() => go(i)}
            aria-label={`Go to slide ${i + 1}: ${slide.label}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === index
                ? 'w-6 bg-[#00296b] dark:bg-white'
                : 'w-1.5 bg-[#00296b]/20 dark:bg-white/25'
            }`}
          />
        ))}
      </div>

      {/* Bottom Interactive Slide Tab Bar */}
      <div className="relative border-t border-[#00296b]/10 dark:border-white/10 bg-[#F6F8FC]/80 dark:bg-[#0d0e11]/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          <div
            ref={tabListRef}
            role="tablist"
            aria-label="Hero highlight slides"
            className="flex items-center overflow-x-auto no-scrollbar snap-x snap-mandatory gap-1 sm:gap-2 py-1 min-w-0 -mx-4 px-4 sm:mx-0 sm:px-0"
          >
            {SLIDES.map((slide, i) => {
              const Icon = slide.icon;
              const isActive = i === index;
              return (
                <button
                  key={slide.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => go(i)}
                  className={`relative shrink-0 inline-flex items-center gap-2 px-3.5 sm:px-4 py-3 text-xs font-bold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#00296b] dark:text-white'
                      : 'text-gray-500 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{slide.label}</span>
                  {/* Animated progress indicator */}
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-2 h-[2px] rounded-full bg-[#00296b]/15 dark:bg-white/15 overflow-hidden">
                      <span
                        key={`${slide.key}-${running}`}
                        className={`block h-full bg-[#00296b] dark:bg-white ${running ? 'anim-timer-bar' : 'w-full'}`}
                        style={running ? { animationDuration: `${INTERVAL_MS}ms` } : undefined}
                      />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="hidden sm:flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => go(index - 1)}
              className="h-8 w-8 rounded-lg flex items-center justify-center text-gray-500 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white hover:bg-[#00296b]/[0.06] dark:hover:bg-white/10 transition-colors"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              className="h-8 w-8 rounded-lg flex items-center justify-center text-gray-500 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white hover:bg-[#00296b]/[0.06] dark:hover:bg-white/10 transition-colors"
              aria-label="Next slide"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
