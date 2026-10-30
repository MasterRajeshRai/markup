'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, ChevronLeft, ChevronRight, Pause, Play,
  Calculator, Receipt, Shield, Building2, Rocket, Landmark,
} from 'lucide-react';

/**
 * Hero slider. Slide copy is limited to services listed in the service
 * catalogue — no statistics, testimonials or guarantees.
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
    glow: '#B8943A',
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
    glow: '#C8A84B',
  },
];

const INTERVAL_MS = 7000;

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
      className="relative overflow-hidden text-white"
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
      {/* Crossfading backgrounds */}
      {SLIDES.map((s, i) => (
        <div
          key={s.key}
          aria-hidden="true"
          className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
          style={{
            opacity: i === index ? 1 : 0,
            background: `linear-gradient(120deg, ${s.from} 0%, ${s.to} 100%)`,
          }}
        />
      ))}

      {/* Ambient animated decoration */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 hs-grid opacity-[0.12]" />
        <div
          className="hs-blob absolute -top-24 -right-24 h-[28rem] w-[28rem] rounded-full blur-3xl opacity-30 transition-colors duration-1000"
          style={{ background: SLIDES[index].glow }}
        />
        <div
          className="hs-blob hs-blob-b absolute -bottom-32 -left-20 h-96 w-96 rounded-full blur-3xl opacity-20 transition-colors duration-1000"
          style={{ background: SLIDES[index].glow }}
        />
      </div>

      {/* Slides (stacked in one grid cell so height = tallest slide) */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 grid" aria-live={running ? 'off' : 'polite'}>
        {SLIDES.map((s, i) => {
          const active = i === index;
          const Icon = s.icon;
          return (
            <div
              key={s.key}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${SLIDES.length}: ${s.label}`}
              aria-hidden={!active}
              inert={!active}
              className={`[grid-area:1/1] grid lg:grid-cols-[1.15fr_0.85fr] gap-10 items-center py-16 lg:py-24 min-h-[34rem] transition-opacity duration-700 ${
                active ? 'opacity-100 hs-active' : 'opacity-0 pointer-events-none'
              }`}
            >
              {/* Copy */}
              <div className="space-y-6">
                <span className="hs-item inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-green-300" style={{ ['--d' as any]: '0ms' }}>
                  <span className="h-px w-8 bg-green-300" /> {s.eyebrow}
                </span>
                <h1 className="hs-item text-[clamp(2rem,4.6vw,3.6rem)] font-black leading-[1.08] tracking-tight" style={{ ['--d' as any]: '120ms' }}>
                  {s.title}{' '}
                  <span className="block text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-amber-200">
                    {s.accent}
                  </span>
                </h1>
                <p className="hs-item text-base sm:text-lg text-slate-200 max-w-xl leading-relaxed" style={{ ['--d' as any]: '240ms' }}>
                  {s.body}
                </p>
                <div className="hs-item flex flex-wrap gap-4 pt-1" style={{ ['--d' as any]: '360ms' }}>
                  <Link href={s.cta.href} className="btn-green !px-7 !py-3.5 shadow-lg shadow-black/30">
                    {s.cta.label} <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link href={s.secondary.href} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[0.625rem] border-2 border-white/40 text-white font-bold text-sm hover:bg-white/10 hover:border-white transition-colors">
                    {s.secondary.label}
                  </Link>
                </div>
              </div>

              {/* Visual */}
              <div className="hs-item hidden lg:flex justify-center" style={{ ['--d' as any]: '200ms' }} aria-hidden="true">
                <div className="relative h-[22rem] w-[22rem]">
                  <div className="hs-orbit absolute inset-0 rounded-full border border-dashed border-white/25" />
                  <div className="hs-orbit hs-orbit-rev absolute inset-10 rounded-full border border-white/15" />
                  {/* orbiting chips */}
                  {s.chips.slice(0, 4).map((c, ci) => (
                    <span
                      key={c}
                      className="hs-float absolute px-3 py-1.5 rounded-full bg-white/10 backdrop-blur border border-white/20 text-[11px] font-semibold text-white whitespace-nowrap"
                      style={{
                        top: ['2%', '38%', '82%', '58%'][ci],
                        left: ['52%', '-8%', '20%', '78%'][ci],
                        animationDelay: `${ci * 0.7}s`,
                        transform: 'translate(-50%, 0)',
                      }}
                    >
                      {c}
                    </span>
                  ))}
                  {/* core */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div
                      className="hs-pulse h-36 w-36 rounded-[2rem] flex items-center justify-center shadow-2xl border border-white/25 backdrop-blur"
                      style={{ background: `linear-gradient(135deg, ${s.glow}55, ${s.glow}15)` }}
                    >
                      <Icon className="h-16 w-16 text-white" strokeWidth={1.5} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pb-8">
        <div className="flex flex-wrap items-center gap-4">
          {/* Tabs with progress */}
          <div className="flex-1 min-w-[16rem] grid grid-cols-5 gap-2" role="tablist" aria-label="Choose slide">
            {SLIDES.map((s, i) => (
              <button
                key={s.key}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Show slide ${i + 1}: ${s.label}`}
                onClick={() => go(i)}
                className="group text-left"
              >
                <span className="block h-1 rounded-full bg-white/20 overflow-hidden">
                  <span
                    key={i === index ? `p-${index}` : `s-${i}`}
                    className={`block h-full bg-green-300 ${i === index && running ? 'hs-progress' : ''}`}
                    style={{
                      width: i < index || (i === index && !running) ? '100%' : i === index ? undefined : '0%',
                      opacity: i === index ? 1 : i < index ? 0.55 : 0,
                    }}
                  />
                </span>
                <span className={`hidden sm:block mt-2 text-[11px] font-semibold uppercase tracking-wider transition-colors ${i === index ? 'text-white' : 'text-white/60 group-hover:text-white'}`}>
                  {s.label}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
              className="h-10 w-10 rounded-full border border-white/30 hover:bg-white/10 flex items-center justify-center transition-colors">
              {playing && !reduced ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide"
              className="h-10 w-10 rounded-full border border-white/30 hover:bg-white/10 flex items-center justify-center transition-colors">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Next slide"
              className="h-10 w-10 rounded-full bg-white text-[#023C6C] hover:bg-green-100 flex items-center justify-center transition-colors">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
