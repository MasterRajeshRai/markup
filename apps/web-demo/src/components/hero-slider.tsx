'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, ChevronLeft, ChevronRight, Pause, Play,
  Calculator, Receipt, Shield, Building2, Rocket, Landmark,
  ShieldCheck, Award, Sparkles, Star, CheckCircle2, FileCheck2, TrendingUp
} from 'lucide-react';
import { InteractiveParticleGlobe } from './interactive-particle-globe';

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
 * Slide configurations featuring authentic firm practice strengths
 * Designed with dynamic executive hierarchy, value proof cards & glowing gradient typography
 */
const SLIDES: SlideItem[] = [
  {
    key: 'overview',
    label: 'Our Firm',
    icon: Landmark,
    badgeCategory: 'EX-PWC AUDIT PEDIGREE',
    eyebrow: 'CA Deepesh Varshney & CS Kavita Parmar · FRN 032436N',
    headlineLead: 'Institutional Rigor &',
    headlineAccent: 'Precision Financial Governance',
    headlineTail: 'for High-Growth Enterprises & Founders',
    body: 'Deepesh Varshney & Co. unites Big-Four statutory audit pedigree with senior corporate secretarial governance under one roof — delivering proactive compliance and risk defense at every corporate milestone.',
    highlights: [
      { icon: ShieldCheck, label: 'Ex-PwC Pedigree', sub: 'Big-Four Audit Rigor' },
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
    headlineAccent: 'Direct Tax Strategy',
    headlineTail: 'Safeguarding Corporate & HNI Assets',
    body: 'End-to-end 26AS/AIS algorithmic matching, high-value capital gains planning, and seasoned faceless representation before Section 148 assessing and appellate tax authorities.',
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
    headlineLead: 'Multi-State GST Compliance with',
    headlineAccent: '100% Input Tax Credit Safeguard',
    headlineTail: 'to Eliminate Department Notices',
    body: 'Automated vendor invoice matching, error-free monthly GSTR-1 & 3B filings, and thorough GSTR-9/9C annual audits that prevent cascading tax liabilities and blocked credits.',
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
    headlineAccent: 'Big-Four Global Standards',
    headlineTail: 'with Unmatched Partner Agility',
    body: 'Mandatory Companies Act statutory audits, Section 44AB tax audits, CARO 2020 reporting, and Internal Financial Controls (IFC) testing led personally by CA Deepesh Varshney.',
    highlights: [
      { icon: Award, label: 'Ex-PwC Rigor', sub: 'True & Fair Opinions' },
      { icon: ShieldCheck, label: 'CARO 2020 Compliant', sub: 'Standardized Audit Procedures' },
      { icon: CheckCircle2, label: 'IFC Risk Testing', sub: 'Robust Internal Governance' },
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
    headlineLead: 'Fast-Track Startup Setup &',
    headlineAccent: 'Section 80-IAC Tax Exemption',
    headlineTail: 'with Fractional Virtual CFO',
    body: 'From express SPICe+ MCA company incorporation and DPIIT recognition to 3-year complete corporate income tax holidays and strategic investor financial modeling.',
    highlights: [
      { icon: Rocket, label: '80-IAC Tax Holiday', sub: '3-Year 100% Tax Exemption' },
      { icon: Building2, label: 'Fast MCA SPICe+', sub: 'INC-20A & Fast Incorporation' },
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
      className="relative bg-gradient-to-b from-[#FAF8FF] via-[#FFFFFF] to-[#F7F5FF] overflow-hidden border-b border-purple-100/80 select-none"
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
        <div className="absolute inset-0 bg-white/70" />

        {/* Ethereal Super-Light Royal Ultramarine Gradient Glow (Top-Right Behind Globe) */}
        <div
          className="absolute -top-32 -right-16 w-[56rem] h-[56rem] rounded-full blur-[140px] bg-gradient-to-br from-[#3f37c9]/12 via-[#4cc9f0]/10 via-[#EDE9FE]/40 to-transparent anim-aurora-1 pointer-events-none"
        />

        {/* Ethereal Super-Light Deep Indigo Aura (Bottom-Left) */}
        <div
          className="absolute -bottom-36 -left-20 w-[50rem] h-[50rem] rounded-full blur-[140px] bg-gradient-to-tr from-[#3a0ca3]/8 via-[#EDE9FE]/50 to-transparent anim-aurora-2 pointer-events-none"
        />

        {/* Ethereal Center Drift */}
        <div
          className="absolute top-1/3 left-1/3 w-[40rem] h-[40rem] rounded-full blur-[130px] bg-gradient-to-r from-[#EDE9FE]/40 via-[#4cc9f0]/8 to-transparent anim-aurora-3 pointer-events-none"
        />

        {/* Radial Center Diffusion Veil */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/70 to-white/90 pointer-events-none" />
        <div className="absolute inset-0 dot-grid opacity-20 pointer-events-none" />
      </div>

      {/* ── 1. HERO SECTION CONTAINER (PERFECTLY BALANCED & ALIGNED) ── */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 min-h-[38rem] lg:min-h-[42rem] xl:min-h-[44rem] flex items-center py-10 lg:py-14 xl:py-16">
        <div
          key={s.key}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${SLIDES.length}: ${s.label}`}
          className="w-full grid lg:grid-cols-2 gap-10 lg:gap-12 xl:gap-14 items-center hs-active"
        >
          {/* ── Left Column: Premium Executive Design with Dynamic Hierarchy & Value Cards ── */}
          <div className="space-y-6 max-w-xl xl:max-w-2xl relative z-10 flex flex-col justify-center">
            {/* Eyebrow: Multi-tier interactive badge with pulsating status indicator */}
            <div className="hs-item inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium bg-white/95 backdrop-blur-md text-[#1e1045] border border-purple-200/80 shadow-[0_2px_12px_rgba(58,12,163,0.06)] self-start">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3f37c9] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#3a0ca3]"></span>
              </span>
              <span className="font-bold text-[10.5px] tracking-wider uppercase text-[#3a0ca3] bg-[#EDE9FE] px-2.5 py-0.5 rounded-full">
                {s.badgeCategory}
              </span>
              <span className="text-gray-300">·</span>
              <span className="text-gray-600 font-medium text-[11.5px]">{s.eyebrow}</span>
            </div>

            {/* Headline: High-contrast, punchy headline with luminous gradient accent */}
            <h1 className="hs-item text-3xl sm:text-4xl lg:text-[2.65rem] xl:text-[2.95rem] font-semibold tracking-[-0.025em] text-[#1e1045] leading-[1.18] font-display">
              <span>{s.headlineLead}</span>{' '}
              <span className="bg-gradient-to-r from-[#3a0ca3] via-[#3f37c9] to-[#4cc9f0] bg-clip-text text-transparent font-bold">
                {s.headlineAccent}
              </span>{' '}
              <span className="text-gray-700 font-normal block sm:inline mt-1 sm:mt-0">
                {s.headlineTail}
              </span>
            </h1>

            {/* Body: High readability, clear leading and executive tone */}
            <p className="hs-item text-base sm:text-[17px] text-gray-600 leading-relaxed font-normal">
              {s.body}
            </p>

            {/* ── Key Value Highlights: 3 Glassmorphic Credibility Cards ── */}
            <div className="hs-item grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              {s.highlights.map((h, i) => (
                <div
                  key={i}
                  className="group flex sm:flex-col items-center sm:items-start gap-2.5 sm:gap-1.5 p-2.5 rounded-xl bg-white/85 hover:bg-white border border-purple-100 hover:border-[#3f37c9]/40 transition-all duration-200 shadow-2xs hover:shadow-xs"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="p-1 rounded-md bg-[#EDE9FE] text-[#3a0ca3] group-hover:bg-[#3a0ca3] group-hover:text-white transition-colors duration-200">
                      <h.icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-xs font-bold text-[#1e1045]">
                      {h.label}
                    </span>
                  </div>
                  <span className="text-[11px] text-gray-500 font-normal leading-tight ml-auto sm:ml-0">
                    {h.sub}
                  </span>
                </div>
              ))}
            </div>

            {/* ── Action Bar: High-Conversion CTAs + Social Proof Micro-Rating ── */}
            <div className="hs-item flex flex-col sm:flex-row sm:items-center gap-4 pt-2">
              <div className="flex flex-wrap gap-3">
                <Link
                  href={s.cta.href}
                  className="btn-primary !px-7 !py-3.5 !text-sm !font-semibold flex items-center gap-2 shadow-lg shadow-[#3a0ca3]/20 bg-gradient-to-r from-[#3a0ca3] via-[#3f37c9] to-[#4361ee] hover:brightness-105 transition-all text-white rounded-xl"
                >
                  {s.cta.label} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={s.secondary.href}
                  className="btn-outline !px-6 !py-3.5 !text-sm !font-medium flex items-center gap-2 bg-white/90 hover:bg-white text-gray-700 hover:text-[#3a0ca3] border border-purple-200/80 hover:border-purple-300 rounded-xl shadow-2xs"
                >
                  {s.secondary.label}
                </Link>
              </div>

              {/* Micro Trust Indicator */}
              <div className="flex items-center gap-2 text-xs text-gray-500 pt-1 sm:pt-0 sm:border-l sm:border-purple-200 sm:pl-4">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <span className="font-semibold text-gray-800">4.9/5</span>
                <span className="text-gray-400">·</span>
                <span className="font-medium text-gray-600">500+ Clients</span>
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

      {/* ── 2. STREAMLINED NAVIGATION & PROGRESS LOADING BAR ── */}
      <div className="relative border-t border-purple-100/90 bg-white/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 py-3">
          {/* Left: Clean Slide Index & Indicator Pips */}
          <div className="flex items-center gap-3.5">
            <span className="font-mono text-sm font-semibold text-[#1e1045] tracking-tight">
              0{index + 1}
              <span className="text-gray-400 font-normal ml-1">/ 0{SLIDES.length}</span>
            </span>

            <span className="text-xs font-semibold text-[#3a0ca3] hidden sm:inline">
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
                      ? 'w-7 bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9]'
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
              className="p-2 rounded-xl border border-purple-100 text-gray-700 hover:text-[#3a0ca3] hover:border-purple-300 hover:bg-[#EDE9FE] transition-colors shadow-2xs bg-white/70 cursor-pointer"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying(!playing)}
              className="p-2 rounded-xl border border-purple-100 text-gray-700 hover:text-[#3a0ca3] hover:border-purple-300 hover:bg-[#EDE9FE] transition-colors shadow-2xs bg-white/70 cursor-pointer"
              aria-label={playing ? 'Pause carousel' : 'Start carousel'}
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              className="p-2 rounded-xl border border-purple-100 text-gray-700 hover:text-[#3a0ca3] hover:border-purple-300 hover:bg-[#EDE9FE] transition-colors shadow-2xs bg-white/70 cursor-pointer"
              aria-label="Next slide"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Global Continuous Progress Loading Bar */}
        {running && (
          <div className="h-1 w-full bg-purple-100/60 overflow-hidden">
            <div
              key={index}
              className="h-full bg-gradient-to-r from-[#3a0ca3] via-[#3f37c9] to-[#4cc9f0] hs-progress"
            />
          </div>
        )}
      </div>
    </section>
  );
}
