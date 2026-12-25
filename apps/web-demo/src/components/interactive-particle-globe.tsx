'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import {
  Calculator, Receipt, Shield, Building2, Rocket, Scale,
  BookOpen, FileCheck2, TrendingUp, ArrowRight, Eye
} from 'lucide-react';

export interface ServiceParticle {
  id: string;
  slug: string;
  name: string;
  shortLabel: string;
  category: string;
  icon: React.ElementType;
  lat: number;   // -90 to +90 degrees
  lon: number;   // 0 to 360 degrees
  shortText: string;
  statutoryPills: string[];
  accentColor: string;
}

const SERVICE_PARTICLES: ServiceParticle[] = [
  {
    id: 'tax',
    slug: 'income-tax-advisory',
    name: 'Income Tax & Scrutiny Defense',
    shortLabel: 'Income Tax',
    category: 'DIRECT TAXATION',
    icon: Calculator,
    lat: 22,
    lon: 15,
    shortText: 'Algorithmic 26AS/AIS reconciliation, high-value capital gains planning & Section 148 faceless defense.',
    statutoryPills: ['Sec 148 Shield', '100% AIS Match'],
    accentColor: '#00296b',
  },
  {
    id: 'gst',
    slug: 'gst-compliance',
    name: 'Multi-State GST Compliance',
    shortLabel: 'GST Filing',
    category: 'INDIRECT TAX PRACTICE',
    icon: Receipt,
    lat: -16,
    lon: 60,
    shortText: 'Monthly GSTR-1 & 3B filings, automated vendor matching, and Rule 37A ITC protection.',
    statutoryPills: ['Rule 37A ITC', 'GSTR-9/9C Audit'],
    accentColor: '#003f88',
  },
  {
    id: 'audit',
    slug: 'audit-assurance',
    name: 'Statutory & Tax Audit',
    shortLabel: 'Statutory Audit',
    category: 'STATUTORY ASSURANCE',
    icon: Shield,
    lat: 36,
    lon: 110,
    shortText: 'Independent true-and-fair opinions under Companies Act 2013 and Section 44AB tax audits.',
    statutoryPills: ['Statutory Rigor', 'CARO 2020'],
    accentColor: '#00509d',
  },
  {
    id: 'incorporation',
    slug: 'company-incorporation',
    name: 'SPICe+ MCA Incorporation',
    shortLabel: 'MCA Setup',
    category: 'CORPORATE SETUP',
    icon: Building2,
    lat: -28,
    lon: 160,
    shortText: 'Fast-track Private Limited & LLP setup, custom MOA/AOA charter drafting, and INC-20A certificate.',
    statutoryPills: ['SPICe+ MCA', 'INC-20A Ready'],
    accentColor: '#00296b',
  },
  {
    id: 'startup',
    slug: 'startup-sme-support',
    name: 'Startup Support & 80-IAC',
    shortLabel: 'Startup & CFO',
    category: 'STARTUP & CFO',
    icon: Rocket,
    lat: 10,
    lon: 205,
    shortText: 'DPIIT recognition, Section 80-IAC 3-year tax holiday filings, and fractional Virtual CFO.',
    statutoryPills: ['80-IAC Tax Holiday', 'Virtual CFO'],
    accentColor: '#93c5fd',
  },
  {
    id: 'roc',
    slug: 'roc-compliance',
    name: 'Corporate Secretarial & ROC',
    shortLabel: 'ROC Secretarial',
    category: 'SECRETARIAL LAW',
    icon: Scale,
    lat: -22,
    lon: 250,
    shortText: 'Annual AOC-4, MGT-7 filings, DIR-3 KYC, and AGM governance led by CS Kavita Parmar.',
    statutoryPills: ['Ex-PSU Head CS', 'AOC-4 & MGT-7'],
    accentColor: '#003f88',
  },
  {
    id: 'accounting',
    slug: 'accounting-bookkeeping',
    name: 'Double-Entry Accounting & MIS',
    shortLabel: 'Accounting & MIS',
    category: 'FINANCIAL MANAGEMENT',
    icon: BookOpen,
    lat: 40,
    lon: 295,
    shortText: 'Ind AS compliant bookkeeping, bank reconciliations, and monthly executive MIS reporting.',
    statutoryPills: ['Ind AS Compliant', 'Monthly MIS'],
    accentColor: '#00296b',
  },
  {
    id: 'payroll',
    slug: 'payroll-tds-compliance',
    name: 'Executive Payroll & TDS Hub',
    shortLabel: 'Payroll & TDS',
    category: 'REGULATORY COMPLIANCE',
    icon: FileCheck2,
    lat: -12,
    lon: 340,
    shortText: 'Quarterly Form 24Q/26Q TDS returns, timely Form 16 generation, and PF/ESI regulatory sync.',
    statutoryPills: ['Form 24Q/26Q', 'Form 16 Issued'],
    accentColor: '#00509d',
  },
  {
    id: 'advisory',
    slug: 'financial-advisory',
    name: 'Valuations & Due Diligence',
    shortLabel: 'Valuations',
    category: 'STRATEGIC FINANCE',
    icon: TrendingUp,
    lat: 4,
    lon: 80,
    shortText: 'DCF and NAV business valuations, M&A due diligence, and project CMA data for bank credit.',
    statutoryPills: ['DCF Valuations', 'M&A Due Diligence'],
    accentColor: '#00296b',
  },
];

// 64 Uniformly distributed spherical background constellation particles with enlarged radii
const DENSE_PARTICLES = Array.from({ length: 64 }, (_, i) => {
  const phi = Math.acos(1 - (2 * (i + 0.5)) / 64);
  const theta = Math.PI * (1 + 5 ** 0.5) * i;
  const lat = 90 - (phi * 180) / Math.PI;
  const lon = ((theta * 180) / Math.PI) % 360;
  const size = i % 4 === 0 ? 3.6 : i % 2 === 0 ? 2.8 : 2.0;
  return { id: `dp-${i}`, lat, lon, size };
});

// Large Globe sphere constants with expanded radius and center
const GLOBE_CX = 320;
const GLOBE_CY = 270;
const GLOBE_R = 225;
const TILT_RAD = (-18 * Math.PI) / 180; // axial tilt
const r2 = (n: number) => Math.round(n * 100) / 100;

export function InteractiveParticleGlobe({ compact = false }: { compact?: boolean } = {}) {
  const [rotation, setRotation] = useState(0);
  // Show only on hover: null by default
  const [hoveredParticleId, setHoveredParticleId] = useState<string | null>(null);
  const [isHoveringGlobe, setIsHoveringGlobe] = useState(false);
  const animRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  // Rotation animation loop: slows down significantly on hover
  useEffect(() => {
    const animate = (time: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = time;
      const delta = time - lastTimeRef.current;
      lastTimeRef.current = time;

      // Slower rotation on hover so user has time to view
      const speed = isHoveringGlobe ? 0.00003 : 0.00045;
      setRotation((prev) => (prev + delta * speed) % (2 * Math.PI));

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isHoveringGlobe]);

  // Compute 3D projected coordinates for dense background particles
  const projectedDenseParticles = useMemo(() => {
    return DENSE_PARTICLES.map((particle) => {
      const latRad = (particle.lat * Math.PI) / 180;
      const lonRad = (particle.lon * Math.PI) / 180 + rotation;

      const x0 = GLOBE_R * Math.cos(latRad) * Math.sin(lonRad);
      const y0 = -GLOBE_R * Math.sin(latRad);
      const z0 = GLOBE_R * Math.cos(latRad) * Math.cos(lonRad);

      const x = x0;
      const y = y0 * Math.cos(TILT_RAD) - z0 * Math.sin(TILT_RAD);
      const z = y0 * Math.sin(TILT_RAD) + z0 * Math.cos(TILT_RAD);

      const depthScale = (z + GLOBE_R * 1.6) / (GLOBE_R * 2.6);
      const screenX = r2(GLOBE_CX + x * (0.86 + 0.14 * depthScale));
      const screenY = r2(GLOBE_CY + y * (0.86 + 0.14 * depthScale));
      const isFront = z > -GLOBE_R * 0.25;
      const opacity = r2(Math.max(0.12, Math.min(0.85, (z + GLOBE_R) / (2 * GLOBE_R))));

      return {
        ...particle,
        screenX,
        screenY,
        isFront,
        opacity,
      };
    });
  }, [rotation]);

  // Compute 3D projected coordinates for core interactive service particles
  const projectedServiceParticles = useMemo(() => {
    return SERVICE_PARTICLES.map((particle) => {
      const latRad = (particle.lat * Math.PI) / 180;
      const lonRad = (particle.lon * Math.PI) / 180 + rotation;

      const x0 = GLOBE_R * Math.cos(latRad) * Math.sin(lonRad);
      const y0 = -GLOBE_R * Math.sin(latRad);
      const z0 = GLOBE_R * Math.cos(latRad) * Math.cos(lonRad);

      const x = x0;
      const y = y0 * Math.cos(TILT_RAD) - z0 * Math.sin(TILT_RAD);
      const z = y0 * Math.sin(TILT_RAD) + z0 * Math.cos(TILT_RAD);

      const depthScale = (z + GLOBE_R * 1.6) / (GLOBE_R * 2.6);
      const screenX = r2(GLOBE_CX + x * (0.86 + 0.14 * depthScale));
      const screenY = r2(GLOBE_CY + y * (0.86 + 0.14 * depthScale));
      const isFront = z > -GLOBE_R * 0.25;
      const opacity = r2(Math.max(0.2, Math.min(1, (z + GLOBE_R) / (2 * GLOBE_R))));

      return {
        ...particle,
        screenX,
        screenY,
        z,
        isFront,
        opacity,
        scale: depthScale,
      };
    });
  }, [rotation]);

  // Active particle is strictly the hovered particle
  const hoveredParticle = hoveredParticleId
    ? SERVICE_PARTICLES.find((p) => p.id === hoveredParticleId)
    : null;

  const hoveredProjected = hoveredParticleId
    ? projectedServiceParticles.find((p) => p.id === hoveredParticleId)
    : null;

  const ActiveIcon = hoveredParticle?.icon || Calculator;

  // Lightweight tooltip positioning anchored to the hovered particle
  const tooltipStyle = useMemo(() => {
    if (!hoveredProjected) return { display: 'none' };

    const pctX = (hoveredProjected.screenX / 640) * 100;
    const pctY = (hoveredProjected.screenY / 540) * 100;

    const isLower = pctY > 38;
    const isRight = pctX > 52;

    return {
      left: `${pctX}%`,
      top: `${pctY}%`,
      transform: isLower
        ? `translate(${isRight ? '-82%' : '-18%'}, -108%)`
        : `translate(${isRight ? '-82%' : '-18%'}, 14%)`,
    };
  }, [hoveredProjected]);

  return (
    <div
      className={`relative w-full mx-auto flex flex-col items-center justify-center select-none ${
        compact ? 'max-w-[28rem] lg:max-w-[33rem] xl:max-w-[36rem]' : 'max-w-[34rem] lg:max-w-[38rem] xl:max-w-[42rem]'
      }`}
      onMouseEnter={() => setIsHoveringGlobe(true)}
      onMouseLeave={() => {
        setIsHoveringGlobe(false);
        setHoveredParticleId(null);
      }}
    >
      {/* ── Soft Ethereal Radial Light Gradient Behind Globe ── */}
      <div
        className="absolute inset-2 rounded-full bg-[radial-gradient(circle_at_center,rgba(0,63,136,0.08)_0%,rgba(147,197,253,0.06)_45%,transparent_72%)] dark:bg-[radial-gradient(circle_at_center,rgba(0,80,157,0.18)_0%,rgba(147,197,253,0.09)_45%,transparent_72%)] pointer-events-none"
        aria-hidden="true"
      />

      {/* ── Main Interactive Large & Dense SVG Sphere Stage ── */}
      <div className="relative w-full aspect-[640/540] flex items-center justify-center overflow-hidden">
        <svg
          viewBox="0 0 640 540"
          className="w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          suppressHydrationWarning
        >
          <defs>
            {/* Ambient Atmosphere Glow */}
            <radialGradient id="globeAtmosphereLarge" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#003f88" stopOpacity="0.12" />
              <stop offset="55%" stopColor="#93c5fd" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#00296b" stopOpacity="0" />
            </radialGradient>

            {/* Glowing particle filter */}
            <filter id="activeBeaconGlow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="nodeSoftGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="2.8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* ── Luminous Ambient Sphere Core ── */}
          <circle
            cx={GLOBE_CX}
            cy={GLOBE_CY}
            r={GLOBE_R * 1.15}
            fill="url(#globeAtmosphereLarge)"
          />

          {/* Outer Boundary Lined Ring */}
          <circle
            cx={GLOBE_CX}
            cy={GLOBE_CY}
            r={GLOBE_R}
            stroke="currentColor"
            className="text-[#003f88] dark:text-[#93c5fd]"
            strokeWidth="1.5"
            strokeOpacity="0.2"
          />

          {/* Outer Revolving Orbit Track */}
          <g className="anim-globe-spin origin-[320px_270px]">
            <circle
              cx={GLOBE_CX}
              cy={GLOBE_CY}
              r={GLOBE_R + 28}
              stroke="#93c5fd"
              strokeWidth="1.2"
              strokeOpacity="0.22"
              strokeDasharray="4 8"
            />
            {/* Orbiting Satellites with larger radii */}
            <circle cx={GLOBE_CX + GLOBE_R + 28} cy={GLOBE_CY} r="4.5" fill="#93c5fd" fillOpacity="0.85" filter="url(#nodeSoftGlow)" />
            <circle cx={GLOBE_CX - GLOBE_R - 28} cy={GLOBE_CY} r="4" fill="#00509d" fillOpacity="0.8" />
            <circle cx={GLOBE_CX} cy={GLOBE_CY - GLOBE_R - 28} r="3.5" fill="#003f88" fillOpacity="0.75" />
            <circle cx={GLOBE_CX} cy={GLOBE_CY + GLOBE_R + 28} r="3.5" fill="#93c5fd" fillOpacity="0.7" />
          </g>

          {/* ── Tilted Spherical Coordinate Latitude Rings ── */}
          <g transform={`rotate(-18 ${GLOBE_CX} ${GLOBE_CY})`}>
            {/* Equator */}
            <ellipse
              cx={GLOBE_CX}
              cy={GLOBE_CY}
              rx={GLOBE_R}
              ry={GLOBE_R * 0.35}
              stroke="currentColor"
              className="text-[#003f88] dark:text-[#93c5fd]"
              strokeWidth="1.4"
              strokeOpacity="0.25"
            />
            {/* Latitude +30° */}
            <ellipse
              cx={GLOBE_CX}
              cy={GLOBE_CY - GLOBE_R * 0.48}
              rx={GLOBE_R * 0.88}
              ry={GLOBE_R * 0.28}
              stroke="currentColor"
              className="text-[#00296b] dark:text-[#60a5fa]"
              strokeWidth="1.1"
              strokeOpacity="0.18"
              strokeDasharray="3 6"
            />
            {/* Latitude -30° */}
            <ellipse
              cx={GLOBE_CX}
              cy={GLOBE_CY + GLOBE_R * 0.48}
              rx={GLOBE_R * 0.88}
              ry={GLOBE_R * 0.28}
              stroke="currentColor"
              className="text-[#00296b] dark:text-[#60a5fa]"
              strokeWidth="1.1"
              strokeOpacity="0.18"
              strokeDasharray="3 6"
            />
            {/* Latitude +60° */}
            <ellipse
              cx={GLOBE_CX}
              cy={GLOBE_CY - GLOBE_R * 0.78}
              rx={GLOBE_R * 0.62}
              ry={GLOBE_R * 0.20}
              stroke="currentColor"
              className="text-[#003f88] dark:text-[#93c5fd]"
              strokeWidth="0.9"
              strokeOpacity="0.16"
              strokeDasharray="2 7"
            />
            {/* Latitude -60° */}
            <ellipse
              cx={GLOBE_CX}
              cy={GLOBE_CY + GLOBE_R * 0.78}
              rx={GLOBE_R * 0.62}
              ry={GLOBE_R * 0.20}
              stroke="currentColor"
              className="text-[#003f88] dark:text-[#93c5fd]"
              strokeWidth="0.9"
              strokeOpacity="0.16"
              strokeDasharray="2 7"
            />
          </g>

          {/* ── Rotating Longitude Meridians ── */}
          {[0, 30, 60, 90, 120, 150].map((angleDeg) => {
            const rad = (angleDeg * Math.PI) / 180 + rotation;
            const rx = r2(Math.abs(GLOBE_R * Math.cos(rad)));
            const isFlipped = Math.cos(rad) < 0;
            return (
              <ellipse
                key={angleDeg}
                cx={GLOBE_CX}
                cy={GLOBE_CY}
                rx={Math.max(1, rx)}
                ry={GLOBE_R}
                transform={`rotate(-18 ${GLOBE_CX} ${GLOBE_CY})`}
                stroke={isFlipped ? '#00296b' : '#003f88'}
                strokeWidth={isFlipped ? '0.8' : '1.1'}
                strokeOpacity={isFlipped ? '0.08' : '0.18'}
                strokeDasharray={isFlipped ? '2 6' : undefined}
              />
            );
          })}

          {/* ── Dense Background Micro-Particles (Enlarged for Rich Definition) ── */}
          {projectedDenseParticles.map((dp) => (
            <circle
              key={dp.id}
              cx={dp.screenX}
              cy={dp.screenY}
              r={dp.size}
              fill={dp.isFront ? '#003f88' : '#00296b'}
              fillOpacity={r2(dp.opacity * (dp.isFront ? 0.7 : 0.28))}
            />
          ))}

          {/* ── Back Hemisphere Service Particles (Subtly Enlarged) ── */}
          {projectedServiceParticles
            .filter((p) => !p.isFront)
            .map((p) => (
              <g key={`back-${p.id}`} opacity={p.opacity * 0.75}>
                <circle cx={p.screenX} cy={p.screenY} r="4.5" fill="currentColor" className="text-[#003f88] dark:text-[#93c5fd]" fillOpacity="0.45" />
                <circle cx={p.screenX} cy={p.screenY} r="8.5" stroke="currentColor" className="text-[#003f88] dark:text-[#93c5fd]" strokeWidth="0.9" strokeOpacity="0.25" strokeDasharray="2 4" />
              </g>
            ))}

          {/* ── Front Hemisphere Interactive Service Particles (Prominent Size & Readable Names) ── */}
          {projectedServiceParticles
            .filter((p) => p.isFront)
            .map((p) => {
              const isHovered = p.id === hoveredParticleId;
              // Substantially enlarged particle beacons
              const radius = isHovered ? 13 : 9;

              return (
                <g
                  key={`front-${p.id}`}
                  className="cursor-pointer transition-all duration-200"
                  onMouseEnter={() => setHoveredParticleId(p.id)}
                  onMouseLeave={() => setHoveredParticleId(null)}
                >
                  {/* Outer Pulsating Beacon Waves on Hover */}
                  {isHovered && (
                    <>
                      <circle
                        cx={p.screenX}
                        cy={p.screenY}
                        r={radius + 14}
                        fill="none"
                        stroke="#93c5fd"
                        strokeWidth="1.5"
                        strokeOpacity="0.75"
                        className="animate-ping origin-center"
                      />
                      <circle
                        cx={p.screenX}
                        cy={p.screenY}
                        r={radius + 7}
                        fill="#93c5fd"
                        fillOpacity="0.28"
                      />
                    </>
                  )}

                  {/* Node Glow Halo */}
                  <circle
                    cx={p.screenX}
                    cy={p.screenY}
                    r={radius + 4.5}
                    fill={isHovered ? '#003f88' : '#00296b'}
                    fillOpacity={isHovered ? 0.45 : 0.22}
                    filter="url(#nodeSoftGlow)"
                  />

                  {/* Core Particle Beacon */}
                  <circle
                    cx={p.screenX}
                    cy={p.screenY}
                    r={radius}
                    fill={isHovered ? '#003f88' : '#00296b'}
                    stroke="#FFFFFF"
                    strokeWidth={isHovered ? 3 : 2}
                    filter={isHovered ? 'url(#activeBeaconGlow)' : undefined}
                  />

                  {/* Center Dot Indicator */}
                  <circle
                    cx={p.screenX}
                    cy={p.screenY}
                    r={isHovered ? 5 : 3.5}
                    fill="#93c5fd"
                  />

                  {/* Particle Name: Clean Typography without Outer Glow or Outline */}
                  <text
                    x={p.screenX + (p.screenX > GLOBE_CX ? 18 : -18)}
                    y={p.screenY + 4}
                    textAnchor={p.screenX > GLOBE_CX ? 'start' : 'end'}
                    fill="currentColor"
                    fontSize={isHovered ? '13' : '11.5'}
                    fontWeight={isHovered ? '700' : '600'}
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    className={`pointer-events-none select-none transition-colors duration-200 ${
                      isHovered
                        ? 'text-[#00509d] dark:text-[#93c5fd]'
                        : 'text-[#00296b] dark:text-slate-200'
                    }`}
                  >
                    {p.shortLabel}
                  </text>
                </g>
              );
            })}
        </svg>

        {/* ── LIGHTWEIGHT, SLEEK DESIGN TOOLTIP (SHOWS ONLY ON HOVER) ── */}
        {hoveredParticle && hoveredProjected && (
          <div
            className="absolute z-30 transition-all duration-200 pointer-events-auto"
            style={tooltipStyle}
            onMouseEnter={() => setHoveredParticleId(hoveredParticle.id)}
            onMouseLeave={() => setHoveredParticleId(null)}
          >
            <div className="relative bg-white/95 dark:bg-[#15171c]/95 backdrop-blur-xl border border-blue-100/80 dark:border-white/10 shadow-xl dark:shadow-[0_16px_40px_rgba(0,0,0,0.6)] rounded-xl p-3 sm:p-3.5 w-64 max-w-[calc(100vw-2rem)] sm:w-72">
              {/* Subtle top ambient highlight */}
              <div className="absolute top-0 left-3 right-3 h-[1px] bg-gradient-to-r from-transparent via-[#003f88]/40 dark:via-[#93c5fd]/40 to-transparent" />

              {/* Header with Icon & Category */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[9.5px] font-semibold tracking-wider uppercase text-[#003f88] dark:text-[#93c5fd]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] animate-pulse" />
                    {hoveredParticle.category}
                  </span>
                  <h3 className="text-xs sm:text-[13px] font-bold text-[#00296b] dark:text-white leading-snug mt-0.5 font-display">
                    {hoveredParticle.name}
                  </h3>
                </div>
                <div className="p-1.5 rounded-lg bg-[#E8EFF7] dark:bg-[#1a1d24] text-[#00296b] dark:text-[#93c5fd] shrink-0 border border-blue-100/50 dark:border-white/10">
                  <ActiveIcon className="h-3.5 w-3.5" />
                </div>
              </div>

              {/* Lightweight Description */}
              <p className="text-[11px] text-gray-600 dark:text-slate-300 font-normal leading-relaxed mt-1.5">
                {hoveredParticle.shortText}
              </p>

              {/* Minimalist Micro Chips & Explore Link */}
              <div className="mt-2.5 pt-2 border-t border-gray-100 dark:border-white/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {hoveredParticle.statutoryPills.map((pill, idx) => (
                    <span
                      key={idx}
                      className="text-[9.5px] font-medium text-[#00296b] dark:text-slate-200 bg-[#E8EFF7] dark:bg-[#1a1d24] border border-[#003f88]/15 dark:border-white/10 px-1.5 py-0.5 rounded"
                    >
                      {pill}
                    </span>
                  ))}
                </div>

                <Link
                  href={`/services/${hoveredParticle.slug}`}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#00296b] dark:text-[#93c5fd] hover:text-[#003f88] dark:hover:text-[#60a5fa] transition-colors shrink-0"
                >
                  Explore <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Floating Instruction Hint Badge at Bottom */}
        <div className={`absolute left-1/2 -translate-x-1/2 bg-white/90 dark:bg-[#15171c]/90 backdrop-blur-md px-3 sm:px-3.5 py-1 rounded-full border border-[#00296b]/12 dark:border-white/10 shadow-xs flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] font-medium text-[#00296b] dark:text-slate-200 pointer-events-none z-10 whitespace-nowrap max-w-[calc(100%-1rem)] ${compact ? 'bottom-1' : 'bottom-4'}`}>
          <Eye className="h-3 w-3 text-[#003f88] dark:text-[#93c5fd] animate-pulse shrink-0" />
          <span className="hidden sm:inline">Hover particles to inspect all 9 services</span>
          <span className="sm:hidden truncate">Tap nodes to explore services</span>
        </div>
      </div>
    </div>
  );
}
