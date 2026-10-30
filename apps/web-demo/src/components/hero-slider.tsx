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

        {/* Ethereal Super-Light Royal Ultramarine Aura (Top-Right) - Soft 10% opacity */}
        <div
          className="absolute -top-36 -right-20 w-[48rem] h-[48rem] rounded-full blur-[130px] bg-gradient-to-br from-[#3f37c9]/12 via-[#4cc9f0]/10 to-transparent anim-aurora-1 pointer-events-none"
        />

        {/* Ethereal Super-Light Deep Indigo Aura (Bottom-Left) - Soft 8% opacity */}
        <div
          className="absolute -bottom-40 -left-24 w-[46rem] h-[46rem] rounded-full blur-[130px] bg-gradient-to-tr from-[#3a0ca3]/10 via-[#3f37c9]/8 to-transparent anim-aurora-2 pointer-events-none"
        />

        {/* Ethereal Delicate Ice Blue & Violet Glow (Center) */}
        <div
          className="absolute top-1/4 right-1/4 w-[34rem] h-[34rem] rounded-full blur-[120px] bg-gradient-to-r from-[#EDE9FE]/50 via-[#4cc9f0]/8 to-transparent anim-aurora-3 pointer-events-none"
        />

        {/* Ethereal Royal Drift (Bottom-Right) */}
        <div
          className="absolute -bottom-24 right-16 w-[38rem] h-[38rem] rounded-full blur-[120px] bg-gradient-to-tl from-[#3a0ca3]/8 via-purple-300/10 to-transparent anim-aurora-4 pointer-events-none"
        />

        {/* Pure White Radial Diffusion Veil — keeps the entire canvas predominantly clean, radiant white */}
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/85 to-white pointer-events-none" />
        <div className="absolute inset-0 dot-grid opacity-25 pointer-events-none" />
      </div>

      {/* ── Main Slider Viewport ── */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 min-h-[28rem] lg:min-h-[30rem] flex items-center py-10 lg:py-14">
        <div
          key={s.key}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${SLIDES.length}: ${s.label}`}
          className="w-full grid lg:grid-cols-[1.1fr_0.9fr] gap-8 xl:gap-14 items-center hs-active"
        >
          {/* Left Column: Clean, High-Converting Editorial Content */}
          <div className="space-y-4 max-w-2xl relative z-10">
            <div className="hs-item inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/25 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#3f37c9] animate-pulse" />
              <span>{s.eyebrow}</span>
            </div>

            <h1 className="hs-item text-2xl sm:text-3xl lg:text-4xl xl:text-[2.65rem] font-black tracking-tight text-[#1e1045] leading-[1.2] font-display">
              {s.title}{' '}
              <span className="text-[#3f37c9] block mt-1">
                {s.accent}
              </span>
            </h1>

            <p className="hs-item text-xs sm:text-sm lg:text-base text-gray-600 leading-relaxed max-w-xl font-medium">
              {s.body}
            </p>

            <div className="hs-item flex flex-wrap gap-3.5 pt-2">
              <Link
                href={s.cta.href}
                className="btn-primary !px-6 !py-3 !text-xs sm:!text-sm flex items-center gap-2"
              >
                {s.cta.label} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={s.secondary.href}
                className="btn-outline !px-6 !py-3 !text-xs sm:!text-sm flex items-center gap-2"
              >
                {s.secondary.label}
              </Link>
            </div>
          </div>

          {/* Right Column: High-Resolution Real-World Photographic Showcases */}
          <div
            className="hs-item hidden lg:flex justify-center items-center z-10"
            aria-hidden="true"
          >
            <div className="relative h-88 w-[30rem] flex items-center justify-center">

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 1: INSTITUTIONAL GOVERNANCE (REAL CONSULTATION PHOTO)
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'overview' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  {/* Concentric Rotating Orbit Rings */}
                  <div className="absolute inset-1 rounded-full border border-dashed border-[#3a0ca3]/15 anim-orbit-cw" />
                  <div className="absolute inset-6 rounded-full border border-[#3f37c9]/20 anim-orbit-ccw" />

                  {/* Main Photographic Card */}
                  <div className="relative w-84 h-76 rounded-3xl overflow-hidden bg-white shadow-2xl border-2 border-purple-100 flex flex-col justify-between group">
                    {/* Background Photographic Layer */}
                    <div className="absolute inset-0 w-full h-full">
                      <Image
                        src="/images/consultation.jpg"
                        alt="Deevars executive partners consultation"
                        fill
                        priority
                        sizes="400px"
                        className="object-cover object-top filter brightness-[0.92]"
                      />
                      {/* Gradient overlay for text legibility */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1e1045] via-[#1e1045]/40 to-transparent" />
                    </div>

                    {/* Top Floating Badge */}
                    <div className="relative z-10 p-4 flex items-center justify-between">
                      <div className="bg-white/95 backdrop-blur-md px-3 py-1 rounded-full border border-purple-100 shadow-sm flex items-center gap-1.5 text-[11px] font-bold text-[#3a0ca3]">
                        <span className="h-2 w-2 rounded-full bg-[#10B981] animate-ping" />
                        <span>FRN: 032436N · ICAI</span>
                      </div>
                      <span className="bg-[#1e1045]/80 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-white/20">
                        New Delhi
                      </span>
                    </div>

                    {/* Bottom Partner Glassmorphic Banner */}
                    <div className="relative z-10 p-4 bg-white/95 backdrop-blur-md border-t border-purple-100/80 rounded-b-3xl space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="relative h-8 w-8 rounded-full overflow-hidden border border-purple-300">
                            <Image src="/team/ca-deepesh-varshney.jpg" alt="CA Deepesh Varshney" fill className="object-cover" />
                          </div>
                          <div>
                            <p className="text-xs font-black text-[#1e1045] leading-tight">CA Deepesh Varshney</p>
                            <p className="text-[10px] text-[#3f37c9] font-bold">Managing Partner · Ex-PwC</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-right">
                          <div>
                            <p className="text-xs font-black text-[#1e1045] leading-tight">CS Kavita Parmar</p>
                            <p className="text-[10px] text-[#3f37c9] font-bold">Partner – Corporate Law</p>
                          </div>
                          <div className="relative h-8 w-8 rounded-full overflow-hidden border border-purple-300">
                            <Image src="/team/cs-kavita-parmar.jpg" alt="CS Kavita Parmar" fill className="object-cover" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Satellite Floating Pills */}
                  <div className="absolute -top-3 -left-2 bg-[#3a0ca3] text-white px-3.5 py-1.5 rounded-xl shadow-xl flex items-center gap-1.5 text-xs font-bold hs-float">
                    <ShieldCheck className="h-4 w-4 text-[#4cc9f0]" />
                    <span>Ex-PwC Senior Audit Rigor</span>
                  </div>

                  <div className="absolute -bottom-3 -right-2 bg-white px-3.5 py-1.5 rounded-xl border border-purple-200 shadow-xl flex items-center gap-1.5 text-xs font-bold text-[#3a0ca3] hs-float" style={{ animationDelay: '1.4s' }}>
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                    <span>100% Regulatory Standards</span>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 2: ALGORITHMIC DIRECT TAX (REAL TAX CONSULTATION PHOTO)
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'tax' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  <div className="relative w-84 h-76 rounded-3xl overflow-hidden bg-white shadow-2xl border-2 border-purple-100 flex flex-col justify-between">
                    {/* Background Photographic Layer */}
                    <div className="absolute inset-0 w-full h-full">
                      <Image
                        src="/images/taxpayer.jpg"
                        alt="Taxpayer advisory and financial computing"
                        fill
                        sizes="400px"
                        className="object-cover filter brightness-[0.94]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1e1045] via-[#1e1045]/60 to-transparent" />
                    </div>

                    {/* Scanning Laser Beam */}
                    <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#4cc9f0] to-transparent anim-laser-sweep pointer-events-none shadow-[0_0_12px_#4cc9f0]" />

                    {/* Top Telemetry Header */}
                    <div className="relative z-10 p-4 flex items-center justify-between">
                      <div className="bg-white/95 backdrop-blur-md px-3 py-1 rounded-full border border-purple-100 shadow-sm flex items-center gap-1.5 text-xs font-bold text-[#3a0ca3]">
                        <Calculator className="h-3.5 w-3.5 text-[#3f37c9]" />
                        <span>Direct Tax Engine</span>
                      </div>
                      <span className="bg-[#3f37c9] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm">
                        AY 2026-27
                      </span>
                    </div>

                    {/* Bottom Comparison Glass Card */}
                    <div className="relative z-10 p-4 bg-white/95 backdrop-blur-md border-t border-purple-100/90 rounded-b-3xl space-y-2">
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-gray-50 p-2 rounded-xl border border-gray-100">
                          <span className="text-gray-500 text-[10px] block">Old Tax Regime</span>
                          <span className="font-mono font-bold text-gray-700">₹1,48,200</span>
                        </div>
                        <div className="bg-[#EDE9FE] p-2 rounded-xl border border-[#3f37c9]/30">
                          <span className="text-[#3a0ca3] text-[10px] font-bold block">New Regime (115BAC)</span>
                          <span className="font-mono font-extrabold text-[#3a0ca3]">₹92,400</span>
                        </div>
                      </div>
                      <div className="pt-1.5 flex items-center justify-between text-[11px] font-semibold text-gray-600">
                        <span className="flex items-center gap-1 text-[#10B981]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> AIS/26AS 100% Reconciled
                        </span>
                        <span className="text-[#3a0ca3] font-bold">Sec 148 Shield</span>
                      </div>
                    </div>
                  </div>

                  {/* Floating Tax Savings Badge */}
                  <div className="absolute -bottom-3 -left-2 bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9] text-white px-3.5 py-1.5 rounded-xl shadow-xl flex items-center gap-1.5 text-xs font-bold hs-float">
                    <TrendingUp className="h-4 w-4 text-[#4cc9f0]" />
                    <span>₹55,800 Tax Optimized</span>
                  </div>

                  <div className="absolute -top-3 -right-2 bg-white px-3 py-1 rounded-xl border border-purple-200 shadow-md flex items-center gap-1 text-[11px] font-bold text-[#3a0ca3] hs-float" style={{ animationDelay: '1.3s' }}>
                    <Shield className="h-3 w-3 text-[#3f37c9]" />
                    <span>Faceless Defense</span>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 3: GSTN RADAR (REAL GST PRACTICE PHOTO)
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'gst' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  <div className="relative w-84 h-76 rounded-3xl overflow-hidden bg-white shadow-2xl border-2 border-purple-100 flex flex-col justify-between">
                    {/* Background Photographic Layer */}
                    <div className="absolute inset-0 w-full h-full">
                      <Image
                        src="/services/gst-compliance.jpg"
                        alt="GST compliance and reconciliation dashboard"
                        fill
                        sizes="400px"
                        className="object-cover filter brightness-[0.94]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1e1045] via-[#1e1045]/60 to-transparent" />
                    </div>

                    {/* Top Radar Sync Indicator */}
                    <div className="relative z-10 p-4 flex items-center justify-between">
                      <div className="bg-white/95 backdrop-blur-md px-3 py-1 rounded-full border border-purple-100 shadow-sm flex items-center gap-1.5 text-xs font-bold text-[#3a0ca3]">
                        <Receipt className="h-3.5 w-3.5 text-[#3f37c9]" />
                        <span>GSTN Automated Hub</span>
                      </div>
                      <span className="flex items-center gap-1 text-[10px] font-bold text-white bg-[#3f37c9] px-2.5 py-0.5 rounded-full shadow-sm">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#4cc9f0] animate-ping" />
                        Live Multi-State
                      </span>
                    </div>

                    {/* Bottom Status Card */}
                    <div className="relative z-10 p-4 bg-white/95 backdrop-blur-md border-t border-purple-100/90 rounded-b-3xl space-y-2">
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="p-2 rounded-xl bg-gray-50 border border-gray-100">
                          <span className="font-bold text-[#1e1045] block text-[11px]">GSTR-1 &amp; 3B</span>
                          <span className="text-[10px] font-extrabold text-[#10B981]">ON-TIME FILED</span>
                        </div>
                        <div className="p-2 rounded-xl bg-[#EDE9FE] border border-[#3f37c9]/30">
                          <span className="font-bold text-[#3a0ca3] block text-[11px]">Rule 37A ITC</span>
                          <span className="text-[10px] font-extrabold text-[#3a0ca3]">100% SAFEGUARD</span>
                        </div>
                      </div>
                      <div className="pt-1.5 flex items-center justify-between text-[11px] font-semibold text-gray-600">
                        <span className="flex items-center gap-1 text-[#3a0ca3] font-bold">
                          <Check className="h-3.5 w-3.5 text-[#10B981]" /> GSTR-9/9C Audit Ready
                        </span>
                        <span className="text-gray-500">Zero ITC Notice</span>
                      </div>
                    </div>
                  </div>

                  {/* Satellite Badges */}
                  <div className="absolute -top-3 -right-2 bg-[#3a0ca3] text-white px-3.5 py-1.5 rounded-xl shadow-xl flex items-center gap-1.5 text-xs font-bold hs-float">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#4cc9f0]" />
                    <span>Zero ITC Mismatch</span>
                  </div>

                  <div className="absolute -bottom-3 -left-2 bg-white px-3.5 py-1.5 rounded-xl border border-purple-200 shadow-md flex items-center gap-1.5 text-[11px] font-bold text-[#3a0ca3] hs-float" style={{ animationDelay: '1.2s' }}>
                    <Activity className="h-3.5 w-3.5 text-[#3f37c9]" />
                    <span>Automated Vendor Sync</span>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 4: STATUTORY AUDIT & ASSURANCE (REAL AUDIT PHOTO)
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'audit' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  <div className="relative w-84 h-76 rounded-3xl overflow-hidden bg-white shadow-2xl border-2 border-purple-100 flex flex-col justify-between">
                    {/* Background Photographic Layer */}
                    <div className="absolute inset-0 w-full h-full">
                      <Image
                        src="/services/audit-assurance.jpg"
                        alt="Statutory audit and financial statements assurance"
                        fill
                        sizes="400px"
                        className="object-cover filter brightness-[0.94]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1e1045] via-[#1e1045]/60 to-transparent" />
                    </div>

                    {/* Top Assurance Indicator */}
                    <div className="relative z-10 p-4 flex items-center justify-between">
                      <div className="bg-white/95 backdrop-blur-md px-3 py-1 rounded-full border border-purple-100 shadow-sm flex items-center gap-1.5 text-xs font-bold text-[#3a0ca3]">
                        <Shield className="h-3.5 w-3.5 text-[#3f37c9]" />
                        <span>Statutory Assurance</span>
                      </div>
                      <span className="bg-[#3f37c9] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm">
                        Companies Act 2013
                      </span>
                    </div>

                    {/* Bottom Status Card */}
                    <div className="relative z-10 p-4 bg-white/95 backdrop-blur-md border-t border-purple-100/90 rounded-b-3xl space-y-2">
                      <div className="bg-[#EDE9FE] p-2.5 rounded-xl border border-[#3f37c9]/30 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-extrabold text-[#3a0ca3] block text-xs">CARO 2020 &amp; Sec 44AB</span>
                          <span className="text-[10px] text-gray-500">Internal Financial Controls (IFC)</span>
                        </div>
                        <span className="text-[10px] font-black text-white bg-[#3a0ca3] px-2 py-1 rounded-md shadow-sm">
                          VERIFIED
                        </span>
                      </div>
                      <div className="pt-1 flex items-center justify-between text-[11px] text-gray-600">
                        <span className="font-bold text-[#1e1045] flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" /> Independent True &amp; Fair Opinion
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Satellite Badges */}
                  <div className="absolute -bottom-3 -left-3 bg-white px-3.5 py-1.5 rounded-xl border border-purple-200 shadow-xl flex items-center gap-1.5 text-xs font-bold text-[#3a0ca3] hs-float">
                    <Lock className="h-3.5 w-3.5 text-[#3f37c9]" />
                    <span>Ex-PwC Quality Standard</span>
                  </div>

                  <div className="absolute top-2 -right-3 bg-[#3a0ca3] text-white px-3.5 py-1 rounded-xl shadow-md flex items-center gap-1.5 text-[11px] font-bold hs-float" style={{ animationDelay: '1.6s' }}>
                    <Check className="h-3.5 w-3.5 text-[#4cc9f0]" />
                    <span>Ind AS Restatements</span>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 5: STARTUP SCALE & VIRTUAL CFO (REAL STARTUP PHOTO)
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'startup' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  <div className="relative w-84 h-76 rounded-3xl overflow-hidden bg-white shadow-2xl border-2 border-purple-100 flex flex-col justify-between">
                    {/* Background Photographic Layer */}
                    <div className="absolute inset-0 w-full h-full">
                      <Image
                        src="/services/startup-sme-support.jpg"
                        alt="Startup incorporation, DPIIT recognition and growth"
                        fill
                        sizes="400px"
                        className="object-cover filter brightness-[0.94]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1e1045] via-[#1e1045]/60 to-transparent" />
                    </div>

                    {/* Top Startup Header */}
                    <div className="relative z-10 p-4 flex items-center justify-between">
                      <div className="bg-white/95 backdrop-blur-md px-3 py-1 rounded-full border border-purple-100 shadow-sm flex items-center gap-1.5 text-xs font-bold text-[#3a0ca3]">
                        <Rocket className="h-3.5 w-3.5 text-[#3f37c9]" />
                        <span>Startup Scale Hub</span>
                      </div>
                      <span className="bg-[#3f37c9] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm">
                        Incorporation to IPO
                      </span>
                    </div>

                    {/* Bottom Features Card */}
                    <div className="relative z-10 p-4 bg-white/95 backdrop-blur-md border-t border-purple-100/90 rounded-b-3xl space-y-2">
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="p-2 rounded-xl bg-gray-50 border border-gray-100">
                          <span className="font-bold text-[#1e1045] block text-[11px]">SPICe+ MCA</span>
                          <span className="text-[10px] font-extrabold text-[#10B981]">INCORPORATED</span>
                        </div>
                        <div className="p-2 rounded-xl bg-[#EDE9FE] border border-[#3f37c9]/30">
                          <span className="font-bold text-[#3a0ca3] block text-[11px]">Sec 80-IAC</span>
                          <span className="text-[10px] font-extrabold text-[#3a0ca3]">3-YR TAX HOLIDAY</span>
                        </div>
                      </div>
                      <div className="pt-1.5 flex items-center justify-between text-[11px] font-semibold text-gray-600">
                        <span className="flex items-center gap-1 text-[#3a0ca3] font-bold">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" /> Virtual CFO &amp; Board Governance
                        </span>
                        <span className="text-gray-500">CS Led</span>
                      </div>
                    </div>
                  </div>

                  {/* Satellite Badges */}
                  <div className="absolute -top-3 -right-2 bg-[#3a0ca3] text-white px-3.5 py-1.5 rounded-xl shadow-xl flex items-center gap-1.5 text-xs font-bold hs-float">
                    <Zap className="h-3.5 w-3.5 text-[#4cc9f0]" />
                    <span>DPIIT Recognition</span>
                  </div>

                  <div className="absolute -bottom-3 -left-2 bg-white px-3.5 py-1.5 rounded-xl border border-purple-200 shadow-md flex items-center gap-1.5 text-[11px] font-bold text-[#3a0ca3] hs-float" style={{ animationDelay: '1.5s' }}>
                    <Scale className="h-3.5 w-3.5 text-[#3f37c9]" />
                    <span>CS Kavita Parmar Advisory</span>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>

      {/* ── Modern Bottom Tabs & Slide Progression Indicators ── */}
      <div className="relative border-t border-purple-100 bg-white/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 py-2">
          {/* Slide Tab Buttons */}
          <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar py-1">
            {SLIDES.map((slide, idx) => {
              const active = idx === index;
              const Icon = slide.icon;
              return (
                <button
                  key={slide.key}
                  type="button"
                  onClick={() => go(idx)}
                  className={`relative flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    active
                      ? 'text-[#3a0ca3] bg-[#EDE9FE] shadow-sm'
                      : 'text-gray-500 hover:text-[#3a0ca3] hover:bg-gray-50'
                  }`}
                  aria-label={`Slide ${idx + 1}: ${slide.label}`}
                  aria-current={active ? 'true' : 'false'}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#3f37c9]' : 'text-gray-400'}`} />
                  <span>{slide.label}</span>
                  {active && (
                    <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9] rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Navigation Controls: Chevrons & Pause/Play */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => go(index - 1)}
              className="p-1.5 rounded-lg border border-purple-100 text-gray-600 hover:text-[#3a0ca3] hover:border-purple-300 hover:bg-[#EDE9FE] transition-colors"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying(!playing)}
              className="p-1.5 rounded-lg border border-purple-100 text-gray-600 hover:text-[#3a0ca3] hover:border-purple-300 hover:bg-[#EDE9FE] transition-colors"
              aria-label={playing ? 'Pause carousel' : 'Start carousel'}
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              className="p-1.5 rounded-lg border border-purple-100 text-gray-600 hover:text-[#3a0ca3] hover:border-purple-300 hover:bg-[#EDE9FE] transition-colors"
              aria-label="Next slide"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Global Progress Line */}
        {running && (
          <div className="h-0.5 w-full bg-purple-50 overflow-hidden">
            <div
              key={index}
              className="h-full bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9] hs-progress"
            />
          </div>
        )}
      </div>
    </section>
  );
}
