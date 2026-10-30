'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, ChevronLeft, ChevronRight, Pause, Play,
  Calculator, Receipt, Shield, Building2, Rocket, Landmark,
  CheckCircle2, TrendingUp, Sparkles, Check, Lock, Activity,
  FileCheck2, ShieldCheck, Zap, Scale, BarChart3, AlertCircle,
  ThumbsUp, UserCheck
} from 'lucide-react';

/**
 * Slide configurations featuring authentic firm practice strengths
 */
const SLIDES = [
  {
    key: 'overview',
    label: 'Our Firm',
    icon: Landmark,
    eyebrow: 'Chartered Accountants · FRN 032436N · New Delhi & Haryana',
    title: 'Institutional Financial Rigor & Strategic Advisory',
    accent: 'for Enterprises, Founders & High Net-Worth Individuals',
    body: 'Deepesh Varshney & Co. delivers institutional-grade statutory audit, multi-state GST compliance, direct tax litigation, and corporate secretarial governance under one roof.',
    cta: { label: 'Book Partner Consultation', href: '/contact' },
    secondary: { label: 'Explore Practice Areas', href: '/services' },
  },
  {
    key: 'tax',
    label: 'Income Tax',
    icon: Calculator,
    eyebrow: 'Direct Taxation & Scrutiny Representation',
    title: 'Income Tax Planned & Filed with Algorithmic Precision',
    accent: 'Old vs New Regime Optimization & Faceless Defense',
    body: 'Automated 26AS/AIS reconciliation, high-value capital gains structuring, Section 148 scrutiny defense, and custom break-even computations for FY 2025-26.',
    cta: { label: 'Direct Tax Services', href: '/services/income-tax-advisory' },
    secondary: { label: 'Schedule Tax Review', href: '/contact' },
  },
  {
    key: 'gst',
    label: 'GST Portal',
    icon: Receipt,
    eyebrow: 'Indirect Tax & Multi-State GST Compliance',
    title: 'GST Returns & GSTR-2B Automated ITC Safeguard',
    accent: 'Eliminate Input Tax Credit Leakage Under Rule 37A',
    body: 'Flawless GSTR-1 & 3B filings, monthly automated vendor purchase matching, e-Way bills, and comprehensive GSTR-9 / 9C annual reconciliation audits.',
    cta: { label: 'GST Practice Scope', href: '/services/gst-compliance' },
    secondary: { label: 'Resolve GST Notice', href: '/contact' },
  },
  {
    key: 'audit',
    label: 'Audit & Assurance',
    icon: Shield,
    eyebrow: 'Statutory, Tax Audit & CARO 2020 Reporting',
    title: 'Statutory Audits to Big-Four Professional Standards',
    accent: 'Independent Opinion Rooted in Ex-PwC Rigor',
    body: 'Mandatory Companies Act 2013 statutory audits, Section 44AB tax audits, Internal Financial Controls (IFC) testing, and Ind AS restatements led by CA Deepesh Varshney.',
    cta: { label: 'Audit & Assurance Scope', href: '/services/audit-assurance' },
    secondary: { label: 'Consult Statutory Auditor', href: '/contact' },
  },
  {
    key: 'startup',
    label: 'Startups & CFO',
    icon: Rocket,
    eyebrow: 'Corporate Law, Incorporation & Fractional CFO',
    title: 'Incorporate, Scale & Secure 80-IAC Tax Exemption',
    accent: 'DPIIT Recognition, Board Governance & Virtual CFO',
    body: 'End-to-end SPICe+ MCA incorporation, 3-year Section 80-IAC tax holiday filing, secretarial compliance led by CS Kavita Parmar, and investor-ready MIS reporting.',
    cta: { label: 'Startup Advisory Scope', href: '/services/startup-sme-support' },
    secondary: { label: 'Incorporate Company', href: '/services/company-incorporation' },
  },
];

const INTERVAL_MS = 7500;

/* ─────────────────────────────────────────────────────────────────────────────
   ANIMATED VECTOR CHARACTERS (CRISP, PROFESSIONAL & LIGHT-THEMED)
   ───────────────────────────────────────────────────────────────────────────── */

/** Character 1: Senior Chartered Accountant */
function CharteredAccountantCharacter() {
  return (
    <div className="relative w-28 h-64 flex flex-col items-center justify-end anim-character-breathe shrink-0">
      {/* Speech approval bubble */}
      <div className="absolute -top-3 -right-2 bg-white px-2.5 py-1 rounded-xl border border-[#66AC4C]/40 shadow-md flex items-center gap-1.5 text-[10px] font-bold text-[#023C6C] anim-speech-pop whitespace-nowrap z-20">
        <Sparkles className="h-3 w-3 text-[#66AC4C]" />
        <span>ICAI Verified</span>
      </div>

      <svg viewBox="0 0 120 220" className="w-full h-full drop-shadow-md" fill="none">
        {/* Head & Hair */}
        <ellipse cx="60" cy="42" rx="22" ry="25" fill="#FED7AA" />
        <path d="M38 38C38 22 48 16 60 16C72 16 82 22 82 38C82 42 80 44 80 44C76 34 72 32 60 32C48 32 44 34 40 44C40 44 38 42 38 38Z" fill="#1E293B" />
        {/* Glasses */}
        <circle cx="52" cy="42" r="6" stroke="#023C6C" strokeWidth="2.5" fill="#E0F2FE" fillOpacity="0.4" />
        <circle cx="68" cy="42" r="6" stroke="#023C6C" strokeWidth="2.5" fill="#E0F2FE" fillOpacity="0.4" />
        <line x1="58" y1="42" x2="62" y2="42" stroke="#023C6C" strokeWidth="2.5" />
        {/* Smile */}
        <path d="M54 54C56 57 64 57 66 54" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
        {/* Neck */}
        <rect x="53" y="65" width="14" height="12" fill="#FED7AA" />
        {/* Collar & Tie */}
        <path d="M48 76L60 92L72 76Z" fill="#FFFFFF" />
        <path d="M58 76L62 76L64 110L60 116L56 110Z" fill="#66AC4C" />
        {/* Suit Jacket */}
        <path d="M32 76C42 74 78 74 88 76C98 84 100 130 98 160L82 160L72 110L60 122L48 110L38 160L22 160C20 130 22 84 32 76Z" fill="#023C6C" />
        {/* Gold Lapel Pin */}
        <circle cx="45" cy="94" r="3" fill="#F59E0B" />
        {/* Trousers */}
        <rect x="36" y="158" width="22" height="58" rx="4" fill="#334155" />
        <rect x="62" y="158" width="22" height="58" rx="4" fill="#334155" />
        {/* Shoes */}
        <path d="M32 216C32 212 40 212 56 216C58 220 32 220 32 216Z" fill="#0F172A" />
        <path d="M64 216C64 212 72 212 88 216C90 220 64 220 64 216Z" fill="#0F172A" />
        {/* Audit Tablet Held in Hand */}
        <rect x="68" y="105" width="26" height="38" rx="3" fill="#1E293B" stroke="#66AC4C" strokeWidth="2" />
        <rect x="72" y="110" width="18" height="26" rx="2" fill="#FFFFFF" />
        <circle cx="81" cy="120" r="5" fill="#EDF7EA" />
        <path d="M78 120L80 122L84 118" stroke="#66AC4C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Hand */}
        <circle cx="72" cy="130" r="5" fill="#FED7AA" />
      </svg>
    </div>
  );
}

/** Character 2: Taxpayer & Advisory Strategist */
function TaxpayerCharacter() {
  return (
    <div className="relative w-28 h-64 flex flex-col items-center justify-end anim-character-breathe shrink-0">
      {/* Speech bubble */}
      <div className="absolute -top-3 -right-2 bg-white px-2.5 py-1 rounded-xl border border-[#66AC4C]/40 shadow-md flex items-center gap-1.5 text-[10px] font-bold text-[#66AC4C] anim-speech-pop whitespace-nowrap z-20">
        <TrendingUp className="h-3 w-3 text-[#66AC4C]" />
        <span>₹46,500 Saved!</span>
      </div>

      <svg viewBox="0 0 120 220" className="w-full h-full drop-shadow-md" fill="none">
        {/* Head */}
        <ellipse cx="60" cy="42" rx="22" ry="25" fill="#FED7AA" />
        {/* Hair */}
        <path d="M38 38C38 20 50 16 62 16C74 16 82 22 82 36C80 34 76 28 62 28C48 28 42 34 38 38Z" fill="#475569" />
        {/* Eyes & Smile */}
        <circle cx="52" cy="42" r="2.5" fill="#1E293B" />
        <circle cx="68" cy="42" r="2.5" fill="#1E293B" />
        <path d="M54 53C56 58 64 58 66 53" stroke="#9A3412" strokeWidth="2.2" strokeLinecap="round" />
        {/* Torso - Green Cardigan */}
        <rect x="52" y="66" width="16" height="12" fill="#FED7AA" />
        <path d="M34 78C44 76 76 76 86 78C96 86 98 135 96 160L24 160C22 135 24 86 34 78Z" fill="#66AC4C" />
        <path d="M48 78L60 102L72 78Z" fill="#FFFFFF" />
        {/* Thumbs Up Hand */}
        <path d="M88 108C94 104 102 108 98 120L88 122Z" fill="#FED7AA" />
        <rect x="94" y="102" width="6" height="10" rx="3" fill="#FED7AA" transform="rotate(-15 94 102)" />
        {/* Trousers */}
        <rect x="36" y="158" width="22" height="58" rx="4" fill="#1E293B" />
        <rect x="62" y="158" width="22" height="58" rx="4" fill="#1E293B" />
        {/* Shoes */}
        <path d="M32 216C32 212 40 212 56 216C58 220 32 220 32 216Z" fill="#023C6C" />
        <path d="M64 216C64 212 72 212 88 216C90 220 64 220 64 216Z" fill="#023C6C" />
        {/* Tax Return Shield Folder in Left Hand */}
        <path d="M22 110L36 106L38 136L24 140Z" fill="#023C6C" />
        <path d="M26 116L34 114L34 130L26 132Z" fill="#FFFFFF" />
        <circle cx="30" cy="122" r="3" fill="#66AC4C" />
      </svg>
    </div>
  );
}

/** Character 3: GST Specialist */
function GSTSpecialistCharacter() {
  return (
    <div className="relative w-28 h-64 flex flex-col items-center justify-end anim-character-breathe shrink-0">
      {/* Speech bubble */}
      <div className="absolute -top-3 -right-2 bg-white px-2.5 py-1 rounded-xl border border-blue-400/40 shadow-md flex items-center gap-1.5 text-[10px] font-bold text-blue-700 anim-speech-pop whitespace-nowrap z-20">
        <CheckCircle2 className="h-3 w-3 text-[#66AC4C]" />
        <span>100% 2B Match</span>
      </div>

      <svg viewBox="0 0 120 220" className="w-full h-full drop-shadow-md" fill="none">
        {/* Hair Back */}
        <ellipse cx="60" cy="46" rx="26" ry="26" fill="#334155" />
        {/* Head */}
        <ellipse cx="60" cy="44" rx="20" ry="23" fill="#FED7AA" />
        {/* Front Hair */}
        <path d="M40 36C40 24 50 18 60 18C70 18 80 24 80 36C76 28 68 28 60 28C52 28 44 28 40 36Z" fill="#1E293B" />
        {/* Smile & Eyes */}
        <circle cx="53" cy="43" r="2.5" fill="#1E293B" />
        <circle cx="67" cy="43" r="2.5" fill="#1E293B" />
        <path d="M55 53C57 57 63 57 65 53" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
        {/* Formal Blazer */}
        <rect x="52" y="66" width="16" height="12" fill="#FED7AA" />
        <path d="M34 78C44 76 76 76 86 78C96 86 98 135 96 160L24 160C22 135 24 86 34 78Z" fill="#023C6C" />
        <path d="M46 78L60 105L74 78Z" fill="#EDF7EA" />
        {/* Thumbs up badge */}
        <circle cx="86" cy="115" r="9" fill="#66AC4C" />
        <path d="M83 115L85 117L89 113" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {/* Trousers */}
        <rect x="36" y="158" width="22" height="58" rx="4" fill="#475569" />
        <rect x="62" y="158" width="22" height="58" rx="4" fill="#475569" />
        {/* Shoes */}
        <path d="M32 216C32 212 40 212 56 216C58 220 32 220 32 216Z" fill="#023C6C" />
        <path d="M64 216C64 212 72 212 88 216C90 220 64 220 64 216Z" fill="#023C6C" />
      </svg>
    </div>
  );
}

/** Character 4: Statutory Auditor with Magnifying Lens */
function AuditorCharacter() {
  return (
    <div className="relative w-28 h-64 flex flex-col items-center justify-end anim-character-breathe shrink-0">
      {/* Speech bubble */}
      <div className="absolute -top-3 -right-2 bg-white px-2.5 py-1 rounded-xl border border-[#023C6C]/30 shadow-md flex items-center gap-1.5 text-[10px] font-bold text-[#023C6C] anim-speech-pop whitespace-nowrap z-20">
        <Lock className="h-3 w-3 text-[#66AC4C]" />
        <span>True &amp; Fair</span>
      </div>

      <svg viewBox="0 0 120 220" className="w-full h-full drop-shadow-md" fill="none">
        {/* Head */}
        <ellipse cx="60" cy="42" rx="22" ry="25" fill="#FED7AA" />
        {/* Hair */}
        <path d="M38 38C38 20 48 16 60 16C72 16 82 20 82 38C76 30 68 28 60 28C52 28 44 30 38 38Z" fill="#1E293B" />
        {/* Focus Eyebrows & Eyes */}
        <path d="M49 37L56 39" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
        <path d="M64 39L71 37" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
        <circle cx="52" cy="43" r="2.5" fill="#1E293B" />
        <circle cx="68" cy="43" r="2.5" fill="#1E293B" />
        <path d="M54 53C56 56 64 56 66 53" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
        {/* Dark Executive Blazer */}
        <rect x="52" y="66" width="16" height="12" fill="#FED7AA" />
        <path d="M34 78C44 76 76 76 86 78C96 86 98 135 96 160L24 160C22 135 24 86 34 78Z" fill="#023C6C" />
        <path d="M48 78L60 98L72 78Z" fill="#FFFFFF" />
        <path d="M58 78L62 78L64 110L60 114L56 110Z" fill="#D97706" />
        {/* Magnifying Glass with scanning animation */}
        <g className="anim-lens-scan origin-bottom-right">
          <circle cx="82" cy="100" r="14" stroke="#66AC4C" strokeWidth="3" fill="#E0F2FE" fillOpacity="0.5" />
          <line x1="92" y1="110" x2="105" y2="124" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <path d="M76 96L88 104" stroke="#66AC4C" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
        </g>
        {/* Trousers */}
        <rect x="36" y="158" width="22" height="58" rx="4" fill="#334155" />
        <rect x="62" y="158" width="22" height="58" rx="4" fill="#334155" />
        {/* Shoes */}
        <path d="M32 216C32 212 40 212 56 216C58 220 32 220 32 216Z" fill="#0F172A" />
        <path d="M64 216C64 212 72 212 88 216C90 220 64 220 64 216Z" fill="#0F172A" />
      </svg>
    </div>
  );
}

/** Character 5: Startup Founder & Scale Architect */
function FounderCharacter() {
  return (
    <div className="relative w-28 h-64 flex flex-col items-center justify-end anim-character-breathe shrink-0">
      {/* Speech bubble */}
      <div className="absolute -top-3 -right-2 bg-white px-2.5 py-1 rounded-xl border border-[#66AC4C]/40 shadow-md flex items-center gap-1.5 text-[10px] font-bold text-[#023C6C] anim-speech-pop whitespace-nowrap z-20">
        <Rocket className="h-3 w-3 text-[#66AC4C]" />
        <span>80-IAC Active</span>
      </div>

      <svg viewBox="0 0 120 220" className="w-full h-full drop-shadow-md" fill="none">
        {/* Head */}
        <ellipse cx="60" cy="42" rx="22" ry="25" fill="#FED7AA" />
        {/* Modern Cap / Hair */}
        <path d="M38 34C38 20 48 16 60 16C72 16 82 20 82 34C82 38 88 40 88 40L38 40Z" fill="#023C6C" />
        {/* Smile & Eyes */}
        <circle cx="52" cy="44" r="2.5" fill="#1E293B" />
        <circle cx="68" cy="44" r="2.5" fill="#1E293B" />
        <path d="M54 53C56 58 64 58 66 53" stroke="#9A3412" strokeWidth="2.2" strokeLinecap="round" />
        {/* Modern Green Founder Hoodie */}
        <rect x="52" y="66" width="16" height="12" fill="#FED7AA" />
        <path d="M34 78C44 76 76 76 86 78C96 86 98 135 96 160L24 160C22 135 24 86 34 78Z" fill="#66AC4C" />
        <path d="M52 78L60 95L68 78Z" fill="#023C6C" />
        {/* Growth Chart Badge in hand */}
        <rect x="76" y="104" width="28" height="20" rx="3" fill="#FFFFFF" stroke="#023C6C" strokeWidth="1.5" />
        <path d="M80 118L86 114L92 116L98 108" stroke="#66AC4C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {/* Jeans */}
        <rect x="36" y="158" width="22" height="58" rx="4" fill="#0369A1" />
        <rect x="62" y="158" width="22" height="58" rx="4" fill="#0369A1" />
        {/* Sneakers */}
        <path d="M30 216C30 212 40 212 56 216C58 220 30 220 30 216Z" fill="#FFFFFF" stroke="#66AC4C" strokeWidth="1.5" />
        <path d="M64 216C64 212 74 212 90 216C92 220 64 220 64 216Z" fill="#FFFFFF" stroke="#66AC4C" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   HERO SLIDER COMPONENT
   ───────────────────────────────────────────────────────────────────────────── */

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
      className="relative bg-white overflow-hidden border-b border-gray-100 select-none"
      onKeyDown={onKeyDown}
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* ── Background Super-Light, Airy White Animated Aurora Gradient ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden bg-white" aria-hidden="true">
        {/* Soft, Pearlescent White Under-Wash */}
        <div className="absolute inset-0 bg-gradient-to-br from-white via-[#FAFAF6] to-white opacity-95" />

        {/* Ethereal Super-Light Green Aurora (Top-Right) - delicate & soft */}
        <div
          className="absolute -top-32 -right-16 w-[42rem] h-[42rem] rounded-full blur-[110px] bg-gradient-to-br from-[#66AC4C]/14 via-emerald-300/10 to-transparent anim-aurora-1 pointer-events-none"
        />

        {/* Ethereal Super-Light Navy / Ice-Sky Aurora (Bottom-Left) */}
        <div
          className="absolute -bottom-36 -left-20 w-[40rem] h-[40rem] rounded-full blur-[120px] bg-gradient-to-tr from-[#023C6C]/10 via-sky-300/10 to-transparent anim-aurora-2 pointer-events-none"
        />

        {/* Ethereal Warm Sunlight / Champagne Glow (Center) */}
        <div
          className="absolute top-1/4 right-1/4 w-[28rem] h-[28rem] rounded-full blur-[100px] bg-gradient-to-r from-amber-200/12 via-[#EDF7EA]/30 to-transparent anim-aurora-3 pointer-events-none"
        />

        {/* Ethereal Soft Mint Wave (Bottom-Right) */}
        <div
          className="absolute -bottom-20 right-12 w-[34rem] h-[34rem] rounded-full blur-[110px] bg-gradient-to-tl from-emerald-100/25 via-[#66AC4C]/8 to-transparent anim-aurora-4 pointer-events-none"
        />

        {/* Luminous White Gradient Veil - keeps the stage crisp, bright white */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/75 via-transparent to-white/80 pointer-events-none" />
        <div className="absolute inset-0 dot-grid opacity-20 pointer-events-none" />
      </div>

      {/* ── Main Slider Viewport ── */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 min-h-[26rem] lg:min-h-[28rem] flex items-center py-10 lg:py-14">
        <div
          key={s.key}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${SLIDES.length}: ${s.label}`}
          className="w-full grid lg:grid-cols-[1.15fr_0.85fr] gap-8 xl:gap-12 items-center hs-active"
        >
          {/* Left Column: Clean, High-Converting Content */}
          <div className="space-y-4 max-w-2xl relative z-10">
            <div className="hs-item inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-[#EDF7EA] text-[#023C6C] border border-[#66AC4C]/35 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#66AC4C] animate-pulse" />
              <span>{s.eyebrow}</span>
            </div>

            <h1 className="hs-item text-2xl sm:text-3xl lg:text-4xl xl:text-[2.65rem] font-black tracking-tight text-[#023C6C] leading-[1.2]">
              {s.title}{' '}
              <span className="text-[#66AC4C] block mt-1">
                {s.accent}
              </span>
            </h1>

            <p className="hs-item text-xs sm:text-sm lg:text-base text-gray-600 leading-relaxed max-w-xl">
              {s.body}
            </p>

            <div className="hs-item flex flex-wrap gap-3.5 pt-2">
              <Link
                href={s.cta.href}
                className="btn-green !px-6 !py-3 !text-xs sm:!text-sm shadow-md shadow-[#66AC4C]/25 flex items-center gap-2"
              >
                {s.cta.label} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={s.secondary.href}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[0.625rem] border border-[#023C6C]/25 text-[#023C6C] font-bold text-xs sm:text-sm bg-white hover:bg-[#023C6C] hover:text-white transition-all shadow-sm"
              >
                {s.secondary.label}
              </Link>
            </div>
          </div>

          {/* Right Column: Character Illustration Paired with Interactive Motif */}
          <div
            className="hs-item hidden lg:flex justify-center items-center z-10"
            aria-hidden="true"
          >
            <div className="relative h-80 w-[27rem] flex items-center justify-between gap-3">

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 1: CA CHARACTER & EMBOSSED CREST
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'overview' && (
                <div className="relative w-full h-full flex items-center justify-between">
                  {/* Left Character */}
                  <CharteredAccountantCharacter />

                  {/* Right Interactive Card */}
                  <div className="relative w-72 h-64 rounded-3xl bg-white/95 border border-gray-200/90 shadow-xl p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-lg bg-emerald-50 flex items-center justify-center text-[#66AC4C]">
                          <Landmark className="h-4 w-4" />
                        </div>
                        <span className="text-xs font-black text-[#023C6C]">Deevars &amp; Co.</span>
                      </div>
                      <span className="text-[10px] font-bold text-[#66AC4C] bg-[#EDF7EA] px-2 py-0.5 rounded-full border border-[#66AC4C]/30">
                        FRN: 032436N
                      </span>
                    </div>

                    <div className="space-y-2 py-1">
                      <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                        <span className="text-gray-600 font-medium">Managing Partner</span>
                        <span className="font-bold text-[#023C6C]">CA Deepesh Varshney</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                        <span className="text-gray-600 font-medium">Corporate Laws</span>
                        <span className="font-bold text-[#66AC4C]">CS Kavita Parmar</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                      <span>Ex-Price Waterhouse Rigor</span>
                      <span className="font-bold text-[#66AC4C] flex items-center gap-1">
                        <ShieldCheck className="h-3.5 w-3.5" /> 15+ Yrs
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 2: TAXPAYER CHARACTER & LASER ENGINE
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'tax' && (
                <div className="relative w-full h-full flex items-center justify-between">
                  {/* Left Character */}
                  <TaxpayerCharacter />

                  {/* Right Interactive Tax Ledger Card with Laser Scan */}
                  <div className="relative w-72 h-64 rounded-3xl bg-white/95 border border-gray-200/90 shadow-xl p-5 flex flex-col justify-between overflow-hidden">
                    <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#66AC4C] to-transparent anim-laser-sweep pointer-events-none shadow-[0_0_10px_#66AC4C]" />

                    <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-lg bg-emerald-50 flex items-center justify-center text-[#66AC4C]">
                          <Calculator className="h-4 w-4" />
                        </div>
                        <span className="text-xs font-black text-[#023C6C]">ITR Computation</span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        AY 2026-27
                      </span>
                    </div>

                    <div className="space-y-2 py-1">
                      <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                        <div>
                          <span className="text-gray-500 text-[10px] block">Regime Analysis</span>
                          <span className="font-bold text-[#023C6C]">115BAC vs Old</span>
                        </div>
                        <span className="text-[10px] font-bold text-[#66AC4C] bg-[#EDF7EA] px-2 py-0.5 rounded-md border border-[#66AC4C]/30">
                          Optimized
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                        <div>
                          <span className="text-gray-500 text-[10px] block">Portal Match</span>
                          <span className="font-bold text-[#023C6C]">AIS / 26AS</span>
                        </div>
                        <span className="text-[10px] font-bold text-blue-600 flex items-center gap-1">
                          <Check className="h-3 w-3 text-[#66AC4C]" /> 100% Matched
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                      <span>Scrutiny Defense</span>
                      <span className="font-bold text-[#66AC4C]">Faceless Ready</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 3: GST SPECIALIST & LIVE HUB
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'gst' && (
                <div className="relative w-full h-full flex items-center justify-between">
                  {/* Left Character */}
                  <GSTSpecialistCharacter />

                  {/* Right GST Portal Live Sync Card with Radar Beam */}
                  <div className="relative w-72 h-64 rounded-3xl bg-white/95 border border-gray-200/90 shadow-xl p-5 flex flex-col justify-between overflow-hidden">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-lg bg-emerald-50 flex items-center justify-center text-[#66AC4C]">
                          <Receipt className="h-4 w-4" />
                        </div>
                        <span className="text-xs font-black text-[#023C6C]">GSTN Live Portal</span>
                      </div>
                      <span className="flex items-center gap-1.5 text-[10px] font-bold text-[#66AC4C]">
                        <span className="h-2 w-2 rounded-full bg-[#66AC4C] animate-ping" />
                        Synced
                      </span>
                    </div>

                    <div className="space-y-2 py-1">
                      <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                        <span className="font-bold text-[#023C6C]">GSTR-1 &amp; 3B</span>
                        <span className="text-[10px] font-extrabold text-[#66AC4C] bg-[#EDF7EA] px-2 py-0.5 rounded border border-[#66AC4C]/30">
                          ON-TIME
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                        <span className="font-bold text-[#023C6C]">2B ITC Match</span>
                        <span className="text-[10px] font-extrabold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          RULE 37A OK
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                      <span>Annual Return</span>
                      <span className="font-bold text-[#66AC4C]">GSTR-9 / 9C Ready</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 4: AUDITOR CHARACTER & ASSURANCE SHIELD
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'audit' && (
                <div className="relative w-full h-full flex items-center justify-between">
                  {/* Left Character */}
                  <AuditorCharacter />

                  {/* Right Shield Sheen Card */}
                  <div className="relative w-72 h-64 rounded-3xl bg-white/95 border border-gray-200/90 shadow-xl p-5 flex flex-col justify-between overflow-hidden anim-shield-sheen">
                    <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent anim-card-sheen pointer-events-none" />

                    <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-lg bg-[#023C6C] flex items-center justify-center text-white">
                          <Shield className="h-4 w-4 text-[#66AC4C]" />
                        </div>
                        <span className="text-xs font-black text-[#023C6C]">Statutory Audit</span>
                      </div>
                      <span className="text-[10px] font-bold text-gray-500">Sec 44AB</span>
                    </div>

                    <div className="space-y-2 py-1">
                      <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 space-y-1">
                        <div className="text-xs font-bold text-[#023C6C]">Companies Act 2013</div>
                        <div className="text-[10px] text-gray-500">CARO 2020 Reporting Schedules</div>
                      </div>
                      <div className="p-2 rounded-xl bg-[#EDF7EA] text-[10px] font-extrabold text-[#023C6C] flex items-center justify-between">
                        <span>Internal Financial Controls</span>
                        <span className="text-[#66AC4C]">VERIFIED</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                      <span>Ex-Price Waterhouse Rigor</span>
                      <span className="font-bold text-[#66AC4C]">True &amp; Fair</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 5: STARTUP FOUNDER & LEVITATING ROCKET
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'startup' && (
                <div className="relative w-full h-full flex items-center justify-between">
                  {/* Left Character */}
                  <FounderCharacter />

                  {/* Right Levitating Rocket Card */}
                  <div className="relative w-72 h-64 rounded-3xl bg-white/95 border border-gray-200/90 shadow-xl p-5 flex flex-col justify-between overflow-hidden">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-lg bg-emerald-50 flex items-center justify-center text-[#66AC4C]">
                          <Rocket className="h-4 w-4" />
                        </div>
                        <span className="text-xs font-black text-[#023C6C]">Startup Advisory</span>
                      </div>
                      <span className="text-[10px] font-bold text-[#66AC4C] bg-[#EDF7EA] px-2 py-0.5 rounded-full border border-[#66AC4C]/30">
                        Scale Stage
                      </span>
                    </div>

                    <div className="space-y-2 py-1">
                      <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                        <span className="font-bold text-[#023C6C]">SPICe+ MCA</span>
                        <span className="text-[10px] font-extrabold text-[#66AC4C]">INCORPORATED</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                        <span className="font-bold text-[#023C6C]">DPIIT 80-IAC</span>
                        <span className="text-[10px] font-extrabold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          3-YR TAX EXEMPT
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                      <span>Virtual CFO Advisory</span>
                      <span className="font-bold text-[#66AC4C]">Investor Ready</span>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>

      {/* ── Slide Navigation Controls - Compact, Accessible Bar ── */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pb-6 z-20">
        <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-gray-100">
          {/* Tabs with smooth linear progress */}
          <div className="flex-1 min-w-[14rem] grid grid-cols-5 gap-2.5" role="tablist" aria-label="Choose slide">
            {SLIDES.map((slide, i) => (
              <button
                key={slide.key}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Show slide ${i + 1}: ${slide.label}`}
                onClick={() => go(i)}
                className="group text-left cursor-pointer transition-all focus:outline-none"
              >
                <span className="block h-1.5 rounded-full bg-gray-200 overflow-hidden">
                  <span
                    key={i === index ? `p-${index}` : `s-${i}`}
                    className={`block h-full bg-[#66AC4C] ${i === index && running ? 'hs-progress' : ''}`}
                    style={{
                      width: i < index || (i === index && !running) ? '100%' : i === index ? undefined : '0%',
                      opacity: i === index ? 1 : i < index ? 0.45 : 0,
                    }}
                  />
                </span>
                <span
                  className={`hidden sm:block mt-2 text-[11px] font-bold uppercase tracking-wider transition-colors ${
                    i === index ? 'text-[#023C6C]' : 'text-gray-400 group-hover:text-gray-600'
                  }`}
                >
                  {slide.label}
                </span>
              </button>
            ))}
          </div>

          {/* Compact Pause & Prev/Next Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
              className="h-8 w-8 rounded-full border border-gray-200 hover:border-gray-300 hover:bg-gray-50 flex items-center justify-center transition-colors cursor-pointer text-[#023C6C]"
            >
              {playing && !reduced ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous slide"
              className="h-8 w-8 rounded-full border border-gray-200 hover:border-gray-300 hover:bg-gray-50 flex items-center justify-center transition-colors cursor-pointer text-[#023C6C]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next slide"
              className="h-8 w-8 rounded-full bg-[#023C6C] text-white hover:bg-[#66AC4C] flex items-center justify-center transition-all shadow-sm cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
