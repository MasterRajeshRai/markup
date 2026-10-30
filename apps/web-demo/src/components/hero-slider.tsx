'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, ChevronLeft, ChevronRight, Pause, Play,
  Calculator, Receipt, Shield, Building2, Rocket, Landmark,
  CheckCircle2, TrendingUp, Sparkles, FileSpreadsheet, Lock, Activity,
} from 'lucide-react';

/**
 * Slide configuration with rich, distinct interactive visual motifs
 */
const SLIDES = [
  {
    key: 'overview',
    label: 'Our Firm',
    icon: Landmark,
    eyebrow: 'Chartered Accountants · Badarpur, New Delhi',
    title: 'Clear financial guidance for people and businesses',
    accent: 'tax, audit and compliance',
    body: 'Deevars helps individuals, startups and businesses manage income tax, GST, audit, accounting and corporate compliance with clarity and care.',
    cta: { label: 'Book a Consultation', href: '/contact' },
    secondary: { label: 'Explore Our Services', href: '/services' },
    chips: ['Income Tax', 'GST', 'Audit', 'Accounting', 'ROC Filings'],
    from: '#023C6C',
    to: '#134E2F',
    glow: '#66AC4C',
  },
  {
    key: 'tax',
    label: 'Income Tax',
    icon: Calculator,
    eyebrow: 'Income Tax & Advisory',
    title: 'Income tax, planned and filed with care',
    accent: 'for individuals and firms',
    body: 'Return filing, advance tax computation, capital gains structuring and representation in scrutiny proceedings.',
    cta: { label: 'Income Tax Services', href: '/services/income-tax-advisory' },
    secondary: { label: 'Book a Consultation', href: '/contact' },
    chips: ['ITR Filing', 'Advance Tax', 'Capital Gains', 'AIS / 26AS Review'],
    from: '#032F54',
    to: '#165B32',
    glow: '#66AC4C',
  },
  {
    key: 'gst',
    label: 'GST',
    icon: Receipt,
    eyebrow: 'GST Compliance & Filing',
    title: 'GST returns and reconciliation, handled properly',
    accent: 'registration to annual return',
    body: 'GST registration, monthly returns, GSTR-2B matching for Input Tax Credit, and annual return preparation.',
    cta: { label: 'GST Services', href: '/services/gst-compliance' },
    secondary: { label: 'Book a Consultation', href: '/contact' },
    chips: ['GSTR-1', 'GSTR-3B', 'GSTR-9 / 9C', 'ITC Reconciliation'],
    from: '#023C6C',
    to: '#1A5C36',
    glow: '#7BC560',
  },
  {
    key: 'audit',
    label: 'Audit',
    icon: Shield,
    eyebrow: 'Audit & Assurance',
    title: 'Audit and assurance to professional standards',
    accent: 'statutory and tax audit',
    body: 'Statutory audits under the Companies Act, tax audits under Section 44AB, and reviews of internal financial controls.',
    cta: { label: 'Audit Services', href: '/services/audit-assurance' },
    secondary: { label: 'Book a Consultation', href: '/contact' },
    chips: ['Statutory Audit', 'Tax Audit 44AB', 'CARO 2020', 'Internal Controls'],
    from: '#012B4E',
    to: '#174D2E',
    glow: '#66AC4C',
  },
  {
    key: 'startup',
    label: 'Startups',
    icon: Rocket,
    eyebrow: 'Incorporation & Startup Support',
    title: 'Set up and support your growing business',
    accent: 'from incorporation onwards',
    body: 'Private Limited, LLP and OPC incorporation, ROC filings, DPIIT recognition guidance and Virtual CFO support.',
    cta: { label: 'Startup & SME Support', href: '/services/startup-sme-support' },
    secondary: { label: 'Company Incorporation', href: '/services/company-incorporation' },
    chips: ['Pvt Ltd / LLP / OPC', 'ROC Filings', 'DPIIT', 'Virtual CFO'],
    from: '#02335C',
    to: '#1C5233',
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
      className="relative overflow-hidden text-white select-none"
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
      {/* Dynamic crossfading backgrounds */}
      {SLIDES.map((s, i) => (
        <div
          key={s.key}
          aria-hidden="true"
          className="absolute inset-0 transition-opacity duration-1000 ease-in-out pointer-events-none"
          style={{
            opacity: i === index ? 1 : 0,
            background: `radial-gradient(ellipse at 85% 40%, ${s.to}CC 0%, ${s.from} 100%)`,
          }}
        />
      ))}

      {/* Ambient animated decoration */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 hs-grid opacity-[0.14]" />
        <div
          className="hs-blob absolute -top-24 -right-24 h-[30rem] w-[30rem] rounded-full blur-3xl opacity-35 transition-colors duration-1000"
          style={{ background: SLIDES[index].glow }}
        />
        <div
          className="hs-blob hs-blob-b absolute -bottom-32 -left-20 h-[26rem] w-[26rem] rounded-full blur-3xl opacity-25 transition-colors duration-1000"
          style={{ background: SLIDES[index].glow }}
        />
      </div>

      {/* Slides Viewport */}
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
              className={`[grid-area:1/1] grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center py-16 lg:py-24 min-h-[36rem] transition-opacity duration-700 ${
                active ? 'opacity-100 hs-active' : 'opacity-0 pointer-events-none'
              }`}
            >
              {/* Copy Side */}
              <div className="space-y-6 z-10">
                <span
                  className="hs-item inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#66AC4C]"
                  style={{ ['--d' as any]: '0ms' }}
                >
                  <span className="h-px w-8 bg-[#66AC4C]" /> {s.eyebrow}
                </span>

                <h1
                  className="hs-item text-[clamp(2rem,4.4vw,3.5rem)] font-black leading-[1.1] tracking-tight"
                  style={{ ['--d' as any]: '120ms' }}
                >
                  {s.title}{' '}
                  <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#66AC4C] via-[#8FD874] to-white font-extrabold">
                    {s.accent}
                  </span>
                </h1>

                <p
                  className="hs-item text-base sm:text-lg text-slate-200 max-w-xl leading-relaxed font-normal"
                  style={{ ['--d' as any]: '240ms' }}
                >
                  {s.body}
                </p>

                <div className="hs-item flex flex-wrap gap-4 pt-2" style={{ ['--d' as any]: '360ms' }}>
                  <Link href={s.cta.href} className="btn-green !px-7 !py-3.5 shadow-xl shadow-black/30 flex items-center gap-2">
                    {s.cta.label} <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={s.secondary.href}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[0.625rem] border-2 border-white/40 text-white font-bold text-sm hover:bg-white/10 hover:border-white transition-all backdrop-blur-sm"
                  >
                    {s.secondary.label}
                  </Link>
                </div>
              </div>

              {/* Bespoke Interactive Graphics per Slide */}
              <div className="hs-item hidden lg:flex justify-center items-center z-10" style={{ ['--d' as any]: '200ms' }} aria-hidden="true">
                <div className="relative h-[25rem] w-[25rem] flex items-center justify-center">

                  {/* ── Slide 1 Visual: Institutional Pillar / Gateway ── */}
                  {s.key === 'overview' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <div className="absolute inset-4 rounded-full border border-dashed border-white/20 anim-grid-sweep" />
                      <div className="absolute inset-14 rounded-full border border-white/10" />

                      {/* Orbiting credential tags */}
                      {s.chips.slice(0, 4).map((c, ci) => (
                        <div
                          key={c}
                          className="hs-float absolute px-3.5 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/25 text-xs font-semibold text-white shadow-lg flex items-center gap-1.5"
                          style={{
                            top: ['6%', '32%', '80%', '64%'][ci],
                            left: ['55%', '4%', '24%', '82%'][ci],
                            animationDelay: `${ci * 0.8}s`,
                            transform: 'translate(-50%, 0)',
                          }}
                        >
                          <Sparkles className="h-3 w-3 text-[#66AC4C]" />
                          <span>{c}</span>
                        </div>
                      ))}

                      {/* Center Emblem */}
                      <div className="relative hs-pulse h-40 w-40 rounded-3xl bg-gradient-to-tr from-[#023C6C] to-[#66AC4C]/60 p-1 shadow-2xl border border-white/30 backdrop-blur-md flex items-center justify-center">
                        <div className="h-full w-full rounded-[1.35rem] bg-[#023C6C]/90 flex flex-col items-center justify-center gap-2 text-center p-4">
                          <Landmark className="h-12 w-12 text-[#66AC4C]" strokeWidth={1.5} />
                          <span className="text-[10px] font-bold tracking-widest uppercase text-white/90">ICAI STANDARDS</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── Slide 2 Visual: Precision Income Tax Radar ── */}
                  {s.key === 'tax' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <div className="absolute inset-6 rounded-2xl bg-white/5 border border-white/15 backdrop-blur-md p-6 flex flex-col justify-between overflow-hidden shadow-2xl">
                        {/* Scanning beam */}
                        <div className="absolute left-0 right-0 h-16 bg-gradient-to-b from-transparent via-[#66AC4C]/35 to-transparent anim-beam-scan pointer-events-none" />

                        {/* Top bar */}
                        <div className="flex items-center justify-between border-b border-white/15 pb-3">
                          <div className="flex items-center gap-2">
                            <Calculator className="h-4 w-4 text-[#66AC4C]" />
                            <span className="text-xs font-bold tracking-wider uppercase text-white">Tax Computation</span>
                          </div>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#66AC4C]/20 border border-[#66AC4C]/40 text-[#66AC4C] font-mono">
                            VERIFIED
                          </span>
                        </div>

                        {/* Middle metrics grid */}
                        <div className="space-y-3 py-2">
                          <div className="flex items-center justify-between text-xs bg-white/5 p-2.5 rounded-lg border border-white/10">
                            <span className="text-slate-300">Regime Comparison</span>
                            <span className="text-xs font-bold text-[#66AC4C]">Optimized</span>
                          </div>
                          <div className="flex items-center justify-between text-xs bg-white/5 p-2.5 rounded-lg border border-white/10">
                            <span className="text-slate-300">AIS / 26AS Match</span>
                            <span className="text-xs font-bold text-white flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3 text-[#66AC4C]" /> 100%
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-xs bg-white/5 p-2.5 rounded-lg border border-white/10">
                            <span className="text-slate-300">Advance Tax Filing</span>
                            <span className="text-xs font-bold text-amber-300">Quarterly Schedule</span>
                          </div>
                        </div>

                        {/* Bottom status badge */}
                        <div className="flex items-center justify-between pt-2 border-t border-white/15 text-[11px] text-slate-400">
                          <span>Faceless Scrutiny Defense</span>
                          <span className="text-[#66AC4C] font-semibold">Active Ready</span>
                        </div>
                      </div>

                      {/* Floating badge */}
                      <div className="absolute -bottom-2 -left-4 hs-float px-3.5 py-2 rounded-xl bg-[#023C6C] border border-[#66AC4C]/50 shadow-2xl text-xs font-bold text-white flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-[#66AC4C]" />
                        <span>Capital Gains Planned</span>
                      </div>
                    </div>
                  )}

                  {/* ── Slide 3 Visual: GST Reconciliation Feed ── */}
                  {s.key === 'gst' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <div className="relative w-64 h-80 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-5 flex flex-col justify-between shadow-2xl overflow-hidden anim-receipt-feed">
                        <div className="flex items-center justify-between pb-3 border-b border-dashed border-white/25">
                          <div className="flex items-center gap-2">
                            <Receipt className="h-5 w-5 text-[#66AC4C]" />
                            <span className="text-xs font-bold uppercase text-white tracking-wider">GST Portal Sync</span>
                          </div>
                          <span className="h-2 w-2 rounded-full bg-[#66AC4C] animate-ping" />
                        </div>

                        <div className="space-y-3 font-mono text-[11px] text-slate-200">
                          <div className="p-2 rounded bg-white/5 flex justify-between">
                            <span>GSTR-1 Monthly</span>
                            <span className="text-[#66AC4C] font-bold">MATCHED</span>
                          </div>
                          <div className="p-2 rounded bg-white/5 flex justify-between">
                            <span>GSTR-3B Return</span>
                            <span className="text-[#66AC4C] font-bold">FILED</span>
                          </div>
                          <div className="p-2 rounded bg-white/5 flex justify-between">
                            <span>ITC Reconciled</span>
                            <span className="text-amber-300 font-bold">2B VERIFIED</span>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-dashed border-white/25 flex items-center justify-between text-[11px]">
                          <span className="text-slate-400">Annual Return</span>
                          <span className="text-white font-bold">GSTR-9 / 9C</span>
                        </div>
                      </div>

                      {/* Floating matching pill */}
                      <div className="absolute top-8 -right-4 hs-float px-3 py-1.5 rounded-full bg-[#66AC4C] text-[#023C6C] text-xs font-extrabold shadow-xl flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Zero Mismatch</span>
                      </div>
                    </div>
                  )}

                  {/* ── Slide 4 Visual: Audit & Assurance Shield ── */}
                  {s.key === 'audit' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      {/* Radiating security rings */}
                      <div className="absolute inset-2 rounded-full border border-white/15 animate-ping opacity-25" style={{ animationDuration: '4s' }} />
                      <div className="absolute inset-10 rounded-full border border-dashed border-[#66AC4C]/40 anim-grid-sweep" />

                      {/* Glowing Emblem */}
                      <div className="relative anim-shield-sheen h-48 w-44 rounded-3xl bg-gradient-to-b from-white/20 to-white/5 backdrop-blur-xl border border-white/30 flex flex-col items-center justify-center gap-3 p-5 shadow-2xl">
                        <div className="h-16 w-16 rounded-2xl bg-[#66AC4C] flex items-center justify-center text-white shadow-xl">
                          <Shield className="h-9 w-9 text-white" strokeWidth={1.75} />
                        </div>
                        <div className="text-center">
                          <div className="text-xs font-black tracking-wider uppercase text-white">STATUTORY AUDIT</div>
                          <div className="text-[10px] text-[#66AC4C] font-semibold mt-0.5">Companies Act 2013</div>
                        </div>
                      </div>

                      {/* Floating Compliance pills */}
                      <div className="absolute top-10 left-0 hs-float px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur border border-white/20 text-[11px] font-semibold text-white shadow-lg flex items-center gap-1.5">
                        <Lock className="h-3 w-3 text-[#66AC4C]" />
                        <span>CARO 2020</span>
                      </div>
                      <div className="absolute bottom-10 right-0 hs-float px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur border border-white/20 text-[11px] font-semibold text-white shadow-lg flex items-center gap-1.5">
                        <Activity className="h-3 w-3 text-[#66AC4C]" />
                        <span>Section 44AB</span>
                      </div>
                    </div>
                  )}

                  {/* ── Slide 5 Visual: Startup Launch Pad ── */}
                  {s.key === 'startup' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <div className="relative anim-rocket-sway flex flex-col items-center">
                        <div className="h-36 w-36 rounded-full bg-gradient-to-tr from-[#023C6C] via-[#66AC4C] to-white p-1 shadow-2xl">
                          <div className="h-full w-full rounded-full bg-[#023C6C]/90 flex items-center justify-center">
                            <Rocket className="h-16 w-16 text-white transform -rotate-45" strokeWidth={1.5} />
                          </div>
                        </div>

                        {/* Exhaust thrust animation */}
                        <div className="h-8 w-8 rounded-full bg-gradient-to-b from-[#66AC4C] to-transparent anim-exhaust-puff mt-2" />
                      </div>

                      {/* Surrounding milestone badges */}
                      <div className="absolute top-8 left-2 hs-float px-3.5 py-1.5 rounded-xl bg-white/10 backdrop-blur border border-white/25 text-xs font-semibold text-white shadow-xl flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 text-[#66AC4C]" />
                        <span>SPICe+ Incorporation</span>
                      </div>
                      <div className="absolute bottom-12 right-2 hs-float px-3.5 py-1.5 rounded-xl bg-white/10 backdrop-blur border border-white/25 text-xs font-semibold text-white shadow-xl flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-amber-300" />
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

      {/* Controls Bar */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pb-8 z-20">
        <div className="flex flex-wrap items-center gap-4">
          {/* Tabs with smooth linear progress */}
          <div className="flex-1 min-w-[16rem] grid grid-cols-5 gap-2" role="tablist" aria-label="Choose slide">
            {SLIDES.map((s, i) => (
              <button
                key={s.key}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Show slide ${i + 1}: ${s.label}`}
                onClick={() => go(i)}
                className="group text-left cursor-pointer"
              >
                <span className="block h-1.5 rounded-full bg-white/20 overflow-hidden">
                  <span
                    key={i === index ? `p-${index}` : `s-${i}`}
                    className={`block h-full bg-[#66AC4C] ${i === index && running ? 'hs-progress' : ''}`}
                    style={{
                      width: i < index || (i === index && !running) ? '100%' : i === index ? undefined : '0%',
                      opacity: i === index ? 1 : i < index ? 0.55 : 0,
                    }}
                  />
                </span>
                <span className={`hidden sm:block mt-2 text-[11px] font-bold uppercase tracking-wider transition-colors ${i === index ? 'text-white' : 'text-white/60 group-hover:text-white'}`}>
                  {s.label}
                </span>
              </button>
            ))}
          </div>

          {/* Interactive buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
              className="h-10 w-10 rounded-full border border-white/30 hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
            >
              {playing && !reduced ? <Pause className="h-4 w-4 text-white" /> : <Play className="h-4 w-4 text-white" />}
            </button>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous slide"
              className="h-10 w-10 rounded-full border border-white/30 hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5 text-white" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next slide"
              className="h-10 w-10 rounded-full bg-white text-[#023C6C] hover:bg-green-100 flex items-center justify-center transition-colors shadow-lg cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
