import React from 'react';

/**
 * 12 bespoke transparent-background mini animated SVG visuals — one per sector
 * displayed in "Sectors We Specialize In" on /about.
 * Adapts automatically to Light & Dark modes via `.sv-canvas` CSS variables.
 */

function FinTechSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full block" aria-hidden="true">
      <path d="M8 19 L24 9 L40 19 Z" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-primary)' }} strokeWidth="1.8" strokeLinejoin="round" />
      {[15, 24, 33].map((x) => (
        <line key={x} x1={x} y1="21" x2={x} y2="34" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="2.4" strokeLinecap="round" className="svg-row-1" />
      ))}
      <line x1="9" y1="36" x2="39" y2="36" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="38" cy="12" r="3" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
    </svg>
  );
}

function AgriEdSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full block" aria-hidden="true">
      <line x1="24" y1="40" x2="24" y2="18" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="2.2" strokeLinecap="round" />
      <g transform="translate(24 22)">
        <g className="svg-float">
          <path d="M0 0 C-10 -2 -14 -10 -12 -14 C-6 -14 0 -8 0 0 Z" style={{ fill: 'var(--sv-soft-strong)', stroke: 'var(--sv-secondary)' }} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M0 4 C10 2 14 -6 12 -10 C6 -10 0 -4 0 4 Z" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-primary)' }} strokeWidth="1.6" strokeLinejoin="round" />
        </g>
      </g>
      <circle cx="24" cy="40" r="3" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
    </svg>
  );
}

function RealEstateSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full block" aria-hidden="true">
      <rect x="9" y="21" width="12" height="19" rx="2" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-primary)' }} strokeWidth="1.8" className="svg-bar-1" />
      <rect x="23" y="12" width="16" height="28" rx="2" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-primary)' }} strokeWidth="1.8" className="svg-bar-2" />
      {[18, 25, 32].map((y) => (
        <g key={y}>
          <rect x="27" y={y} width="3" height="3" rx="0.6" style={{ fill: 'var(--sv-secondary)' }} />
          <rect x="33" y={y} width="3" height="3" rx="0.6" style={{ fill: 'var(--sv-soft-strong)' }} />
        </g>
      ))}
      <circle cx="31" cy="8" r="2.5" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
    </svg>
  );
}

function ManufacturingSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full block" aria-hidden="true">
      <g className="svg-spin-slow">
        <circle cx="24" cy="24" r="11" fill="none" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="2.2" />
        <circle cx="24" cy="24" r="15" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="4" strokeDasharray="4.5 7.3" />
      </g>
      <circle cx="24" cy="24" r="4.5" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
    </svg>
  );
}

function FmcgRetailSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full block" aria-hidden="true">
      <g transform="translate(24 26)">
        <g className="svg-float">
          <path d="M-11 -9 H11 L13 13 H-13 Z" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-primary)' }} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M-6 -9 C-6 -16 6 -16 6 -9" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="2" strokeLinecap="round" />
          <line x1="-6" y1="2" x2="6" y2="2" style={{ stroke: 'var(--sv-soft-strong)' }} strokeWidth="2" strokeLinecap="round" />
        </g>
      </g>
      <circle cx="36" cy="14" r="3" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
    </svg>
  );
}

function EcommerceSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full block" aria-hidden="true">
      <circle cx="24" cy="24" r="13" fill="none" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="1.8" />
      <ellipse cx="24" cy="24" rx="6" ry="13" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.4" />
      <line x1="11" y1="24" x2="37" y2="24" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.4" />
      <g className="svg-spin-med">
        <circle cx="24" cy="24" r="17" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1" strokeDasharray="3 6" />
        <circle cx="41" cy="24" r="2.8" style={{ fill: 'var(--sv-secondary)' }} />
      </g>
    </svg>
  );
}

function HealthcareSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full block" aria-hidden="true">
      <circle cx="24" cy="24" r="15" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-ring)' }} strokeWidth="1.4" />
      <circle cx="24" cy="24" r="15" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.2" className="svg-pulse-ring" />
      <path d="M24 16 V32 M16 24 H32" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="3.6" strokeLinecap="round" className="svg-beacon" />
    </svg>
  );
}

function TelecomItSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full block" aria-hidden="true">
      <path d="M12 22 A16 16 0 0 1 36 22" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.8" strokeLinecap="round" className="svg-row-1" />
      <path d="M16 27 A11 11 0 0 1 32 27" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="2" strokeLinecap="round" className="svg-row-2" />
      <line x1="24" y1="30" x2="24" y2="39" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="2.2" strokeLinecap="round" />
      <line x1="18" y1="39" x2="30" y2="39" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="24" cy="29" r="3.4" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
    </svg>
  );
}

function NgoTrustSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full block" aria-hidden="true">
      <circle cx="24" cy="24" r="16" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.2" strokeDasharray="4 6" className="svg-spin-slow" />
      <g transform="translate(24 25)">
        <g className="svg-float">
          <path d="M0 10 C-11 2 -13 -7 -7 -10 C-3 -12 0 -8 0 -6 C0 -8 3 -12 7 -10 C13 -7 11 2 0 10 Z" style={{ fill: 'var(--sv-soft-strong)', stroke: 'var(--sv-primary)' }} strokeWidth="1.8" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}

function StartupsSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full block" aria-hidden="true">
      <g transform="translate(25 23) rotate(38)">
        <g className="svg-rocket-bob">
          <path d="M0 -14 C6 -6 6 5 4.5 11 H-4.5 C-6 5 -6 -6 0 -14 Z" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-primary)' }} strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="0" cy="-1" r="2.5" style={{ fill: 'var(--sv-secondary)' }} />
          <path d="M-4.5 6 L-9 11 L-4 11 Z M4.5 6 L9 11 L4 11 Z" style={{ fill: 'var(--sv-secondary)' }} />
          <path d="M-2.5 11 Q0 19 2.5 11 Z" style={{ fill: 'var(--sv-secondary)' }} className="svg-flicker" />
        </g>
      </g>
    </svg>
  );
}

function InsuranceSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full block" aria-hidden="true">
      <circle cx="24" cy="24" r="17" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.2" strokeDasharray="5 6" className="svg-spin-rev" />
      <g transform="translate(24 24)">
        <g className="svg-float">
          <path d="M0 -13 L12 -8 V1 C12 9 7 13 0 15 C-7 13 -12 9 -12 1 V-8 Z" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-primary)' }} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M-4.5 1 l3 3 l6 -6" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}

function ExportImportSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full block" aria-hidden="true">
      <circle cx="24" cy="24" r="13" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.4" strokeDasharray="3 4" className="svg-spin-slow" />
      <g className="svg-row-1">
        <path d="M12 19 H33 L28.5 14.5" fill="none" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g className="svg-row-2">
        <path d="M36 29 H15 L19.5 33.5" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

const SECTOR_SVGS = [
  FinTechSvg,
  AgriEdSvg,
  RealEstateSvg,
  ManufacturingSvg,
  FmcgRetailSvg,
  EcommerceSvg,
  HealthcareSvg,
  TelecomItSvg,
  NgoTrustSvg,
  StartupsSvg,
  InsuranceSvg,
  ExportImportSvg,
];

export function SectorMiniVisual({ index }: { index: number }) {
  const IconSvg = SECTOR_SVGS[index % SECTOR_SVGS.length];
  return (
    <div className="sv-canvas !bg-transparent h-11 w-11 shrink-0">
      <IconSvg />
    </div>
  );
}
