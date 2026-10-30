'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, ChevronLeft, ChevronRight, Pause, Play,
  Calculator, Receipt, Shield, Building2, Rocket, Landmark
} from 'lucide-react';
import { InteractiveParticleGlobe } from './interactive-particle-globe';

/**
 * Slide configurations featuring authentic firm practice strengths
 * Designed with refined font weight (non-bold, elegant, executive) & light gradient styling
 */
const SLIDES = [
  {
    key: 'overview',
    label: 'Our Firm',
    icon: Landmark,
    eyebrow: 'Chartered Accountants · FRN 032436N · New Delhi & Haryana',
    title: 'Precision Financial Governance & Institutional Rigor',
    accent: 'for Growing Enterprises, Founders & Family Offices',
    body: 'Deepesh Varshney & Co. brings together Ex-Price Waterhouse audit pedigree and seasoned corporate secretarial governance under one roof to safeguard your business at every stage.',
    cta: { label: 'Book Partner Consultation', href: '/contact' },
    secondary: { label: 'Explore Practice Areas', href: '/services' },
  },
  {
    key: 'tax',
    label: 'Income Tax',
    icon: Calculator,
    eyebrow: 'Direct Taxation & Scrutiny Representation',
    title: 'Direct Tax Strategy & Dispute Shield',
    accent: 'Proactive Regime Optimization & Section 148 Defense',
    body: 'Automated 26AS/AIS reconciliation, high-value capital gains planning, and seasoned representation before appellate tax authorities for corporate entities and HNIs.',
    cta: { label: 'Direct Tax Scope', href: '/services/income-tax-advisory' },
    secondary: { label: 'Schedule Tax Review', href: '/contact' },
  },
  {
    key: 'gst',
    label: 'GST Portal',
    icon: Receipt,
    eyebrow: 'Indirect Tax & Multi-State Compliance',
    title: 'Multi-State GST Compliance & Audits',
    accent: '100% ITC Safeguard & Complete Rule 37A Protection',
    body: 'Seamless GSTR-1 & 3B filings, automated monthly vendor purchase matching, e-Way bills, and thorough GSTR-9 / 9C annual reconciliations to eliminate notice liabilities.',
    cta: { label: 'GST Practice Scope', href: '/services/gst-compliance' },
    secondary: { label: 'Resolve GST Notice', href: '/contact' },
  },
  {
    key: 'audit',
    label: 'Assurance',
    icon: Shield,
    eyebrow: 'Statutory, Tax Audit & CARO 2020 Reporting',
    title: 'Statutory Assurance to Big-Four Standards',
    accent: 'Independent True & Fair Opinions with Partner Agility',
    body: 'Mandatory Companies Act statutory audits, Section 44AB tax audits, and Internal Financial Controls (IFC) testing led personally by CA Deepesh Varshney.',
    cta: { label: 'Audit & Assurance Scope', href: '/services/audit-assurance' },
    secondary: { label: 'Consult Statutory Auditor', href: '/contact' },
  },
  {
    key: 'startup',
    label: 'Startups & CFO',
    icon: Rocket,
    eyebrow: 'Corporate Law, Incorporation & Fractional CFO',
    title: 'Empowering High-Growth Startups & Scaleups',
    accent: 'Fast-Track SPICe+ Setup to Section 80-IAC Tax Exemption',
    body: 'End-to-end MCA company incorporation, Section 80-IAC 3-year tax holiday filings, and corporate legal governance led by CS Kavita Parmar.',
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
      {/* ── Background: Super Light, Ethereal Pearlescent Aurora with Gradient Radiance ── */}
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
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 min-h-[36rem] lg:min-h-[40rem] xl:min-h-[43rem] flex items-center py-10 lg:py-14 xl:py-16">
        <div
          key={s.key}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${SLIDES.length}: ${s.label}`}
          className="w-full grid lg:grid-cols-2 gap-10 lg:gap-12 xl:gap-16 items-center hs-active"
        >
          {/* Left Column: Refined Non-Bold Typography with Light Gradient Accent */}
          <div className="space-y-5 max-w-xl xl:max-w-2xl relative z-10 flex flex-col justify-center">
            {/* Eyebrow: Elegant, light pill badge */}
            <div className="hs-item inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#EDE9FE]/90 text-[#3a0ca3] border border-[#3f37c9]/20 shadow-2xs self-start">
              <span className="h-2 w-2 rounded-full bg-[#3f37c9] animate-pulse" />
              <span>{s.eyebrow}</span>
            </div>

            {/* Headline: Refined font-semibold (not overly bold) with luminous light gradient accent */}
            <h1 className="hs-item text-3xl sm:text-4xl lg:text-[2.65rem] xl:text-[2.95rem] font-semibold tracking-[-0.02em] text-[#1e1045] leading-[1.2] lg:leading-[1.22] font-display">
              {s.title}{' '}
              <span className="block mt-2 font-medium text-xl sm:text-2xl lg:text-[1.85rem] bg-gradient-to-r from-[#3a0ca3] via-[#3f37c9] to-[#4361ee] bg-clip-text text-transparent">
                {s.accent}
              </span>
            </h1>

            {/* Body: Clean, readable, non-bold paragraph */}
            <p className="hs-item text-base sm:text-lg text-gray-600 leading-relaxed font-normal">
              {s.body}
            </p>

            {/* CTAs: Primary gradient button + sleek outline button */}
            <div className="hs-item flex flex-wrap gap-3.5 pt-2">
              <Link
                href={s.cta.href}
                className="btn-primary !px-7 !py-3.5 !text-sm !font-semibold flex items-center gap-2 shadow-lg shadow-[#3a0ca3]/20 bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9] hover:from-[#320a8d] hover:to-[#372fb3] text-white"
              >
                {s.cta.label} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={s.secondary.href}
                className="btn-outline !px-7 !py-3.5 !text-sm !font-medium flex items-center gap-2 bg-white/80 hover:bg-white"
              >
                {s.secondary.label}
              </Link>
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

            <span className="text-xs font-medium text-[#3a0ca3] hidden sm:inline">
              · {s.label}
            </span>

            {/* Pagination Pips */}
            <div className="flex items-center gap-1.5 ml-2">
              {SLIDES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => go(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === index
                      ? 'w-7 bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9]'
                      : 'w-2 bg-purple-200 hover:bg-purple-300'
                  }`}
                  aria-label={`Go to slide ${i + 1}: ${SLIDES[i].label}`}
                />
              ))}
            </div>
          </div>

          {/* Right: Controls (Previous, Play/Pause, Next) */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => go(index - 1)}
              className="p-2 rounded-xl border border-purple-100 text-gray-700 hover:text-[#3a0ca3] hover:border-purple-300 hover:bg-[#EDE9FE] transition-colors shadow-2xs bg-white/70"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying(!playing)}
              className="p-2 rounded-xl border border-purple-100 text-gray-700 hover:text-[#3a0ca3] hover:border-purple-300 hover:bg-[#EDE9FE] transition-colors shadow-2xs bg-white/70"
              aria-label={playing ? 'Pause carousel' : 'Start carousel'}
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              className="p-2 rounded-xl border border-purple-100 text-gray-700 hover:text-[#3a0ca3] hover:border-purple-300 hover:bg-[#EDE9FE] transition-colors shadow-2xs bg-white/70"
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