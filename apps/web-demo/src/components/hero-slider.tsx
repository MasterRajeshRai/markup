'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight, ChevronLeft, ChevronRight, Pause, Play,
  Calculator, Receipt, Shield, Building2, Rocket, Landmark,
  CheckCircle2, TrendingUp, Sparkles, Check, Lock, Activity,
  FileCheck2, ShieldCheck, Zap, Scale, BarChart3, AlertCircle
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
    image: '/images/consultation.jpg',
    imageAlt: 'Senior Partners consulting on corporate tax and audit governance',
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
    image: '/images/taxpayer.jpg',
    imageAlt: 'Direct tax planning, capital gains review, and ITR filing consultation',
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
    image: '/services/gst-compliance.jpg',
    imageAlt: 'GST return reconciliation, invoice matching, and portal compliance',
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
    image: '/services/audit-assurance.jpg',
    imageAlt: 'Statutory audit, balance sheet assurance, and CARO 2020 review',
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
    image: '/services/startup-sme-support.jpg',
    imageAlt: 'Startup incorporation, DPIIT recognition, and fractional CFO advisory',
    cta: { label: 'Startup Advisory Scope', href: '/services/startup-sme-support' },
    secondary: { label: 'Incorporate Company', href: '/services/company-incorporation' },
  },
];

const INTERVAL_MS = 7500;

/**
 * Revolving lined globe in light color like particle forming digital globe
 */
function ParticleLinedGlobe() {
  return (
    <div
      className="absolute -top-8 -right-8 sm:-top-10 sm:-right-10 lg:-top-12 lg:-right-12 w-[30rem] h-[30rem] sm:w-[34rem] sm:h-[34rem] lg:w-[38rem] lg:h-[38rem] xl:w-[41rem] xl:h-[41rem] pointer-events-none select-none z-0"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 600 600"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="globeAtmosphere" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#3f37c9" stopOpacity="0.08" />
            <stop offset="60%" stopColor="#4cc9f0" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#3a0ca3" stopOpacity="0" />
          </radialGradient>
          <filter id="particleGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Soft Ambient Globe Glow */}
        <circle cx="300" cy="300" r="255" fill="url(#globeAtmosphere)" />

        {/* ── Outer Revolving Lined Ring ── */}
        <g className="anim-globe-spin origin-[300px_300px]">
          <circle
            cx="300"
            cy="300"
            r="260"
            stroke="#3f37c9"
            strokeWidth="1.2"
            strokeOpacity="0.16"
            strokeDasharray="4 8"
          />
          <circle
            cx="300"
            cy="300"
            r="280"
            stroke="#4cc9f0"
            strokeWidth="1"
            strokeOpacity="0.14"
            strokeDasharray="2 10"
          />
          {/* Orbital Satellite Dots */}
          <circle cx="560" cy="300" r="3.5" fill="#4cc9f0" fillOpacity="0.75" filter="url(#particleGlow)" />
          <circle cx="40" cy="300" r="3.5" fill="#3f37c9" fillOpacity="0.7" />
          <circle cx="300" cy="40" r="3" fill="#3a0ca3" fillOpacity="0.6" />
          <circle cx="300" cy="560" r="3" fill="#4cc9f0" fillOpacity="0.6" />
        </g>

        {/* ── Spherical Coordinate Latitude Rings (Tilted Sphere) ── */}
        <g transform="rotate(-18 300 300)">
          {/* Outer Boundary of the Globe */}
          <circle
            cx="300"
            cy="300"
            r="235"
            stroke="#3a0ca3"
            strokeWidth="1.5"
            strokeOpacity="0.18"
          />

          {/* Equator */}
          <ellipse
            cx="300"
            cy="300"
            rx="235"
            ry="75"
            stroke="#3f37c9"
            strokeWidth="1.2"
            strokeOpacity="0.22"
          />

          {/* Northern Latitudes */}
          <ellipse
            cx="300"
            cy="235"
            rx="215"
            ry="55"
            stroke="#4cc9f0"
            strokeWidth="1"
            strokeOpacity="0.2"
            strokeDasharray="5 5"
          />
          <ellipse
            cx="300"
            cy="175"
            rx="175"
            ry="40"
            stroke="#3f37c9"
            strokeWidth="1"
            strokeOpacity="0.16"
          />
          <ellipse
            cx="300"
            cy="120"
            rx="125"
            ry="25"
            stroke="#3a0ca3"
            strokeWidth="0.8"
            strokeOpacity="0.15"
            strokeDasharray="3 4"
          />

          {/* Southern Latitudes */}
          <ellipse
            cx="300"
            cy="365"
            rx="215"
            ry="55"
            stroke="#3a0ca3"
            strokeWidth="1"
            strokeOpacity="0.18"
            strokeDasharray="5 5"
          />
          <ellipse
            cx="300"
            cy="425"
            rx="175"
            ry="40"
            stroke="#3f37c9"
            strokeWidth="1"
            strokeOpacity="0.15"
          />
          <ellipse
            cx="300"
            cy="480"
            rx="125"
            ry="25"
            stroke="#4cc9f0"
            strokeWidth="0.8"
            strokeOpacity="0.14"
            strokeDasharray="3 4"
          />

          {/* ── Revolving Longitude Meridians ── */}
          <g className="anim-globe-spin-rev origin-[300px_300px]">
            {/* Prime Meridian & Angled Meridians */}
            <ellipse
              cx="300"
              cy="300"
              rx="60"
              ry="235"
              stroke="#3f37c9"
              strokeWidth="1.2"
              strokeOpacity="0.2"
            />
            <ellipse
              cx="300"
              cy="300"
              rx="125"
              ry="235"
              stroke="#4cc9f0"
              strokeWidth="1"
              strokeOpacity="0.18"
              strokeDasharray="6 4"
            />
            <ellipse
              cx="300"
              cy="300"
              rx="185"
              ry="235"
              stroke="#3a0ca3"
              strokeWidth="1"
              strokeOpacity="0.16"
            />

            {/* Particle Dots Formed at Meridian Intersections */}
            <circle cx="300" cy="65" r="3" fill="#4cc9f0" fillOpacity="0.8" />
            <circle cx="300" cy="535" r="3" fill="#3f37c9" fillOpacity="0.8" />
            <circle cx="360" cy="300" r="2.5" fill="#3f37c9" fillOpacity="0.75" />
            <circle cx="240" cy="300" r="2.5" fill="#4cc9f0" fillOpacity="0.75" />
            <circle cx="425" cy="300" r="3" fill="#3a0ca3" fillOpacity="0.7" />
            <circle cx="175" cy="300" r="3" fill="#3a0ca3" fillOpacity="0.7" />
            <circle cx="485" cy="300" r="2.5" fill="#4cc9f0" fillOpacity="0.7" />
            <circle cx="115" cy="300" r="2.5" fill="#3f37c9" fillOpacity="0.7" />

            {/* Upper Hemisphere Particles */}
            <circle cx="350" cy="235" r="2" fill="#4cc9f0" fillOpacity="0.8" />
            <circle cx="250" cy="235" r="2" fill="#3a0ca3" fillOpacity="0.8" />
            <circle cx="395" cy="235" r="2.5" fill="#3f37c9" fillOpacity="0.75" />
            <circle cx="205" cy="235" r="2.5" fill="#4cc9f0" fillOpacity="0.75" />
            <circle cx="330" cy="175" r="2" fill="#3f37c9" fillOpacity="0.7" />
            <circle cx="270" cy="175" r="2" fill="#4cc9f0" fillOpacity="0.7" />

            {/* Lower Hemisphere Particles */}
            <circle cx="350" cy="365" r="2" fill="#3f37c9" fillOpacity="0.8" />
            <circle cx="250" cy="365" r="2" fill="#4cc9f0" fillOpacity="0.8" />
            <circle cx="395" cy="365" r="2.5" fill="#3a0ca3" fillOpacity="0.75" />
            <circle cx="205" cy="365" r="2.5" fill="#3f37c9" fillOpacity="0.75" />
            <circle cx="330" cy="425" r="2" fill="#4cc9f0" fillOpacity="0.7" />
            <circle cx="270" cy="425" r="2" fill="#3a0ca3" fillOpacity="0.7" />
          </g>

          {/* Twinkling Geometric Constellation Nodes */}
          <g className="anim-particle-pulse">
            <circle cx="380" cy="190" r="3.5" fill="#4cc9f0" fillOpacity="0.85" filter="url(#particleGlow)" />
            <circle cx="220" cy="410" r="3.5" fill="#3f37c9" fillOpacity="0.8" filter="url(#particleGlow)" />
            <circle cx="450" cy="280" r="3" fill="#3a0ca3" fillOpacity="0.75" />
            <circle cx="150" cy="320" r="3" fill="#4cc9f0" fillOpacity="0.85" filter="url(#particleGlow)" />
          </g>
        </g>
      </svg>
    </div>
  );
}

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

      {/* ── 1. BALANCED HERO SECTION HEIGHT (CRISP, SPACIOUS & ELEGANT) ── */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 min-h-[34rem] lg:min-h-[38rem] xl:min-h-[42rem] flex items-center py-12 lg:py-16 xl:py-20">
        <div
          key={s.key}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${SLIDES.length}: ${s.label}`}
          className="w-full grid lg:grid-cols-[1.1fr_1fr] xl:grid-cols-[1.05fr_0.95fr] gap-10 xl:gap-14 items-center hs-active"
        >
          {/* Left Column: Clean, High-Converting Editorial Content */}
          <div className="space-y-5 max-w-2xl relative z-10">
            <div className="hs-item inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/20 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#3f37c9] animate-pulse" />
              <span>{s.eyebrow}</span>
            </div>

            <h1 className="hs-item text-3xl sm:text-4xl lg:text-[2.6rem] xl:text-[2.9rem] font-bold tracking-tight text-[#1e1045] leading-[1.2] font-display">
              {s.title}{' '}
              <span className="text-[#3f37c9] font-semibold block mt-1.5">
                {s.accent}
              </span>
            </h1>

            <p className="hs-item text-sm sm:text-base lg:text-lg text-gray-600 leading-relaxed max-w-xl font-normal">
              {s.body}
            </p>

            <div className="hs-item flex flex-wrap gap-4 pt-3">
              <Link
                href={s.cta.href}
                className="btn-primary !px-7 !py-3.5 !text-sm flex items-center gap-2 shadow-lg shadow-[#3a0ca3]/20"
              >
                {s.cta.label} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={s.secondary.href}
                className="btn-outline !px-7 !py-3.5 !text-sm flex items-center gap-2"
              >
                {s.secondary.label}
              </Link>
            </div>
          </div>

          {/* ── 2. REFINED RIGHT HAND SIDE IMAGES WITH REVOLVING PARTICLE LINED GLOBE IN BACKGROUND ── */}
          <div
            className="hs-item hidden lg:flex justify-center items-center relative z-10"
            aria-hidden="true"
          >
            {/* The Revolving Lined Globe in Light Color Floating in the Background */}
            <ParticleLinedGlobe />

            {/* Refined Proportional Image Stage Container */}
            <div className="relative w-full max-w-[28rem] sm:max-w-[31rem] lg:max-w-[33rem] xl:max-w-[35rem] h-[22rem] sm:h-[24rem] lg:h-[26rem] xl:h-[27.5rem] flex items-center justify-center z-10">

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 1: INSTITUTIONAL GOVERNANCE (CONSULTATION PHOTO)
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'overview' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  {/* Photographic Card */}
                  <div className="relative w-full h-full rounded-3xl overflow-hidden bg-white shadow-2xl border-2 border-purple-100 flex flex-col justify-between group">
                    {/* Background Photographic Layer */}
                    <div className="absolute inset-0 w-full h-full">
                      <Image
                        src="/images/consultation.jpg"
                        alt="Deevars executive partners consultation"
                        fill
                        priority
                        sizes="(min-width: 1280px) 560px, 480px"
                        className="object-cover object-top filter brightness-[0.92]"
                      />
                      {/* Gradient overlay for text legibility */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1e1045] via-[#1e1045]/45 to-transparent" />
                    </div>

                    {/* Top Floating Badge */}
                    <div className="relative z-10 p-4 sm:p-5 flex items-center justify-between">
                      <div className="bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-purple-100 shadow-sm flex items-center gap-2 text-xs font-semibold text-[#3a0ca3]">
                        <span className="h-2 w-2 rounded-full bg-[#10B981] animate-ping" />
                        <span>FRN: 032436N · ICAI Registered</span>
                      </div>
                      <span className="bg-[#1e1045]/85 backdrop-blur-md text-white text-xs font-medium px-3 py-1 rounded-full border border-white/20">
                        New Delhi &amp; Haryana
                      </span>
                    </div>

                    {/* Bottom Partner Glassmorphic Banner */}
                    <div className="relative z-10 p-4 sm:p-5 bg-white/95 backdrop-blur-md border-t border-purple-100/90 rounded-b-3xl space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5 sm:gap-3">
                          <div className="relative h-10 w-10 sm:h-11 sm:w-11 rounded-full overflow-hidden border-2 border-[#3a0ca3] shadow-md">
                            <Image src="/team/ca-deepesh-varshney.jpg" alt="CA Deepesh Varshney" fill className="object-cover" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-[#1e1045] leading-tight font-display">CA Deepesh Varshney</p>
                            <p className="text-xs text-[#3f37c9] font-medium">Managing Partner · Ex-Price Waterhouse</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5 sm:gap-3 text-right">
                          <div>
                            <p className="text-sm font-semibold text-[#1e1045] leading-tight font-display">CS Kavita Parmar</p>
                            <p className="text-xs text-[#3f37c9] font-medium">Partner – Corporate Laws · Ex-PSU Head CS</p>
                          </div>
                          <div className="relative h-10 w-10 sm:h-11 sm:w-11 rounded-full overflow-hidden border-2 border-[#3f37c9] shadow-md">
                            <Image src="/team/cs-kavita-parmar.jpg" alt="CS Kavita Parmar" fill className="object-cover" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Satellite Floating Pills */}
                  <div className="absolute -top-3.5 -left-2 bg-[#3a0ca3] text-white px-3.5 py-1.5 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-medium hs-float z-20">
                    <ShieldCheck className="h-4 w-4 text-[#4cc9f0]" />
                    <span>Ex-PwC Senior Audit Rigor</span>
                  </div>

                  <div className="absolute -bottom-3.5 -right-2 bg-white px-3.5 py-1.5 rounded-2xl border border-purple-200 shadow-xl flex items-center gap-2 text-xs font-medium text-[#3a0ca3] hs-float z-20" style={{ animationDelay: '1.4s' }}>
                    <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                    <span>100% Regulatory Standards</span>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 2: ALGORITHMIC DIRECT TAX (TAX CONSULTATION PHOTO)
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'tax' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  <div className="relative w-full h-full rounded-3xl overflow-hidden bg-white shadow-2xl border-2 border-purple-100 flex flex-col justify-between">
                    {/* Background Photographic Layer */}
                    <div className="absolute inset-0 w-full h-full">
                      <Image
                        src="/images/taxpayer.jpg"
                        alt="Taxpayer advisory and financial computing"
                        fill
                        sizes="(min-width: 1280px) 560px, 480px"
                        className="object-cover filter brightness-[0.94]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1e1045] via-[#1e1045]/60 to-transparent" />
                    </div>

                    {/* Scanning Laser Beam */}
                    <div className="absolute left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-[#4cc9f0] to-transparent anim-laser-sweep pointer-events-none shadow-[0_0_16px_#4cc9f0]" />

                    {/* Top Telemetry Header */}
                    <div className="relative z-10 p-4 sm:p-5 flex items-center justify-between">
                      <div className="bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-purple-100 shadow-sm flex items-center gap-2 text-xs font-semibold text-[#3a0ca3]">
                        <Calculator className="h-4 w-4 text-[#3f37c9]" />
                        <span>Direct Tax Engine</span>
                      </div>
                      <span className="bg-[#3f37c9] text-white text-xs font-medium px-3 py-1 rounded-full shadow-sm">
                        AY 2026-27 Optimization
                      </span>
                    </div>

                    {/* Bottom Comparison Glass Card */}
                    <div className="relative z-10 p-4 sm:p-5 bg-white/95 backdrop-blur-md border-t border-purple-100/90 rounded-b-3xl space-y-2">
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                          <span className="text-gray-500 text-xs block font-normal">Old Tax Regime</span>
                          <span className="font-mono font-semibold text-sm sm:text-base text-gray-800">₹1,48,200</span>
                        </div>
                        <div className="bg-[#EDE9FE] p-3 rounded-xl border border-[#3f37c9]/30">
                          <span className="text-[#3a0ca3] text-xs font-semibold block">New Regime (115BAC)</span>
                          <span className="font-mono font-bold text-sm sm:text-base text-[#3a0ca3]">₹92,400</span>
                        </div>
                      </div>
                      <div className="pt-1.5 flex items-center justify-between text-xs font-medium text-gray-600">
                        <span className="flex items-center gap-1.5 text-[#10B981] font-semibold">
                          <CheckCircle2 className="h-4 w-4" /> AIS &amp; 26AS 100% Reconciled
                        </span>
                        <span className="text-[#3a0ca3] font-semibold">Sec 148 Scrutiny Shield</span>
                      </div>
                    </div>
                  </div>

                  {/* Floating Tax Savings Badge */}
                  <div className="absolute -bottom-3.5 -left-2 bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9] text-white px-3.5 py-1.5 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-medium hs-float z-20">
                    <TrendingUp className="h-4 w-4 text-[#4cc9f0]" />
                    <span>₹55,800 Tax Optimized</span>
                  </div>

                  <div className="absolute -top-3.5 -right-2 bg-white px-3.5 py-1.5 rounded-2xl border border-purple-200 shadow-md flex items-center gap-1.5 text-xs font-medium text-[#3a0ca3] hs-float z-20" style={{ animationDelay: '1.3s' }}>
                    <Shield className="h-3.5 w-3.5 text-[#3f37c9]" />
                    <span>Faceless Defense Ready</span>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 3: GSTN RADAR (GST PRACTICE PHOTO)
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'gst' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  <div className="relative w-full h-full rounded-3xl overflow-hidden bg-white shadow-2xl border-2 border-purple-100 flex flex-col justify-between">
                    {/* Background Photographic Layer */}
                    <div className="absolute inset-0 w-full h-full">
                      <Image
                        src="/services/gst-compliance.jpg"
                        alt="GST compliance and reconciliation dashboard"
                        fill
                        sizes="(min-width: 1280px) 560px, 480px"
                        className="object-cover filter brightness-[0.94]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1e1045] via-[#1e1045]/60 to-transparent" />
                    </div>

                    {/* Top Radar Sync Indicator */}
                    <div className="relative z-10 p-4 sm:p-5 flex items-center justify-between">
                      <div className="bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-purple-100 shadow-sm flex items-center gap-2 text-xs font-semibold text-[#3a0ca3]">
                        <Receipt className="h-4 w-4 text-[#3f37c9]" />
                        <span>GSTN Automated Hub</span>
                      </div>
                      <span className="flex items-center gap-1.5 text-xs font-medium text-white bg-[#3f37c9] px-3 py-1 rounded-full shadow-sm">
                        <span className="h-2 w-2 rounded-full bg-[#4cc9f0] animate-ping" />
                        Live Multi-State
                      </span>
                    </div>

                    {/* Bottom Status Card */}
                    <div className="relative z-10 p-4 sm:p-5 bg-white/95 backdrop-blur-md border-t border-purple-100/90 rounded-b-3xl space-y-2">
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                          <span className="font-semibold text-[#1e1045] block text-xs">GSTR-1 &amp; GSTR-3B</span>
                          <span className="text-[11px] font-bold text-[#10B981] mt-0.5 block">ON-TIME FILED</span>
                        </div>
                        <div className="p-3 rounded-xl bg-[#EDE9FE] border border-[#3f37c9]/30">
                          <span className="font-semibold text-[#3a0ca3] block text-xs">Rule 37A ITC Safeguard</span>
                          <span className="text-[11px] font-bold text-[#3a0ca3] mt-0.5 block">100% RECONCILED</span>
                        </div>
                      </div>
                      <div className="pt-1.5 flex items-center justify-between text-xs font-medium text-gray-600">
                        <span className="flex items-center gap-1.5 text-[#3a0ca3] font-semibold">
                          <Check className="h-4 w-4 text-[#10B981]" /> GSTR-9 / 9C Audit Ready
                        </span>
                        <span className="text-gray-500">Zero ITC Mismatch Notice</span>
                      </div>
                    </div>
                  </div>

                  {/* Satellite Badges */}
                  <div className="absolute -top-3.5 -right-2 bg-[#3a0ca3] text-white px-3.5 py-1.5 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-medium hs-float z-20">
                    <CheckCircle2 className="h-4 w-4 text-[#4cc9f0]" />
                    <span>Zero ITC Mismatch</span>
                  </div>

                  <div className="absolute -bottom-3.5 -left-2 bg-white px-3.5 py-1.5 rounded-2xl border border-purple-200 shadow-md flex items-center gap-2 text-xs font-medium text-[#3a0ca3] hs-float z-20" style={{ animationDelay: '1.2s' }}>
                    <Activity className="h-4 w-4 text-[#3f37c9]" />
                    <span>Automated Vendor Sync</span>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 4: STATUTORY AUDIT & ASSURANCE (AUDIT PHOTO)
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'audit' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  <div className="relative w-full h-full rounded-3xl overflow-hidden bg-white shadow-2xl border-2 border-purple-100 flex flex-col justify-between">
                    {/* Background Photographic Layer */}
                    <div className="absolute inset-0 w-full h-full">
                      <Image
                        src="/services/audit-assurance.jpg"
                        alt="Statutory audit and financial statements assurance"
                        fill
                        sizes="(min-width: 1280px) 560px, 480px"
                        className="object-cover filter brightness-[0.94]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1e1045] via-[#1e1045]/60 to-transparent" />
                    </div>

                    {/* Top Assurance Indicator */}
                    <div className="relative z-10 p-4 sm:p-5 flex items-center justify-between">
                      <div className="bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-purple-100 shadow-sm flex items-center gap-2 text-xs font-semibold text-[#3a0ca3]">
                        <Shield className="h-4 w-4 text-[#3f37c9]" />
                        <span>Statutory Assurance</span>
                      </div>
                      <span className="bg-[#3f37c9] text-white text-xs font-medium px-3 py-1 rounded-full shadow-sm">
                        Companies Act 2013
                      </span>
                    </div>

                    {/* Bottom Status Card */}
                    <div className="relative z-10 p-4 sm:p-5 bg-white/95 backdrop-blur-md border-t border-purple-100/90 rounded-b-3xl space-y-2">
                      <div className="bg-[#EDE9FE] p-3 rounded-xl border border-[#3f37c9]/30 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-[#3a0ca3] block text-xs">CARO 2020 &amp; Section 44AB</span>
                          <span className="text-[11px] text-gray-600">Internal Financial Controls (IFC) Tested</span>
                        </div>
                        <span className="text-xs font-bold text-white bg-[#3a0ca3] px-3 py-1 rounded-lg shadow-sm">
                          VERIFIED
                        </span>
                      </div>
                      <div className="pt-1.5 flex items-center justify-between text-xs text-gray-700">
                        <span className="font-semibold text-[#1e1045] flex items-center gap-1.5">
                          <CheckCircle2 className="h-4 w-4 text-[#10B981]" /> Independent True &amp; Fair Opinion
                        </span>
                        <span className="text-gray-500 font-normal">Big-4 Standards</span>
                      </div>
                    </div>
                  </div>

                  {/* Satellite Badges */}
                  <div className="absolute -bottom-3.5 -left-2 bg-white px-3.5 py-1.5 rounded-2xl border border-purple-200 shadow-xl flex items-center gap-2 text-xs font-medium text-[#3a0ca3] hs-float z-20">
                    <Lock className="h-4 w-4 text-[#3f37c9]" />
                    <span>Ex-PwC Quality Standard</span>
                  </div>

                  <div className="absolute top-2 -right-2 bg-[#3a0ca3] text-white px-3.5 py-1.5 rounded-2xl shadow-md flex items-center gap-2 text-xs font-medium hs-float z-20" style={{ animationDelay: '1.6s' }}>
                    <Check className="h-4 w-4 text-[#4cc9f0]" />
                    <span>Ind AS Restatements</span>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 5: STARTUP SCALE & VIRTUAL CFO (STARTUP PHOTO)
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'startup' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  <div className="relative w-full h-full rounded-3xl overflow-hidden bg-white shadow-2xl border-2 border-purple-100 flex flex-col justify-between">
                    {/* Background Photographic Layer */}
                    <div className="absolute inset-0 w-full h-full">
                      <Image
                        src="/services/startup-sme-support.jpg"
                        alt="Startup incorporation, DPIIT recognition and growth"
                        fill
                        sizes="(min-width: 1280px) 560px, 480px"
                        className="object-cover filter brightness-[0.94]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1e1045] via-[#1e1045]/60 to-transparent" />
                    </div>

                    {/* Top Startup Header */}
                    <div className="relative z-10 p-4 sm:p-5 flex items-center justify-between">
                      <div className="bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-purple-100 shadow-sm flex items-center gap-2 text-xs font-semibold text-[#3a0ca3]">
                        <Rocket className="h-4 w-4 text-[#3f37c9]" />
                        <span>Startup Scale Hub</span>
                      </div>
                      <span className="bg-[#3f37c9] text-white text-xs font-medium px-3 py-1 rounded-full shadow-sm">
                        Incorporation to Scaling
                      </span>
                    </div>

                    {/* Bottom Features Card */}
                    <div className="relative z-10 p-4 sm:p-5 bg-white/95 backdrop-blur-md border-t border-purple-100/90 rounded-b-3xl space-y-2">
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                          <span className="font-semibold text-[#1e1045] block text-xs">SPICe+ MCA</span>
                          <span className="text-[11px] font-bold text-[#10B981] mt-0.5 block">INCORPORATED</span>
                        </div>
                        <div className="p-3 rounded-xl bg-[#EDE9FE] border border-[#3f37c9]/30">
                          <span className="font-semibold text-[#3a0ca3] block text-xs">Sec 80-IAC</span>
                          <span className="text-[11px] font-bold text-[#3a0ca3] mt-0.5 block">3-YR TAX HOLIDAY</span>
                        </div>
                      </div>
                      <div className="pt-1.5 flex items-center justify-between text-xs font-medium text-gray-700">
                        <span className="flex items-center gap-1.5 text-[#3a0ca3] font-semibold">
                          <CheckCircle2 className="h-4 w-4 text-[#10B981]" /> Virtual CFO &amp; Board Governance
                        </span>
                        <span className="text-gray-500 font-normal">CS Led</span>
                      </div>
                    </div>
                  </div>

                  {/* Satellite Badges */}
                  <div className="absolute -top-3.5 -right-2 bg-[#3a0ca3] text-white px-3.5 py-1.5 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-medium hs-float z-20">
                    <Zap className="h-4 w-4 text-[#4cc9f0]" />
                    <span>DPIIT Recognition</span>
                  </div>

                  <div className="absolute -bottom-3.5 -left-2 bg-white px-3.5 py-1.5 rounded-2xl border border-purple-200 shadow-md flex items-center gap-2 text-xs font-medium text-[#3a0ca3] hs-float z-20" style={{ animationDelay: '1.5s' }}>
                    <Scale className="h-4 w-4 text-[#3f37c9]" />
                    <span>CS Kavita Parmar Advisory</span>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>

      {/* ── 3. CLEAN NAVIGATION & PROGRESS LOADING BAR (TABS REMOVED) ── */}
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
