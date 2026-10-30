'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, ChevronLeft, ChevronRight, Pause, Play,
  Calculator, Receipt, Shield, Building2, Rocket, Landmark,
  CheckCircle2, TrendingUp, Sparkles, Check, Lock, Activity
} from 'lucide-react';

/**
 * Lean, elegant slide definitions
 */
const SLIDES = [
  {
    key: 'overview',
    label: 'Our Firm',
    icon: Landmark,
    eyebrow: 'Chartered Accountants · Badarpur, New Delhi',
    title: 'Clear financial guidance for people and businesses',
    accent: 'tax, audit and compliance',
    body: 'Deevars helps individuals, startups and businesses navigate taxation, statutory audit, and corporate compliance with clarity and integrity.',
    cta: { label: 'Book a Consultation', href: '/contact' },
    secondary: { label: 'Explore Our Services', href: '/services' },
    grad: 'from-emerald-500/10 via-sky-500/5 to-transparent',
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
    grad: 'from-blue-500/10 via-emerald-500/5 to-transparent',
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
    grad: 'from-green-500/10 via-amber-500/5 to-transparent',
  },
  {
    key: 'audit',
    label: 'Audit',
    icon: Shield,
    eyebrow: 'Audit & Assurance',
    title: 'Audit and assurance to professional standards',
    accent: 'statutory and tax audit',
    body: 'Statutory audits under Companies Act 2013, tax audits under Section 44AB, CARO 2020 reporting, and internal financial control reviews.',
    cta: { label: 'Audit Services', href: '/services/audit-assurance' },
    secondary: { label: 'Book a Consultation', href: '/contact' },
    grad: 'from-indigo-500/10 via-emerald-500/5 to-transparent',
  },
  {
    key: 'startup',
    label: 'Startups',
    icon: Rocket,
    eyebrow: 'Incorporation & Startup Support',
    title: 'Set up and scale your emerging business',
    accent: 'from incorporation onwards',
    body: 'Private Limited, LLP and OPC incorporation via MCA SPICe+, ongoing ROC compliance, DPIIT startup recognition, and Virtual CFO advisory.',
    cta: { label: 'Startup & SME Support', href: '/services/startup-sme-support' },
    secondary: { label: 'Company Incorporation', href: '/services/company-incorporation' },
    grad: 'from-emerald-500/10 via-blue-500/5 to-transparent',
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
      {/* Super subtle background lighting */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-emerald-100/40 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-96 h-96 rounded-full bg-sky-100/40 blur-3xl" />
        <div className="absolute inset-0 dot-grid opacity-25" />
      </div>

      {/* Slide tint transitions */}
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

      {/* Main Slide Content - Compact & Clean Heights */}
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
              className={`[grid-area:1/1] grid lg:grid-cols-[1.2fr_0.8fr] gap-8 lg:gap-12 items-center py-10 lg:py-14 min-h-[25rem] lg:min-h-[27rem] transition-opacity duration-700 ${
                active ? 'opacity-100 hs-active' : 'opacity-0 pointer-events-none'
              }`}
            >
              {/* Left Column: Clean Typography & CTAs */}
              <div className="space-y-4 z-10">
                <span
                  className="hs-item inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#66AC4C]"
                  style={{ ['--d' as any]: '0ms' }}
                >
                  <span className="h-0.5 w-5 bg-[#66AC4C] rounded-full" /> {s.eyebrow}
                </span>

                <h1
                  className="hs-item text-[clamp(1.85rem,3.4vw,2.85rem)] font-black leading-[1.15] tracking-tight text-[#023C6C]"
                  style={{ ['--d' as any]: '100ms' }}
                >
                  {s.title}{' '}
                  <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#023C6C] via-[#66AC4C] to-[#66AC4C]">
                    {s.accent}
                  </span>
                </h1>

                <p
                  className="hs-item text-sm sm:text-base text-gray-600 max-w-lg leading-relaxed font-normal"
                  style={{ ['--d' as any]: '200ms' }}
                >
                  {s.body}
                </p>

                <div className="hs-item flex flex-wrap gap-3.5 pt-2" style={{ ['--d' as any]: '300ms' }}>
                  <Link
                    href={s.cta.href}
                    className="btn-green !px-6 !py-3 !text-xs sm:!text-sm shadow-md shadow-[#66AC4C]/20 flex items-center gap-2"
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

              {/* Right Column: Clean, Compact, Focused Visual Cards */}
              <div
                className="hs-item hidden lg:flex justify-center items-center z-10"
                style={{ ['--d' as any]: '150ms' }}
                aria-hidden="true"
              >
                <div className="relative h-72 w-80 flex items-center justify-center">

                  {/* ── Slide 1 Visual: Institutional Governance ── */}
                  {s.key === 'overview' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <div className="absolute inset-3 rounded-full border border-dashed border-[#023C6C]/20 anim-orbit-cw" />
                      <div className="absolute inset-10 rounded-full border border-emerald-500/20 anim-orbit-ccw" />

                      {/* Floating badging */}
                      <div className="absolute top-2 left-2 bg-white px-3 py-1.5 rounded-xl border border-gray-100 shadow-md flex items-center gap-2 text-xs font-bold text-[#023C6C] hs-float">
                        <Sparkles className="h-3.5 w-3.5 text-[#66AC4C]" />
                        <span>ICAI Standards</span>
                      </div>
                      <div className="absolute bottom-4 right-2 bg-white px-3 py-1.5 rounded-xl border border-gray-100 shadow-md flex items-center gap-2 text-xs font-bold text-[#023C6C] hs-float" style={{ animationDelay: '1.2s' }}>
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#66AC4C]" />
                        <span>Full Regulatory Scope</span>
                      </div>

                      {/* Main central card */}
                      <div className="relative h-44 w-44 rounded-2xl bg-gradient-to-tr from-[#023C6C] to-[#66AC4C] p-1 shadow-xl anim-check-pop">
                        <div className="h-full w-full rounded-[0.9rem] bg-white flex flex-col items-center justify-center p-4 text-center">
                          <div className="h-14 w-14 rounded-xl bg-gradient-to-tr from-[#023C6C] to-[#66AC4C] flex items-center justify-center text-white shadow-md mb-2">
                            <Landmark className="h-7 w-7" strokeWidth={1.5} />
                          </div>
                          <div className="text-xs font-black text-[#023C6C] uppercase">Deevars & Co.</div>
                          <div className="text-[10px] text-[#66AC4C] font-bold">Chartered Accountants</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── Slide 2 Visual: Income Tax Computation ── */}
                  {s.key === 'tax' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <div className="relative w-72 h-64 rounded-2xl bg-white/95 border border-gray-200/90 shadow-xl p-5 flex flex-col justify-between overflow-hidden">
                        <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#66AC4C] to-transparent anim-laser-sweep pointer-events-none" />

                        <div className="flex items-center justify-between pb-2.5 border-b border-gray-100">
                          <div className="flex items-center gap-2">
                            <Calculator className="h-4 w-4 text-[#66AC4C]" />
                            <span className="text-xs font-black text-[#023C6C]">ITR Filing & Audit</span>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            AY 2026-27
                          </span>
                        </div>

                        <div className="space-y-2.5 py-1">
                          <div className="flex items-center justify-between text-xs bg-gray-50/80 p-2 rounded-lg border border-gray-100">
                            <span className="text-gray-600">Old vs New Regime</span>
                            <span className="font-bold text-[#66AC4C]">Optimized</span>
                          </div>
                          <div className="flex items-center justify-between text-xs bg-gray-50/80 p-2 rounded-lg border border-gray-100">
                            <span className="text-gray-600">AIS / 26AS Match</span>
                            <span className="font-bold text-blue-600 flex items-center gap-1">
                              <Check className="h-3 w-3 text-[#66AC4C]" /> 100% Matched
                            </span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                          <span>Scrutiny Defense</span>
                          <span className="font-bold text-[#66AC4C]">Active Ready</span>
                        </div>
                      </div>

                      {/* Floating badge */}
                      <div className="absolute -bottom-2 -left-2 bg-white px-3 py-1.5 rounded-xl border border-gray-100 shadow-lg flex items-center gap-1.5 text-xs font-bold text-[#023C6C] hs-float">
                        <TrendingUp className="h-3.5 w-3.5 text-[#66AC4C]" />
                        <span>Capital Gains Tax Planned</span>
                      </div>
                    </div>
                  )}

                  {/* ── Slide 3 Visual: GST Portal Live Sync ── */}
                  {s.key === 'gst' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <div className="relative w-72 h-64 rounded-2xl bg-white/95 border border-gray-200/90 shadow-xl p-5 flex flex-col justify-between">
                        <div className="flex items-center justify-between pb-2.5 border-b border-gray-100">
                          <div className="flex items-center gap-2">
                            <Receipt className="h-4 w-4 text-[#66AC4C]" />
                            <span className="text-xs font-black text-[#023C6C]">GST Portal Live Sync</span>
                          </div>
                          <span className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#66AC4C] opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#66AC4C]" />
                          </span>
                        </div>

                        <div className="space-y-2">
                          <div className="p-2 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                            <span className="font-semibold text-gray-700">GSTR-1 & 3B Monthly</span>
                            <span className="text-[10px] font-extrabold text-[#66AC4C]">FILED</span>
                          </div>
                          <div className="p-2 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                            <span className="font-semibold text-gray-700">GSTR-2B ITC Match</span>
                            <span className="text-[10px] font-extrabold text-blue-600">RECONCILED</span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                          <span className="text-gray-500">Annual Return</span>
                          <span className="font-bold text-[#66AC4C]">GSTR-9 / 9C Ready</span>
                        </div>
                      </div>

                      {/* Floating badge */}
                      <div className="absolute -top-1 -right-2 bg-[#023C6C] text-white px-3 py-1.5 rounded-xl shadow-lg flex items-center gap-1.5 text-xs font-bold hs-float">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#66AC4C]" />
                        <span>Zero Mismatch</span>
                      </div>
                    </div>
                  )}

                  {/* ── Slide 4 Visual: Statutory Audit & Assurance ── */}
                  {s.key === 'audit' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <div className="absolute inset-4 rounded-full border border-dashed border-[#023C6C]/20 anim-orbit-cw" />

                      <div className="relative h-56 w-52 rounded-2xl bg-gradient-to-tr from-[#023C6C] to-[#66AC4C] p-1 shadow-xl anim-shield-sheen">
                        <div className="h-full w-full rounded-[0.9rem] bg-white flex flex-col items-center justify-between p-4 text-center">
                          <div className="h-16 w-16 rounded-xl bg-[#023C6C] flex items-center justify-center text-white shadow-md">
                            <Shield className="h-9 w-9 text-[#66AC4C]" strokeWidth={1.75} />
                          </div>
                          <div>
                            <div className="text-xs font-black text-[#023C6C] uppercase tracking-wide">
                              STATUTORY AUDIT
                            </div>
                            <div className="text-[10px] text-gray-500 font-semibold mt-0.5">
                              Companies Act 2013
                            </div>
                          </div>
                          <div className="w-full pt-2 border-t border-gray-100 text-[10px] font-extrabold text-[#66AC4C]">
                            CARO 2020 & 44AB
                          </div>
                        </div>
                      </div>

                      <div className="absolute -bottom-2 -left-2 bg-white px-3 py-1.5 rounded-xl border border-gray-100 shadow-md flex items-center gap-1.5 text-xs font-bold text-[#023C6C] hs-float">
                        <Lock className="h-3.5 w-3.5 text-[#66AC4C]" />
                        <span>Independent Opinion</span>
                      </div>
                    </div>
                  )}

                  {/* ── Slide 5 Visual: Startup Launchpad ── */}
                  {s.key === 'startup' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <div className="absolute inset-4 rounded-full border border-dashed border-[#66AC4C]/30 anim-orbit-cw" />

                      <div className="relative h-52 w-52 rounded-full bg-gradient-to-tr from-[#023C6C] via-white to-[#66AC4C] p-1 shadow-xl flex items-center justify-center">
                        <div className="h-full w-full rounded-full bg-white flex flex-col items-center justify-center p-4 text-center">
                          <div className="anim-rocket-levitate mb-2">
                            <div className="h-14 w-14 rounded-xl bg-gradient-to-tr from-[#023C6C] to-[#66AC4C] p-3 shadow-md flex items-center justify-center">
                              <Rocket className="h-8 w-8 text-white" strokeWidth={1.75} />
                            </div>
                          </div>
                          <div className="text-xs font-black text-[#023C6C] uppercase tracking-wider">
                            Virtual CFO
                          </div>
                          <div className="text-[10px] text-[#66AC4C] font-bold">
                            SPICe+ Incorporation
                          </div>
                        </div>
                      </div>

                      <div className="absolute -top-1 -left-2 bg-white px-3 py-1.5 rounded-xl border border-gray-100 shadow-md flex items-center gap-1.5 text-xs font-bold text-[#023C6C] hs-float">
                        <Building2 className="h-3.5 w-3.5 text-[#023C6C]" />
                        <span>DPIIT Recognition</span>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Slide Navigation Controls - Compact Bar */}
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
                className="group text-left cursor-pointer transition-all"
              >
                <span className="block h-1 rounded-full bg-gray-200 overflow-hidden">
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
                  className={`hidden sm:block mt-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors ${
                    i === index ? 'text-[#023C6C]' : 'text-gray-400 group-hover:text-gray-600'
                  }`}
                >
                  {s.label}
                </span>
              </button>
            ))}
          </div>

          {/* Compact Buttons */}
          <div className="flex items-center gap-1.5">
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
