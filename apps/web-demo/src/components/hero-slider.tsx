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
 * Designed with a rich mix of font weights and tight, punchy line-height
 */
const SLIDES = [
  {
    key: 'overview',
    label: 'Our Firm',
    icon: Landmark,
    eyebrowCategory: 'Chartered Accountants',
    eyebrowDetail: 'FRN: 032436N · New Delhi & Haryana',
    intro: 'Institutional Rigor &',
    title: 'Precision Financial Governance',
    accent: 'for Growing Enterprises, Founders & Family Offices',
    bodyLead: 'Ex-Price Waterhouse audit pedigree',
    body: 'meets agile corporate secretarial and tax advisory under one roof to safeguard your enterprise at every milestone.',
    cta: { label: 'Book Partner Consultation', href: '/contact' },
    secondary: { label: 'Explore Practice Areas', href: '/services' },
  },
  {
    key: 'tax',
    label: 'Income Tax',
    icon: Calculator,
    eyebrowCategory: 'Direct Taxation',
    eyebrowDetail: 'AY 2026-27 Optimization & Scrutiny Defense',
    intro: 'Algorithmic Precision in',
    title: 'Income Tax Planning & Litigation',
    accent: 'Section 148 Scrutiny Defense & Capital Gains Structuring',
    bodyLead: 'Automated AIS & 26AS reconciliation',
    body: 'coupled with veteran representation before appellate tax authorities for high-net-worth individuals and corporate entities.',
    cta: { label: 'Direct Tax Scope', href: '/services/income-tax-advisory' },
    secondary: { label: 'Schedule Tax Review', href: '/contact' },
  },
  {
    key: 'gst',
    label: 'GST Portal',
    icon: Receipt,
    eyebrowCategory: 'Indirect Taxation',
    eyebrowDetail: 'Multi-State Automated GST Hub',
    intro: 'Full Compliance &',
    title: 'Rule 37A Input Tax Credit Safeguard',
    accent: 'Multi-State Returns & Zero Notice Audit Preparedness',
    bodyLead: 'Flawless GSTR-1, 3B & 9C filings',
    body: 'backed by automated monthly vendor invoice matching to ensure zero ITC reversal or notice liabilities across states.',
    cta: { label: 'GST Practice Scope', href: '/services/gst-compliance' },
    secondary: { label: 'Resolve GST Notice', href: '/contact' },
  },
  {
    key: 'audit',
    label: 'Assurance',
    icon: Shield,
    eyebrowCategory: 'Statutory Assurance',
    eyebrowDetail: 'Companies Act 2013 & CARO 2020 Reporting',
    intro: 'Independent Opinion &',
    title: 'Statutory Audits to Big-Four Standards',
    accent: 'Section 44AB Tax Audits & Internal Financial Controls',
    bodyLead: 'Rigorous risk-based audit procedures',
    body: 'led personally by CA Deepesh Varshney adhering strictly to ICAI Standards on Auditing and regulatory compliance.',
    cta: { label: 'Audit & Assurance Scope', href: '/services/audit-assurance' },
    secondary: { label: 'Consult Statutory Auditor', href: '/contact' },
  },
  {
    key: 'startup',
    label: 'Startups & CFO',
    icon: Rocket,
    eyebrowCategory: 'Corporate Secretarial',
    eyebrowDetail: 'Fast-Track SPICe+ MCA Setup & Virtual CFO',
    intro: 'Accelerate Scale with',
    title: 'DPIIT Setup & 80-IAC 3-Year Tax Holiday',
    accent: 'Fractional Virtual CFO & Investor-Ready Governance',
    bodyLead: 'End-to-end SPICe+ incorporation',
    body: 'and tax holiday advisory led by CS Kavita Parmar, providing institutional legal governance from day one.',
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
      className="relative bg-white overflow-hidden border-b border-purple-100 select-none"
      onKeyDown={onKeyDown}
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* ── Background: Super Light, Airy, Ethereal White-Dominant Animated Aurora (#3a0ca3 & #3f37c9) ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden bg-white" aria-hidden="true">
        {/* Luminous Pearlescent Base */}
        <div className="absolute inset-0 bg-[#FFFFFF]" />

        {/* Ethereal Super-Light Royal Ultramarine Aura (Top-Right) */}
        <div
          className="absolute -top-36 -right-20 w-[52rem] h-[52rem] rounded-full blur-[140px] bg-gradient-to-br from-[#3f37c9]/14 via-[#4cc9f0]/10 to-transparent anim-aurora-1 pointer-events-none"
        />

        {/* Ethereal Super-Light Deep Indigo Aura (Bottom-Left) */}
        <div
          className="absolute -bottom-40 -left-24 w-[48rem] h-[48rem] rounded-full blur-[140px] bg-gradient-to-tr from-[#3a0ca3]/10 via-[#3f37c9]/8 to-transparent anim-aurora-2 pointer-events-none"
        />

        {/* Ethereal Delicate Ice Blue & Violet Glow (Center) */}
        <div
          className="absolute top-1/4 right-1/4 w-[38rem] h-[38rem] rounded-full blur-[130px] bg-gradient-to-r from-[#EDE9FE]/50 via-[#4cc9f0]/10 to-transparent anim-aurora-3 pointer-events-none"
        />

        {/* Ethereal Royal Drift (Bottom-Right) */}
        <div
          className="absolute -bottom-24 right-16 w-[42rem] h-[42rem] rounded-full blur-[130px] bg-gradient-to-tl from-[#3a0ca3]/8 via-purple-300/10 to-transparent anim-aurora-4 pointer-events-none"
        />

        {/* Pure White Radial Diffusion Veil */}
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/85 to-white pointer-events-none" />
        <div className="absolute inset-0 dot-grid opacity-25 pointer-events-none" />
      </div>

      {/* ── 1. HERO SECTION CONTAINER (BALANCED, CRISP & AIRY) ── */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 min-h-[36rem] lg:min-h-[41rem] xl:min-h-[44rem] flex items-center py-10 lg:py-14 xl:py-16">
        <div
          key={s.key}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${SLIDES.length}: ${s.label}`}
          className="w-full grid lg:grid-cols-[1fr_1.15fr] xl:grid-cols-[0.95fr_1.22fr] gap-8 xl:gap-12 items-center hs-active"
        >
          {/* Left Column: Mix of All Font Weights & Tight Line-Height */}
          <div className="space-y-5 max-w-2xl relative z-10">
            {/* Eyebrow: Mix of Bold category and Light detail */}
            <div className="hs-item inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/20 shadow-xs">
              <span className="h-2 w-2 rounded-full bg-[#3f37c9] animate-pulse" />
              <span className="font-bold tracking-wide uppercase text-[11px] text-[#3a0ca3]">{s.eyebrowCategory}</span>
              <span className="text-gray-400 font-light">·</span>
              <span className="font-normal text-gray-700">{s.eyebrowDetail}</span>
            </div>

            {/* Headline: Mix of font-light, font-black and font-medium with tight punchy line height */}
            <h1 className="hs-item tracking-tight text-[#1e1045] leading-[1.12] sm:leading-[1.14] lg:leading-[1.16] font-display">
              <span className="font-light text-xl sm:text-2xl lg:text-[1.85rem] text-gray-500 block mb-1">
                {s.intro}
              </span>
              <span className="font-black text-3xl sm:text-4xl lg:text-[2.75rem] xl:text-[3.15rem] tracking-tight text-[#1e1045] block">
                {s.title}
              </span>
              <span className="font-medium text-lg sm:text-xl lg:text-[1.75rem] text-[#3f37c9] block mt-1 tracking-normal">
                {s.accent}
              </span>
            </h1>

            {/* Body: Mix of bold lead and normal text */}
            <p className="hs-item text-base sm:text-lg text-gray-600 leading-normal max-w-xl font-normal">
              <span className="font-semibold text-[#1e1045]">{s.bodyLead}</span> {s.body}
            </p>

            {/* CTAs: Mix of bold primary and medium outline */}
            <div className="hs-item flex flex-wrap gap-3.5 pt-2">
              <Link
                href={s.cta.href}
                className="btn-primary !px-7 !py-3 !text-sm !font-bold flex items-center gap-2 shadow-lg shadow-[#3a0ca3]/20"
              >
                {s.cta.label} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={s.secondary.href}
                className="btn-outline !px-7 !py-3 !text-sm !font-medium flex items-center gap-2"
              >
                {s.secondary.label}
              </Link>
            </div>
          </div>

          {/* ── Right Column: Interactive 3D Particle Globe (Shows Services on Particle Hover) ── */}
          <div
            className="hs-item hidden lg:flex justify-center items-center relative z-10 w-full"
            aria-label="Interactive Deevars Services Globe"
          >
            <InteractiveParticleGlobe />
          </div>
        </div>
      </div>

      {/* ── 2. CLEAN NAVIGATION & PROGRESS LOADING BAR ── */}
      <div className="relative border-t border-purple-100 bg-white/90 backdrop-blur-md">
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
              className="p-2 rounded-xl border border-purple-100 text-gray-700 hover:text-[#3a0ca3] hover:border-purple-300 hover:bg-[#EDE9FE] transition-colors shadow-sm"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying(!playing)}
              className="p-2 rounded-xl border border-purple-100 text-gray-700 hover:text-[#3a0ca3] hover:border-purple-300 hover:bg-[#EDE9FE] transition-colors shadow-sm"
              aria-label={playing ? 'Pause carousel' : 'Start carousel'}
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              className="p-2 rounded-xl border border-purple-100 text-gray-700 hover:text-[#3a0ca3] hover:border-purple-300 hover:bg-[#EDE9FE] transition-colors shadow-sm"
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