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
      {/* ── Background: Super Light, Airy, Ethereal White-Dominant Animated Aurora ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden bg-white" aria-hidden="true">
        {/* Luminous Pearlescent Base */}
        <div className="absolute inset-0 bg-white" />

        {/* Ethereal Super-Light Green Aura (Top-Right) - Soft 10% opacity */}
        <div
          className="absolute -top-36 -right-20 w-[46rem] h-[46rem] rounded-full blur-[130px] bg-gradient-to-br from-[#66AC4C]/12 via-emerald-300/8 to-transparent anim-aurora-1 pointer-events-none"
        />

        {/* Ethereal Super-Light Navy / Sky Aura (Bottom-Left) - Soft 8% opacity */}
        <div
          className="absolute -bottom-40 -left-24 w-[44rem] h-[44rem] rounded-full blur-[130px] bg-gradient-to-tr from-[#023C6C]/10 via-sky-300/8 to-transparent anim-aurora-2 pointer-events-none"
        />

        {/* Ethereal Delicate Champagne / Sunlight Glow (Center) */}
        <div
          className="absolute top-1/4 right-1/4 w-[32rem] h-[32rem] rounded-full blur-[120px] bg-gradient-to-r from-amber-200/10 via-[#EDF7EA]/25 to-transparent anim-aurora-3 pointer-events-none"
        />

        {/* Ethereal Mint Drift (Bottom-Right) */}
        <div
          className="absolute -bottom-24 right-16 w-[36rem] h-[36rem] rounded-full blur-[120px] bg-gradient-to-tl from-emerald-100/20 via-[#66AC4C]/6 to-transparent anim-aurora-4 pointer-events-none"
        />

        {/* Pure White Radial Diffusion Veil — keeps the entire canvas predominantly clean, radiant white */}
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-white pointer-events-none" />
        <div className="absolute inset-0 dot-grid opacity-15 pointer-events-none" />
      </div>

      {/* ── Main Slider Viewport ── */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 min-h-[26rem] lg:min-h-[28rem] flex items-center py-10 lg:py-14">
        <div
          key={s.key}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${SLIDES.length}: ${s.label}`}
          className="w-full grid lg:grid-cols-[1.1fr_0.9fr] gap-8 xl:gap-14 items-center hs-active"
        >
          {/* Left Column: Clean, High-Converting Editorial Content */}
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

          {/* Right Column: Super Awesome FinTech & CA Visual Showcases */}
          <div
            className="hs-item hidden lg:flex justify-center items-center z-10"
            aria-hidden="true"
          >
            <div className="relative h-80 w-[28rem] flex items-center justify-center">

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 1: INSTITUTIONAL GOVERNANCE & AUDIT SCORECARD
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'overview' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  {/* Concentric Rotating Orbit Rings */}
                  <div className="absolute inset-1 rounded-full border border-dashed border-[#023C6C]/20 anim-orbit-cw" />
                  <div className="absolute inset-8 rounded-full border border-emerald-500/25 anim-orbit-ccw" />

                  {/* Floating Telemetry Chips */}
                  <div className="absolute -top-2 left-0 bg-white/95 backdrop-blur-sm px-3.5 py-1.5 rounded-full border border-gray-200 shadow-md flex items-center gap-2 text-xs font-bold text-[#023C6C] hs-float">
                    <span className="h-2 w-2 rounded-full bg-[#66AC4C] animate-ping" />
                    <span>FRN: 032436N (ICAI Registered)</span>
                  </div>

                  <div className="absolute -bottom-2 right-2 bg-white/95 backdrop-blur-sm px-3.5 py-1.5 rounded-full border border-gray-200 shadow-md flex items-center gap-2 text-xs font-bold text-[#023C6C] hs-float" style={{ animationDelay: '1.2s' }}>
                    <ShieldCheck className="h-3.5 w-3.5 text-[#66AC4C]" />
                    <span>Ex-Price Waterhouse (Big-4 Rigor)</span>
                  </div>

                  {/* Central Glassmorphic Governance Card */}
                  <div className="relative w-76 h-64 rounded-3xl bg-white/95 backdrop-blur-md border border-gray-200/90 shadow-2xl p-6 flex flex-col justify-between overflow-hidden">
                    <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent anim-card-sheen pointer-events-none" />

                    <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                      <div className="flex items-center gap-2.5">
                        <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-[#023C6C] to-[#66AC4C] flex items-center justify-center text-white shadow-md">
                          <Landmark className="h-5 w-5" strokeWidth={1.75} />
                        </div>
                        <div>
                          <div className="text-xs font-black text-[#023C6C] uppercase tracking-wider">Deevars &amp; Co.</div>
                          <div className="text-[10px] text-[#66AC4C] font-extrabold">Chartered Accountants</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        Est. New Delhi
                      </span>
                    </div>

                    <div className="space-y-2 py-1">
                      <div className="flex items-center justify-between text-xs bg-gray-50/90 p-2.5 rounded-xl border border-gray-100">
                        <span className="text-gray-600 font-medium">Founder &amp; Managing Partner</span>
                        <span className="font-bold text-[#023C6C]">CA Deepesh Varshney</span>
                      </div>
                      <div className="flex items-center justify-between text-xs bg-gray-50/90 p-2.5 rounded-xl border border-gray-100">
                        <span className="text-gray-600 font-medium">Partner – Corporate Laws</span>
                        <span className="font-bold text-[#66AC4C]">CS Kavita Parmar</span>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                      <span>Regulatory Standard</span>
                      <span className="font-bold text-[#023C6C] flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#66AC4C]" /> 100% Compliant
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 2: ALGORITHMIC TAX OPTIMIZATION ENGINE
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'tax' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  <div className="relative w-80 h-72 rounded-3xl bg-white/95 backdrop-blur-md border border-gray-200/90 shadow-2xl p-6 flex flex-col justify-between overflow-hidden">
                    {/* Continuous Laser Scanning Sweep */}
                    <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#66AC4C] to-transparent anim-laser-sweep pointer-events-none shadow-[0_0_12px_#66AC4C]" />

                    {/* Card Header */}
                    <div className="flex items-center justify-between pb-2.5 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-xl bg-emerald-50 flex items-center justify-center text-[#66AC4C]">
                          <Calculator className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-black text-[#023C6C]">Direct Tax Optimization</div>
                          <div className="text-[10px] text-gray-400 font-mono">Algorithmic Computation</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        AY 2026-27
                      </span>
                    </div>

                    {/* Dual-Regime Visual Comparison Bar */}
                    <div className="space-y-2.5 py-1">
                      <div className="bg-gray-50/90 p-2.5 rounded-xl border border-gray-100 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-500 font-medium">Old Tax Regime</span>
                          <span className="font-mono text-gray-700 font-bold">₹1,48,200</span>
                        </div>
                        <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                          <div className="h-full bg-slate-400 rounded-full w-[85%]" />
                        </div>
                      </div>

                      <div className="bg-[#EDF7EA]/60 p-2.5 rounded-xl border border-[#66AC4C]/30 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#023C6C] font-bold">New Tax Regime (115BAC)</span>
                          <span className="font-mono text-[#66AC4C] font-extrabold">₹92,400</span>
                        </div>
                        <div className="h-1.5 w-full bg-emerald-100 rounded-full overflow-hidden">
                          <div className="h-full bg-[#66AC4C] rounded-full w-[54%]" />
                        </div>
                      </div>
                    </div>

                    {/* Card Footer with Verified CBDT Handshake */}
                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                      <span className="text-gray-500">AIS / 26AS Match</span>
                      <span className="font-bold text-[#66AC4C] flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> 100% Reconciled
                      </span>
                    </div>
                  </div>

                  {/* Floating Satellite Savings Pill */}
                  <div className="absolute -bottom-2 -left-2 bg-[#023C6C] text-white px-3.5 py-1.5 rounded-xl shadow-xl flex items-center gap-1.5 text-xs font-bold hs-float">
                    <TrendingUp className="h-3.5 w-3.5 text-[#66AC4C]" />
                    <span>₹55,800 Tax Saved</span>
                  </div>

                  <div className="absolute -top-2 -right-2 bg-white px-3 py-1 rounded-xl border border-gray-200 shadow-md flex items-center gap-1 text-[11px] font-bold text-[#023C6C] hs-float" style={{ animationDelay: '1.4s' }}>
                    <Shield className="h-3 w-3 text-[#66AC4C]" />
                    <span>Faceless Scrutiny Shield</span>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 3: GSTN RADAR & AUTOMATED RECONCILIATION
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'gst' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  {/* Radar Scanning Ring */}
                  <div className="absolute h-72 w-72 rounded-full border border-dashed border-[#66AC4C]/35 relative flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full anim-radar-sweep pointer-events-none opacity-30">
                      <div className="w-1/2 h-1/2 bg-gradient-to-br from-[#66AC4C]/40 to-transparent rounded-tl-full origin-bottom-right" />
                    </div>
                    <div className="absolute h-52 w-52 rounded-full border border-[#023C6C]/10" />
                    <div className="absolute h-32 w-32 rounded-full border border-gray-200" />
                  </div>

                  {/* Main GST Portal Live Sync Card */}
                  <div className="relative w-80 h-72 rounded-3xl bg-white/95 backdrop-blur-md border border-gray-200/90 shadow-2xl p-6 flex flex-col justify-between overflow-hidden">
                    <div className="flex items-center justify-between pb-2.5 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-xl bg-emerald-50 flex items-center justify-center text-[#66AC4C]">
                          <Receipt className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-black text-[#023C6C]">GSTN Automated Hub</div>
                          <div className="text-[10px] text-gray-400 font-mono">Multi-State Compliance</div>
                        </div>
                      </div>
                      <span className="flex items-center gap-1.5 text-[10px] font-bold text-[#66AC4C] bg-[#EDF7EA] px-2.5 py-0.5 rounded-full border border-[#66AC4C]/30">
                        <span className="h-2 w-2 rounded-full bg-[#66AC4C] animate-ping" />
                        Live Sync
                      </span>
                    </div>

                    <div className="space-y-2 py-1">
                      <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-[#023C6C] block">GSTR-1 &amp; GSTR-3B</span>
                          <span className="text-[10px] text-gray-500">Monthly Returns</span>
                        </div>
                        <span className="text-[10px] font-extrabold text-[#66AC4C] bg-white px-2 py-1 rounded-md border border-gray-200 shadow-sm">
                          ON-TIME FILED
                        </span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-[#023C6C] block">GSTR-2B ITC Match</span>
                          <span className="text-[10px] text-gray-500">Rule 37A Safeguard</span>
                        </div>
                        <span className="text-[10px] font-extrabold text-blue-700 bg-blue-50 px-2 py-1 rounded-md border border-blue-200">
                          100% MATCHED
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                      <span>Annual Audit Readiness</span>
                      <span className="font-bold text-[#66AC4C] flex items-center gap-1">
                        <Check className="h-3.5 w-3.5" /> GSTR-9 / 9C Ready
                      </span>
                    </div>
                  </div>

                  {/* Floating Satellite Badges */}
                  <div className="absolute -top-2 -right-2 bg-[#023C6C] text-white px-3.5 py-1.5 rounded-xl shadow-lg flex items-center gap-1.5 text-xs font-bold hs-float">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#66AC4C]" />
                    <span>Zero ITC Mismatch</span>
                  </div>

                  <div className="absolute -bottom-2 -left-2 bg-white px-3.5 py-1.5 rounded-xl border border-gray-200 shadow-md flex items-center gap-1.5 text-[11px] font-bold text-[#023C6C] hs-float" style={{ animationDelay: '1.2s' }}>
                    <Activity className="h-3.5 w-3.5 text-[#66AC4C]" />
                    <span>Vendor Reconciliation</span>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 4: STATUTORY ASSURANCE VAULT
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'audit' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  {/* Concentric protective perimeter rings */}
                  <div className="absolute inset-1 rounded-full border border-dashed border-[#023C6C]/20 anim-orbit-cw" />
                  <div className="absolute inset-10 rounded-full border border-[#66AC4C]/25 anim-orbit-ccw" />

                  {/* Main Sheen-Shield Card */}
                  <div className="relative w-76 h-68 rounded-3xl bg-gradient-to-tr from-[#023C6C] to-[#66AC4C] p-1 shadow-2xl anim-shield-sheen">
                    <div className="h-full w-full rounded-[1.35rem] bg-white flex flex-col items-center justify-between p-6 text-center relative overflow-hidden">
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
                        <div className="text-[11px] font-extrabold text-[#66AC4C] bg-[#EDF7EA] py-1 px-2.5 rounded-lg border border-[#66AC4C]/30 flex items-center justify-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5" /> CARO 2020 &amp; Sec 44AB
                        </div>
                        <div className="text-[10px] font-semibold text-gray-500">
                          Ex-Price Waterhouse Assurance Rigor
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Floating Badges */}
                  <div className="absolute -bottom-2 -left-3 bg-white px-3.5 py-1.5 rounded-xl border border-gray-200 shadow-xl flex items-center gap-1.5 text-xs font-bold text-[#023C6C] hs-float">
                    <Lock className="h-3.5 w-3.5 text-[#66AC4C]" />
                    <span>Independent True &amp; Fair Opinion</span>
                  </div>

                  <div className="absolute top-2 -right-3 bg-white px-3.5 py-1 rounded-xl border border-gray-200 shadow-md flex items-center gap-1.5 text-[11px] font-bold text-[#023C6C] hs-float" style={{ animationDelay: '1.6s' }}>
                    <Check className="h-3.5 w-3.5 text-[#66AC4C]" />
                    <span>Internal Financial Controls (IFC)</span>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────
                  SLIDE 5: STARTUP SCALE ENGINE & VIRTUAL CFO
                 ────────────────────────────────────────────────────────── */}
              {s.key === 'startup' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  <div className="absolute inset-2 rounded-full border border-dashed border-[#66AC4C]/30 anim-orbit-cw" />
                  <div className="absolute inset-10 rounded-full border border-blue-500/15 anim-orbit-ccw" />

                  {/* Main Control Card with Upward Trajectory Graph */}
                  <div className="relative w-80 h-72 rounded-3xl bg-white/95 backdrop-blur-md border border-gray-200/90 shadow-2xl p-6 flex flex-col justify-between overflow-hidden">
                    <div className="flex items-center justify-between pb-2.5 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-xl bg-emerald-50 flex items-center justify-center text-[#66AC4C]">
                          <Rocket className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-black text-[#023C6C]">Startup Growth Engine</div>
                          <div className="text-[10px] text-gray-400 font-mono">Incorporation to Scaling</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        Scale Stage
                      </span>
                    </div>

                    {/* Scale Trajectory Checkpoints */}
                    <div className="space-y-2 py-1">
                      <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                        <span className="font-bold text-[#023C6C]">01. SPICe+ MCA</span>
                        <span className="text-[10px] font-extrabold text-[#66AC4C] bg-white px-2 py-0.5 rounded border border-gray-200 shadow-sm">
                          INCORPORATED
                        </span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                        <span className="font-bold text-[#023C6C]">02. DPIIT 80-IAC</span>
                        <span className="text-[10px] font-extrabold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          3-YR TAX EXEMPT
                        </span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-[#EDF7EA]/60 border border-[#66AC4C]/30 flex items-center justify-between text-xs">
                        <span className="font-bold text-[#023C6C]">03. Virtual CFO</span>
                        <span className="text-[10px] font-extrabold text-[#66AC4C]">
                          ACTIVE ADVISORY
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                      <span>Investor Readiness</span>
                      <span className="font-bold text-[#66AC4C] flex items-center gap-1">
                        <Zap className="h-3.5 w-3.5" /> Due Diligence Ready
                      </span>
                    </div>
                  </div>

                  {/* Levitating Rocket with Thrust Animation */}
                  <div className="absolute -top-3 -right-2 bg-white p-2.5 rounded-2xl border border-gray-200 shadow-xl flex items-center gap-2 hs-float">
                    <div className="anim-rocket-levitate relative">
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-[#023C6C] to-[#66AC4C] flex items-center justify-center text-white shadow-md">
                        <Rocket className="h-5 w-5" />
                      </div>
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-amber-400 rounded-full blur-[2px] anim-thrust-pulse" />
                    </div>
                    <div className="text-left pr-1">
                      <div className="text-[10px] font-black text-[#023C6C] uppercase">Fast Track</div>
                      <div className="text-[9px] text-[#66AC4C] font-bold">SPICe+ 3 Days</div>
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
