'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import {
  Calculator, Receipt, Shield, Building2, Rocket, Scale,
  BookOpen, FileCheck2, TrendingUp, ArrowRight, CheckCircle2,
  Sparkles, Globe2, Eye, X
} from 'lucide-react';

export interface ServiceParticle {
  id: string;
  slug: string;
  name: string;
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
    name: 'Income Tax Advisory & Scrutiny Shield',
    category: 'DIRECT TAXATION',
    icon: Calculator,
    lat: 22,
    lon: 15,
    shortText: 'Algorithmic AIS & 26AS multi-point reconciliation, capital gains tax structuring, Section 148 faceless scrutiny defense, and AY 2026-27 regime selection.',
    statutoryPills: ['Sec 148 Defense', 'AIS Reconciled', 'Old vs New Regime'],
    accentColor: '#3a0ca3',
  },
  {
    id: 'gst',
    slug: 'gst-compliance',
    name: 'Multi-State GST Portal Hub & Audits',
    category: 'INDIRECT TAX PRACTICE',
    icon: Receipt,
    lat: -16,
    lon: 60,
    shortText: 'Multi-state monthly GSTR-1 & 3B filings, automated vendor invoice matching to eliminate ITC loss under Rule 37A, and GSTR-9/9C annual audits.',
    statutoryPills: ['Rule 37A ITC', 'GSTR-9 / 9C', 'Multi-State Hub'],
    accentColor: '#3f37c9',
  },
  {
    id: 'audit',
    slug: 'audit-assurance',
    name: 'Statutory Audits to Big-Four Standards',
    category: 'STATUTORY ASSURANCE',
    icon: Shield,
    lat: 36,
    lon: 110,
    shortText: 'Independent true-and-fair audit opinions under Companies Act 2013, Section 44AB tax audits, CARO 2020 reporting, and internal financial controls (IFC).',
    statutoryPills: ['Companies Act 2013', 'CARO 2020', 'Ex-PwC Rigor'],
    accentColor: '#4361ee',
  },
  {
    id: 'incorporation',
    slug: 'company-incorporation',
    name: 'Fast-Track SPICe+ MCA Incorporation',
    category: 'CORPORATE SETUP',
    icon: Building2,
    lat: -28,
    lon: 160,
    shortText: 'Private Limited, LLP, and OPC setup via MCA SPICe+, custom MOA/AOA charter drafting, PAN/TAN integration, and INC-20A certificate.',
    statutoryPills: ['SPICe+ MCA', 'MOA & AOA', 'INC-20A Ready'],
    accentColor: '#3a0ca3',
  },
  {
    id: 'startup',
    slug: 'startup-sme-support',
    name: 'Startup Scale, DPIIT & 80-IAC Tax Holiday',
    category: 'STARTUP & CFO',
    icon: Rocket,
    lat: 10,
    lon: 205,
    shortText: 'DPIIT recognition, 3-year Section 80-IAC 100% tax exemption applications, cap-table ESOP structuring, and fractional Virtual CFO advisory.',
    statutoryPills: ['Sec 80-IAC 3-Yr Exemption', 'DPIIT Approved', 'Virtual CFO'],
    accentColor: '#4cc9f0',
  },
  {
    id: 'roc',
    slug: 'roc-compliance',
    name: 'Corporate Secretarial & MCA Governance',
    category: 'SECRETARIAL LAW',
    icon: Scale,
    lat: -22,
    lon: 250,
    shortText: 'Annual AOC-4, MGT-7 filings, DIR-3 KYC, Board & AGM minutes drafting, and statutory register maintenance led by CS Kavita Parmar (Ex-PSU Head CS).',
    statutoryPills: ['Ex-PSU Head CS', 'AOC-4 & MGT-7', 'Zero Default'],
    accentColor: '#3f37c9',
  },
  {
    id: 'accounting',
    slug: 'accounting-bookkeeping',
    name: 'Disciplined Double-Entry Accounting & MIS',
    category: 'FINANCIAL MANAGEMENT',
    icon: BookOpen,
    lat: 40,
    lon: 295,
    shortText: 'Ind AS compliant ledgers, Tally Prime / Zoho Books management, bank reconciliations, and monthly executive MIS reporting packages.',
    statutoryPills: ['Ind AS Compliant', 'Monthly MIS Pack', 'Tally / Zoho'],
    accentColor: '#3a0ca3',
  },
  {
    id: 'payroll',
    slug: 'payroll-tds-compliance',
    name: 'Executive Payroll & TDS Return Filing',
    category: 'REGULATORY COMPLIANCE',
    icon: FileCheck2,
    lat: -12,
    lon: 340,
    shortText: 'Salary tax structuring, quarterly Form 24Q/26Q TDS returns, timely Form 16 generation, and PF/ESI compliance to eliminate penalties.',
    statutoryPills: ['Form 24Q / 26Q', 'Form 16 Issuance', 'PF & ESI Sync'],
    accentColor: '#4361ee',
  },
  {
    id: 'advisory',
    slug: 'financial-advisory',
    name: 'Business Valuations & Due Diligence',
    category: 'STRATEGIC FINANCE',
    icon: TrendingUp,
    lat: 4,
    lon: 80,
    shortText: 'DCF and NAV business valuations, M&A financial due diligence, project CMA data for bank credit lines, and working capital optimization.',
    statutoryPills: ['DCF Valuations', 'M&A Due Diligence', 'Bank CMA Data'],
    accentColor: '#3a0ca3',
  },
];

// 64 Uniformly distributed spherical background constellation particles (Fibonacci lattice)
const DENSE_PARTICLES = Array.from({ length: 64 }, (_, i) => {
  const phi = Math.acos(1 - (2 * (i + 0.5)) / 64);
  const theta = Math.PI * (1 + 5 ** 0.5) * i;
  const lat = 90 - (phi * 180) / Math.PI;
  const lon = ((theta * 180) / Math.PI) % 360;
  const size = i % 4 === 0 ? 2.4 : i % 2 === 0 ? 1.8 : 1.3;
  return { id: `dp-${i}`, lat, lon, size };
});

// Large Globe sphere constants
const GLOBE_CX = 300;
const GLOBE_CY = 260;
const GLOBE_R = 205;
const TILT_RAD = (-18 * Math.PI) / 180; // axial tilt

export function InteractiveParticleGlobe() {
  const [rotation, setRotation] = useState(0);
  const [hoveredParticleId, setHoveredParticleId] = useState<string | null>(null);
  const [pinnedParticleId, setPinnedParticleId] = useState<string | null>('tax');
  const [isHoveringGlobe, setIsHoveringGlobe] = useState(false);
  const animRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  // Active particle is hovered particle if present, otherwise pinned particle
  const activeParticleId = hoveredParticleId || pinnedParticleId;

  // Rotation animation loop: slows down significantly on hover
  useEffect(() => {
    const animate = (time: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = time;
      const delta = time - lastTimeRef.current;
      lastTimeRef.current = time;

      // Significantly slower on hover for comfortable examination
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
      const screenX = GLOBE_CX + x * (0.86 + 0.14 * depthScale);
      const screenY = GLOBE_CY + y * (0.86 + 0.14 * depthScale);
      const isFront = z > -GLOBE_R * 0.25;
      const opacity = Math.max(0.12, Math.min(0.85, (z + GLOBE_R) / (2 * GLOBE_R)));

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
      const screenX = GLOBE_CX + x * (0.86 + 0.14 * depthScale);
      const screenY = GLOBE_CY + y * (0.86 + 0.14 * depthScale);
      const isFront = z > -GLOBE_R * 0.25;
      const opacity = Math.max(0.2, Math.min(1, (z + GLOBE_R) / (2 * GLOBE_R)));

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

  const activeService = SERVICE_PARTICLES.find((p) => p.id === activeParticleId) || SERVICE_PARTICLES[0];
  const activeProjected = projectedServiceParticles.find((p) => p.id === activeParticleId);
  const ActiveIcon = activeService.icon;

  // Tooltip positioning anchored to the active particle
  const tooltipStyle = useMemo(() => {
    if (!activeProjected) {
      return { left: '50%', top: '48%', transform: 'translate(-50%, -50%)' };
    }

    const pctX = (activeProjected.screenX / 600) * 100;
    const pctY = (activeProjected.screenY / 520) * 100;

    // Position above particle if in lower 65% of globe, otherwise below
    const isLower = pctY > 40;
    const isRight = pctX > 50;

    return {
      left: `${pctX}%`,
      top: `${pctY}%`,
      transform: isLower
        ? `translate(${isRight ? '-80%' : '-20%'}, -112%)`
        : `translate(${isRight ? '-80%' : '-20%'}, 18%)`,
    };
  }, [activeProjected]);

  return (
    <div
      className="relative w-full max-w-[38rem] lg:max-w-[44rem] xl:max-w-[48rem] flex flex-col items-center select-none"
      onMouseEnter={() => setIsHoveringGlobe(true)}
      onMouseLeave={() => {
        setIsHoveringGlobe(false);
        setHoveredParticleId(null);
      }}
    >
      {/* ── Main Interactive Large & Dense SVG Sphere Stage ── */}
      <div className="relative w-full aspect-[600/520]">
        <svg
          viewBox="0 0 600 520"
          className="w-full h-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Ambient Atmosphere Glow */}
            <radialGradient id="globeAtmosphereLarge" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#3f37c9" stopOpacity="0.12" />
              <stop offset="55%" stopColor="#4cc9f0" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#3a0ca3" stopOpacity="0" />
            </radialGradient>

            {/* Glowing particle filter */}
            <filter id="activeBeaconGlow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="nodeSoftGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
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
            r={GLOBE_R * 1.16}
            fill="url(#globeAtmosphereLarge)"
          />

          {/* Outer Boundary Lined Ring */}
          <circle
            cx={GLOBE_CX}
            cy={GLOBE_CY}
            r={GLOBE_R}
            stroke="#3a0ca3"
            strokeWidth="1.5"
            strokeOpacity="0.18"
          />

          {/* Outer Revolving Orbit Track */}
          <g className="anim-globe-spin origin-[300px_260px]">
            <circle
              cx={GLOBE_CX}
              cy={GLOBE_CY}
              r={GLOBE_R + 28}
              stroke="#4cc9f0"
              strokeWidth="1.2"
              strokeOpacity="0.18"
              strokeDasharray="4 8"
            />
            {/* Orbiting Satellites */}
            <circle cx={GLOBE_CX + GLOBE_R + 28} cy={GLOBE_CY} r="3.5" fill="#4cc9f0" fillOpacity="0.85" filter="url(#nodeSoftGlow)" />
            <circle cx={GLOBE_CX - GLOBE_R - 28} cy={GLOBE_CY} r="3.5" fill="#3f37c9" fillOpacity="0.8" />
            <circle cx={GLOBE_CX} cy={GLOBE_CY - GLOBE_R - 28} r="3" fill="#3a0ca3" fillOpacity="0.75" />
            <circle cx={GLOBE_CX} cy={GLOBE_CY + GLOBE_R + 28} r="3" fill="#4cc9f0" fillOpacity="0.7" />
          </g>

          {/* ── Tilted Spherical Coordinate Latitude Rings ── */}
          <g transform={`rotate(-18 ${GLOBE_CX} ${GLOBE_CY})`}>
            {/* Equator */}
            <ellipse
              cx={GLOBE_CX}
              cy={GLOBE_CY}
              rx={GLOBE_R}
              ry={GLOBE_R * 0.35}
              stroke="#3f37c9"
              strokeWidth="1.4"
              strokeOpacity="0.22"
            />
            {/* Latitude +30° */}
            <ellipse
              cx={GLOBE_CX}
              cy={GLOBE_CY - GLOBE_R * 0.48}
              rx={GLOBE_R * 0.88}
              ry={GLOBE_R * 0.28}
              stroke="#3a0ca3"
              strokeWidth="1.1"
              strokeOpacity="0.16"
              strokeDasharray="3 6"
            />
            {/* Latitude -30° */}
            <ellipse
              cx={GLOBE_CX}
              cy={GLOBE_CY + GLOBE_R * 0.48}
              rx={GLOBE_R * 0.88}
              ry={GLOBE_R * 0.28}
              stroke="#3a0ca3"
              strokeWidth="1.1"
              strokeOpacity="0.16"
              strokeDasharray="3 6"
            />
            {/* Latitude +60° */}
            <ellipse
              cx={GLOBE_CX}
              cy={GLOBE_CY - GLOBE_R * 0.78}
              rx={GLOBE_R * 0.62}
              ry={GLOBE_R * 0.20}
              stroke="#3f37c9"
              strokeWidth="0.9"
              strokeOpacity="0.14"
              strokeDasharray="2 7"
            />
            {/* Latitude -60° */}
            <ellipse
              cx={GLOBE_CX}
              cy={GLOBE_CY + GLOBE_R * 0.78}
              rx={GLOBE_R * 0.62}
              ry={GLOBE_R * 0.20}
              stroke="#3f37c9"
              strokeWidth="0.9"
              strokeOpacity="0.14"
              strokeDasharray="2 7"
            />
          </g>

          {/* ── Rotating Longitude Meridians ── */}
          {[0, 30, 60, 90, 120, 150].map((angleDeg) => {
            const rad = (angleDeg * Math.PI) / 180 + rotation;
            const rx = Math.abs(GLOBE_R * Math.cos(rad));
            const isFlipped = Math.cos(rad) < 0;
            return (
              <ellipse
                key={angleDeg}
                cx={GLOBE_CX}
                cy={GLOBE_CY}
                rx={Math.max(1, rx)}
                ry={GLOBE_R}
                transform={`rotate(-18 ${GLOBE_CX} ${GLOBE_CY})`}
                stroke={isFlipped ? '#3a0ca3' : '#3f37c9'}
                strokeWidth={isFlipped ? '0.8' : '1.1'}
                strokeOpacity={isFlipped ? '0.08' : '0.18'}
                strokeDasharray={isFlipped ? '2 6' : undefined}
              />
            );
          })}

          {/* ── Dense Background Micro-Particles (Creates High Particle Density) ── */}
          {projectedDenseParticles.map((dp) => (
            <circle
              key={dp.id}
              cx={dp.screenX}
              cy={dp.screenY}
              r={dp.size}
              fill={dp.isFront ? '#3f37c9' : '#3a0ca3'}
              fillOpacity={dp.opacity * (dp.isFront ? 0.7 : 0.3)}
            />
          ))}

          {/* ── Back Hemisphere Service Particles ── */}
          {projectedServiceParticles
            .filter((p) => !p.isFront)
            .map((p) => (
              <g key={`back-${p.id}`} opacity={p.opacity * 0.75}>
                <circle cx={p.screenX} cy={p.screenY} r="3.5" fill="#3f37c9" fillOpacity="0.45" />
                <circle cx={p.screenX} cy={p.screenY} r="7" stroke="#3f37c9" strokeWidth="0.8" strokeOpacity="0.25" strokeDasharray="2 4" />
              </g>
            ))}

          {/* ── Front Hemisphere Interactive Service Particles ── */}
          {projectedServiceParticles
            .filter((p) => p.isFront)
            .map((p) => {
              const isSelected = p.id === activeParticleId;
              const radius = isSelected ? 9 : 6;

              return (
                <g
                  key={`front-${p.id}`}
                  className="cursor-pointer transition-all duration-200"
                  onMouseEnter={() => {
                    setHoveredParticleId(p.id);
                    setPinnedParticleId(p.id);
                  }}
                  onClick={() => {
                    setHoveredParticleId(p.id);
                    setPinnedParticleId(p.id);
                  }}
                >
                  {/* Outer Pulsating Beacon Wave */}
                  {isSelected && (
                    <>
                      <circle
                        cx={p.screenX}
                        cy={p.screenY}
                        r={radius + 12}
                        fill="none"
                        stroke="#4cc9f0"
                        strokeWidth="1.5"
                        strokeOpacity="0.65"
                        className="animate-ping origin-center"
                      />
                      <circle
                        cx={p.screenX}
                        cy={p.screenY}
                        r={radius + 6}
                        fill="#4cc9f0"
                        fillOpacity="0.25"
                      />
                    </>
                  )}

                  {/* Node Glow Halo */}
                  <circle
                    cx={p.screenX}
                    cy={p.screenY}
                    r={radius + 4}
                    fill={isSelected ? '#3f37c9' : '#3a0ca3'}
                    fillOpacity={isSelected ? 0.45 : 0.22}
                    filter="url(#nodeSoftGlow)"
                  />

                  {/* Core Particle Beacon */}
                  <circle
                    cx={p.screenX}
                    cy={p.screenY}
                    r={radius}
                    fill={isSelected ? '#3f37c9' : '#3a0ca3'}
                    stroke="#FFFFFF"
                    strokeWidth={isSelected ? 3 : 2}
                    filter={isSelected ? 'url(#activeBeaconGlow)' : undefined}
                  />

                  {/* Center Dot Indicator */}
                  <circle
                    cx={p.screenX}
                    cy={p.screenY}
                    r={isSelected ? 4 : 2.5}
                    fill="#4cc9f0"
                  />

                  {/* Particle Mini Title */}
                  <text
                    x={p.screenX + (p.screenX > GLOBE_CX ? 15 : -15)}
                    y={p.screenY + 4}
                    textAnchor={p.screenX > GLOBE_CX ? 'start' : 'end'}
                    fill={isSelected ? '#1e1045' : '#4b5563'}
                    fontSize={isSelected ? '12' : '10.5'}
                    fontWeight={isSelected ? '800' : '600'}
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    className="pointer-events-none select-none transition-colors duration-200 drop-shadow-xs"
                  >
                    {p.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}
        </svg>

        {/* ── AWESOME DESIGN TOOLTIP ANCHORED TO HOVERED/PINNED PARTICLE ── */}
        {activeProjected && (
          <div
            className="absolute z-30 transition-all duration-300 pointer-events-auto"
            style={tooltipStyle}
          >
            <div className="relative bg-white/95 backdrop-blur-2xl border-2 border-purple-200/90 shadow-[0_20px_50px_rgba(58,12,163,0.22)] rounded-2xl p-4 sm:p-5 w-72 sm:w-84 max-w-[92vw]">
              {/* Header with Icon, Category Tag & Direct Link */}
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-xl bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/20 shadow-2xs shrink-0">
                    <ActiveIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase text-[#3f37c9] bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] animate-pulse" />
                      {activeService.category}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-[#1e1045] leading-snug mt-0.5 font-display">
                      {activeService.name}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Authentic Document-Grounded Detailed Text */}
              <p className="text-xs text-gray-600 font-normal leading-relaxed mt-2.5">
                {activeService.shortText}
              </p>

              {/* Statutory Highlights Chips */}
              <div className="mt-3 pt-2.5 border-t border-purple-100/90 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeService.statutoryPills.map((pill, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#1e1045] bg-gray-50 border border-gray-200/80 px-2 py-0.5 rounded-md"
                    >
                      <CheckCircle2 className="h-3 w-3 text-[#10B981]" />
                      {pill}
                    </span>
                  ))}
                </div>

                <Link
                  href={`/services/${activeService.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#3a0ca3] hover:text-[#3f37c9] transition-colors bg-[#EDE9FE]/80 hover:bg-[#EDE9FE] px-2.5 py-1 rounded-lg border border-[#3f37c9]/20"
                >
                  Explore <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Floating Instruction Hint Badge */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md px-3.5 py-1 rounded-full border border-purple-100 shadow-xs flex items-center gap-2 text-[11px] font-medium text-[#3a0ca3] pointer-events-none z-10">
          <Eye className="h-3 w-3 text-[#3f37c9] animate-pulse" />
          <span>Hover particles to inspect practice areas</span>
        </div>
      </div>
    </div>
  );
}