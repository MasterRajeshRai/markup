'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, ChevronLeft, ChevronRight, Pause, Play,
  Calculator, Receipt, Shield, Building2, Rocket, Landmark,
  CheckCircle2, TrendingUp, Sparkles, FileText, Lock, Activity,
  Layers, Search, FileCheck, ArrowUpRight, BarChart3, Database,
  Percent, Clock, Scale, Compass, Check
} from 'lucide-react';

/**
 * Slide configuration tailored for a crisp white/light aesthetic with subtle gradient accents
 */
const SLIDES = [
  {
    key: 'overview',
    label: 'Our Firm',
    icon: Landmark,
    eyebrow: 'Chartered Accountants · Badarpur, New Delhi',
    title: 'Clear financial guidance for people and businesses',
    accent: 'tax, audit and compliance',
    body: 'Deevars helps individuals, startups and businesses manage income tax, GST, audit, accounting and corporate compliance with clarity, precision and care.',
    cta: { label: 'Book a Consultation', href: '/contact' },
    secondary: { label: 'Explore Our Services', href: '/services' },
    chips: ['Income Tax', 'GST Returns', 'Statutory Audit', 'ROC Filings'],
    grad: 'from-emerald-500/10 via-sky-500/5 to-transparent',
    glow: '#66AC4C',
  },
  {
    key: 'tax',
    label: 'Income Tax',
    icon: Calculator,
    eyebrow: 'Income Tax & Advisory',
    title: 'Income tax, planned and filed with precision',
    accent: 'for individuals and firms',
    body: 'Proactive return filing, advance tax planning, capital gains structuring, and expert representation in faceless scrutiny proceedings.',
    cta: { label: 'Income Tax Services', href: '/services/income-tax-advisory' },
    secondary: { label: 'Book a Consultation', href: '/contact' },
    chips: ['ITR 1-7 Filing', 'Advance Tax', 'Capital Gains', 'AIS / 26AS Match'],
    grad: 'from-blue-500/10 via-emerald-500/5 to-transparent',
    glow: '#023C6C',
  },
  {
    key: 'gst',
    label: 'GST',
    icon: Receipt,
    eyebrow: 'GST Compliance & Filing',
    title: 'GST returns and reconciliation, handled properly',
    accent: 'registration to annual return',
    body: 'End-to-end GST registration, monthly GSTR-1 & 3B returns, automated GSTR-2B matching for Input Tax Credit, and annual GSTR-9/9C audit preparation.',
    cta: { label: 'GST Services', href: '/services/gst-compliance' },
    secondary: { label: 'Book a Consultation', href: '/contact' },
    chips: ['GSTR-1 Monthly', 'GSTR-3B Return', 'GSTR-9 / 9C', 'ITC Match'],
    grad: 'from-green-500/10 via-amber-500/5 to-transparent',
    glow: '#66AC4C',
  },
  {
    key: 'audit',
    label: 'Audit',
    icon: Shield,
    eyebrow: 'Audit & Assurance',
    title: 'Audit and assurance to professional standards',
    accent: 'statutory and tax audit',
    body: 'Statutory audits under the Companies Act 2013, tax audits under Section 44AB, CARO 2020 reporting, and comprehensive reviews of internal financial controls.',
    cta: { label: 'Audit Services', href: '/services/audit-assurance' },
    secondary: { label: 'Book a Consultation', href: '/contact' },
    chips: ['Statutory Audit', 'Tax Audit 44AB', 'CARO 2020', 'Internal Controls'],
    grad: 'from-indigo-500/10 via-emerald-500/5 to-transparent',
    glow: '#023C6C',
  },
  {
    key: 'startup',
    label: 'Startups',
    icon: Rocket,
    eyebrow: 'Incorporation & Startup Support',
    title: 'Set up and scale your emerging business',
    accent: 'from incorporation onwards',
    body: 'Private Limited, LLP and OPC incorporation via MCA SPICe+, ROC compliance, DPIIT startup recognition guidance, and fractional Virtual CFO support.',
    cta: { label: 'Startup & SME Support', href: '/services/startup-sme-support' },
    secondary: { label: 'Company Incorporation', href: '/services/company-incorporation' },
    chips: ['SPICe+ MCA', 'ROC Filings', 'DPIIT 80-IAC', 'Virtual CFO'],
    grad: 'from-emerald-500/10 via-blue-500/5 to-transparent',
    glow: '#66AC4C',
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
    const t = setTimeout(() => go(index + 1), INTERVAL_MS);
    return () => clearTimeout(t);
  }, [running, index, go]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(index + 1);
    if (e.key === 'ArrowLeft') go(index - 1);
  };

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label="Deevars services highlights"
      className="relative overflow-hidden bg-white text-[#023C6C] select-none border-b border-gray-100"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onKeyDown={onKeyDown}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      {/* Super Subtle Light Gradients & Soft Accents */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Soft atmospheric gradient orbs */}
        <div className="absolute top-[-10%] right-[-5%] w-[45rem] h-[45rem] rounded-full bg-gradient-to-bl from-emerald-100/50 via-sky-50/40 to-transparent blur-3xl opacity-70" />
        <div className="absolute bottom-[-15%] left-[-10%] w-[38rem] h-[38rem] rounded-full bg-gradient-to-tr from-sky-100/40 via-emerald-50/30 to-transparent blur-3xl opacity-60" />
        {/* Crisp subtle micro dot grid */}
        <div className="absolute inset-0 dot-grid opacity-30" />
      </div>

      {/* Dynamic Slide Background Tint Transition */}
      {SLIDES.map((s, i) => (
        <div
          key={s.key}
          aria-hidden="true"
          className="absolute inset-0 transition-opacity duration-1000 ease-in-out pointer-events-none"
          style={{ opacity: i === index ? 1 : 0 }}
        >
          <div className={`w-full h-full bg-gradient-to-r ${s.grad}`} />
        </div>
      ))}

      {/* Main Slide Content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 grid" aria-live={running ? 'off' : 'polite'}>
        {SLIDES.map((s, i) => {
          const active = i === index;
          return (
            <div
              key={s.key}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${SLIDES.length}: ${s.label}`}
              aria-hidden={!active}
              inert={!active}
              className={`[grid-area:1/1] grid lg:grid-cols-[1.08fr_0.92fr] gap-12 items-center py-16 lg:py-24 min-h-[38rem] transition-opacity duration-700 ${
                active ? 'opacity-100 hs-active' : 'opacity-0 pointer-events-none'
              }`}
            >
              {/* Left Column: Typography & CTAs */}
              <div className="space-y-6 z-10">
                <span
                  className="hs-item inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#66AC4C]"
                  style={{ ['--d' as any]: '0ms' }}
                >
                  <span className="h-0.5 w-6 bg-[#66AC4C] rounded-full" /> {s.eyebrow}
                </span>

                <h1
                  className="hs-item text-[clamp(2.2rem,4.4vw,3.6rem)] font-black leading-[1.12] tracking-tight text-[#023C6C]"
                  style={{ ['--d' as any]: '120ms' }}
                >
                  {s.title}{' '}
                  <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#023C6C] via-[#66AC4C] to-[#66AC4C] font-black">
                    {s.accent}
                  </span>
                </h1>

                <p
                  className="hs-item text-base sm:text-lg text-gray-600 max-w-xl leading-relaxed font-normal"
                  style={{ ['--d' as any]: '240ms' }}
                >
                  {s.body}
                </p>

                <div className="hs-item flex flex-wrap gap-4 pt-3" style={{ ['--d' as any]: '360ms' }}>
                  <Link
                    href={s.cta.href}
                    className="btn-green !px-7 !py-3.5 shadow-lg shadow-[#66AC4C]/25 flex items-center gap-2 hover:translate-y-[-1px] transition-transform"
                  >
                    {s.cta.label} <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={s.secondary.href}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[0.625rem] border-2 border-[#023C6C]/30 text-[#023C6C] font-bold text-sm bg-white/70 hover:bg-[#023C6C] hover:text-white hover:border-[#023C6C] transition-all shadow-sm backdrop-blur-sm"
                  >
                    {s.secondary.label}
                  </Link>
                </div>
              </div>

              {/* Right Column: Complex, Awesome Interactive Multi-Layered Motifs */}
              <div
                className="hs-item hidden lg:flex justify-center items-center z-10"
                style={{ ['--d' as any]: '200ms' }}
                aria-hidden="true"
              >
                <div className="relative h-[28rem] w-[28rem] flex items-center justify-center">

                  {/* ──────────────────────────────────────────────────────────── */}
                  {/* SLIDE 1: Institutional Governance & Practice Matrix         */}
                  {/* ──────────────────────────────────────────────────────────── */}
                  {s.key === 'overview' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      {/* Concentric rotating orbital compass rings */}
                      <div className="absolute inset-2 rounded-full border border-dashed border-[#023C6C]/20 anim-orbit-cw" />
                      <div className="absolute inset-10 rounded-full border border-emerald-500/20 anim-orbit-ccw" />
                      <div className="absolute inset-20 rounded-full border border-dashed border-[#66AC4C]/25 anim-orbit-cw-fast" />

                      {/* Floating satellite service cards */}
                      {[
                        { label: 'Income Tax', icon: Calculator, color: 'text-emerald-600', pos: 'top-2 left-6', delay: '0s' },
                        { label: 'GST Returns', icon: Receipt, color: 'text-blue-600', pos: 'top-10 -right-2', delay: '1s' },
                        { label: 'Statutory Audit', icon: Shield, color: 'text-indigo-600', pos: 'bottom-8 -left-4', delay: '2s' },
                        { label: 'MCA & ROC', icon: Building2, color: 'text-teal-600', pos: 'bottom-4 right-8', delay: '1.5s' },
                      ].map((sat, sIdx) => {
                        const SatIcon = sat.icon;
                        return (
                          <div
                            key={sat.label}
                            className={`absolute ${sat.pos} bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-gray-200/80 shadow-xl flex items-center gap-2.5 z-20 hs-float`}
                            style={{ animationDelay: sat.delay }}
                          >
                            <div className="h-7 w-7 rounded-lg bg-gray-50 flex items-center justify-center shadow-inner">
                              <SatIcon className={`h-4 w-4 ${sat.color}`} />
                            </div>
                            <span className="text-xs font-bold text-[#023C6C]">{sat.label}</span>
                          </div>
                        );
                      })}

                      {/* Centerpiece 3D Glass Hex/Shield with ICAI Standard Seal */}
                      <div className="relative h-44 w-44 rounded-3xl bg-gradient-to-tr from-[#023C6C] to-[#035191] p-1.5 shadow-2xl z-10 anim-check-pop">
                        <div className="h-full w-full rounded-[1.35rem] bg-white flex flex-col items-center justify-center p-5 text-center relative overflow-hidden">
                          <div className="absolute -top-10 -right-10 w-24 h-24 bg-emerald-100 rounded-full blur-xl" />
                          <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-[#023C6C] to-[#66AC4C] flex items-center justify-center text-white shadow-lg mb-2">
                            <Landmark className="h-8 w-8" strokeWidth={1.5} />
                          </div>
                          <div className="text-[11px] font-black tracking-wider uppercase text-[#023C6C]">ICAI Ethics</div>
                          <div className="text-[10px] font-bold text-[#66AC4C]">Regulated Practice</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────── */}
                  {/* SLIDE 2: Precision Tax Radar & Laser Document Scanner       */}
                  {/* ──────────────────────────────────────────────────────────── */}
                  {s.key === 'tax' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      {/* Ambient radar concentric waves */}
                      <div className="absolute inset-8 rounded-full border border-sky-400/20 anim-radar-ping-slow" />

                      {/* Main Tax Analytics Glass Board */}
                      <div className="relative w-80 h-96 rounded-3xl bg-white/90 backdrop-blur-xl border border-gray-200/80 shadow-2xl p-6 flex flex-col justify-between overflow-hidden z-10">
                        {/* High-tech emerald scanning laser */}
                        <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#66AC4C] to-transparent shadow-[0_0_15px_#66AC4C] anim-laser-sweep pointer-events-none" />

                        {/* Card Header */}
                        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                          <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-xl bg-emerald-50 text-[#66AC4C] flex items-center justify-center">
                              <Calculator className="h-4 w-4" />
                            </div>
                            <div>
                              <div className="text-xs font-black text-[#023C6C]">ITR Computation</div>
                              <div className="text-[10px] text-gray-500">AY 2026-27 Active</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            OPTIMIZED
                          </span>
                        </div>

                        {/* Live Audit & Matching Bars */}
                        <div className="space-y-3 py-2">
                          <div className="bg-gray-50/80 p-3 rounded-xl border border-gray-100">
                            <div className="flex justify-between text-xs font-bold text-[#023C6C] mb-1">
                              <span>Regime Optimization</span>
                              <span className="text-[#66AC4C]">Lowest Tax Rate</span>
                            </div>
                            <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-[#66AC4C] h-full w-[88%]" />
                            </div>
                          </div>

                          <div className="bg-gray-50/80 p-3 rounded-xl border border-gray-100">
                            <div className="flex justify-between text-xs font-bold text-[#023C6C] mb-1">
                              <span>AIS / 26AS Reconciliation</span>
                              <span className="text-blue-600 flex items-center gap-1">
                                <Check className="h-3 w-3 text-[#66AC4C]" /> 100% Matched
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-blue-500 h-full w-full" />
                            </div>
                          </div>

                          <div className="bg-gray-50/80 p-3 rounded-xl border border-gray-100">
                            <div className="flex justify-between text-xs font-bold text-[#023C6C] mb-1">
                              <span>Advance Tax Installments</span>
                              <span className="text-amber-600 font-semibold">Q1-Q4 Timed</span>
                            </div>
                            <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-amber-400 h-full w-[75%]" />
                            </div>
                          </div>
                        </div>

                        {/* Bottom Summary Strip */}
                        <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                          <span className="text-gray-500 font-medium">Scrutiny Ready</span>
                          <span className="font-bold text-[#66AC4C] flex items-center gap-1">
                            <Shield className="h-3.5 w-3.5" /> Defensible
                          </span>
                        </div>
                      </div>

                      {/* Floating Badge */}
                      <div className="absolute -bottom-2 -left-4 hs-float bg-white px-4 py-2.5 rounded-2xl shadow-xl border border-gray-100 flex items-center gap-2 z-20">
                        <TrendingUp className="h-4 w-4 text-[#66AC4C]" />
                        <span className="text-xs font-bold text-[#023C6C]">Capital Gains Structured</span>
                      </div>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────── */}
                  {/* SLIDE 3: GST Portal Auto-Matching & Live Feed              */}
                  {/* ──────────────────────────────────────────────────────────── */}
                  {s.key === 'gst' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      {/* Ambient rotating ring */}
                      <div className="absolute inset-4 rounded-full border border-dashed border-emerald-500/25 anim-orbit-cw" />

                      {/* Live GST Feed Board */}
                      <div className="relative w-80 h-96 rounded-3xl bg-white/95 backdrop-blur-xl border border-gray-200/90 shadow-2xl p-6 flex flex-col justify-between z-10">
                        {/* Header */}
                        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                          <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-xl bg-green-50 text-[#66AC4C] flex items-center justify-center">
                              <Receipt className="h-4 w-4" />
                            </div>
                            <div>
                              <div className="text-xs font-black text-[#023C6C]">GST Portal Live Sync</div>
                              <div className="text-[10px] text-gray-500">GSP / API Connected</div>
                            </div>
                          </div>
                          <span className="flex h-2.5 w-2.5 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#66AC4C] opacity-75" />
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#66AC4C]" />
                          </span>
                        </div>

                        {/* Interactive Filing Status Nodes */}
                        <div className="space-y-3">
                          {[
                            { name: 'GSTR-1 Outward Supply', status: 'Reconciled & Filed', code: 'Portal Active', color: 'bg-emerald-500' },
                            { name: 'GSTR-3B Tax Summary', status: 'Challan Generated', code: 'Net Offset OK', color: 'bg-blue-500' },
                            { name: 'GSTR-2B ITC Matcher', status: 'Zero Ineligible Credit', code: '100% Claimable', color: 'bg-teal-500' },
                          ].map((gstNode, gIdx) => (
                            <div
                              key={gstNode.name}
                              className="p-3 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-between hover:bg-emerald-50/40 transition-colors"
                            >
                              <div className="space-y-0.5">
                                <div className="text-xs font-bold text-[#023C6C]">{gstNode.name}</div>
                                <div className="text-[10px] text-gray-500">{gstNode.status}</div>
                              </div>
                              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white border border-gray-200 text-[#023C6C] shadow-sm">
                                {gstNode.code}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Annual Reconciliation Badge */}
                        <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                          <span className="text-gray-500">Annual Return</span>
                          <span className="font-extrabold text-[#66AC4C]">GSTR-9 & 9C Ready</span>
                        </div>
                      </div>

                      {/* Floating Verification Tag */}
                      <div className="absolute top-4 -right-4 hs-float bg-[#023C6C] text-white px-3.5 py-2 rounded-2xl shadow-xl flex items-center gap-2 z-20">
                        <CheckCircle2 className="h-4 w-4 text-[#66AC4C]" />
                        <span className="text-xs font-bold">100% ITC Accuracy</span>
                      </div>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────── */}
                  {/* SLIDE 4: Statutory Audit & Assurance Seal                   */}
                  {/* ──────────────────────────────────────────────────────────── */}
                  {s.key === 'audit' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      {/* Rotating multi-ring gyroscope */}
                      <div className="absolute inset-4 rounded-full border border-dashed border-[#023C6C]/20 anim-orbit-cw" />
                      <div className="absolute inset-14 rounded-full border border-indigo-400/25 anim-orbit-ccw" />

                      {/* Floating CARO & 44AB Badges */}
                      <div className="absolute top-6 left-2 hs-float bg-white px-3.5 py-2 rounded-2xl border border-gray-100 shadow-xl flex items-center gap-2 z-20">
                        <Lock className="h-4 w-4 text-emerald-600" />
                        <span className="text-xs font-bold text-[#023C6C]">CARO 2020 Compliant</span>
                      </div>
                      <div className="absolute bottom-8 right-2 hs-float bg-white px-3.5 py-2 rounded-2xl border border-gray-100 shadow-xl flex items-center gap-2 z-20">
                        <Activity className="h-4 w-4 text-blue-600" />
                        <span className="text-xs font-bold text-[#023C6C]">Section 44AB Tax Audit</span>
                      </div>

                      {/* Main Heavyweight Audit Shield Glass Badge */}
                      <div className="relative h-64 w-60 rounded-3xl bg-gradient-to-tr from-[#023C6C] via-[#034D8A] to-[#66AC4C] p-1.5 shadow-2xl z-10 anim-shield-sheen">
                        <div className="h-full w-full rounded-[1.35rem] bg-white flex flex-col items-center justify-between p-6 text-center">
                          <div className="h-20 w-20 rounded-2xl bg-[#023C6C] flex items-center justify-center text-white shadow-xl">
                            <Shield className="h-11 w-11 text-[#66AC4C]" strokeWidth={1.75} />
                          </div>
                          <div>
                            <div className="text-sm font-black text-[#023C6C] tracking-wide uppercase">
                              STATUTORY AUDIT
                            </div>
                            <div className="text-xs text-gray-500 font-semibold mt-1">
                              Companies Act 2013
                            </div>
                          </div>
                          <div className="w-full pt-3 border-t border-gray-100 text-[11px] font-extrabold text-[#66AC4C]">
                            Unbiased Independent Opinion
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────── */}
                  {/* SLIDE 5: Startup Launchpad & Incorporation Engine           */}
                  {/* ──────────────────────────────────────────────────────────── */}
                  {s.key === 'startup' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      {/* Orbital flight trajectory */}
                      <div className="absolute inset-4 rounded-full border border-dashed border-[#66AC4C]/30 anim-orbit-cw" />
                      <div className="absolute inset-16 rounded-full border border-sky-400/20 anim-orbit-ccw" />

                      {/* Floating Growth Badges */}
                      <div className="absolute top-4 left-4 hs-float bg-white px-3.5 py-2 rounded-2xl border border-gray-100 shadow-xl flex items-center gap-2 z-20">
                        <Building2 className="h-4 w-4 text-[#023C6C]" />
                        <span className="text-xs font-bold text-[#023C6C]">SPICe+ Incorporation</span>
                      </div>
                      <div className="absolute bottom-6 -right-2 hs-float bg-white px-3.5 py-2 rounded-2xl border border-gray-100 shadow-xl flex items-center gap-2 z-20">
                        <Sparkles className="h-4 w-4 text-amber-500" />
                        <span className="text-xs font-bold text-[#023C6C]">DPIIT 80-IAC Tax Holiday</span>
                      </div>

                      {/* Center Floating Rocket Launch Orb */}
                      <div className="relative h-56 w-56 rounded-full bg-gradient-to-tr from-[#023C6C] via-white to-[#66AC4C] p-1.5 shadow-2xl z-10 flex items-center justify-center">
                        <div className="h-full w-full rounded-full bg-white flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-tr from-emerald-50 to-sky-50 opacity-50" />
                          <div className="relative anim-rocket-levitate mb-2">
                            <div className="h-18 w-18 rounded-2xl bg-gradient-to-tr from-[#023C6C] to-[#66AC4C] p-3 shadow-lg flex items-center justify-center">
                              <Rocket className="h-10 w-10 text-white" strokeWidth={1.75} />
                            </div>
                          </div>
                          <div className="relative text-xs font-black text-[#023C6C] uppercase tracking-wider">
                            Virtual CFO
                          </div>
                          <div className="relative text-[10px] text-[#66AC4C] font-bold">
                            End-to-End Governance
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Slide Navigation Controls */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pb-8 z-20">
        <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-gray-100">
          {/* Tabs with smooth linear progress */}
          <div className="flex-1 min-w-[16rem] grid grid-cols-5 gap-3" role="tablist" aria-label="Choose slide">
            {SLIDES.map((s, i) => (
              <button
                key={s.key}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Show slide ${i + 1}: ${s.label}`}
                onClick={() => go(i)}
                className="group text-left cursor-pointer transition-all"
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
                  className={`hidden sm:block mt-2 text-[11px] font-extrabold uppercase tracking-wider transition-colors ${
                    i === index ? 'text-[#023C6C]' : 'text-gray-400 group-hover:text-gray-600'
                  }`}
                >
                  {s.label}
                </span>
              </button>
            ))}
          </div>

          {/* Interactive controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
              className="h-10 w-10 rounded-full border border-gray-200 hover:border-gray-300 hover:bg-gray-50 flex items-center justify-center transition-colors cursor-pointer text-[#023C6C]"
            >
              {playing && !reduced ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous slide"
              className="h-10 w-10 rounded-full border border-gray-200 hover:border-gray-300 hover:bg-gray-50 flex items-center justify-center transition-colors cursor-pointer text-[#023C6C]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next slide"
              className="h-10 w-10 rounded-full bg-[#023C6C] text-white hover:bg-[#66AC4C] flex items-center justify-center transition-all shadow-md hover:shadow-lg cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
