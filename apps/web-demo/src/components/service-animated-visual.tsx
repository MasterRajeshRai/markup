import React, { useId } from 'react';

interface ServiceAnimatedVisualProps {
  slug: string;
  className?: string;
  /** Force dark palette (e.g. when overlaid with white headline text). */
  forceDark?: boolean;
  /** Remove boxed SVG background & grid so the illustration floats directly on the page canvas. */
  transparent?: boolean;
}

/**
 * Shared dual-theme SVG defs referencing CSS variables from `.sv-canvas` / `html.dark .sv-canvas`.
 * Crisp frost-sapphire palette in Light Mode, deep luminous midnight navy in Dark Mode.
 */
function SceneDefs({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={`${id}-bg`} cx="74%" cy="18%" r="88%">
        <stop offset="0%" style={{ stopColor: 'var(--sv-bg-a)' }} />
        <stop offset="48%" style={{ stopColor: 'var(--sv-bg-b)' }} />
        <stop offset="100%" style={{ stopColor: 'var(--sv-bg-c)' }} />
      </radialGradient>
      <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" style={{ stopColor: 'var(--sv-glow)' }} />
        <stop offset="100%" style={{ stopColor: 'var(--sv-glow)', stopOpacity: 0 }} />
      </radialGradient>
      <radialGradient id={`${id}-glow2`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" style={{ stopColor: 'var(--sv-glow-2)' }} />
        <stop offset="100%" style={{ stopColor: 'var(--sv-glow-2)', stopOpacity: 0 }} />
      </radialGradient>
      <linearGradient id={`${id}-scan`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" style={{ stopColor: 'var(--sv-secondary)', stopOpacity: 0 }} />
        <stop offset="50%" style={{ stopColor: 'var(--sv-primary)', stopOpacity: 0.95 }} />
        <stop offset="100%" style={{ stopColor: 'var(--sv-secondary)', stopOpacity: 0 }} />
      </linearGradient>
      <linearGradient id={`${id}-scan-area`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" style={{ stopColor: 'var(--sv-secondary)', stopOpacity: 0 }} />
        <stop offset="100%" style={{ stopColor: 'var(--sv-secondary)', stopOpacity: 0.2 }} />
      </linearGradient>
      <pattern id={`${id}-grid`} width="28" height="28" patternUnits="userSpaceOnUse">
        <path
          d="M 28 0 L 0 0 0 28"
          fill="none"
          style={{ stroke: 'var(--sv-grid)' }}
          strokeWidth="1"
        />
      </pattern>
      <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow
          dx="0"
          dy="8"
          stdDeviation="9"
          style={{ floodColor: 'var(--sv-shadow-color)', floodOpacity: 'var(--sv-shadow-opacity)' }}
        />
      </filter>
    </defs>
  );
}

/** Tiny luminous packet traveling along an SVG path via native animateMotion. */
function DataPacket({ path, dur = '3s', begin = '0s', r = 3.2 }: { path: string; dur?: string; begin?: string; r?: number }) {
  return (
    <circle r={r} style={{ fill: 'var(--sv-primary)' }}>
      <animateMotion dur={dur} begin={begin} repeatCount="indefinite" path={path} />
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur={dur} begin={begin} repeatCount="indefinite" />
    </circle>
  );
}

function Backdrop({ id, gx = 240, gy = 170 }: { id: string; gx?: number; gy?: number }) {
  return (
    <>
      <rect width="480" height="340" fill={`url(#${id}-bg)`} />
      <rect width="480" height="340" fill={`url(#${id}-grid)`} />
      <circle cx={gx} cy={gy} r="150" fill={`url(#${id}-glow)`} className="svg-glow-breathe" />
      <circle cx={480 - gx * 0.6} cy={340 - gy * 0.45} r="110" fill={`url(#${id}-glow2)`} />
    </>
  );
}

function OverviewScene({ id }: { id: string }) {
  const paths = [
    'M 148 86 Q 190 112 204 148',
    'M 332 86 Q 290 112 276 148',
    'M 148 254 Q 190 228 204 192',
    'M 332 254 Q 290 228 276 192',
  ];
  return (
    <svg viewBox="0 0 480 340" className="w-full h-full block" role="img" aria-label="Deevars integrated CA and corporate governance network">
      <SceneDefs id={id} />
      <Backdrop id={id} />

      {/* Rotating Governance Orbits */}
      <g className="svg-spin-slow">
        <circle cx="240" cy="170" r="118" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.2" strokeDasharray="6 10" />
        <circle cx="358" cy="170" r="4.5" style={{ fill: 'var(--sv-primary)' }} />
        <circle cx="122" cy="170" r="4" style={{ fill: 'var(--sv-secondary)' }} />
      </g>
      <g className="svg-spin-rev">
        <circle cx="240" cy="170" r="84" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.2" strokeDasharray="22 14" />
        <circle cx="240" cy="86" r="4" style={{ fill: 'var(--sv-accent)' }} />
      </g>

      {/* Connector Paths + Traveling Data Packets */}
      <g fill="none" style={{ stroke: 'var(--sv-line)' }} strokeWidth="1.5" strokeOpacity="0.45" strokeDasharray="5 7" className="svg-dash-flow">
        {paths.map((p) => <path key={p} d={p} />)}
      </g>
      {paths.map((p, i) => (
        <DataPacket key={`pkt-${i}`} path={p} dur={`${2.8 + i * 0.35}s`} begin={`${i * 0.6}s`} />
      ))}

      {/* Pulsing Core Rings */}
      <circle cx="240" cy="170" r="44" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.4" className="svg-pulse-ring" />
      <circle cx="240" cy="170" r="44" fill="none" style={{ stroke: 'var(--sv-primary)', animationDelay: '1.3s' }} strokeWidth="1" className="svg-pulse-ring" />

      {/* Central Shield Emblem */}
      <g transform="translate(240 170)" filter={`url(#${id}-shadow)`}>
        <circle r="44" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.5" />
        <path d="M0 -24 L18 -16 V-2 C18 11 10 21 0 25 C-10 21 -18 11 -18 -2 V-16 Z" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-text)' }} strokeWidth="2" strokeLinejoin="round" />
        <path d="M-7 -9 H0 C5 -9 8 -5 8 0 C8 5 5 9 0 9 H-7 Z" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="2" strokeLinejoin="round" />
        <line x1="-7" y1="0" x2="7" y2="0" style={{ stroke: 'var(--sv-text)' }} strokeWidth="1.6" strokeLinecap="round" />
      </g>

      {/* 4 Orbiting Practice Cards */}
      {[
        { x: 34, y: 62, sub: 'DIRECT', title: 'Income Tax', cls: 'svg-float' },
        { x: 332, y: 62, sub: 'INDIRECT', title: 'GST Filing', cls: 'svg-float-alt' },
        { x: 34, y: 232, sub: 'STATUTORY', title: 'Tax Audit', cls: 'svg-float-alt' },
        { x: 332, y: 232, sub: 'CORPORATE', title: 'ROC & CFO', cls: 'svg-float' },
      ].map((c) => (
        <g key={c.title} className={c.cls} filter={`url(#${id}-shadow)`}>
          <rect x={c.x} y={c.y} width="114" height="48" rx="13" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.1" />
          <circle cx={c.x + 21} cy={c.y + 24} r="10" style={{ fill: 'var(--sv-chip-bg)' }} />
          <circle cx={c.x + 21} cy={c.y + 24} r="3.5" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
          <text x={c.x + 38} y={c.y + 21} style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.5" fontWeight="700" letterSpacing="1">{c.sub}</text>
          <text x={c.x + 38} y={c.y + 34} style={{ fill: 'var(--sv-text)' }} fontSize="11.5" fontWeight="700">{c.title}</text>
        </g>
      ))}

      {/* Bottom Status Pill */}
      <g transform="translate(240 310)" filter={`url(#${id}-shadow)`}>
        <rect x="-82" y="-13" width="164" height="26" rx="13" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} />
        <circle cx="-64" cy="0" r="3" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
        <text x="-53" y="3.5" style={{ fill: 'var(--sv-text)' }} fontSize="9" fontWeight="700" letterSpacing="1">ICAI · ICSI · NEW DELHI</text>
      </g>
    </svg>
  );
}

function IncomeTaxScene({ id }: { id: string }) {
  const inPath = 'M 102 142 C 138 142, 132 184, 168 184';
  const outPath = 'M 432 198 C 466 198, 464 134, 498 134';

  return (
    <svg viewBox="0 0 640 452" preserveAspectRatio="xMidYMid slice" className="w-full h-full block" role="img" aria-label="Animated income tax reconciliation, regime optimization, and scrutiny shield visual">
      <defs>
        <radialGradient id={`${id}-bg`} cx="72%" cy="18%" r="90%">
          <stop offset="0%" style={{ stopColor: 'var(--sv-bg-a)' }} />
          <stop offset="52%" style={{ stopColor: 'var(--sv-bg-b)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--sv-bg-c)' }} />
        </radialGradient>
        <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" style={{ stopColor: 'var(--sv-glow)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--sv-glow)', stopOpacity: 0 }} />
        </radialGradient>
        <linearGradient id={`${id}-area`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style={{ stopColor: 'var(--sv-secondary)', stopOpacity: 0.34 }} />
          <stop offset="100%" style={{ stopColor: 'var(--sv-secondary)', stopOpacity: 0.01 }} />
        </linearGradient>
        <linearGradient id={`${id}-scan`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style={{ stopColor: 'var(--sv-secondary)', stopOpacity: 0 }} />
          <stop offset="50%" style={{ stopColor: 'var(--sv-primary)', stopOpacity: 0.85 }} />
          <stop offset="100%" style={{ stopColor: 'var(--sv-secondary)', stopOpacity: 0 }} />
        </linearGradient>
        <linearGradient id={`${id}-scan-band`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style={{ stopColor: 'var(--sv-secondary)', stopOpacity: 0 }} />
          <stop offset="100%" style={{ stopColor: 'var(--sv-secondary)', stopOpacity: 0.14 }} />
        </linearGradient>
        <pattern id={`${id}-dots`} width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1.1" style={{ fill: 'var(--sv-grid)' }} />
        </pattern>
        <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow
            dx="0"
            dy="14"
            stdDeviation="16"
            style={{ floodColor: 'var(--sv-shadow-color)', floodOpacity: 'var(--sv-shadow-opacity)' }}
          />
        </filter>
        <filter id={`${id}-shadow-sm`} x="-25%" y="-25%" width="150%" height="160%">
          <feDropShadow
            dx="0"
            dy="8"
            stdDeviation="9"
            style={{ floodColor: 'var(--sv-shadow-color)', floodOpacity: 'var(--sv-shadow-opacity)' }}
          />
        </filter>
      </defs>

      {/* Atmospheric Background + Subtle Dot Matrix */}
      <rect width="640" height="452" fill={`url(#${id}-bg)`} />
      <rect width="640" height="452" fill={`url(#${id}-dots)`} />
      <circle cx="320" cy="226" r="228" fill={`url(#${id}-glow)`} className="svg-glow-breathe" />

      {/* Centered Composition with Generous Edge Breathing Room */}
      <g transform="translate(20 16)">
      {/* Subtle Architectural Orbit Rings */}
      <g className="svg-spin-slow">
        <circle cx="300" cy="210" r="184" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1" strokeDasharray="3 12" />
        <circle cx="484" cy="210" r="3.5" style={{ fill: 'var(--sv-secondary)' }} opacity="0.6" />
        <circle cx="116" cy="210" r="3" style={{ fill: 'var(--sv-primary)' }} opacity="0.45" />
      </g>

      {/* Flowing Bezier Conduits + Traveling Data Packets */}
      <g fill="none" style={{ stroke: 'var(--sv-line)' }} strokeWidth="1.6" strokeOpacity="0.4" strokeDasharray="4 6" className="svg-dash-flow">
        <path d={inPath} />
        <path d={outPath} />
      </g>
      <DataPacket path={inPath} dur="2.8s" begin="0s" r={3.4} />
      <DataPacket path={inPath} dur="2.8s" begin="1.4s" r={2.4} />
      <DataPacket path={outPath} dur="2.8s" begin="0.6s" r={3.4} />

      {/* Stacked Depth Cards Behind Main Computation Card */}
      <g transform="translate(182 88) rotate(-3)">
        <rect width="264" height="272" rx="24" style={{ fill: 'var(--sv-card-alt)', stroke: 'var(--sv-card-border)' }} strokeWidth="1" opacity="0.55" />
      </g>
      <g transform="translate(175 78) rotate(2)">
        <rect width="264" height="272" rx="24" style={{ fill: 'var(--sv-card-alt)', stroke: 'var(--sv-card-border)' }} strokeWidth="1" opacity="0.72" />
      </g>

      {/* Main Executive Tax Computation Card */}
      <g transform="translate(168 68)" filter={`url(#${id}-shadow)`}>
        <rect width="264" height="282" rx="24" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.2" />
        {/* Specular Top Edge Highlight */}
        <line x1="28" y1="1.2" x2="236" y2="1.2" style={{ stroke: 'var(--sv-accent-border)' }} strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />

        {/* Card Header */}
        <text x="24" y="34" style={{ fill: 'var(--sv-text-muted)' }} fontSize="9.5" fontWeight="700" letterSpacing="1.4">INCOME TAX SUMMARY</text>
        <text x="24" y="54" style={{ fill: 'var(--sv-text)' }} fontSize="16" fontWeight="800">Reconciliation</text>
        <rect x="192" y="22" width="50" height="24" rx="12" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1" />
        <text x="217" y="37.5" textAnchor="middle" style={{ fill: 'var(--sv-text)' }} fontSize="10" fontWeight="800" letterSpacing="0.5">ITR</text>

        {/* Donut Gauge + Live Status Summary */}
        <g transform="translate(24 72)">
          <rect width="216" height="82" rx="16" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-card-border)' }} strokeWidth="0.9" />
          {/* Animated Ring Gauge (radius 26 -> circumference ~163.4) */}
          <g transform="translate(46 41)">
            <circle r="26" fill="none" style={{ stroke: 'var(--sv-track)' }} strokeWidth="5.5" />
            <circle
              r="26"
              fill="none"
              style={{ stroke: 'var(--sv-secondary)' }}
              strokeWidth="5.5"
              strokeLinecap="round"
              className="svg-donut"
            />
            <path d="M-7 0 l5 5 l10 -11" fill="none" style={{ stroke: 'var(--sv-text)' }} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>

          {/* Right side rows next to donut */}
          <g transform="translate(88 21)">
            <g className="svg-row-1">
              <circle cx="5" cy="5" r="3.5" style={{ fill: 'var(--sv-secondary)' }} />
              <text x="16" y="8.5" style={{ fill: 'var(--sv-text)' }} fontSize="10.5" fontWeight="700">Form 26AS</text>
              <text x="112" y="8.5" textAnchor="end" style={{ fill: 'var(--sv-text-muted)' }} fontSize="9.5" fontWeight="700">OK</text>
            </g>
            <g transform="translate(0 18)" className="svg-row-2">
              <circle cx="5" cy="5" r="3.5" style={{ fill: 'var(--sv-secondary)' }} />
              <text x="16" y="8.5" style={{ fill: 'var(--sv-text)' }} fontSize="10.5" fontWeight="700">AIS / TIS</text>
              <text x="112" y="8.5" textAnchor="end" style={{ fill: 'var(--sv-text-muted)' }} fontSize="9.5" fontWeight="700">OK</text>
            </g>
            <g transform="translate(0 36)" className="svg-row-3">
              <circle cx="5" cy="5" r="3.5" style={{ fill: 'var(--sv-primary)' }} />
              <text x="16" y="8.5" style={{ fill: 'var(--sv-text)' }} fontSize="10.5" fontWeight="700">Tax Regime</text>
              <text x="112" y="8.5" textAnchor="end" style={{ fill: 'var(--sv-text-muted)' }} fontSize="9.5" fontWeight="700">SET</text>
            </g>
          </g>
        </g>

        {/* Smooth Area Curve: Tax Optimization Trajectory */}
        <g transform="translate(24 170)">
          <text x="0" y="10" style={{ fill: 'var(--sv-text-muted)' }} fontSize="9" fontWeight="700" letterSpacing="1.2">REGIME PROJECTION</text>
          <g transform="translate(0 20)">
            {/* Subtle horizontal guide lines */}
            {[14, 38, 62].map((y) => (
              <line key={y} x1="0" y1={y} x2="216" y2={y} style={{ stroke: 'var(--sv-track)' }} strokeWidth="1" strokeDasharray="3 5" />
            ))}
            {/* Area Fill */}
            <path
              d="M 0 58 C 44 54, 62 34, 108 30 C 154 26, 174 14, 216 8 L 216 70 L 0 70 Z"
              fill={`url(#${id}-area)`}
            />
            {/* Self-Drawing Curve */}
            <path
              d="M 0 58 C 44 54, 62 34, 108 30 C 154 26, 174 14, 216 8"
              fill="none"
              style={{ stroke: 'var(--sv-primary)' }}
              strokeWidth="2.6"
              strokeLinecap="round"
              className="svg-draw-line"
            />
            {/* Optimal Point Beacon */}
            <circle cx="212" cy="9" r="5" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
            <circle cx="212" cy="9" r="10" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.4" className="svg-pulse-ring" />
          </g>
        </g>

        {/* Subtle Verification Scan Sweep */}
        <g className="svg-scan-y" style={{ transformOrigin: 'top center' }}>
          <rect x="16" y="74" width="232" height="22" fill={`url(#${id}-scan-band)`} />
          <rect x="16" y="96" width="232" height="2" rx="1" fill={`url(#${id}-scan)`} />
        </g>
      </g>

      {/* Left Floating Source Pill (AIS / Form 16) */}
      <g transform="translate(26 112)">
        <g className="svg-float-alt" filter={`url(#${id}-shadow-sm)`}>
          <rect width="108" height="62" rx="16" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.1" />
          <circle cx="24" cy="31" r="11" style={{ fill: 'var(--sv-chip-bg)' }} />
          <circle cx="24" cy="31" r="4" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
          <text x="42" y="27" style={{ fill: 'var(--sv-text-muted)' }} fontSize="8.5" fontWeight="700" letterSpacing="1">DATA</text>
          <text x="42" y="42" style={{ fill: 'var(--sv-text)' }} fontSize="13" fontWeight="800">AIS</text>
        </g>
      </g>

      {/* Left Lower Pill: Sec 148 */}
      <g transform="translate(36 270)">
        <g className="svg-float" filter={`url(#${id}-shadow-sm)`}>
          <rect width="106" height="58" rx="15" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.1" />
          <text x="16" y="24" style={{ fill: 'var(--sv-text-muted)' }} fontSize="8.5" fontWeight="700" letterSpacing="1">DEFENSE</text>
          <text x="16" y="42" style={{ fill: 'var(--sv-text)' }} fontSize="14" fontWeight="800">Sec 148</text>
          <circle cx="88" cy="24" r="3.5" style={{ fill: 'var(--sv-primary)' }} className="svg-beacon" />
        </g>
      </g>

      {/* Right Floating Scrutiny Shield Card */}
      <g transform="translate(450 82)">
        <g className="svg-float" filter={`url(#${id}-shadow-sm)`}>
          <rect width="124" height="114" rx="18" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.25" />
          {/* Specular top edge */}
          <line x1="20" y1="1.2" x2="104" y2="1.2" style={{ stroke: 'var(--sv-accent-border)' }} strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
          {/* Live status dot top-right */}
          <circle cx="107" cy="17" r="3" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
          <g transform="translate(62 45)">
            <circle r="24" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.2" strokeDasharray="4 6" className="svg-spin-rev" />
            <circle r="19" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-card-border)' }} strokeWidth="0.9" />
            <path d="M0 -11 L10 -6.5 V1.5 C10 8 5.5 12.5 0 14.5 C-5.5 12.5 -10 8 -10 1.5 V-6.5 Z" fill="none" style={{ stroke: 'var(--sv-text)' }} strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M-4.5 1.5 l3 3 l6 -6" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <text x="62" y="84" textAnchor="middle" style={{ fill: 'var(--sv-text)' }} fontSize="12" fontWeight="800" letterSpacing="-0.1">Verified</text>
          <rect x="20" y="92" width="84" height="13" rx="6.5" style={{ fill: 'var(--sv-chip-bg)' }} />
          <text x="62" y="101" textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="6.8" fontWeight="700" letterSpacing="0.9">SCRUTINY READY</text>
        </g>
      </g>

      {/* Right Lower Floating Pill: ITR 1-6 */}
      <g transform="translate(450 262)">
        <g className="svg-float-alt" filter={`url(#${id}-shadow-sm)`}>
          <rect width="124" height="68" rx="16" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.15" />
          {/* Specular top edge */}
          <line x1="20" y1="1.2" x2="104" y2="1.2" style={{ stroke: 'var(--sv-accent-border)' }} strokeWidth="1" strokeLinecap="round" opacity="0.65" />
          {/* Mini document icon tile */}
          <g transform="translate(15 16)">
            <rect width="28" height="34" rx="8" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-card-border)' }} strokeWidth="0.9" />
            <rect x="7" y="9" width="14" height="2.4" rx="1.2" style={{ fill: 'var(--sv-text)' }} opacity="0.8" />
            <rect x="7" y="15" width="10" height="2.2" rx="1.1" style={{ fill: 'var(--sv-secondary)' }} opacity="0.7" />
            <rect x="7" y="21" width="12" height="2.2" rx="1.1" style={{ fill: 'var(--sv-soft-strong)' }} />
          </g>
          <text x="52" y="27" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.5" fontWeight="700" letterSpacing="1.1">RETURNS</text>
          <text x="52" y="43" style={{ fill: 'var(--sv-text)' }} fontSize="13.5" fontWeight="800" letterSpacing="-0.2">ITR 1–6</text>
          {/* Subtle 6-form indicator bars */}
          <g transform="translate(52 50)">
            {[0, 9, 18, 27, 36, 45].map((x, idx) => (
              <rect
                key={x}
                x={x}
                y="0"
                width="6.5"
                height="3.2"
                rx="1.6"
                style={{ fill: idx < 4 ? 'var(--sv-secondary)' : 'var(--sv-soft-strong)' }}
                className={idx === 2 ? 'svg-beacon' : undefined}
              />
            ))}
          </g>
        </g>
      </g>
      </g>
    </svg>
  );
}

function GstScene({ id }: { id: string }) {
  const p1 = 'M 158 98 L 322 98';
  const p2 = 'M 132 126 L 222 222';
  const p3 = 'M 348 126 L 258 222';
  return (
    <svg viewBox="0 0 480 340" className="w-full h-full block" role="img" aria-label="GST reconciliation and Input Tax Credit matching animation">
      <SceneDefs id={id} />
      <Backdrop id={id} />

      <g fill="none" style={{ stroke: 'var(--sv-line)' }} strokeWidth="1.8" strokeOpacity="0.45" strokeDasharray="6 8" className="svg-dash-flow">
        <path d={p1} />
        <path d={p2} />
        <path d={p3} />
      </g>
      <DataPacket path={p1} dur="2.6s" />
      <DataPacket path={p2} dur="3s" begin="0.7s" />
      <DataPacket path={p3} dur="3s" begin="1.4s" />

      {/* Central Spinning Reconciliation Hub */}
      <g className="svg-spin-med">
        <circle cx="240" cy="148" r="46" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.5" strokeDasharray="16 10" />
      </g>
      <circle cx="240" cy="148" r="31" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.3" className="svg-pulse-ring" />
      <g filter={`url(#${id}-shadow)`}>
        <circle cx="240" cy="148" r="31" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.5" />
      </g>
      <text x="240" y="145" textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.5" fontWeight="700" letterSpacing="1">ITC</text>
      <text x="240" y="159" textAnchor="middle" style={{ fill: 'var(--sv-text)' }} fontSize="11" fontWeight="800">MATCH</text>

      {/* GSTR-1 */}
      <g transform="translate(48 68)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <rect width="112" height="58" rx="14" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.2" />
          <text x="16" y="23" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.5" fontWeight="700" letterSpacing="1">OUTWARD</text>
          <text x="16" y="42" style={{ fill: 'var(--sv-text)' }} fontSize="15" fontWeight="800">GSTR-1</text>
          <circle cx="92" cy="24" r="4" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
        </g>
      </g>

      {/* GSTR-2B */}
      <g transform="translate(320 68)">
        <g className="svg-float-alt" filter={`url(#${id}-shadow)`}>
          <rect width="112" height="58" rx="14" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.2" />
          <text x="16" y="23" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.5" fontWeight="700" letterSpacing="1">AUTO-DRAFT</text>
          <text x="16" y="42" style={{ fill: 'var(--sv-text)' }} fontSize="15" fontWeight="800">GSTR-2B</text>
          <circle cx="92" cy="24" r="4" style={{ fill: 'var(--sv-primary)' }} className="svg-beacon" />
        </g>
      </g>

      {/* GSTR-3B */}
      <g transform="translate(162 218)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <rect width="156" height="68" rx="16" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.3" />
          <text x="78" y="24" textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.5" fontWeight="700" letterSpacing="1.2">SUMMARY RETURN</text>
          <text x="78" y="45" textAnchor="middle" style={{ fill: 'var(--sv-text)' }} fontSize="16" fontWeight="800">GSTR-3B</text>
          <rect x="28" y="54" width="100" height="4.5" rx="2.2" style={{ fill: 'var(--sv-track)' }} />
          <rect x="28" y="54" width="76" height="4.5" rx="2.2" style={{ fill: 'var(--sv-secondary)' }} className="svg-meter" />
        </g>
      </g>
    </svg>
  );
}

function AuditScene({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 480 340" className="w-full h-full block" role="img" aria-label="Statutory and tax audit radar verification animation">
      <SceneDefs id={id} />
      <Backdrop id={id} />

      <circle cx="240" cy="170" r="130" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1" />
      <g className="svg-spin-slow">
        <circle cx="240" cy="170" r="112" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.4" strokeDasharray="8 12" />
      </g>

      {/* Ledger Document */}
      <g transform="translate(148 66)" filter={`url(#${id}-shadow)`}>
        <rect width="184" height="208" rx="16" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.2" />
        <rect x="20" y="22" width="82" height="10" rx="5" style={{ fill: 'var(--sv-text)' }} fillOpacity="0.88" />
        <rect x="20" y="38" width="52" height="6" rx="3" style={{ fill: 'var(--sv-secondary)' }} fillOpacity="0.55" />
        {[66, 96, 126, 156].map((y, i) => (
          <g key={y} transform={`translate(20 ${y})`}>
            <g className={`svg-check-${i + 1}`}>
              <circle cx="8" cy="8" r="7" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-secondary)' }} strokeWidth="1.2" />
              <path d="M5 8 l2.2 2.2 l4 -4" fill="none" style={{ stroke: 'var(--sv-text)' }} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <rect x="24" y="4" width={118 - i * 10} height="8" rx="4" style={{ fill: 'var(--sv-track)' }} />
            <rect x="24" y="4" width={(118 - i * 10) * 0.6} height="8" rx="4" style={{ fill: 'var(--sv-soft-strong)' }} />
          </g>
        ))}
        <g className="svg-scan-y">
          <rect x="10" y="44" width="164" height="18" fill={`url(#${id}-scan-area)`} />
          <rect x="10" y="60" width="164" height="2.4" rx="1.2" fill={`url(#${id}-scan)`} />
        </g>
      </g>

      {/* Magnifying Seal */}
      <g transform="translate(314 198)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <circle cx="0" cy="0" r="35" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-primary)' }} strokeWidth="2.6" />
          <circle cx="0" cy="0" r="25" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.2" strokeDasharray="4 4" className="svg-spin-rev" />
          <line x1="25" y1="25" x2="46" y2="46" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="6" strokeLinecap="round" />
          <text x="0" y="4" textAnchor="middle" style={{ fill: 'var(--sv-text)' }} fontSize="10.5" fontWeight="800" letterSpacing="0.8">UDIN</text>
        </g>
      </g>

      {/* Form 3CD Pill */}
      <g transform="translate(40 88)">
        <g className="svg-float-alt" filter={`url(#${id}-shadow)`}>
          <rect width="94" height="46" rx="13" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} />
          <text x="14" y="19" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.5" fontWeight="700" letterSpacing="1">REPORT</text>
          <text x="14" y="34" style={{ fill: 'var(--sv-text)' }} fontSize="11.5" fontWeight="800">Form 3CD</text>
        </g>
      </g>
    </svg>
  );
}

function IncorporationScene({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 480 340" className="w-full h-full block" role="img" aria-label="Company and LLP incorporation blueprint animation">
      <SceneDefs id={id} />
      <Backdrop id={id} gx={240} gy={185} />

      <ellipse cx="240" cy="264" rx="138" ry="20" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-ring)' }} />

      {/* Side Wings */}
      <path d="M124 258 V178 L180 156 V258 Z" style={{ fill: 'var(--sv-card-alt)', stroke: 'var(--sv-card-border)' }} />
      <path d="M300 258 V162 L356 184 V258 Z" style={{ fill: 'var(--sv-card-alt)', stroke: 'var(--sv-card-border)' }} />

      {/* Central Tower */}
      <g className="svg-float" filter={`url(#${id}-shadow)`}>
        <path d="M180 256 V112 L240 82 L300 112 V256 Z" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.4" />
        <path d="M240 82 V256" style={{ stroke: 'var(--sv-card-border)' }} strokeWidth="1" />
        {[128, 156, 184, 212].map((y, r) => (
          <g key={y}>
            <rect x="196" y={y} width="14" height="14" rx="2.5" style={{ fill: r % 2 === 0 ? 'var(--sv-secondary)' : 'var(--sv-soft-strong)' }} />
            <rect x="218" y={y} width="14" height="14" rx="2.5" style={{ fill: 'var(--sv-soft-strong)' }} />
            <rect x="248" y={y} width="14" height="14" rx="2.5" style={{ fill: 'var(--sv-soft)' }} />
            <rect x="270" y={y} width="14" height="14" rx="2.5" style={{ fill: r % 2 === 1 ? 'var(--sv-secondary)' : 'var(--sv-soft-strong)' }} />
          </g>
        ))}
        <line x1="240" y1="82" x2="240" y2="54" style={{ stroke: 'var(--sv-text)' }} strokeWidth="2" strokeLinecap="round" />
        <circle cx="240" cy="52" r="5" style={{ fill: 'var(--sv-primary)' }} className="svg-beacon" />
        <circle cx="240" cy="52" r="10" fill="none" style={{ stroke: 'var(--sv-secondary)' }} className="svg-pulse-ring" />
      </g>

      <g transform="translate(46 80)">
        <g className="svg-float-alt" filter={`url(#${id}-shadow)`}>
          <rect width="112" height="50" rx="13" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} />
          <text x="16" y="20" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.5" fontWeight="700" letterSpacing="1">MCA PORTAL</text>
          <text x="16" y="37" style={{ fill: 'var(--sv-text)' }} fontSize="13.5" fontWeight="800">SPICe+</text>
        </g>
      </g>

      <g transform="translate(322 90)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <rect width="112" height="50" rx="13" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} />
          <circle cx="22" cy="25" r="9" style={{ fill: 'var(--sv-chip-bg)' }} />
          <path d="M18.5 25 l2.5 2.5 l5 -5" fill="none" style={{ stroke: 'var(--sv-text)' }} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <text x="38" y="21" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.5" fontWeight="700" letterSpacing="1">ISSUED</text>
          <text x="38" y="35" style={{ fill: 'var(--sv-text)' }} fontSize="11.5" fontWeight="800">COI · CIN</text>
        </g>
      </g>
    </svg>
  );
}

function RocScene({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 480 340" className="w-full h-full block" role="img" aria-label="ROC and corporate law governance cycle animation">
      <SceneDefs id={id} />
      <Backdrop id={id} />

      <g className="svg-spin-slow">
        <circle cx="240" cy="170" r="110" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.5" strokeDasharray="10 10" />
        <circle cx="240" cy="60" r="5.5" style={{ fill: 'var(--sv-primary)' }} />
        <circle cx="350" cy="170" r="4.5" style={{ fill: 'var(--sv-secondary)' }} />
        <circle cx="130" cy="170" r="4.5" style={{ fill: 'var(--sv-accent)' }} />
      </g>

      <circle cx="240" cy="170" r="58" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1" className="svg-pulse-ring" />
      <g filter={`url(#${id}-shadow)`}>
        <circle cx="240" cy="170" r="56" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.6" />
      </g>
      <line x1="240" y1="170" x2="240" y2="132" style={{ stroke: 'var(--sv-text)' }} strokeWidth="2.6" strokeLinecap="round" className="svg-spin-med" />
      <line x1="240" y1="170" x2="266" y2="170" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="240" cy="170" r="4.5" style={{ fill: 'var(--sv-primary)' }} />

      {[
        { x: 48, y: 72, label: 'AOC-4', sub: 'FINANCIALS', cls: 'svg-float' },
        { x: 324, y: 72, label: 'MGT-7', sub: 'ANNUAL', cls: 'svg-float-alt' },
        { x: 184, y: 260, label: 'DIR-3 KYC', sub: 'DIRECTORS', cls: 'svg-float' },
      ].map((f) => (
        <g key={f.label} transform={`translate(${f.x} ${f.y})`}>
          <g className={f.cls} filter={`url(#${id}-shadow)`}>
            <rect width="112" height="48" rx="13" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.2" />
            <text x="56" y="19" textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.5" fontWeight="700" letterSpacing="1">{f.sub}</text>
            <text x="56" y="35" textAnchor="middle" style={{ fill: 'var(--sv-text)' }} fontSize="12" fontWeight="800">{f.label}</text>
          </g>
        </g>
      ))}
    </svg>
  );
}

function AccountingScene({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 480 340" className="w-full h-full block" role="img" aria-label="Accounting dashboards and live MIS chart animation">
      <SceneDefs id={id} />
      <Backdrop id={id} />

      <g transform="translate(64 56)" filter={`url(#${id}-shadow)`}>
        <rect width="352" height="228" rx="18" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.2" />
        <circle cx="24" cy="22" r="3.5" style={{ fill: 'var(--sv-soft-strong)' }} />
        <circle cx="38" cy="22" r="3.5" style={{ fill: 'var(--sv-secondary)' }} />
        <circle cx="52" cy="22" r="3.5" style={{ fill: 'var(--sv-soft)' }} />
        <rect x="252" y="16" width="76" height="12" rx="6" style={{ fill: 'var(--sv-chip-bg)' }} />

        {[24, 130, 236].map((x, idx) => (
          <g key={x} transform={`translate(${x} 46)`}>
            <rect width="92" height="44" rx="10" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-card-border)' }} strokeWidth="0.8" />
            <rect x="12" y="12" width="38" height="6" rx="3" style={{ fill: 'var(--sv-secondary)' }} fillOpacity="0.6" />
            <rect x="12" y="25" width={idx === 1 ? 56 : 66} height="9" rx="4.5" style={{ fill: 'var(--sv-text)' }} fillOpacity="0.82" />
          </g>
        ))}

        <g transform="translate(24 108)">
          <rect width="304" height="96" rx="12" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-card-border)' }} strokeWidth="0.8" />
          {[
            { x: 26, h: 42, c: 'svg-bar-1', fill: 'var(--sv-soft-strong)' },
            { x: 68, h: 58, c: 'svg-bar-2', fill: 'var(--sv-secondary)' },
            { x: 110, h: 48, c: 'svg-bar-3', fill: 'var(--sv-soft-strong)' },
            { x: 152, h: 70, c: 'svg-bar-4', fill: 'var(--sv-primary)' },
            { x: 194, h: 54, c: 'svg-bar-2', fill: 'var(--sv-secondary)' },
            { x: 236, h: 76, c: 'svg-bar-1', fill: 'var(--sv-primary)' },
          ].map((b) => (
            <rect key={b.x} x={b.x} y={84 - b.h} width="26" height={b.h} rx="5" style={{ fill: b.fill }} className={b.c} />
          ))}
          <path d="M 24 62 Q 95 44 165 36 T 282 14" fill="none" style={{ stroke: 'var(--sv-text)' }} strokeWidth="2.4" strokeLinecap="round" className="svg-draw-line" />
        </g>
      </g>
    </svg>
  );
}

function PayrollScene({ id }: { id: string }) {
  const paths = [
    'M 160 170 Q 220 112 292 98',
    'M 160 170 L 292 170',
    'M 160 170 Q 220 228 292 242',
  ];
  return (
    <svg viewBox="0 0 480 340" className="w-full h-full block" role="img" aria-label="Payroll and quarterly TDS flow animation">
      <SceneDefs id={id} />
      <Backdrop id={id} />

      <g fill="none" style={{ stroke: 'var(--sv-line)' }} strokeWidth="1.8" strokeOpacity="0.45" strokeDasharray="5 7" className="svg-dash-flow">
        {paths.map((p) => <path key={p} d={p} />)}
      </g>
      {paths.map((p, i) => (
        <DataPacket key={`pp-${i}`} path={p} dur="2.6s" begin={`${i * 0.55}s`} />
      ))}

      <g transform="translate(52 130)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <rect width="108" height="80" rx="16" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.4" />
          <text x="54" y="34" textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="8" fontWeight="700" letterSpacing="1">TDS HUB</text>
          <text x="54" y="53" textAnchor="middle" style={{ fill: 'var(--sv-text)' }} fontSize="14" fontWeight="800">24Q · 26Q</text>
        </g>
      </g>

      {[
        { y: 74, title: 'Form 16', sub: 'SALARY TDS', cls: 'svg-float' },
        { y: 146, title: 'PF & ESIC', sub: 'PAYROLL', cls: 'svg-float-alt' },
        { y: 218, title: 'Challan 281', sub: 'MONTHLY', cls: 'svg-float' },
      ].map((c, i) => (
        <g key={c.title} transform={`translate(292 ${c.y})`}>
          <g className={c.cls} filter={`url(#${id}-shadow)`}>
            <rect width="136" height="48" rx="13" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.2" />
            <g className={`svg-check-${i + 1}`}>
              <circle cx="22" cy="24" r="9" style={{ fill: 'var(--sv-chip-bg)' }} />
              <path d="M18.5 24 l2.5 2.5 l5 -5" fill="none" style={{ stroke: 'var(--sv-text)' }} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <text x="38" y="21" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.5" fontWeight="700" letterSpacing="1">{c.sub}</text>
            <text x="38" y="35" style={{ fill: 'var(--sv-text)' }} fontSize="11.5" fontWeight="800">{c.title}</text>
          </g>
        </g>
      ))}
    </svg>
  );
}

function FinancialScene({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 480 340" className="w-full h-full block" role="img" aria-label="Financial advisory valuation and growth trajectory animation">
      <SceneDefs id={id} />
      <Backdrop id={id} gx={300} gy={145} />

      <circle cx="318" cy="126" r="88" fill="none" style={{ stroke: 'var(--sv-ring)' }} />
      <circle cx="318" cy="126" r="56" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeDasharray="6 8" className="svg-spin-slow" />

      <line x1="68" y1="264" x2="412" y2="264" style={{ stroke: 'var(--sv-card-border)' }} strokeWidth="1.5" />
      <line x1="68" y1="264" x2="68" y2="66" style={{ stroke: 'var(--sv-card-border)' }} strokeWidth="1.5" />

      <rect x="96" y="210" width="34" height="54" rx="6" style={{ fill: 'var(--sv-soft)' }} className="svg-bar-1" />
      <rect x="150" y="182" width="34" height="82" rx="6" style={{ fill: 'var(--sv-soft-strong)' }} className="svg-bar-2" />
      <rect x="204" y="156" width="34" height="108" rx="6" style={{ fill: 'var(--sv-secondary)' }} fillOpacity="0.65" className="svg-bar-3" />
      <rect x="258" y="128" width="34" height="136" rx="6" style={{ fill: 'var(--sv-secondary)' }} className="svg-bar-4" />
      <rect x="312" y="96" width="34" height="168" rx="6" style={{ fill: 'var(--sv-primary)' }} className="svg-bar-2" />

      <path d="M 86 226 Q 172 192 246 146 T 390 78" fill="none" style={{ stroke: 'var(--sv-text)' }} strokeWidth="3" strokeLinecap="round" className="svg-draw-line" />
      <circle cx="390" cy="78" r="6.5" style={{ fill: 'var(--sv-primary)' }} className="svg-beacon" />
      <circle cx="390" cy="78" r="14" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.5" className="svg-pulse-ring" />

      <g transform="translate(88 74)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <rect width="118" height="48" rx="13" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.2" />
          <text x="16" y="20" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.5" fontWeight="700" letterSpacing="1">ADVISORY</text>
          <text x="16" y="36" style={{ fill: 'var(--sv-text)' }} fontSize="12.5" fontWeight="800">DCF &amp; CMA</text>
        </g>
      </g>
    </svg>
  );
}

function StartupScene({ id }: { id: string }) {
  const arc = 'M 74 268 Q 186 244 294 128';
  return (
    <svg viewBox="0 0 480 340" className="w-full h-full block" role="img" aria-label="Startup growth trajectory and DPIIT support animation">
      <SceneDefs id={id} />
      <Backdrop id={id} gx={295} gy={145} />

      <path d={arc} fill="none" style={{ stroke: 'var(--sv-line)' }} strokeWidth="2" strokeOpacity="0.5" strokeDasharray="6 8" className="svg-dash-flow" />
      <DataPacket path={arc} dur="3.2s" r={3.6} />

      <circle cx="110" cy="256" r="5" style={{ fill: 'var(--sv-soft-strong)' }} />
      <circle cx="186" cy="218" r="6" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />

      {/* Stylized Rocket */}
      <g transform="translate(302 122) rotate(38)">
        <g className="svg-rocket-bob" filter={`url(#${id}-shadow)`}>
          <path d="M0 -42 C18 -20 18 12 14 28 H-14 C-18 12 -18 -20 0 -42 Z" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-primary)' }} strokeWidth="1.6" />
          <path d="M0 -42 C10 -28 13 -12 13 -4 H-13 C-13 -12 -10 -28 0 -42 Z" style={{ fill: 'var(--sv-primary)' }} />
          <circle cx="0" cy="-2" r="7" style={{ fill: 'var(--sv-secondary)', stroke: 'var(--sv-card)' }} strokeWidth="2" />
          <path d="M-14 14 L-26 28 L-12 28 Z" style={{ fill: 'var(--sv-secondary)' }} />
          <path d="M14 14 L26 28 L12 28 Z" style={{ fill: 'var(--sv-secondary)' }} />
          <path d="M-8 28 Q0 54 8 28 Z" style={{ fill: 'var(--sv-secondary)' }} className="svg-flicker" />
        </g>
      </g>

      <g transform="translate(58 76)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <rect width="124" height="50" rx="13" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.2" />
          <text x="16" y="20" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.5" fontWeight="700" letterSpacing="1">STARTUP INDIA</text>
          <text x="16" y="36" style={{ fill: 'var(--sv-text)' }} fontSize="12" fontWeight="800">DPIIT · 80-IAC</text>
        </g>
      </g>

      <g transform="translate(292 234)">
        <g className="svg-float-alt" filter={`url(#${id}-shadow)`}>
          <rect width="128" height="50" rx="13" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.2" />
          <text x="16" y="20" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.5" fontWeight="700" letterSpacing="1">GOVERNANCE</text>
          <text x="16" y="36" style={{ fill: 'var(--sv-text)' }} fontSize="12" fontWeight="800">Virtual CFO</text>
        </g>
      </g>
    </svg>
  );
}

export function ServiceAnimatedVisual({
  slug,
  className = '',
  forceDark = false,
  transparent = false,
}: ServiceAnimatedVisualProps) {
  const reactId = useId();
  const safeId = `sv-${reactId.replace(/[^a-z0-9]/gi, '')}`;

  const renderScene = () => {
    switch (slug) {
      case 'income-tax-advisory':
        return <IncomeTaxScene id={safeId} />;
      case 'gst-compliance':
        return <GstScene id={safeId} />;
      case 'audit-assurance':
        return <AuditScene id={safeId} />;
      case 'company-incorporation':
        return <IncorporationScene id={safeId} />;
      case 'roc-compliance':
        return <RocScene id={safeId} />;
      case 'accounting-bookkeeping':
        return <AccountingScene id={safeId} />;
      case 'payroll-tds-compliance':
        return <PayrollScene id={safeId} />;
      case 'financial-advisory':
        return <FinancialScene id={safeId} />;
      case 'startup-sme-support':
        return <StartupScene id={safeId} />;
      default:
        return <OverviewScene id={safeId} />;
    }
  };

  return (
    <div
      className={`sv-canvas ${forceDark ? 'sv-canvas-dark' : ''} ${transparent ? 'sv-transparent overflow-visible' : 'overflow-hidden'} relative w-full h-full transition-colors duration-300 ${className}`}
    >
      {renderScene()}
    </div>
  );
}
