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
    title: 'Strategic Financial Counsel & Institutional Rigor',
    accent: 'Tailored for High-Growth Enterprises, Founders & Family Offices',
    body: 'Deepesh Varshney & Co. brings together Big-Four audit pedigree and seasoned corporate secretarial governance under one roof.',
    image: '/images/consultation.jpg',
    imageAlt: 'Senior Partners consulting on corporate tax and audit governance',
    tag: 'EXECUTIVE PARTNERS',
    imageTitle: 'Senior Practice Leadership',
    imageSubtitle: 'Ex-Price Waterhouse & PSU Corporate Governance Pedigree',
    cta: { label: 'Book Partner Consultation', href: '/contact' },
    secondary: { label: 'Explore Practice Areas', href: '/services' },
  },
  {
    key: 'tax',
    label: 'Income Tax',
    icon: Calculator,
    eyebrow: 'Direct Taxation & Scrutiny Representation',
    title: 'Precision Direct Tax Strategy & Scrutiny Shield',
    accent: 'Proactive Regime Optimization & Faceless Defense',
    body: 'Automated 26AS/AIS reconciliation, high-value capital gains structuring, and seasoned Section 148 representation before appellate authorities.',
    image: '/images/taxpayer.jpg',
    imageAlt: 'Direct tax planning, capital gains review, and ITR filing consultation',
    tag: 'DIRECT TAXATION',
    imageTitle: 'Direct Tax & Scrutiny Defense',
    imageSubtitle: 'Automated Multi-Point AIS/26AS Reconciliation Engine',
    cta: { label: 'Direct Tax Services', href: '/services/income-tax-advisory' },
    secondary: { label: 'Schedule Tax Review', href: '/contact' },
  },
  {
    key: 'gst',
    label: 'GST Portal',
    icon: Receipt,
    eyebrow: 'Indirect Tax & Multi-State Compliance',
    title: 'Seamless Multi-State GST Compliance & Audits',
    accent: '100% ITC Safeguard & Complete Rule 37A Protection',
    body: 'Automated vendor purchase matching, monthly GSTR-1 and 3B filings, e-Way bills, and thorough GSTR-9 / 9C annual reconciliations.',
    image: '/services/gst-compliance.jpg',
    imageAlt: 'GST return reconciliation, invoice matching, and portal compliance',
    tag: 'INDIRECT TAX PRACTICE',
    imageTitle: 'Multi-State GSTN Automated Hub',
    imageSubtitle: 'Continuous Vendor Purchase Reconciliation & Notice Shield',
    cta: { label: 'GST Practice Scope', href: '/services/gst-compliance' },
    secondary: { label: 'Resolve GST Notice', href: '/contact' },
  },
  {
    key: 'audit',
    label: 'Audit & Assurance',
    icon: Shield,
    eyebrow: 'Statutory, Tax Audit & CARO 2020 Reporting',
    title: 'Statutory Assurance Grounded in Big-Four Standards',
    accent: 'Independent True & Fair Opinions with Partner Agility',
    body: 'Mandatory Companies Act statutory audits, Section 44AB tax audits, and Internal Financial Controls (IFC) testing led by CA Deepesh Varshney.',
    image: '/services/audit-assurance.jpg',
    imageAlt: 'Statutory audit, balance sheet assurance, and CARO 2020 review',
    tag: 'STATUTORY ASSURANCE',
    imageTitle: 'Institutional Audit Standards',
    imageSubtitle: 'Independent Opinions under CARO 2020 & Companies Act 2013',
    cta: { label: 'Audit & Assurance Scope', href: '/services/audit-assurance' },
    secondary: { label: 'Consult Statutory Auditor', href: '/contact' },
  },
  {
    key: 'startup',
    label: 'Startups & CFO',
    icon: Rocket,
    eyebrow: 'Corporate Law, Incorporation & Fractional CFO',
    title: 'Empowering High-Growth Startups & Scaleups',
    accent: 'Fast-Track SPICe+ Setup to 3-Year Tax Exemption',
    body: 'End-to-end MCA incorporation, Section 80-IAC tax holiday filing, secretarial governance led by CS Kavita Parmar, and virtual CFO reporting.',
    image: '/services/startup-sme-support.jpg',
    imageAlt: 'Startup incorporation, DPIIT recognition, and fractional CFO advisory',
    tag: 'CORPORATE SECRETARIAL',
    imageTitle: 'Startup Scaling & Virtual CFO',
    imageSubtitle: 'SPICe+ Setup, Sec 80-IAC Exemption & Board Governance',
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
          <div className="space-y-6 max-w-2xl relative z-10">
            <div className="hs-item inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/20 shadow-xs">
              <span className="h-2 w-2 rounded-full bg-[#3f37c9] animate-pulse" />
              <span>{s.eyebrow}</span>
            </div>

            <h1 className="hs-item text-3xl sm:text-4xl lg:text-[2.5rem] xl:text-[2.85rem] font-semibold tracking-[-0.015em] text-[#1e1045] leading-[1.32] sm:leading-[1.3] lg:leading-[1.34] xl:leading-[1.36] font-display">
              {s.title}{' '}
              <span className="text-[#3f37c9] font-normal block mt-2 text-[0.88em] tracking-normal">
                {s.accent}
              </span>
            </h1>

            <p className="hs-item text-base sm:text-lg text-gray-600 leading-relaxed max-w-xl font-normal">
              {s.body}
            </p>

            <div className="hs-item flex flex-wrap gap-4 pt-2">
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
            {/* The Revolving Lined Globe in Light Color Floating in the Background (Preserved as requested) */}
            <ParticleLinedGlobe />

            {/* Refined Proportional Image Stage Container */}
            <div className="relative w-full max-w-[28rem] sm:max-w-[31rem] lg:max-w-[33rem] xl:max-w-[35rem] h-[22rem] sm:h-[24rem] lg:h-[26rem] xl:h-[27.5rem] flex items-center justify-center z-10">

              {/* Photographic Card with Sleek Editorial Image Title Card */}
              <div className="relative w-full h-full rounded-2xl sm:rounded-3xl overflow-hidden bg-white shadow-xl shadow-[#3a0ca3]/10 border border-purple-100 flex flex-col justify-between group">
                {/* Background Photographic Layer */}
                <div className="absolute inset-0 w-full h-full">
                  <Image
                    src={s.image}
                    alt={s.imageAlt}
                    fill
                    priority={index === 0}
                    sizes="(min-width: 1280px) 560px, 480px"
                    className="object-cover object-top filter brightness-[0.92]"
                  />
                  {/* Subtle Gradient Veil for Perfect Contrast */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#10072b]/85 via-[#10072b]/35 to-transparent" />
                </div>

                {/* Top Badge: Clean Minimalist Category Tag */}
                <div className="relative z-10 p-4 sm:p-5 flex items-center justify-between">
                  <div className="bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/80 shadow-xs flex items-center gap-2 text-xs font-semibold text-[#3a0ca3]">
                    <span className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
                    <span>{s.tag}</span>
                  </div>
                  <span className="bg-[#1e1045]/75 backdrop-blur-md text-white text-xs font-normal px-3 py-1 rounded-full border border-white/15">
                    New Delhi &amp; Haryana
                  </span>
                </div>

                {/* Bottom: Modern Editorial Title & Details Card */}
                <div className="relative z-10 mx-3.5 mb-3.5 sm:mx-4 sm:mb-4 p-4 sm:p-5 bg-white/95 backdrop-blur-xl border border-white/90 rounded-2xl shadow-lg space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-base sm:text-lg font-semibold text-[#1e1045] leading-snug font-display">
                        {s.imageTitle}
                      </p>
                      <p className="text-xs text-gray-500 font-normal mt-0.5 leading-relaxed">
                        {s.imageSubtitle}
                      </p>
                    </div>
                    <div className="shrink-0 p-2.5 rounded-xl bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/15 shadow-2xs">
                      <s.icon className="h-4 w-4" />
                    </div>
                  </div>

                  {/* Verified Trust Metrics / Partner Showcase */}
                  {s.key === 'overview' && (
                    <div className="pt-2.5 border-t border-purple-100/90 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="relative h-8 w-8 rounded-full overflow-hidden border border-[#3a0ca3] shadow-xs">
                          <Image src="/team/ca-deepesh-varshney.jpg" alt="CA Deepesh Varshney" fill className="object-cover" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#1e1045] leading-tight">CA Deepesh Varshney</p>
                          <p className="text-[11px] text-[#3f37c9] font-normal">Ex-Price Waterhouse</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 text-right">
                        <div>
                          <p className="text-xs font-semibold text-[#1e1045] leading-tight">CS Kavita Parmar</p>
                          <p className="text-[11px] text-[#3f37c9] font-normal">Ex-PSU Head CS</p>
                        </div>
                        <div className="relative h-8 w-8 rounded-full overflow-hidden border border-[#3f37c9] shadow-xs">
                          <Image src="/team/cs-kavita-parmar.jpg" alt="CS Kavita Parmar" fill className="object-cover" />
                        </div>
                      </div>
                    </div>
                  )}

                  {s.key === 'tax' && (
                    <div className="pt-2.5 border-t border-purple-100/90 flex items-center justify-between text-xs">
                      <span className="text-[#10B981] font-medium flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5" /> 100% AIS Reconciled
                      </span>
                      <span className="text-[#3a0ca3] font-medium bg-[#EDE9FE] px-2.5 py-0.5 rounded-full">
                        Sec 148 Scrutiny Shield
                      </span>
                    </div>
                  )}

                  {s.key === 'gst' && (
                    <div className="pt-2.5 border-t border-purple-100/90 flex items-center justify-between text-xs">
                      <span className="text-[#10B981] font-medium flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Rule 37A ITC Safeguard
                      </span>
                      <span className="text-[#3a0ca3] font-medium bg-[#EDE9FE] px-2.5 py-0.5 rounded-full">
                        GSTR-9 / 9C Audit Ready
                      </span>
                    </div>
                  )}

                  {s.key === 'audit' && (
                    <div className="pt-2.5 border-t border-purple-100/90 flex items-center justify-between text-xs">
                      <span className="text-[#10B981] font-medium flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5" /> CARO 2020 &amp; Sec 44AB
                      </span>
                      <span className="text-[#3a0ca3] font-medium bg-[#EDE9FE] px-2.5 py-0.5 rounded-full">
                        Ex-PwC Standards
                      </span>
                    </div>
                  )}

                  {s.key === 'startup' && (
                    <div className="pt-2.5 border-t border-purple-100/90 flex items-center justify-between text-xs">
                      <span className="text-[#10B981] font-medium flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5" /> SPICe+ MCA Setup
                      </span>
                      <span className="text-[#3a0ca3] font-medium bg-[#EDE9FE] px-2.5 py-0.5 rounded-full">
                        Sec 80-IAC 3-Yr Exemption
                      </span>
                    </div>
                  )}
                </div>
              </div>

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
