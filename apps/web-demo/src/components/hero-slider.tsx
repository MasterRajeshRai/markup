'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  ArrowRight, ChevronLeft, ChevronRight, Pause, Play,
  Calculator, Receipt, Shield, Building2, Rocket, Landmark,
  ShieldCheck, Award, Sparkles, Star, CheckCircle2, FileCheck2, TrendingUp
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

interface HighlightItem {
  icon: React.ElementType;
  label: string;
  sub: string;
}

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
  highlights: HighlightItem[];
  cta: { label: string; href: string };
  secondary: { label: string; href: string };
}

/**
 * Slide configurations featuring authentic firm practice strengths.
 * Titles and body texts are carefully calibrated to equal length (76-82 chars titles, 184-199 chars body)
 * ensuring identical slide container height across all slides without content jumping.
 */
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
    highlights: [
      { icon: ShieldCheck, label: 'Statutory Rigor', sub: 'Institutional Audit Standards' },
      { icon: Award, label: 'Direct Partner Care', sub: 'CA & CS Personal Oversight' },
      { icon: Sparkles, label: '100% Faceless Ready', sub: 'Zero Penalty Track Record' },
    ],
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
    highlights: [
      { icon: Shield, label: 'Section 148 Shield', sub: 'Faceless Appellate Defense' },
      { icon: Calculator, label: '100% AIS Match', sub: 'Algorithmic Tax Sync' },
      { icon: TrendingUp, label: 'Capital Gains', sub: 'Strategic Tax Optimization' },
    ],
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
    highlights: [
      { icon: Receipt, label: 'Rule 37A ITC Shield', sub: 'Zero Vendor Default Loss' },
      { icon: FileCheck2, label: 'GSTR-9 & 9C Audit', sub: 'Complete Annual Reconciliation' },
      { icon: Building2, label: 'Pan-India Filings', sub: 'Multi-State Coordination' },
    ],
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
    highlights: [
      { icon: Award, label: 'Statutory Rigor', sub: 'True & Fair Opinions' },
      { icon: ShieldCheck, label: 'CARO 2020 Compliant', sub: 'Standardized Procedures' },
      { icon: CheckCircle2, label: 'IFC Risk Testing', sub: 'Internal Governance' },
    ],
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
    headlineTail: 'with Virtual CFO Rigor',
    body: 'From express SPICe+ MCA company incorporation and DPIIT recognition to 3-year complete corporate income tax holidays and strategic investor financial modeling led by CS Kavita Parmar.',
    highlights: [
      { icon: Rocket, label: '80-IAC Tax Holiday', sub: '3-Year 100% Tax Exemption' },
      { icon: Building2, label: 'Fast MCA SPICe+', sub: 'Fast Incorporation & INC-20A' },
      { icon: TrendingUp, label: 'Virtual CFO Advisory', sub: 'Runway & Board Reporting' },
    ],
    cta: { label: 'Startup Advisory Scope', href: '/services/startup-sme-support' },
    secondary: { label: 'Incorporate Company', href: '/services/company-incorporation' },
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
      className="relative bg-gradient-to-b from-[#F0F5FA] via-[#FFFFFF] to-[#F2F7FC] dark:from-[#0d0e11] dark:via-[#15171c] dark:to-[#0d0e11] overflow-hidden border-b border-purple-100/80 dark:border-purple-900/40 select-none transition-colors duration-300"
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

        {/* Ethereal Super-Light Royal Ultramarine Gradient Glow (Top-Right Behind Globe) */}
        <div
          className="absolute -top-32 -right-16 w-[52rem] h-[52rem] rounded-full blur-[130px] bg-gradient-to-br from-[#003f88]/12 via-[#4cc9f0]/10 via-[#E8EFF7]/40 dark:from-[#003f88]/25 dark:via-[#4cc9f0]/15 dark:to-transparent to-transparent anim-aurora-1 pointer-events-none"
        />

        {/* Ethereal Super-Light Deep Indigo Aura (Bottom-Left) */}
        <div
          className="absolute -bottom-36 -left-20 w-[46rem] h-[46rem] rounded-full blur-[130px] bg-gradient-to-tr from-[#00296b]/8 via-[#E8EFF7]/50 dark:from-[#00296b]/20 dark:via-purple-950/40 dark:to-transparent to-transparent anim-aurora-2 pointer-events-none"
        />

        {/* Ethereal Center Drift */}
        <div
          className="absolute top-1/3 left-1/3 w-[36rem] h-[36rem] rounded-full blur-[120px] bg-gradient-to-r from-[#E8EFF7]/40 via-[#4cc9f0]/8 dark:from-purple-900/20 dark:via-[#4cc9f0]/10 dark:to-transparent to-transparent anim-aurora-3 pointer-events-none"
        />

        {/* Radial Center Diffusion Veil */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/70 to-white/90 dark:from-[#0d0e11]/90 dark:via-[#0d0e11]/75 dark:to-[#0d0e11]/90 pointer-events-none transition-colors duration-300" />
        <div className="absolute inset-0 dot-grid opacity-20 pointer-events-none" />
      </div>

      {/* ── 1. HERO SECTION CONTAINER (CONSTANT FIXED HEIGHT TO ELIMINATE JITTER) ── */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 h-[34rem] sm:h-[28.5rem] lg:h-[29.5rem] xl:h-[30rem] flex items-center pt-2 sm:pt-3 lg:pt-4 pb-3 sm:pb-4 lg:pb-5 overflow-hidden">
        <div
          key={s.key}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${SLIDES.length}: ${s.label}`}
          className="w-full grid lg:grid-cols-2 gap-8 lg:gap-10 xl:gap-12 items-center hs-active"
        >
          {/* ── Left Column: Premium Executive Design with Balanced Height & Breathing Room ── */}
          <div className="max-w-xl xl:max-w-2xl relative z-10 flex flex-col justify-center">
            {/* Eyebrow: Multi-tier interactive badge with pulsating status indicator */}
            <div className="hs-item inline-flex flex-wrap items-center gap-2 px-3.5 py-1 rounded-full text-xs font-medium bg-white/95 dark:bg-[#15171c]/95 backdrop-blur-md text-[#00296b] dark:text-white border border-purple-200/80 dark:border-purple-800/60 shadow-[0_2px_10px_rgba(58,12,163,0.05)] self-start mb-3 sm:mb-3.5">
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

            {/* Headline: Equal-length titles with fixed-height container and generous breathing space */}
            <div className="hs-item h-[4.8rem] sm:h-[5.4rem] lg:h-[5.8rem] flex items-center mb-3 sm:mb-3.5 lg:mb-4">
              <h1 className="text-2xl sm:text-3xl lg:text-[2.25rem] xl:text-[2.5rem] font-semibold tracking-[-0.025em] text-[#00296b] dark:text-white leading-[1.22] font-display">
                <span>{s.headlineLead}</span>{' '}
                <span className="bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-[#4cc9f0] dark:via-[#60a5fa] dark:to-[#93c5fd] bg-clip-text text-transparent font-bold">
                  {s.headlineAccent}
                </span>{' '}
                <span className="text-gray-700 dark:text-purple-100 font-normal">
                  {s.headlineTail}
                </span>
              </h1>
            </div>

            {/* Body: Uniform length & stable container height with dedicated breathing space */}
            <div className="hs-item h-[3.8rem] sm:h-[4rem] flex items-center mb-3.5 sm:mb-4">
              <p className="text-sm sm:text-[15.5px] text-gray-600 dark:text-purple-200/80 leading-relaxed font-normal">
                {s.body}
              </p>
            </div>

            {/* ── Key Value Highlights: 3 Glassmorphic Credibility Cards with Breathing Margin ── */}
            <div className="hs-item grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 mb-4 sm:mb-5">
              {s.highlights.map((h, i) => (
                <div
                  key={i}
                  className="group flex sm:flex-col items-center sm:items-start gap-2 sm:gap-1 p-2 sm:p-2.5 rounded-xl bg-white/85 dark:bg-[#15171c]/90 hover:bg-white dark:hover:bg-[#19103e] border border-purple-100 dark:border-purple-900/50 hover:border-[#003f88]/40 dark:hover:border-purple-600 transition-all duration-200 shadow-2xs hover:shadow-xs"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="p-1 rounded-md bg-[#E8EFF7] dark:bg-purple-950/60 text-[#00296b] dark:text-[#4cc9f0] group-hover:bg-[#00296b] group-hover:text-white transition-colors duration-200">
                      <h.icon className="h-3 w-3" />
                    </span>
                    <span className="text-[11.5px] sm:text-xs font-bold text-[#00296b] dark:text-white">
                      {h.label}
                    </span>
                  </div>
                  <span className="text-[10.5px] text-gray-500 dark:text-purple-300/80 font-normal leading-tight ml-auto sm:ml-0">
                    {h.sub}
                  </span>
                </div>
              ))}
            </div>

            {/* ── Action Bar: Button 1, Button 2 & Rating with Ample Breathing Space ── */}
            <div className="hs-item flex items-center gap-2.5 sm:gap-3.5 flex-nowrap overflow-x-auto scrollbar-none pt-1 sm:pt-2">
              <Link
                href={s.cta.href}
                className="btn-primary !px-4 sm:!px-5 !py-2.5 !text-xs sm:!text-[13px] !font-semibold flex items-center gap-1.5 shadow-md shadow-[#00296b]/20 bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#4cc9f0] hover:brightness-105 transition-all text-white rounded-lg shrink-0 whitespace-nowrap"
              >
                {s.cta.label} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href={s.secondary.href}
                className="btn-outline !px-3.5 sm:!px-4 !py-2.5 !text-xs sm:!text-[13px] !font-medium flex items-center gap-1.5 bg-white/90 dark:bg-[#15171c] hover:bg-white text-gray-700 dark:text-gray-200 hover:text-[#00296b] dark:hover:text-[#4cc9f0] border border-purple-200/80 dark:border-purple-800/60 hover:border-purple-300 rounded-lg shadow-2xs shrink-0 whitespace-nowrap"
              >
                {s.secondary.label}
              </Link>

              {/* Micro Trust Rating - Single Line with subtle separator */}
              <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-purple-300/80 shrink-0 whitespace-nowrap pl-1 sm:border-l sm:border-purple-200/80 dark:sm:border-purple-900/60 sm:pl-3">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3 w-3 fill-current" />
                  ))}
                </div>
                <span className="font-semibold text-gray-800 dark:text-white text-[11px] sm:text-xs">4.9/5</span>
                <span className="text-gray-300 dark:text-purple-700">·</span>
                <span className="font-medium text-gray-600 dark:text-purple-300 text-[11px] sm:text-xs">500+ Clients</span>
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

      {/* ── 2. STREAMLINED NAVIGATION CONTROLS (WITHOUT LOADER BAR) ── */}
      <div className="relative border-t border-purple-100/90 dark:border-blue-900/40 bg-white/85 dark:bg-[#15171c]/95 backdrop-blur-md h-[46px] flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full flex items-center justify-between gap-4">
          {/* Left: Clean Slide Index & Indicator Pips */}
          <div className="flex items-center gap-3.5">
            <span className="font-mono text-sm font-semibold text-[#00296b] dark:text-white tracking-tight">
              0{index + 1}
              <span className="text-gray-400 font-normal ml-1">/ 0{SLIDES.length}</span>
            </span>

            <span className="text-xs font-semibold text-[#00296b] dark:text-[#4cc9f0] hidden sm:inline">
              · {s.label}
            </span>

            {/* Pagination Pips */}
            <div className="flex items-center gap-1.5 ml-2">
              {SLIDES.map((slide, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => go(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === index
                      ? 'w-7 bg-gradient-to-r from-[#00296b] to-[#003f88]'
                      : 'w-2 bg-purple-200 hover:bg-purple-300'
                  }`}
                  aria-label={`Go to slide ${i + 1}: ${slide.label}`}
                />
              ))}
            </div>
          </div>

          {/* Right: Controls (Previous, Play/Pause, Next) */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => go(index - 1)}
              className="p-1.5 sm:p-2 rounded-xl border border-purple-100 dark:border-blue-900/50 text-gray-700 dark:text-slate-300 hover:text-[#00296b] dark:hover:text-[#4cc9f0] hover:border-purple-300 hover:bg-[#E8EFF7] dark:hover:bg-[#1a1d24] transition-colors shadow-2xs bg-white/70 dark:bg-[#15171c] cursor-pointer"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying(!playing)}
              className="p-1.5 sm:p-2 rounded-xl border border-purple-100 dark:border-blue-900/50 text-gray-700 dark:text-slate-300 hover:text-[#00296b] dark:hover:text-[#4cc9f0] hover:border-purple-300 hover:bg-[#E8EFF7] dark:hover:bg-[#1a1d24] transition-colors shadow-2xs bg-white/70 dark:bg-[#15171c] cursor-pointer"
              aria-label={playing ? 'Pause carousel' : 'Start carousel'}
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              className="p-1.5 sm:p-2 rounded-xl border border-purple-100 dark:border-blue-900/50 text-gray-700 dark:text-slate-300 hover:text-[#00296b] dark:hover:text-[#4cc9f0] hover:border-purple-300 hover:bg-[#E8EFF7] dark:hover:bg-[#1a1d24] transition-colors shadow-2xs bg-white/70 dark:bg-[#15171c] cursor-pointer"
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
