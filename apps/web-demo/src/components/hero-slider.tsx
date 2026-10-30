'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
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
    cta: { label: 'Book Partner Consultation', href: '/contact' },
    secondary: { label: 'Explore Practice Areas', href: '/services' },
    grad: 'from-[#023C6C]/10 via-[#66AC4C]/10 to-transparent',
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
    grad: 'from-blue-500/10 via-emerald-500/10 to-transparent',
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
    grad: 'from-[#66AC4C]/10 via-emerald-500/10 to-transparent',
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
    grad: 'from-[#023C6C]/10 via-sky-500/10 to-transparent',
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
    grad: 'from-[#66AC4C]/10 via-[#023C6C]/10 to-transparent',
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

  const go = useCallback((i: number) => setIndex((i + SLIDES.length) % SLIDES.length), []);
  const running = playing && !hovered && !reduced;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), INTERVAL_MS);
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
      {/* ── Background Super Awesome Animated Aurora Gradient Mesh & Orbs ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden anim-aurora-mesh" aria-hidden="true">
        {/* Animated Aurora Orb 1: Vibrant Brand Green #66AC4C (Top-Right) */}
        <div
          className="absolute -top-32 -right-20 w-[44rem] h-[44rem] rounded-full blur-[100px] bg-gradient-to-br from-[#66AC4C]/45 via-emerald-400/35 to-transparent anim-aurora-1 opacity-95 pointer-events-none"
        />
        {/* Animated Aurora Orb 2: Deep Navy #023C6C & Royal Sapphire (Bottom-Left) */}
        <div
          className="absolute -bottom-36 -left-24 w-[42rem] h-[42rem] rounded-full blur-[110px] bg-gradient-to-tr from-[#023C6C]/35 via-[#0369A1]/30 to-[#38BDF8]/20 anim-aurora-2 opacity-90 pointer-events-none"
        />
        {/* Animated Aurora Orb 3: Radiant Warm Amber / Sunlight Accent (Center-Right) */}
        <div
          className="absolute top-1/4 right-1/3 w-[30rem] h-[30rem] rounded-full blur-[90px] bg-gradient-to-r from-amber-400/25 via-[#66AC4C]/30 to-transparent anim-aurora-3 opacity-90 pointer-events-none"
        />
        {/* Animated Aurora Orb 4: Soft Sage Wave (Bottom-Right) */}
        <div
          className="absolute -bottom-20 right-10 w-[36rem] h-[36rem] rounded-full blur-[95px] bg-gradient-to-tl from-[#EDF7EA] via-[#66AC4C]/30 to-transparent anim-aurora-4 opacity-95 pointer-events-none"
        />
        {/* Soft white radial diffusion for crystal-clear readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/70 via-white/30 to-white/70 pointer-events-none" />
        <div className="absolute inset-0 dot-grid opacity-35 pointer-events-none" />
      </div>

      {/* ── Main Slider Viewport ── */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 min-h-[26rem] lg:min-h-[28rem] flex items-center py-10 lg:py-14">
        <div
          key={s.key}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${SLIDES.length}: ${s.label}`}
          className="w-full grid lg:grid-cols-[1.2fr_0.8fr] gap-8 xl:gap-12 items-center hs-active"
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

                <p className="hs-item text-xs sm:text-sm lg:text-base text-gray-600 leading-relaxed max-w-xl" style={{ ['--d' as any]: '200ms' }}>
                  {s.body}
                </p>

                <div className="hs-item flex flex-wrap gap-3.5 pt-2" style={{ ['--d' as any]: '300ms' }}>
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

              {/* Right Column: Awesome Multi-Layered Animated Showcases */}
              <div
                className="hs-item hidden lg:flex justify-center items-center z-10"
                style={{ ['--d' as any]: '150ms' }}
                aria-hidden="true"
              >
                <div className="relative h-80 w-96 flex items-center justify-center">

                  {/* ──────────────────────────────────────────────────────────
                      SLIDE 1: INSTITUTIONAL GOVERNANCE & FIRM CREST
                     ────────────────────────────────────────────────────────── */}
                  {s.key === 'overview' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      {/* Concentric Multi-Orbit Rings */}
                      <div className="absolute inset-2 rounded-full border border-dashed border-[#023C6C]/25 anim-orbit-cw" />
                      <div className="absolute inset-8 rounded-full border border-emerald-500/30 anim-orbit-ccw" />
                      <div className="absolute inset-16 rounded-full border border-gray-200 anim-orbit-cw-fast opacity-50" />

                      {/* Ambient Glow Aura */}
                      <div className="absolute w-48 h-48 rounded-full bg-gradient-to-tr from-[#023C6C]/20 to-[#66AC4C]/25 blur-2xl anim-glow-pulse pointer-events-none" />

                      {/* Floating Orbital Satellite Pills */}
                      <div className="absolute -top-1 -left-2 bg-white px-3.5 py-1.5 rounded-full border border-gray-200/90 shadow-lg flex items-center gap-2 text-xs font-bold text-[#023C6C] hs-float">
                        <span className="h-2 w-2 rounded-full bg-[#66AC4C] animate-ping" />
                        <span>FRN: 032436N</span>
                      </div>

                      <div className="absolute top-8 -right-3 bg-white px-3.5 py-1.5 rounded-full border border-gray-200/90 shadow-lg flex items-center gap-1.5 text-xs font-bold text-[#023C6C] hs-float" style={{ animationDelay: '1.2s' }}>
                        <Sparkles className="h-3.5 w-3.5 text-[#66AC4C]" />
                        <span>ICAI Code of Ethics</span>
                      </div>

                      <div className="absolute -bottom-2 right-2 bg-white px-3.5 py-1.5 rounded-full border border-gray-200/90 shadow-lg flex items-center gap-2 text-xs font-bold text-[#023C6C] hs-float" style={{ animationDelay: '2.1s' }}>
                        <ShieldCheck className="h-3.5 w-3.5 text-[#66AC4C]" />
                        <span>Delhi &amp; Haryana Practice</span>
                      </div>

                      {/* Central 3D Embossed Shield Card */}
                      <div className="relative h-48 w-48 rounded-3xl bg-gradient-to-tr from-[#023C6C] via-[#023C6C] to-[#66AC4C] p-1 shadow-2xl anim-check-pop">
                        <div className="h-full w-full rounded-[1.35rem] bg-white flex flex-col items-center justify-center p-4 text-center relative overflow-hidden">
                          {/* Inner Sheen Sweep */}
                          <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent anim-card-sheen pointer-events-none" />

                          <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-[#023C6C] to-[#66AC4C] flex items-center justify-center text-white shadow-md mb-2 group">
                            <Landmark className="h-8 w-8 text-white" strokeWidth={1.75} />
                          </div>
                          <div className="text-xs font-black text-[#023C6C] uppercase tracking-wider">
                            Deepesh Varshney &amp; Co.
                          </div>
                          <div className="text-[10px] text-[#66AC4C] font-extrabold uppercase tracking-wide mt-0.5">
                            Chartered Accountants
                          </div>
                          <div className="mt-2 text-[9px] font-mono text-gray-400 bg-gray-50 px-2.5 py-0.5 rounded-full border border-gray-100">
                            Est. New Delhi
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────
                      SLIDE 2: INCOME TAX ENGINE & LASER SCANNER
                     ────────────────────────────────────────────────────────── */}
                  {s.key === 'tax' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      {/* Ambient glow */}
                      <div className="absolute w-56 h-56 rounded-full bg-gradient-to-tr from-blue-500/15 via-[#66AC4C]/20 to-transparent blur-2xl anim-glow-pulse pointer-events-none" />

                      {/* Main Interactive Tax Ledger Card */}
                      <div className="relative w-80 h-72 rounded-3xl bg-white/95 border border-gray-200/90 shadow-2xl p-5 flex flex-col justify-between overflow-hidden">
                        {/* Continuous Laser Scanning Sweep */}
                        <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#66AC4C] to-transparent anim-laser-sweep pointer-events-none shadow-[0_0_12px_#66AC4C]" />

                        {/* Card Header */}
                        <div className="flex items-center justify-between pb-2.5 border-b border-gray-100">
                          <div className="flex items-center gap-2">
                            <div className="h-7 w-7 rounded-lg bg-emerald-50 flex items-center justify-center text-[#66AC4C]">
                              <Calculator className="h-4 w-4" />
                            </div>
                            <span className="text-xs font-black text-[#023C6C]">Direct Tax Computation</span>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                            AY 2026-27
                          </span>
                        </div>

                        {/* Interactive Comparison Rows */}
                        <div className="space-y-2 py-1">
                          <div className="flex items-center justify-between text-xs bg-gray-50/90 p-2.5 rounded-xl border border-gray-100">
                            <div>
                              <span className="text-gray-500 text-[11px] block">Regime Optimization</span>
                              <span className="font-bold text-[#023C6C]">Sec 115BAC vs Old</span>
                            </div>
                            <span className="font-bold text-xs text-[#66AC4C] bg-[#EDF7EA] px-2 py-0.5 rounded-md border border-[#66AC4C]/30 flex items-center gap-1">
                              <TrendingUp className="h-3 w-3" /> Max Tax Saved
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-xs bg-gray-50/90 p-2.5 rounded-xl border border-gray-100">
                            <div>
                              <span className="text-gray-500 text-[11px] block">CBDT Portal Sync</span>
                              <span className="font-bold text-[#023C6C]">AIS / TIS / 26AS</span>
                            </div>
                            <span className="font-bold text-xs text-blue-600 flex items-center gap-1">
                              <CheckCircle2 className="h-3.5 w-3.5 text-[#66AC4C]" /> 100% Reconciled
                            </span>
                          </div>
                        </div>

                        {/* Card Footer */}
                        <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                          <span className="text-gray-500">Notice Defense (Sec 148 / 143(1))</span>
                          <span className="font-bold text-[#66AC4C] flex items-center gap-1">
                            <Shield className="h-3 w-3" /> Faceless Ready
                          </span>
                        </div>
                      </div>

                      {/* Floating Satellite Chips */}
                      <div className="absolute -bottom-2 -left-3 bg-[#023C6C] text-white px-3.5 py-1.5 rounded-xl shadow-lg flex items-center gap-1.5 text-xs font-bold hs-float">
                        <TrendingUp className="h-3.5 w-3.5 text-[#66AC4C]" />
                        <span>Capital Gains Restructured</span>
                      </div>

                      <div className="absolute -top-2 -right-2 bg-white px-3 py-1 rounded-xl border border-gray-200 shadow-md flex items-center gap-1 text-[11px] font-bold text-[#023C6C] hs-float" style={{ animationDelay: '1.5s' }}>
                        <Zap className="h-3 w-3 text-amber-500" />
                        <span>Advance Tax Scheduled</span>
                      </div>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────
                      SLIDE 3: GST RECONCILIATION RADAR & LIVE SYNC
                     ────────────────────────────────────────────────────────── */}
                  {s.key === 'gst' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      {/* Radar Scanning Ring */}
                      <div className="absolute h-72 w-72 rounded-full border border-dashed border-[#66AC4C]/35 relative flex items-center justify-center">
                        {/* Spinning Radar Sweep Beam */}
                        <div className="absolute inset-0 rounded-full anim-radar-sweep pointer-events-none opacity-40">
                          <div className="w-1/2 h-1/2 bg-gradient-to-br from-[#66AC4C]/40 to-transparent rounded-tl-full origin-bottom-right" />
                        </div>
                        <div className="absolute h-52 w-52 rounded-full border border-[#023C6C]/15" />
                        <div className="absolute h-36 w-36 rounded-full border border-gray-200" />
                      </div>

                      {/* Main GST Portal Live Sync Card */}
                      <div className="relative w-80 h-72 rounded-3xl bg-white/95 border border-gray-200/90 shadow-2xl p-5 flex flex-col justify-between">
                        <div className="flex items-center justify-between pb-2.5 border-b border-gray-100">
                          <div className="flex items-center gap-2">
                            <div className="h-7 w-7 rounded-lg bg-emerald-50 flex items-center justify-center text-[#66AC4C]">
                              <Receipt className="h-4 w-4" />
                            </div>
                            <span className="text-xs font-black text-[#023C6C]">GSTN Automated Hub</span>
                          </div>
                          <span className="flex items-center gap-1.5 text-[10px] font-bold text-[#66AC4C] bg-[#EDF7EA] px-2.5 py-0.5 rounded-full border border-[#66AC4C]/30">
                            <span className="h-2 w-2 rounded-full bg-[#66AC4C] animate-ping" />
                            Live Sync Active
                          </span>
                        </div>

                        <div className="space-y-2 py-1">
                          <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                            <div>
                              <span className="font-bold text-[#023C6C] block">GSTR-1 &amp; GSTR-3B</span>
                              <span className="text-[10px] text-gray-500">Monthly Returns</span>
                            </div>
                            <span className="text-[10px] font-extrabold text-[#66AC4C] bg-white px-2 py-1 rounded-md border border-gray-200 shadow-sm">
                              ZERO DEFAULT
                            </span>
                          </div>

                          <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                            <div>
                              <span className="font-bold text-[#023C6C] block">GSTR-2B ITC Match</span>
                              <span className="text-[10px] text-gray-500">Rule 37A Safeguard</span>
                            </div>
                            <span className="text-[10px] font-extrabold text-blue-700 bg-blue-50 px-2 py-1 rounded-md border border-blue-200">
                              RECONCILED
                            </span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                          <span className="text-gray-500">Annual Audit Status</span>
                          <span className="font-bold text-[#66AC4C] flex items-center gap-1">
                            <Check className="h-3 w-3" /> GSTR-9 / 9C Verified
                          </span>
                        </div>
                      </div>

                      {/* Floating Badges */}
                      <div className="absolute -top-2 -right-3 bg-[#023C6C] text-white px-3.5 py-1.5 rounded-xl shadow-lg flex items-center gap-1.5 text-xs font-bold hs-float">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#66AC4C]" />
                        <span>Zero ITC Mismatch</span>
                      </div>

                      <div className="absolute -bottom-2 -left-2 bg-white px-3 py-1.5 rounded-xl border border-gray-200 shadow-md flex items-center gap-1.5 text-[11px] font-bold text-[#023C6C] hs-float" style={{ animationDelay: '1.2s' }}>
                        <Activity className="h-3.5 w-3.5 text-[#66AC4C]" />
                        <span>e-Way Bill &amp; e-Invoice Ready</span>
                      </div>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────
                      SLIDE 4: STATUTORY AUDIT & INSTITUTIONAL ASSURANCE
                     ────────────────────────────────────────────────────────── */}
                  {s.key === 'audit' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      {/* Rotating compass rings */}
                      <div className="absolute inset-2 rounded-full border border-dashed border-[#023C6C]/25 anim-orbit-cw" />
                      <div className="absolute inset-10 rounded-full border border-[#66AC4C]/30 anim-orbit-ccw" />

                      {/* Main Sheen-Shield Card */}
                      <div className="relative h-64 w-60 rounded-3xl bg-gradient-to-tr from-[#023C6C] to-[#66AC4C] p-1 shadow-2xl anim-shield-sheen">
                        <div className="h-full w-full rounded-[1.35rem] bg-white flex flex-col items-center justify-between p-5 text-center relative overflow-hidden">
                          {/* Card Sheen sweep */}
                          <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/50 to-transparent anim-card-sheen pointer-events-none" />

                          <div className="h-16 w-16 rounded-2xl bg-[#023C6C] flex items-center justify-center text-white shadow-lg mt-1">
                            <Shield className="h-9 w-9 text-[#66AC4C]" strokeWidth={1.75} />
                          </div>

                          <div className="space-y-1 my-1">
                            <div className="text-sm font-black text-[#023C6C] uppercase tracking-wide">
                              STATUTORY AUDIT
                            </div>
                            <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                              Companies Act 2013
                            </div>
                          </div>

                          <div className="w-full space-y-1.5 pt-2 border-t border-gray-100">
                            <div className="text-[10px] font-extrabold text-[#66AC4C] bg-[#EDF7EA] py-1 px-2 rounded-md">
                              CARO 2020 · Sec 44AB
                            </div>
                            <div className="text-[9px] font-semibold text-gray-500">
                              Ex-Price Waterhouse Assurance Rigor
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Floating satellite badge */}
                      <div className="absolute -bottom-2 -left-2 bg-white px-3.5 py-1.5 rounded-xl border border-gray-200 shadow-lg flex items-center gap-1.5 text-xs font-bold text-[#023C6C] hs-float">
                        <Lock className="h-3.5 w-3.5 text-[#66AC4C]" />
                        <span>Independent True &amp; Fair Opinion</span>
                      </div>

                      <div className="absolute top-2 -right-3 bg-white px-3 py-1 rounded-xl border border-gray-200 shadow-md flex items-center gap-1 text-[11px] font-bold text-[#023C6C] hs-float" style={{ animationDelay: '1.8s' }}>
                        <Check className="h-3.5 w-3.5 text-[#66AC4C]" />
                        <span>Internal Financial Controls (IFC)</span>
                      </div>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────
                      SLIDE 5: STARTUP LAUNCHPAD & VIRTUAL CFO
                     ────────────────────────────────────────────────────────── */}
                  {s.key === 'startup' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      {/* Orbital Launch Orbit */}
                      <div className="absolute inset-2 rounded-full border border-dashed border-[#66AC4C]/35 anim-orbit-cw" />
                      <div className="absolute inset-10 rounded-full border border-blue-500/20 anim-orbit-ccw" />

                      {/* Central Launch Circular Hub */}
                      <div className="relative h-60 w-60 rounded-full bg-gradient-to-tr from-[#023C6C] via-white to-[#66AC4C] p-1.5 shadow-2xl flex items-center justify-center">
                        <div className="h-full w-full rounded-full bg-white flex flex-col items-center justify-center p-4 text-center relative overflow-hidden">
                          {/* Rocket with Thruster Animation */}
                          <div className="anim-rocket-levitate mb-1 relative">
                            <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-[#023C6C] to-[#66AC4C] p-3 shadow-xl flex items-center justify-center">
                              <Rocket className="h-9 w-9 text-white" strokeWidth={1.75} />
                            </div>
                            {/* Animated Thruster Flame Pulse */}
                            <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-amber-400 rounded-full blur-[2px] anim-thrust-pulse" />
                          </div>

                          <div className="text-xs font-black text-[#023C6C] uppercase tracking-wider mt-1">
                            Virtual CFO
                          </div>
                          <div className="text-[10px] text-[#66AC4C] font-extrabold uppercase tracking-wide">
                            SPICe+ Incorporation
                          </div>
                          <div className="text-[9px] font-mono text-gray-500 mt-1">
                            DPIIT 80-IAC Exemptions
                          </div>
                        </div>
                      </div>

                      {/* Floating satellite chips */}
                      <div className="absolute -top-2 -left-2 bg-white px-3.5 py-1.5 rounded-xl border border-gray-200 shadow-lg flex items-center gap-1.5 text-xs font-bold text-[#023C6C] hs-float">
                        <Building2 className="h-3.5 w-3.5 text-[#023C6C]" />
                        <span>Private Limited &amp; LLP</span>
                      </div>

                      <div className="absolute -bottom-2 -right-2 bg-[#023C6C] text-white px-3.5 py-1.5 rounded-xl shadow-lg flex items-center gap-1.5 text-xs font-bold hs-float" style={{ animationDelay: '1.4s' }}>
                        <Sparkles className="h-3.5 w-3.5 text-[#66AC4C]" />
                        <span>3-Yr Tax Holiday Ready</span>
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
            {SLIDES.map((s, i) => (
              <button
                key={s.key}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Show slide ${i + 1}: ${s.label}`}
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
                  {s.label}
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
