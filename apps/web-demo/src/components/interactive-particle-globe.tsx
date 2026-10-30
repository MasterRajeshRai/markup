'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  Calculator, Receipt, Shield, Building2, Rocket, Scale,
  BookOpen, FileCheck2, TrendingUp, ArrowRight, CheckCircle2,
  Sparkles, Globe2, Eye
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
    lat: 25,
    lon: 20,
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
    lat: -18,
    lon: 75,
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
    lat: 38,
    lon: 130,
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
    lat: -30,
    lon: 175,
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
    lat: 12,
    lon: 220,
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
    lon: 265,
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
    lat: 42,
    lon: 310,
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
    lat: -10,
    lon: 350,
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
    lat: 5,
    lon: 95,
    shortText: 'DCF and NAV business valuations, M&A financial due diligence, project CMA data for bank credit lines, and working capital optimization.',
    statutoryPills: ['DCF Valuations', 'M&A Due Diligence', 'Bank CMA Data'],
    accentColor: '#3a0ca3',
  },
];

// Globe sphere constants
const GLOBE_CX = 260;
const GLOBE_CY = 240;
const GLOBE_R = 175;
const TILT_RAD = (-18 * Math.PI) / 180; // axial tilt

export function InteractiveParticleGlobe() {
  const [rotation, setRotation] = useState(0);
  const [activeParticleId, setActiveParticleId] = useState<string | null>('tax');
  const [isHovering, setIsHovering] = useState(false);
  const animRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  // Smooth rotation animation loop
  useEffect(() => {
    const animate = (time: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = time;
      const delta = time - lastTimeRef.current;
      lastTimeRef.current = time;

      // Rotate slower when user is hovering any particle
      const speed = isHovering ? 0.00015 : 0.0006;
      setRotation((prev) => (prev + delta * speed) % (2 * Math.PI));

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isHovering]);

  // Compute 3D projected coordinates for all service particles
  const projectedParticles = SERVICE_PARTICLES.map((particle) => {
    const latRad = (particle.lat * Math.PI) / 180;
    const lonRad = (particle.lon * Math.PI) / 180 + rotation;

    // 3D Spherical coordinates
    const x0 = GLOBE_R * Math.cos(latRad) * Math.sin(lonRad);
    const y0 = -GLOBE_R * Math.sin(latRad);
    const z0 = GLOBE_R * Math.cos(latRad) * Math.cos(lonRad);

    // Apply earth-style axial tilt
    const x = x0;
    const y = y0 * Math.cos(TILT_RAD) - z0 * Math.sin(TILT_RAD);
    const z = y0 * Math.sin(TILT_RAD) + z0 * Math.cos(TILT_RAD);

    // Perspective depth projection
    const depthScale = (z + GLOBE_R * 1.6) / (GLOBE_R * 2.6);
    const screenX = GLOBE_CX + x * (0.85 + 0.15 * depthScale);
    const screenY = GLOBE_CY + y * (0.85 + 0.15 * depthScale);
    const isFront = z > -GLOBE_R * 0.25;
    const opacity = Math.max(0.18, Math.min(1, (z + GLOBE_R) / (2 * GLOBE_R)));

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

  const activeService = SERVICE_PARTICLES.find((p) => p.id === activeParticleId) || SERVICE_PARTICLES[0];
  const ActiveIcon = activeService.icon;

  return (
    <div className="relative w-full max-w-[34rem] lg:max-w-[38rem] xl:max-w-[43rem] flex flex-col items-center">
      {/* ── Main Interactive SVG Sphere Stage ── */}
      <div
        className="relative w-full aspect-[540/460] select-none"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <svg
          viewBox="0 0 520 460"
          className="w-full h-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Ambient Atmosphere Glow */}
            <radialGradient id="globeAtmosphere2" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#3f37c9" stopOpacity="0.10" />
              <stop offset="60%" stopColor="#4cc9f0" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#3a0ca3" stopOpacity="0" />
            </radialGradient>

            {/* Glowing particle filter */}
            <filter id="activeParticleGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="nodeGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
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
            fill="url(#globeAtmosphere2)"
          />

          {/* Outer Boundary Lined Ring */}
          <circle
            cx={GLOBE_CX}
            cy={GLOBE_CY}
            r={GLOBE_R}
            stroke="#3a0ca3"
            strokeWidth="1.5"
            strokeOpacity="0.16"
          />

          {/* Outer Revolving Orbit Ring */}
          <g className="anim-globe-spin origin-[260px_240px]">
            <circle
              cx={GLOBE_CX}
              cy={GLOBE_CY}
              r={GLOBE_R + 24}
              stroke="#4cc9f0"
              strokeWidth="1.2"
              strokeOpacity="0.18"
              strokeDasharray="4 8"
            />
            {/* Satellite Dots */}
            <circle cx={GLOBE_CX + GLOBE_R + 24} cy={GLOBE_CY} r="3" fill="#4cc9f0" fillOpacity="0.8" />
            <circle cx={GLOBE_CX - GLOBE_R - 24} cy={GLOBE_CY} r="3" fill="#3f37c9" fillOpacity="0.7" />
          </g>

          {/* ── Tilted Spherical Coordinate Latitude Rings ── */}
          <g transform={`rotate(-18 ${GLOBE_CX} ${GLOBE_CY})`}>
            {/* Equator */}
            <ellipse
              cx={GLOBE_CX}
              cy={GLOBE_CY}
              rx={GLOBE_R}
              ry={GLOBE_R * 0.34}
              stroke="#3f37c9"
              strokeWidth="1.3"
              strokeOpacity="0.18"
            />
            {/* +35° Latitude North */}
            <ellipse
              cx={GLOBE_CX}
              cy={GLOBE_CY - GLOBE_R * 0.48}
              rx={GLOBE_R * 0.86}
              ry={GLOBE_R * 0.28}
              stroke="#3a0ca3"
              strokeWidth="1"
              strokeOpacity="0.14"
              strokeDasharray="3 5"
            />
            {/* -35° Latitude South */}
            <ellipse
              cx={GLOBE_CX}
              cy={GLOBE_CY + GLOBE_R * 0.48}
              rx={GLOBE_R * 0.86}
              ry={GLOBE_R * 0.28}
              stroke="#3a0ca3"
              strokeWidth="1"
              strokeOpacity="0.14"
              strokeDasharray="3 5"
            />
          </g>

          {/* ── Rotating Meridians (Longitude lines projected with rotation) ── */}
          {[0, 45, 90, 135].map((angleDeg) => {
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
                strokeOpacity={isFlipped ? '0.08' : '0.16'}
                strokeDasharray={isFlipped ? '2 6' : undefined}
              />
            );
          })}

          {/* ── Back Hemisphere Particles (Depth layer) ── */}
          {projectedParticles
            .filter((p) => !p.isFront)
            .map((p) => (
              <g key={`back-${p.id}`} opacity={p.opacity * 0.75}>
                <circle cx={p.screenX} cy={p.screenY} r="3" fill="#3f37c9" fillOpacity="0.4" />
                <circle cx={p.screenX} cy={p.screenY} r="6" stroke="#3f37c9" strokeWidth="0.8" strokeOpacity="0.2" />
              </g>
            ))}

          {/* ── Front Hemisphere Interactive Service Particles ── */}
          {projectedParticles
            .filter((p) => p.isFront)
            .map((p) => {
              const isSelected = p.id === activeParticleId;
              const radius = isSelected ? 8 : 5.5;

              return (
                <g
                  key={`front-${p.id}`}
                  className="cursor-pointer transition-all duration-200"
                  onMouseEnter={() => {
                    setActiveParticleId(p.id);
                    setIsHovering(true);
                  }}
                  onClick={() => setActiveParticleId(p.id)}
                >
                  {/* Outer pulsating radar ring on active/hovered particle */}
                  {isSelected && (
                    <>
                      <circle
                        cx={p.screenX}
                        cy={p.screenY}
                        r={radius + 9}
                        fill="none"
                        stroke="#4cc9f0"
                        strokeWidth="1.5"
                        strokeOpacity="0.6"
                        className="animate-ping origin-center"
                      />
                      <circle
                        cx={p.screenX}
                        cy={p.screenY}
                        r={radius + 5}
                        fill="#4cc9f0"
                        fillOpacity="0.2"
                      />
                    </>
                  )}

                  {/* Node Glowing Halo */}
                  <circle
                    cx={p.screenX}
                    cy={p.screenY}
                    r={radius + 3}
                    fill={isSelected ? '#3f37c9' : '#3a0ca3'}
                    fillOpacity={isSelected ? 0.4 : 0.18}
                    filter="url(#nodeGlow)"
                  />

                  {/* Core Particle Beacon */}
                  <circle
                    cx={p.screenX}
                    cy={p.screenY}
                    r={radius}
                    fill={isSelected ? '#3f37c9' : '#3a0ca3'}
                    stroke="#FFFFFF"
                    strokeWidth={isSelected ? 2.5 : 1.5}
                    filter={isSelected ? 'url(#activeParticleGlow)' : undefined}
                  />

                  {/* Center Dot Indicator */}
                  <circle
                    cx={p.screenX}
                    cy={p.screenY}
                    r={isSelected ? 3.5 : 2}
                    fill="#4cc9f0"
                  />

                  {/* Subtle Text Label on the Particle */}
                  <text
                    x={p.screenX + (p.screenX > GLOBE_CX ? 14 : -14)}
                    y={p.screenY + 4}
                    textAnchor={p.screenX > GLOBE_CX ? 'start' : 'end'}
                    fill={isSelected ? '#1e1045' : '#4b5563'}
                    fontSize={isSelected ? '11.5' : '10'}
                    fontWeight={isSelected ? '700' : '500'}
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    className="pointer-events-none select-none transition-colors duration-200 drop-shadow-xs"
                  >
                    {p.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}
        </svg>

        {/* Hover Hint Pill at top of globe */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md px-3.5 py-1 rounded-full border border-purple-100 shadow-xs flex items-center gap-2 text-[11px] font-medium text-[#3a0ca3] pointer-events-none">
          <Eye className="h-3 w-3 text-[#3f37c9] animate-pulse" />
          <span>Hover particles to inspect practice areas</span>
        </div>
      </div>

      {/* ── Active Service Inspection Glassmorphic Card (Reveals On Particle Hover) ── */}
      <div className="w-full -mt-4 relative z-20 px-2 sm:px-4">
        <div className="bg-white/95 backdrop-blur-xl border-2 border-purple-100 shadow-xl shadow-[#3a0ca3]/10 rounded-2xl p-4 sm:p-5 transition-all duration-300">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-xl bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/15 shadow-2xs">
                <ActiveIcon className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold tracking-wider uppercase text-[#3f37c9] bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">
                  {activeService.category}
                </span>
                <h2 className="text-base sm:text-lg font-bold text-[#1e1045] leading-snug mt-0.5 font-display">
                  {activeService.name}
                </h2>
              </div>
            </div>

            <Link
              href={`/services/${activeService.slug}`}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-[#3a0ca3] hover:text-[#3f37c9] transition-colors shrink-0 bg-[#EDE9FE]/80 hover:bg-[#EDE9FE] px-3 py-1.5 rounded-lg border border-[#3f37c9]/20"
            >
              Explore Scope <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Authentic Document-grounded Description */}
          <p className="text-xs sm:text-sm text-gray-600 font-normal leading-relaxed mt-2.5">
            {activeService.shortText}
          </p>

          {/* Statutory Highlights Chips & Mobile Action */}
          <div className="mt-3 pt-2.5 border-t border-purple-100 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {activeService.statutoryPills.map((pill, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1e1045] bg-gray-50 border border-gray-200/80 px-2 py-0.5 rounded-md"
                >
                  <CheckCircle2 className="h-3 w-3 text-[#10B981]" />
                  {pill}
                </span>
              ))}
            </div>

            <Link
              href={`/services/${activeService.slug}`}
              className="sm:hidden inline-flex items-center gap-1 text-xs font-bold text-[#3a0ca3]"
            >
              Explore Scope <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Quick particle selector tags */}
        <div className="mt-3 flex items-center justify-center flex-wrap gap-1.5">
          {SERVICE_PARTICLES.slice(0, 6).map((sp) => (
            <button
              key={sp.id}
              type="button"
              onClick={() => setActiveParticleId(sp.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${
                activeParticleId === sp.id
                  ? 'bg-[#3a0ca3] text-white shadow-xs'
                  : 'bg-white/80 hover:bg-white text-gray-600 border border-purple-100 hover:border-purple-300'
              }`}
            >
              {sp.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}