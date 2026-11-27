'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  ArrowRight, ChevronLeft, ChevronRight,
  Calculator, Receipt, Shield, Building2, Rocket, Landmark,
  Star
} from 'lucide-react';

const InteractiveParticleGlobe = dynamic(
  () => import('./interactive-particle-globe').then((mod) => mod.InteractiveParticleGlobe),
  {
    ssr: false,
    loading: () => (
      <div className="w-full max-w-[580px] aspect-[640/540] flex items-center justify-center animate-pulse">
        <div className="w-64 h-64 rounded-full border border-purple-200/40 bg-purple-50/20" />
      </div>
    ),
  }
);

interface SlideItem {
  key: string;
  label: string;
  icon: React.ElementType;
  badgeCategory: string;
  eyebrow: string;
  headlineLead: string;
  headlineAccent: string;
  headlineTail: string;
  body: string;
  cta: { label: string; href: string };
  secondary: { label: string; href: string };
}

const SLIDES: SlideItem[] = [
  {
    key: 'overview',
    label: 'Our Firm',
    icon: Landmark,
    badgeCategory: 'INSTITUTIONAL CA PRACTICE',
    eyebrow: 'CA Deepesh Varshney & CS Kavita Parmar',
    headlineLead: 'Institutional Rigor &',
    headlineAccent: 'Precision Financial Governance',
    headlineTail: 'for Growing Enterprises',
    body: 'Deepesh Varshney & Co. unites institutional audit standards with senior corporate secretarial governance under one roof — delivering proactive compliance and risk defense at every corporate milestone.',
    cta: { label: 'Book Partner Consultation', href: '/contact' },
    secondary: { label: 'Explore Practice Areas', href: '/services' },
  },
  {
    key: 'tax',
    label: 'Income Tax',
    icon: Calculator,
    badgeCategory: 'DIRECT TAXATION',
    eyebrow: 'Scrutiny Defense & Appellate Representation',
    headlineLead: 'Algorithmic Scrutiny Shield &',
    headlineAccent: 'Strategic Direct Tax Defense',
    headlineTail: 'for Corporate Leaders',
    body: 'Automated 26AS/AIS reconciliation, high-value capital gains planning, and seasoned faceless representation before Section 148 assessing and appellate tax authorities to eliminate scrutiny exposure.',
    cta: { label: 'Direct Tax Scope', href: '/services/income-tax-advisory' },
    secondary: { label: 'Schedule Tax Review', href: '/contact' },
  },
  {
    key: 'gst',
    label: 'GST Portal',
    icon: Receipt,
    badgeCategory: 'INDIRECT TAX PRACTICE',
    eyebrow: 'Rule 37A ITC Protection & Multi-State Filings',
    headlineLead: 'Multi-State GST Compliance &',
    headlineAccent: '100% Input Tax Credit Safeguard',
    headlineTail: 'for Indian Businesses',
    body: 'Automated vendor invoice matching, error-free monthly GSTR-1 & 3B filings, and thorough GSTR-9/9C annual audits that prevent cascading tax liabilities, blocked credits, and department notices.',
    cta: { label: 'GST Practice Scope', href: '/services/gst-compliance' },
    secondary: { label: 'Resolve GST Notice', href: '/contact' },
  },
  {
    key: 'audit',
    label: 'Assurance',
    icon: Shield,
    badgeCategory: 'STATUTORY ASSURANCE',
    eyebrow: 'Companies Act 2013 & CARO 2020 Reporting',
    headlineLead: 'Statutory & Tax Assurance to',
    headlineAccent: 'Institutional Quality Standards',
    headlineTail: 'with Senior Partner Care',
    body: 'Mandatory Companies Act statutory audits, Section 44AB tax audits, CARO 2020 reporting, and Internal Financial Controls (IFC) testing led personally by CA Deepesh Varshney to global benchmarks.',
    cta: { label: 'Audit & Assurance Scope', href: '/services/audit-assurance' },
    secondary: { label: 'Consult Statutory Auditor', href: '/contact' },
  },
  {
    key: 'startup',
    label: 'Startups & CFO',
    icon: Rocket,
    badgeCategory: 'STARTUP & CFO ADVISORY',
    eyebrow: 'SPICe+ Incorporation to Section 80-IAC Tax Exemption',
    headlineLead: 'Fast-Track SPICe+ Setup &',
    headlineAccent: 'Section 80-IAC Tax Exemption',
    headlineTail: 'for Funded Founders',
    body: 'End-to-end MCA incorporation, DPIIT recognition, 3-year Section 80-IAC angel tax holidays, ESOP policy drafting, and fractional Virtual CFO governance to prepare startups for institutional funding.',
    cta: { label: 'Startup Advisory Scope', href: '/services/startup-sme-support' },
    secondary: { label: 'Incorporate Entity', href: '/contact' },
  },
];

const INTERVAL_MS = 8500;

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [reduced, setReduced] = useState(false);
  const touchX = useRef<number | null>(null);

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
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
    if (Math.abs(dx) > 40) go(dx < 0 ? index + 1 : index - 1);
    touchX.current = null;
  };

  const s = SLIDES[index] || SLIDES[0];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Deevars Core Practice Highlights"
      className="relative bg-gradient-to-b from-[#F0F5FA] via-[#FFFFFF] to-[#F2F7FC] dark:from-[#0d0e11] dark:via-[#15171c] dark:to-[#0d0e11] overflow-hidden border-b border-purple-100/80 dark:border-blue-900/40 select-none transition-colors duration-300"
      onKeyDown={onKeyDown}
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* ── Background: Ethereal Pearlescent Aurora with Gradient Radiance ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {/* Soft Pearlescent Base Layer */}
        <div className="absolute inset-0 bg-white/70 dark:bg-[#0d0e11]/85 transition-colors duration-300" />

        {/* Ethereal Super-Light Royal Ultramarine Gradient Glow */}
        <div
          className="absolute -top-32 -right-16 w-[52rem] h-[52rem] rounded-full blur-[130px] bg-gradient-to-br from-[#003f88]/12 via-[#00509d]/10 via-[#E8EFF7]/40 dark:from-[#003f88]/25 dark:via-[#00509d]/15 dark:to-transparent to-transparent anim-aurora-1 pointer-events-none"
        />

        {/* Ethereal Super-Light Deep Indigo Aura (Bottom-Left) */}
        <div
          className="absolute -bottom-36 -left-20 w-[46rem] h-[46rem] rounded-full blur-[130px] bg-gradient-to-tr from-[#00296b]/8 via-[#E8EFF7]/50 dark:from-[#00296b]/20 dark:via-purple-950/40 dark:to-transparent to-transparent anim-aurora-2 pointer-events-none"
        />

        {/* Ethereal Center Drift */}
        <div
          className="absolute top-1/3 left-1/3 w-[36rem] h-[36rem] rounded-full blur-[120px] bg-gradient-to-r from-[#E8EFF7]/40 via-[#00509d]/8 dark:from-purple-900/20 dark:via-[#00509d]/10 dark:to-transparent to-transparent anim-aurora-3 pointer-events-none"
        />

        {/* Radial Center Diffusion Veil */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/70 to-white/90 dark:from-[#0d0e11]/90 dark:via-[#0d0e11]/75 dark:to-[#0d0e11]/90 pointer-events-none transition-colors duration-300" />
        <div className="absolute inset-0 dot-grid opacity-20 pointer-events-none" />
      </div>

      {/* ── 1. HERO SECTION CONTAINER (BALANCED HEIGHT & AMPLE BREATHING ROOM) ── */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 min-h-[34rem] sm:min-h-[32rem] lg:min-h-[34rem] xl:min-h-[35rem] flex items-center pt-8 sm:pt-10 lg:pt-12 pb-16 sm:pb-18 overflow-hidden">
        <div
          key={s.key}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${SLIDES.length}: ${s.label}`}
          className="w-full grid lg:grid-cols-2 gap-8 lg:gap-12 xl:gap-16 items-center hs-active"
        >
          {/* ── Left Column: Clean & Elegant Typography ── */}
          <div className="max-w-xl xl:max-w-2xl relative z-10 flex flex-col justify-center">
            {/* Eyebrow: Multi-tier interactive badge with pulsating status indicator */}
            <div className="hs-item inline-flex flex-wrap items-center gap-2 px-3.5 py-1 rounded-full text-xs font-medium bg-white/95 dark:bg-[#15171c]/95 backdrop-blur-md text-[#00296b] dark:text-white border border-purple-200/80 dark:border-purple-800/60 shadow-[0_2px_10px_rgba(58,12,163,0.05)] self-start mb-4 sm:mb-5">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#003f88] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00296b]"></span>
              </span>
              <span className="font-bold text-[10px] sm:text-[10.5px] tracking-wider uppercase text-[#00296b] dark:text-[#4cc9f0] bg-[#E8EFF7] dark:bg-purple-950/60 px-2 py-0.5 rounded-full">
                {s.badgeCategory}
              </span>
              <span className="text-gray-300 dark:text-purple-700">·</span>
              <span className="text-gray-600 dark:text-purple-200 font-medium text-[11px] sm:text-[11.5px]">{s.eyebrow}</span>
            </div>

            {/* 1. Main Title: Slightly increased height and font size for clear impact */}
            <div className="hs-item min-h-[5.5rem] sm:min-h-[6.2rem] lg:min-h-[6.8rem] flex items-center mb-5 sm:mb-6">
              <h1 className="text-2xl sm:text-[2rem] lg:text-[2.45rem] xl:text-[2.7rem] font-semibold tracking-[-0.025em] text-[#00296b] dark:text-white leading-[1.24] font-display">
                <span>{s.headlineLead}</span>{' '}
                <span className="bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-[#4cc9f0] dark:via-[#60a5fa] dark:to-[#93c5fd] bg-clip-text text-transparent font-bold">
                  {s.headlineAccent}
                </span>{' '}
                <span className="text-gray-700 dark:text-purple-100 font-normal">
                  {s.headlineTail}
                </span>
              </h1>
            </div>

            {/* 2. Paragraph with generous gap from title */}
            <div className="hs-item mb-7 sm:mb-8">
              <p className="text-sm sm:text-base lg:text-[16.5px] text-gray-600 dark:text-purple-200/90 leading-relaxed font-normal max-w-xl">
                {s.body}
              </p>
            </div>

            {/* 3. Action Bar: Buttons & Trust Rating (No boxes below paragraph) */}
            <div className="hs-item flex items-center gap-3 sm:gap-4 flex-nowrap overflow-x-auto scrollbar-none pt-1">
              <Link
                href={s.cta.href}
                className="btn-primary !px-5 sm:!px-6 !py-3 !text-xs sm:!text-[13.5px] !font-semibold flex items-center gap-2 shadow-md shadow-[#00296b]/20 bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] hover:brightness-105 transition-all text-white rounded-xl shrink-0 whitespace-nowrap"
              >
                {s.cta.label} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={s.secondary.href}
                className="btn-outline !px-4 sm:!px-5 !py-3 !text-xs sm:!text-[13.5px] !font-medium flex items-center gap-1.5 bg-white/90 dark:bg-[#15171c] hover:bg-white text-gray-700 dark:text-gray-200 hover:text-[#00296b] dark:hover:text-[#4cc9f0] border border-purple-200/80 dark:border-purple-800/60 hover:border-purple-300 rounded-xl shadow-2xs shrink-0 whitespace-nowrap"
              >
                {s.secondary.label}
              </Link>

              {/* Micro Trust Rating - Single Line with subtle separator */}
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-purple-300/80 shrink-0 whitespace-nowrap pl-1 sm:border-l sm:border-purple-200/80 dark:sm:border-purple-900/60 sm:pl-4">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <span className="font-semibold text-gray-800 dark:text-white text-xs">4.9/5</span>
                <span className="text-gray-300 dark:text-purple-700">·</span>
                <span className="font-medium text-gray-600 dark:text-purple-300 text-xs">500+ Clients</span>
              </div>
            </div>
          </div>

          {/* ── Right Column: Interactive 3D Particle Globe (Centered & Harmoniously Aligned) ── */}
          <div
            className="hs-item hidden lg:flex justify-center items-center relative z-10 w-full"
            aria-label="Interactive Deevars Services Globe"
          >
            <InteractiveParticleGlobe />
          </div>
        </div>
      </div>

      {/* ── 4. MINIMALIST SLIDER NAVIGATION (CLEAN DOTS & CHEVRONS, NO TEXT CLUTTER) ── */}
      <div className="absolute bottom-5 sm:bottom-6 inset-x-0 z-20 flex items-center justify-between max-w-7xl mx-auto px-4 sm:px-6 pointer-events-none">
        {/* Minimalist Dot/Dash Indicators */}
        <div className="flex items-center gap-2 pointer-events-auto bg-white/80 dark:bg-[#15171c]/80 backdrop-blur-md px-3.5 py-2 rounded-full border border-gray-200/60 dark:border-white/10 shadow-xs">
          {SLIDES.map((slide, i) => {
            const isActive = i === index;
            return (
              <button
                key={slide.key}
                type="button"
                onClick={() => go(i)}
                className={`rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-6 h-2 bg-[#00296b] dark:bg-[#4cc9f0]'
                    : 'w-2 h-2 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            );
          })}
        </div>

        {/* Minimalist Chevron Arrows */}
        <div className="flex items-center gap-1 pointer-events-auto bg-white/80 dark:bg-[#15171c]/80 backdrop-blur-md p-1 rounded-full border border-gray-200/60 dark:border-white/10 shadow-xs">
          <button
            type="button"
            onClick={() => go(index - 1)}
            className="h-7 w-7 rounded-full flex items-center justify-center text-gray-600 dark:text-gray-300 hover:text-[#00296b] dark:hover:text-[#4cc9f0] transition-colors"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            className="h-7 w-7 rounded-full flex items-center justify-center text-gray-600 dark:text-gray-300 hover:text-[#00296b] dark:hover:text-[#4cc9f0] transition-colors"
            aria-label="Next slide"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
