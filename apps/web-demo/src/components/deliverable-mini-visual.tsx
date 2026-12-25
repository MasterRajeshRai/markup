import React from 'react';

/**
 * Six bespoke transparent-background mini animated SVG illustrations for
 * service deliverables ("What we do for you").
 *
 * Uses `.sv-canvas` color tokens inherited cleanly without any background fill
 * so artwork floats directly on the card surface in both Light and Dark modes.
 */
function FilingDocSvg() {
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full block" aria-hidden="true">
      {/* Back sheet */}
      <rect x="18" y="8" width="32" height="40" rx="5" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.8" />
      {/* Front sheet */}
      <rect x="12" y="14" width="32" height="40" rx="5" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-primary)' }} strokeWidth="2" />
      <line x1="19" y1="24" x2="36" y2="24" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="2.4" strokeLinecap="round" className="svg-row-1" />
      <line x1="19" y1="32" x2="37" y2="32" style={{ stroke: 'var(--sv-soft-strong)' }} strokeWidth="2.2" strokeLinecap="round" className="svg-row-2" />
      <line x1="19" y1="40" x2="31" y2="40" style={{ stroke: 'var(--sv-soft-strong)' }} strokeWidth="2.2" strokeLinecap="round" className="svg-row-3" />
      {/* Floating check badge */}
      <g transform="translate(45 45)">
        <g className="svg-float">
          <circle r="11" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-secondary)' }} strokeWidth="2" />
          <circle r="11" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.2" className="svg-pulse-ring" />
          <path d="M-4.5 0 l3 3 l6 -6" fill="none" style={{ stroke: 'var(--sv-text)' }} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}

function CalendarClockSvg() {
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full block" aria-hidden="true">
      <rect x="10" y="14" width="38" height="36" rx="6" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-primary)' }} strokeWidth="2" />
      {/* Top rings */}
      <line x1="20" y1="10" x2="20" y2="18" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="2.6" strokeLinecap="round" />
      <line x1="38" y1="10" x2="38" y2="18" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="2.6" strokeLinecap="round" />
      <line x1="10" y1="24" x2="48" y2="24" style={{ stroke: 'var(--sv-card-border)' }} strokeWidth="1.8" />
      {/* Dots */}
      <circle cx="20" cy="33" r="2.2" style={{ fill: 'var(--sv-soft-strong)' }} />
      <circle cx="29" cy="33" r="2.2" style={{ fill: 'var(--sv-soft-strong)' }} />
      <circle cx="38" cy="33" r="2.5" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
      <circle cx="20" cy="42" r="2.2" style={{ fill: 'var(--sv-soft-strong)' }} />
      <circle cx="29" cy="42" r="2.2" style={{ fill: 'var(--sv-soft-strong)' }} />
      {/* Small spinning clock pivoted at exact dial center (46, 46) */}
      <circle cx="46" cy="46" r="11" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-secondary)' }} strokeWidth="2" />
      <g className="svg-clock-minute" style={{ transformBox: 'view-box', transformOrigin: '46px 46px' }}>
        <line x1="46" y1="46" x2="46" y2="39.5" style={{ stroke: 'var(--sv-text)' }} strokeWidth="1.9" strokeLinecap="round" />
      </g>
      <g className="svg-clock-hour" style={{ transformBox: 'view-box', transformOrigin: '46px 46px' }}>
        <line x1="46" y1="46" x2="50.4" y2="46" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="2" strokeLinecap="round" />
      </g>
      <circle cx="46" cy="46" r="1.5" style={{ fill: 'var(--sv-primary)' }} />
    </svg>
  );
}

function CapitalGainsSvg() {
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full block" aria-hidden="true">
      {/* Baseline */}
      <line x1="10" y1="52" x2="54" y2="52" style={{ stroke: 'var(--sv-card-border)' }} strokeWidth="2" strokeLinecap="round" />
      {/* Rising Bars */}
      <rect x="14" y="34" width="9" height="18" rx="2.5" style={{ fill: 'var(--sv-soft-strong)' }} className="svg-bar-1" />
      <rect x="28" y="26" width="9" height="26" rx="2.5" style={{ fill: 'var(--sv-secondary)' }} className="svg-bar-2" />
      <rect x="42" y="16" width="9" height="36" rx="2.5" style={{ fill: 'var(--sv-primary)' }} className="svg-bar-3" />
      {/* Trend Line */}
      <path d="M 14 29 Q 29 22 49 10" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="2.4" strokeLinecap="round" className="svg-draw-line" />
      <circle cx="49" cy="10" r="3.5" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
      <circle cx="49" cy="10" r="6" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.2" className="svg-pulse-ring" />
    </svg>
  );
}

function ReconcileSyncSvg() {
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full block" aria-hidden="true">
      {/* Outer rotating dashed orbit */}
      <g className="svg-spin-slow">
        <circle cx="32" cy="32" r="24" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.5" strokeDasharray="5 6" />
        <circle cx="56" cy="32" r="3" style={{ fill: 'var(--sv-secondary)' }} />
        <circle cx="8" cy="32" r="3" style={{ fill: 'var(--sv-primary)' }} />
      </g>
      {/* Inner dual sync arrows */}
      <g className="svg-spin-rev">
        <path d="M21 26 A13 13 0 0 1 43 26" fill="none" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="2.3" strokeLinecap="round" />
        <path d="M40 21 L44 26 L38.5 27.5" fill="none" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M43 38 A13 13 0 0 1 21 38" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="2.3" strokeLinecap="round" />
        <path d="M24 43 L20 38 L25.5 36.5" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* Center match dot */}
      <circle cx="32" cy="32" r="4.5" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
      <circle cx="32" cy="32" r="8" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.2" className="svg-pulse-ring" />
    </svg>
  );
}

function ShieldVerifySvg() {
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full block" aria-hidden="true">
      {/* Rotating dotted ring */}
      <circle cx="32" cy="32" r="25" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.4" strokeDasharray="4 6" className="svg-spin-slow" />
      {/* Floating shield */}
      <g transform="translate(32 32)">
        <g className="svg-float">
          <path d="M0 -19 L17 -12 V1 C17 12 10 19 0 22 C-10 19 -17 12 -17 1 V-12 Z" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-primary)' }} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M-7 1 l5 5 l10 -11" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      <circle cx="32" cy="32" r="19" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.1" className="svg-pulse-ring" />
    </svg>
  );
}

function BalanceScaleSvg() {
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full block" aria-hidden="true">
      {/* Pillar */}
      <line x1="32" y1="14" x2="32" y2="50" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M20 52 H44" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="2.8" strokeLinecap="round" />
      {/* Top beam gently floating */}
      <g transform="translate(32 18)">
        <g className="svg-float">
          <line x1="-20" y1="0" x2="20" y2="0" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="2.4" strokeLinecap="round" />
          {/* Left pan */}
          <path d="M-18 0 L-24 14 M-18 0 L-12 14" style={{ stroke: 'var(--sv-soft-strong)' }} strokeWidth="1.4" />
          <path d="M-25 14 Q-18 21 -11 14 Z" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-primary)' }} strokeWidth="1.8" strokeLinejoin="round" />
          {/* Right pan */}
          <path d="M18 0 L12 14 M18 0 L24 14" style={{ stroke: 'var(--sv-soft-strong)' }} strokeWidth="1.4" />
          <path d="M11 14 Q18 21 25 14 Z" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-primary)' }} strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="0" cy="0" r="3.5" style={{ fill: 'var(--sv-primary)' }} className="svg-beacon" />
        </g>
      </g>
    </svg>
  );
}

const SCENES = [
  FilingDocSvg,
  CalendarClockSvg,
  CapitalGainsSvg,
  ReconcileSyncSvg,
  ShieldVerifySvg,
  BalanceScaleSvg,
];

export function DeliverableMiniVisual({ index, className = '' }: { index: number; className?: string }) {
  const Scene = SCENES[index % SCENES.length];
  return (
    <div className={`sv-canvas !bg-transparent shrink-0 ${className}`}>
      <Scene />
    </div>
  );
}
