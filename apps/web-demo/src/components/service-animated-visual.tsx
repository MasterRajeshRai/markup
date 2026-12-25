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
    'M 148 82 Q 192 108 206 144',
    'M 332 82 Q 288 108 274 144',
    'M 148 250 Q 192 224 206 196',
    'M 332 250 Q 288 224 274 196',
    'M 240 54 L 240 124',
    'M 86 170 L 194 170',
    'M 394 170 L 286 170',
  ];
  return (
    <svg viewBox="0 0 480 340" className="w-full h-full block" role="img" aria-label="Deevars integrated CA and corporate governance network">
      <SceneDefs id={id} />
      <Backdrop id={id} gx={240} gy={170} />

      {/* Concentric Governance Orbits (dead-center view-box pivots) */}
      <circle cx="240" cy="170" r="142" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1" opacity="0.4" />
      <g className="svg-orbit-center" style={{ transformBox: 'view-box', transformOrigin: '240px 170px' }}>
        <circle cx="240" cy="170" r="120" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.2" strokeDasharray="6 10" />
        <circle cx="360" cy="170" r="4.2" style={{ fill: 'var(--sv-primary)' }} />
        <circle cx="120" cy="170" r="3.8" style={{ fill: 'var(--sv-secondary)' }} />
        <circle cx="240" cy="50" r="3.2" style={{ fill: 'var(--sv-secondary)' }} opacity="0.7" />
      </g>
      <g className="svg-orbit-center" style={{ transformBox: 'view-box', transformOrigin: '240px 170px', animationDirection: 'reverse', animationDuration: '22s' }}>
        <circle cx="240" cy="170" r="84" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.2" strokeDasharray="20 12" opacity="0.55" />
        <circle cx="240" cy="86" r="3.6" style={{ fill: 'var(--sv-primary)' }} />
        <circle cx="240" cy="254" r="3" style={{ fill: 'var(--sv-secondary)' }} opacity="0.75" />
      </g>

      {/* Connector Paths + Traveling Data Packets */}
      <g fill="none" style={{ stroke: 'var(--sv-line)' }} strokeWidth="1.5" strokeOpacity="0.42" strokeDasharray="5 7" className="svg-dash-flow">
        {paths.map((p) => <path key={p} d={p} />)}
      </g>
      {paths.slice(0, 4).map((p, i) => (
        <DataPacket key={`pkt-${i}`} path={p} dur={`${2.6 + i * 0.3}s`} begin={`${i * 0.55}s`} r={3.2} />
      ))}

      {/* Subtle Satellite Dots for Additional Practice Areas */}
      {[
        { x: 240, y: 40, label: 'STARTUP' },
        { x: 64, y: 170, label: 'TDS' },
        { x: 416, y: 170, label: 'MIS' },
      ].map((sat) => (
        <g key={sat.label} transform={`translate(${sat.x} ${sat.y})`}>
          <g className="svg-float-alt" filter={`url(#${id}-shadow)`}>
            <rect x="-32" y="-12" width="64" height="24" rx="12" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1" />
            <text x="0" y="3.2" textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7" fontWeight="800" letterSpacing="0.8">
              {sat.label}
            </text>
          </g>
        </g>
      ))}

      {/* Pulsing Core Rings */}
      <circle cx="240" cy="170" r="46" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.4" className="svg-pulse-ring" />
      <circle cx="240" cy="170" r="46" fill="none" style={{ stroke: 'var(--sv-primary)', animationDelay: '1.3s' }} strokeWidth="1" className="svg-pulse-ring" />

      {/* Central Shield Emblem with Official Geometric ₹ Symbol */}
      <g transform="translate(240 170)" filter={`url(#${id}-shadow)`}>
        <circle r="46" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.6" />
        <circle r="37" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="0.9" opacity="0.65" />
        <path d="M0 -24 L19 -15.5 V-1.5 C19 11.5 10.5 21.5 0 25.5 C-10.5 21.5 -19 11.5 -19 -1.5 V-15.5 Z" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-text)' }} strokeWidth="1.9" strokeLinejoin="round" />
        <g transform="translate(0 -0.5)">
          <path
            d="M-6.5 -9.5 H6.5 M-6.5 -4 H6.5 M-1 -9.5 C3 -9.5 4.8 -7.2 4.8 -4.2 C4.8 -1.2 2.4 1.2 -2.6 1.2 H-6.2 L4.2 10.2"
            fill="none"
            style={{ stroke: 'var(--sv-primary)' }}
            strokeWidth="2.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>

      {/* 4 Primary Orbiting Practice Cards with Crisp Icons */}
      {[
        { x: 28, y: 58, sub: 'DIRECT TAX', title: 'Income Tax', cls: 'svg-float', icon: 'calc' },
        { x: 332, y: 58, sub: 'INDIRECT TAX', title: 'GST Filing', cls: 'svg-float-alt', icon: 'up' },
        { x: 28, y: 230, sub: 'ASSURANCE', title: 'Tax Audit', cls: 'svg-float-alt', icon: 'check' },
        { x: 332, y: 230, sub: 'CORPORATE', title: 'ROC & CFO', cls: 'svg-float', icon: 'trend' },
      ].map((c) => (
        <g key={c.title} transform={`translate(${c.x} ${c.y})`}>
          <g className={c.cls} filter={`url(#${id}-shadow)`}>
            <rect width="120" height="52" rx="14" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.2" />
            <circle cx="24" cy="26" r="11" style={{ fill: 'var(--sv-chip-bg)' }} />
            {c.icon === 'calc' && (
              <rect x="19" y="20.5" width="10" height="11" rx="2" fill="none" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="1.5" />
            )}
            {c.icon === 'up' && (
              <path d="M24 30 v-8 M20.5 25.5 l3.5 -3.5 l3.5 3.5" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            )}
            {c.icon === 'check' && (
              <path d="M19.8 26 l2.8 2.9 l5.4 -5.6" fill="none" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            )}
            {c.icon === 'trend' && (
              <path d="M19 30 l3.5 -4.2 l2.8 2.2 l4.2 -5.2" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            )}
            <text x="42" y="21.5" style={{ fill: 'var(--sv-text-muted)' }} fontSize="6.9" fontWeight="700" letterSpacing="0.9">{c.sub}</text>
            <text x="42" y="36.5" style={{ fill: 'var(--sv-text)' }} fontSize="11.5" fontWeight="800">{c.title}</text>
          </g>
        </g>
      ))}

      {/* Bottom Unified Status Pill */}
      <g transform="translate(240 312)" filter={`url(#${id}-shadow)`}>
        <rect x="-102" y="-14" width="204" height="28" rx="14" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.1" />
        <circle cx="-84" cy="0" r="3.4" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
        <text x="4" y="3.4" textAnchor="middle" style={{ fill: 'var(--sv-text)' }} fontSize="8.2" fontWeight="800" letterSpacing="0.9">9 PRACTICE AREAS · ICAI &amp; ICSI</text>
      </g>
    </svg>
  );
}

function IncomeTaxScene({ id }: { id: string }) {
  const inPath = 'M 102 142 C 138 142, 132 184, 168 184';
  const outPath = 'M 432 198 C 466 198, 464 134, 498 134';

  return (
    <svg viewBox="0 0 640 452" preserveAspectRatio="xMidYMid meet" className="w-full h-full block" role="img" aria-label="Animated income tax reconciliation, regime optimization, and scrutiny shield visual">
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
      {/* Subtle Architectural Orbit Rings (dead-center pivot) */}
      <g className="svg-orbit-center" style={{ transformBox: 'view-box', transformOrigin: '300px 210px' }}>
        <circle cx="300" cy="210" r="184" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1" strokeDasharray="3 12" />
        <circle cx="484" cy="210" r="3.8" style={{ fill: 'var(--sv-secondary)' }} opacity="0.65" />
        <circle cx="116" cy="210" r="3.2" style={{ fill: 'var(--sv-primary)' }} opacity="0.5" />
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
        <rect x="182" y="22" width="60" height="24" rx="12" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1" />
        <text x="212" y="37.5" textAnchor="middle" style={{ fill: 'var(--sv-text)' }} fontSize="9" fontWeight="800" letterSpacing="0.5">ITR · FY</text>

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
          <g className="svg-orbit-center" style={{ transformBox: 'view-box', transformOrigin: '62px 45px' }}>
            <circle cx="62" cy="45" r="24" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.2" strokeDasharray="4 6" />
          </g>
          <g transform="translate(62 45)">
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
  const p2 = 'M 132 126 L 218 214';
  const p3 = 'M 348 126 L 262 214';
  return (
    <svg viewBox="0 0 480 340" className="w-full h-full block" role="img" aria-label="GST reconciliation and Input Tax Credit matching animation">
      <SceneDefs id={id} />
      <Backdrop id={id} gx={240} gy={156} />

      {/* Concentric Background Reconciliation Rings */}
      <circle cx="240" cy="148" r="108" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1" opacity="0.45" />
      <circle cx="240" cy="148" r="76" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1" strokeDasharray="4 8" opacity="0.65" />

      {/* Animated Conduit Paths + Packets */}
      <g fill="none" style={{ stroke: 'var(--sv-line)' }} strokeWidth="1.8" strokeOpacity="0.45" strokeDasharray="6 8" className="svg-dash-flow">
        <path d={p1} />
        <path d={p2} />
        <path d={p3} />
      </g>
      <DataPacket path={p1} dur="2.6s" />
      <DataPacket path={p2} dur="3s" begin="0.7s" />
      <DataPacket path={p3} dur="3s" begin="1.4s" />

      {/* Top micro pill: GSTR-9 / 9C Annual */}
      <g transform="translate(188 28)">
        <g className="svg-float-alt" filter={`url(#${id}-shadow)`}>
          <rect width="104" height="28" rx="14" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1" />
          <circle cx="14" cy="14" r="3.2" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
          <text x="24" y="17.2" style={{ fill: 'var(--sv-text)' }} fontSize="8" fontWeight="800" letterSpacing="0.7">
            GSTR-9 / 9C
          </text>
        </g>
      </g>

      {/* Central Spinning Reconciliation Hub (dead-center pivot) */}
      <g className="svg-orbit-center" style={{ transformBox: 'view-box', transformOrigin: '240px 148px' }}>
        <circle cx="240" cy="148" r="48" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.5" strokeDasharray="14 9" opacity="0.7" />
        <circle cx="288" cy="148" r="3.2" style={{ fill: 'var(--sv-primary)' }} />
        <circle cx="192" cy="148" r="2.8" style={{ fill: 'var(--sv-secondary)' }} />
      </g>
      <circle cx="240" cy="148" r="34" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.3" className="svg-pulse-ring" />
      <g filter={`url(#${id}-shadow)`}>
        <circle cx="240" cy="148" r="34" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.6" />
      </g>
      <circle cx="240" cy="148" r="27" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="0.9" opacity="0.6" />
      <text x="240" y="144" textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.4" fontWeight="700" letterSpacing="1.1">ITC</text>
      <text x="240" y="158" textAnchor="middle" style={{ fill: 'var(--sv-text)' }} fontSize="11" fontWeight="800">MATCH</text>

      {/* GSTR-1 (Outward Supplies) */}
      <g transform="translate(36 66)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <rect width="124" height="62" rx="15" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.2" />
          <circle cx="24" cy="31" r="11" style={{ fill: 'var(--sv-chip-bg)' }} />
          <path d="M24 35 v-8 M20.5 30.5 l3.5 -3.5 l3.5 3.5" fill="none" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <text x="42" y="25" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.2" fontWeight="700" letterSpacing="0.9">OUTWARD</text>
          <text x="42" y="41" style={{ fill: 'var(--sv-text)' }} fontSize="14" fontWeight="800">GSTR-1</text>
          <circle cx="108" cy="16" r="3.2" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
        </g>
      </g>

      {/* GSTR-2B (Auto-Draft ITC) */}
      <g transform="translate(320 66)">
        <g className="svg-float-alt" filter={`url(#${id}-shadow)`}>
          <rect width="124" height="62" rx="15" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.2" />
          <circle cx="24" cy="31" r="11" style={{ fill: 'var(--sv-chip-bg)' }} />
          <path d="M24 27 v8 M20.5 31.5 l3.5 3.5 l3.5 -3.5" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <text x="42" y="25" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.2" fontWeight="700" letterSpacing="0.9">AUTO-DRAFT</text>
          <text x="42" y="41" style={{ fill: 'var(--sv-text)' }} fontSize="14" fontWeight="800">GSTR-2B</text>
          <circle cx="108" cy="16" r="3.2" style={{ fill: 'var(--sv-primary)' }} className="svg-beacon" />
        </g>
      </g>

      {/* GSTR-3B Summary Return Card */}
      <g transform="translate(148 214)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <rect width="184" height="76" rx="17" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.35" />
          <line x1="22" y1="1.2" x2="162" y2="1.2" style={{ stroke: 'var(--sv-accent-border)' }} strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
          <text x="92" y="23" textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.4" fontWeight="700" letterSpacing="1.2">SUMMARY RETURN · FILED</text>
          <text x="92" y="43" textAnchor="middle" style={{ fill: 'var(--sv-text)' }} fontSize="16" fontWeight="800">GSTR-3B</text>
          <rect x="24" y="54" width="136" height="5" rx="2.5" style={{ fill: 'var(--sv-track)' }} />
          <rect x="24" y="54" width="112" height="5" rx="2.5" style={{ fill: 'var(--sv-secondary)' }} className="svg-meter" />
          <text x="92" y="69" textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="6.7" fontWeight="700" letterSpacing="0.8">RULE 37A ITC VERIFIED</text>
        </g>
      </g>

      {/* Bottom Corner Micro Pills */}
      <g transform="translate(36 244)">
        <g className="svg-float-alt" filter={`url(#${id}-shadow)`}>
          <rect width="88" height="28" rx="14" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1" />
          <text x="44" y="17.2" textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.3" fontWeight="800" letterSpacing="0.6">ASMT-10</text>
        </g>
      </g>
      <g transform="translate(356 244)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <rect width="88" height="28" rx="14" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1" />
          <text x="44" y="17.2" textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.3" fontWeight="800" letterSpacing="0.6">E-INVOICE</text>
        </g>
      </g>
    </svg>
  );
}

function AuditScene({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 480 340" className="w-full h-full block" role="img" aria-label="Statutory and tax audit radar verification animation">
      <SceneDefs id={id} />
      <Backdrop id={id} gx={240} gy={170} />

      <circle cx="240" cy="170" r="134" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1" opacity="0.55" />
      <g className="svg-orbit-center" style={{ transformBox: 'view-box', transformOrigin: '240px 170px' }}>
        <circle cx="240" cy="170" r="114" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.4" strokeDasharray="8 12" />
        <circle cx="240" cy="56" r="3.6" style={{ fill: 'var(--sv-secondary)' }} />
        <circle cx="126" cy="170" r="3" style={{ fill: 'var(--sv-primary)' }} opacity="0.7" />
      </g>

      {/* Subtle Stacked Sheet Depth */}
      <g transform="translate(152 62) rotate(2.5)">
        <rect width="184" height="218" rx="16" style={{ fill: 'var(--sv-card-alt)', stroke: 'var(--sv-card-border)' }} strokeWidth="1" opacity="0.65" />
      </g>

      {/* Ledger Document */}
      <g transform="translate(142 58)" filter={`url(#${id}-shadow)`}>
        <rect width="192" height="224" rx="17" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.25" />
        <line x1="22" y1="1.2" x2="170" y2="1.2" style={{ stroke: 'var(--sv-accent-border)' }} strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
        <text x="20" y="26" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.3" fontWeight="700" letterSpacing="1.1">STATUTORY AUDIT</text>
        <text x="20" y="42" style={{ fill: 'var(--sv-text)' }} fontSize="11.5" fontWeight="800">Sec 44AB · Books</text>
        <line x1="20" y1="52" x2="172" y2="52" style={{ stroke: 'var(--sv-card-border)' }} strokeWidth="0.9" />

        {[66, 96, 126, 156].map((y, i) => (
          <g key={y} transform={`translate(20 ${y})`}>
            <g className={`svg-check-${i + 1}`}>
              <circle cx="8" cy="8" r="7.2" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-secondary)' }} strokeWidth="1.25" />
              <path d="M5 8 l2.2 2.2 l4 -4" fill="none" style={{ stroke: 'var(--sv-text)' }} strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <rect x="24" y="4" width={124 - i * 10} height="8" rx="4" style={{ fill: 'var(--sv-track)' }} />
            <rect x="24" y="4" width={(124 - i * 10) * 0.65} height="8" rx="4" style={{ fill: i % 2 === 0 ? 'var(--sv-secondary)' : 'var(--sv-soft-strong)' }} />
          </g>
        ))}

        {/* Bottom True & Fair Seal Bar */}
        <g transform="translate(20 186)">
          <rect width="152" height="24" rx="8" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-accent-border)' }} strokeWidth="0.9" />
          <circle cx="14" cy="12" r="3.2" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
          <text x="24" y="15" style={{ fill: 'var(--sv-text)' }} fontSize="7.4" fontWeight="800" letterSpacing="0.8">TRUE &amp; FAIR VIEW</text>
          <text x="142" y="15" textAnchor="end" style={{ fill: 'var(--sv-secondary)' }} fontSize="7" fontWeight="800">OK</text>
        </g>

        <g className="svg-scan-y">
          <rect x="10" y="54" width="172" height="18" fill={`url(#${id}-scan-area)`} />
          <rect x="10" y="70" width="172" height="2.4" rx="1.2" fill={`url(#${id}-scan)`} />
        </g>
      </g>

      {/* Magnifying Seal (UDIN) */}
      <g transform="translate(332 198)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <line x1="25" y1="25" x2="48" y2="48" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="7" strokeLinecap="round" />
          <line x1="30" y1="30" x2="45" y2="45" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="0" cy="0" r="35" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-primary)' }} strokeWidth="2.6" />
          <path d="M-21 -14 A25 25 0 0 1 10 -23" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
          <text x="0" y="-3" textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="6.4" fontWeight="700" letterSpacing="1">ICAI</text>
          <text x="0" y="9" textAnchor="middle" style={{ fill: 'var(--sv-text)' }} fontSize="11" fontWeight="800" letterSpacing="0.8">UDIN</text>
        </g>
      </g>
      <g className="svg-orbit-center" style={{ transformBox: 'view-box', transformOrigin: '332px 198px' }}>
        <circle cx="332" cy="198" r="25" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.2" strokeDasharray="4 4" />
      </g>

      {/* Left Upper Card: Form 3CD */}
      <g transform="translate(28 74)">
        <g className="svg-float-alt" filter={`url(#${id}-shadow)`}>
          <rect width="104" height="50" rx="13" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.15" />
          <circle cx="20" cy="25" r="8.5" style={{ fill: 'var(--sv-chip-bg)' }} />
          <path d="M17 25 l2.2 2.2 l4 -4.2" fill="none" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <text x="35" y="21" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7" fontWeight="700" letterSpacing="0.9">REPORT</text>
          <text x="35" y="35" style={{ fill: 'var(--sv-text)' }} fontSize="11" fontWeight="800">Form 3CD</text>
        </g>
      </g>

      {/* Left Lower Card: CARO 2020 */}
      <g transform="translate(28 214)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <rect width="104" height="50" rx="13" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.15" />
          <circle cx="20" cy="25" r="8.5" style={{ fill: 'var(--sv-chip-bg)' }} />
          <rect x="16.5" y="21.5" width="7" height="7" rx="1.5" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.4" />
          <text x="35" y="21" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7" fontWeight="700" letterSpacing="0.9">IFC READY</text>
          <text x="35" y="35" style={{ fill: 'var(--sv-text)' }} fontSize="10.2" fontWeight="800">CARO 2020</text>
        </g>
      </g>
    </svg>
  );
}

function IncorporationScene({ id }: { id: string }) {
  const leftFlow = 'M 158 104 Q 175 112 184 128';
  const rightFlow = 'M 296 128 Q 308 112 324 106';
  return (
    <svg viewBox="0 0 480 340" className="w-full h-full block" role="img" aria-label="Company and LLP incorporation blueprint animation">
      <SceneDefs id={id} />
      <Backdrop id={id} gx={240} gy={185} />

      {/* Subtle Blueprint Orbit Ring */}
      <circle cx="240" cy="176" r="128" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1" strokeDasharray="4 9" opacity="0.55" />

      {/* Connecting Registration Flows */}
      <g fill="none" style={{ stroke: 'var(--sv-line)' }} strokeWidth="1.6" strokeOpacity="0.45" strokeDasharray="5 6" className="svg-dash-flow">
        <path d={leftFlow} />
        <path d={rightFlow} />
      </g>
      <DataPacket path={leftFlow} dur="2.2s" r={2.8} />
      <DataPacket path={rightFlow} dur="2.2s" begin="1.1s" r={2.8} />

      {/* Foundation Platform */}
      <ellipse cx="240" cy="266" rx="142" ry="20" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-ring)' }} strokeWidth="1.1" />
      <ellipse cx="240" cy="262" rx="122" ry="12" style={{ fill: 'var(--sv-card-alt)', stroke: 'var(--sv-card-border)' }} strokeWidth="0.9" opacity="0.7" />

      {/* Side Wings */}
      <path d="M124 258 V178 L180 156 V258 Z" style={{ fill: 'var(--sv-card-alt)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.1" />
      {[184, 206, 228].map((wy) => (
        <rect key={`lw-${wy}`} x="142" y={wy} width="22" height="10" rx="2" style={{ fill: 'var(--sv-soft-strong)' }} opacity="0.65" />
      ))}
      <path d="M300 258 V162 L356 184 V258 Z" style={{ fill: 'var(--sv-card-alt)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.1" />
      {[184, 206, 228].map((wy) => (
        <rect key={`rw-${wy}`} x="316" y={wy} width="22" height="10" rx="2" style={{ fill: 'var(--sv-soft-strong)' }} opacity="0.65" />
      ))}

      {/* Central Corporate Tower */}
      <g className="svg-float" filter={`url(#${id}-shadow)`}>
        <path d="M180 258 V112 L240 82 L300 112 V258 Z" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.5" />
        <path d="M240 82 V258" style={{ stroke: 'var(--sv-card-border)' }} strokeWidth="1" opacity="0.75" />
        {[128, 156, 184, 212].map((y, r) => (
          <g key={y} className={r === 1 ? 'svg-row-1' : r === 2 ? 'svg-row-2' : undefined}>
            <rect x="196" y={y} width="14" height="14" rx="2.5" style={{ fill: r % 2 === 0 ? 'var(--sv-secondary)' : 'var(--sv-soft-strong)' }} />
            <rect x="218" y={y} width="14" height="14" rx="2.5" style={{ fill: 'var(--sv-soft-strong)' }} />
            <rect x="248" y={y} width="14" height="14" rx="2.5" style={{ fill: 'var(--sv-soft)' }} />
            <rect x="270" y={y} width="14" height="14" rx="2.5" style={{ fill: r % 2 === 1 ? 'var(--sv-secondary)' : 'var(--sv-soft-strong)' }} />
          </g>
        ))}
        {/* Clean entrance doorway */}
        <rect x="228" y="236" width="24" height="22" rx="4" style={{ fill: 'var(--sv-primary)' }} fillOpacity="0.85" />
        <line x1="240" y1="236" x2="240" y2="258" stroke="#FFFFFF" strokeWidth="1" opacity="0.6" />
        {/* Spire Beacon */}
        <line x1="240" y1="82" x2="240" y2="52" style={{ stroke: 'var(--sv-text)' }} strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="240" cy="50" r="5" style={{ fill: 'var(--sv-primary)' }} className="svg-beacon" />
        <circle cx="240" cy="50" r="11" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.2" className="svg-pulse-ring" />
      </g>

      {/* Top-Left: SPICe+ Card with icon */}
      <g transform="translate(34 74)">
        <g className="svg-float-alt" filter={`url(#${id}-shadow)`}>
          <rect width="124" height="52" rx="14" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.2" />
          <circle cx="22" cy="26" r="10" style={{ fill: 'var(--sv-chip-bg)' }} />
          <path d="M18 26 h8 M22 22 v8" fill="none" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="1.8" strokeLinecap="round" />
          <text x="39" y="21" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.2" fontWeight="700" letterSpacing="1">MCA PORTAL</text>
          <text x="39" y="37" style={{ fill: 'var(--sv-text)' }} fontSize="13" fontWeight="800">SPICe+</text>
        </g>
      </g>

      {/* Top-Right: COI · CIN Card */}
      <g transform="translate(322 76)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <rect width="124" height="52" rx="14" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.25" />
          <circle cx="22" cy="26" r="10" style={{ fill: 'var(--sv-chip-bg)' }} />
          <path d="M18 26 l2.8 2.8 l5.2 -5.4" fill="none" style={{ stroke: 'var(--sv-text)' }} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <text x="39" y="21" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.2" fontWeight="700" letterSpacing="1">ISSUED</text>
          <text x="39" y="37" style={{ fill: 'var(--sv-text)' }} fontSize="11.5" fontWeight="800">COI · CIN</text>
        </g>
      </g>

      {/* Bottom Corner Statutory Micro Pills */}
      <g transform="translate(36 232)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <rect width="84" height="30" rx="15" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1" />
          <circle cx="14" cy="15" r="3" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
          <text x="24" y="18.2" style={{ fill: 'var(--sv-text)' }} fontSize="7.8" fontWeight="800" letterSpacing="0.5">PAN · TAN</text>
        </g>
      </g>
      <g transform="translate(360 232)">
        <g className="svg-float-alt" filter={`url(#${id}-shadow)`}>
          <rect width="84" height="30" rx="15" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1" />
          <circle cx="14" cy="15" r="3" style={{ fill: 'var(--sv-primary)' }} className="svg-beacon" />
          <text x="24" y="18.2" style={{ fill: 'var(--sv-text)' }} fontSize="7.8" fontWeight="800" letterSpacing="0.5">INC-20A</text>
        </g>
      </g>
    </svg>
  );
}

function RocScene({ id }: { id: string }) {
  const dialTicks = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <svg viewBox="0 0 480 340" className="w-full h-full block" role="img" aria-label="ROC and corporate law governance cycle animation">
      <SceneDefs id={id} />
      <Backdrop id={id} />

      <g className="svg-orbit-center" style={{ transformBox: 'view-box', transformOrigin: '240px 170px' }}>
        <circle cx="240" cy="170" r="110" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.5" strokeDasharray="10 10" />
        <circle cx="240" cy="60" r="5.5" style={{ fill: 'var(--sv-primary)' }} />
        <circle cx="350" cy="170" r="4.5" style={{ fill: 'var(--sv-secondary)' }} />
        <circle cx="130" cy="170" r="4.5" style={{ fill: 'var(--sv-accent)' }} />
      </g>

      <circle cx="240" cy="170" r="58" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1" className="svg-pulse-ring" />
      <g filter={`url(#${id}-shadow)`}>
        <circle cx="240" cy="170" r="56" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.6" />
      </g>

      {/* Subtle inner dial ring & 12 hour markers */}
      <circle cx="240" cy="170" r="48" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1" opacity="0.65" />
      <g aria-hidden="true">
        {dialTicks.map((deg) => {
          const isQuarter = deg % 90 === 0;
          return (
            <line
              key={deg}
              x1="240"
              y1={isQuarter ? 123 : 126}
              x2="240"
              y2="131"
              transform={`rotate(${deg} 240 170)`}
              style={{ stroke: isQuarter ? 'var(--sv-primary)' : 'var(--sv-text-muted)' }}
              strokeWidth={isQuarter ? 2.2 : 1.3}
              strokeLinecap="round"
              opacity={isQuarter ? 0.9 : 0.5}
            />
          );
        })}
      </g>

      {/* Clock hands pivoted strictly at center (240, 170) */}
      <g className="svg-clock-hour" style={{ transformBox: 'view-box', transformOrigin: '240px 170px' }}>
        <line x1="240" y1="170" x2="266" y2="170" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="3.2" strokeLinecap="round" />
      </g>
      <g className="svg-clock-minute" style={{ transformBox: 'view-box', transformOrigin: '240px 170px' }}>
        <line x1="240" y1="170" x2="240" y2="132" style={{ stroke: 'var(--sv-text)' }} strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <circle cx="240" cy="170" r="5" style={{ fill: 'var(--sv-primary)' }} />
      <circle cx="240" cy="170" r="2" style={{ fill: 'var(--sv-card)' }} />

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
    <svg viewBox="0 0 480 340" className="w-full h-full block" role="img" aria-label="Accounting double-entry ledger, bank reconciliation, and MIS reporting animation">
      <SceneDefs id={id} />
      <Backdrop id={id} />

      {/* Subtle dotted ledger flow lines behind main window */}
      <g fill="none" style={{ stroke: 'var(--sv-line)' }} strokeWidth="1.4" strokeOpacity="0.35" strokeDasharray="4 6" className="svg-dash-flow">
        <path d="M 60 88 Q 108 88 120 112" />
        <path d="M 420 250 Q 382 250 370 228" />
      </g>

      {/* Main Executive Ledger & MIS Frame */}
      <g transform="translate(76 58)" filter={`url(#${id}-shadow)`}>
        <rect width="328" height="224" rx="18" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.3" />

        {/* Header Bar */}
        <circle cx="20" cy="20" r="3" style={{ fill: 'var(--sv-soft-strong)' }} />
        <circle cx="32" cy="20" r="3" style={{ fill: 'var(--sv-secondary)' }} />
        <circle cx="44" cy="20" r="3" style={{ fill: 'var(--sv-soft)' }} />
        <text x="60" y="23.5" style={{ fill: 'var(--sv-text)' }} fontSize="9.5" fontWeight="800" letterSpacing="0.8">
          BOOKS &amp; MIS
        </text>
        <g transform="translate(230 11)">
          <rect width="80" height="18" rx="9" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-card-border)' }} strokeWidth="0.9" />
          <circle cx="12" cy="9" r="3" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
          <text x="21" y="12.2" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.4" fontWeight="700" letterSpacing="0.7">
            LIVE SYNC
          </text>
        </g>
        <line x1="16" y1="36" x2="312" y2="36" style={{ stroke: 'var(--sv-card-border)' }} strokeWidth="1" />

        {/* Left Panel: Double-Entry T-Account / Ledger */}
        <g transform="translate(18 48)">
          <rect width="144" height="118" rx="12" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-card-border)' }} strokeWidth="0.9" />
          <text x="12" y="17" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7" fontWeight="700" letterSpacing="0.9">
            DR (₹)
          </text>
          <text x="132" y="17" textAnchor="end" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7" fontWeight="700" letterSpacing="0.9">
            CR (₹)
          </text>
          {/* Classic T-account bar */}
          <line x1="10" y1="23" x2="134" y2="23" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="1.5" strokeOpacity="0.55" />
          <line x1="72" y1="23" x2="72" y2="90" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="1.2" strokeOpacity="0.35" strokeDasharray="3 2" />

          {/* Animated Journal Rows */}
          {[
            { y: 31, cls: 'svg-row-1', lW: 40, rW: 40 },
            { y: 50, cls: 'svg-row-2', lW: 48, rW: 48 },
            { y: 69, cls: 'svg-row-3', lW: 34, rW: 34 },
          ].map((row) => (
            <g key={row.y} className={row.cls}>
              <rect x="10" y={row.y} width="54" height="13" rx="4" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="0.6" />
              <rect x="16" y={row.y + 4.5} width={row.lW} height="4" rx="2" style={{ fill: 'var(--sv-primary)' }} fillOpacity="0.72" />
              <rect x="80" y={row.y} width="54" height="13" rx="4" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="0.6" />
              <rect x="86" y={row.y + 4.5} width={row.rW} height="4" rx="2" style={{ fill: 'var(--sv-secondary)' }} fillOpacity="0.78" />
            </g>
          ))}

          {/* Balanced Total Strip */}
          <g transform="translate(10 92)">
            <rect width="124" height="18" rx="6" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="0.9" />
            <text x="10" y="12" style={{ fill: 'var(--sv-text)' }} fontSize="8" fontWeight="800" letterSpacing="0.5">
              DR = CR
            </text>
            <text x="114" y="12" textAnchor="end" style={{ fill: 'var(--sv-secondary)' }} fontSize="7.2" fontWeight="800" letterSpacing="0.6">
              TALLIED ✓
            </text>
          </g>
        </g>

        {/* Right Panel: Monthly MIS & Cash Flow Chart */}
        <g transform="translate(172 48)">
          <rect width="138" height="118" rx="12" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-card-border)' }} strokeWidth="0.9" />
          <text x="12" y="17" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7" fontWeight="700" letterSpacing="0.9">
            MONTHLY MIS
          </text>
          <text x="126" y="17" textAnchor="end" style={{ fill: 'var(--sv-text)' }} fontSize="7.5" fontWeight="800">
            P&amp;L
          </text>

          {/* Subtle horizontal guide lines */}
          {[36, 56, 76, 94].map((gy) => (
            <line key={gy} x1="12" y1={gy} x2="126" y2={gy} style={{ stroke: 'var(--sv-ring)' }} strokeWidth="0.7" strokeDasharray="3 3" opacity="0.55" />
          ))}

          {/* Animated Profit / Revenue Bars */}
          {[
            { x: 16, h: 30, c: 'svg-bar-1', fill: 'var(--sv-soft-strong)', q: 'Q1' },
            { x: 43, h: 44, c: 'svg-bar-2', fill: 'var(--sv-secondary)', q: 'Q2' },
            { x: 70, h: 38, c: 'svg-bar-3', fill: 'var(--sv-soft-strong)', q: 'Q3' },
            { x: 97, h: 58, c: 'svg-bar-4', fill: 'var(--sv-primary)', q: 'Q4' },
          ].map((b) => (
            <g key={b.q}>
              <rect x={b.x} y={94 - b.h} width="20" height={b.h} rx="4" style={{ fill: b.fill }} className={b.c} />
              <text x={b.x + 10} y={107} textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7" fontWeight="700">
                {b.q}
              </text>
            </g>
          ))}

          {/* Ascending Cash Flow Trendline */}
          <path
            d="M 18 74 Q 52 54 80 48 T 118 28"
            fill="none"
            style={{ stroke: 'var(--sv-text)' }}
            strokeWidth="2.1"
            strokeLinecap="round"
            className="svg-draw-line"
          />
          <circle cx="118" cy="28" r="3.2" style={{ fill: 'var(--sv-primary)', stroke: 'var(--sv-card)' }} strokeWidth="1.2" className="svg-beacon" />
        </g>

        {/* Bottom Reconciliation Strip */}
        {[
          { x: 18, label: 'LEDGER POSTING', sub: 'DOUBLE-ENTRY', cls: 'svg-check-1' },
          { x: 118, label: 'BANK RECON', sub: 'AUTO-MATCH', cls: 'svg-check-2' },
          { x: 218, label: 'TRIAL BALANCE', sub: 'AUDIT-READY', cls: 'svg-check-3' },
        ].map((chip) => (
          <g key={chip.label} transform={`translate(${chip.x} 178)`}>
            <rect width="92" height="34" rx="9" style={{ fill: 'var(--sv-chip-bg)', stroke: 'var(--sv-card-border)' }} strokeWidth="0.85" />
            <g className={chip.cls}>
              <circle cx="14" cy="17" r="6" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-secondary)' }} strokeWidth="1.2" />
              <path d="M11.3 17 l1.8 1.9 l3.6 -3.8" fill="none" style={{ stroke: 'var(--sv-text)' }} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <text x="25" y="14.5" style={{ fill: 'var(--sv-text)' }} fontSize="6.7" fontWeight="800" letterSpacing="0.3">
              {chip.label}
            </text>
            <text x="25" y="24.5" style={{ fill: 'var(--sv-text-muted)' }} fontSize="6.2" fontWeight="600" letterSpacing="0.4">
              {chip.sub}
            </text>
          </g>
        ))}
      </g>

      {/* Top-Left Floating Ledger Chip */}
      <g transform="translate(22 18)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <rect width="108" height="46" rx="13" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.15" />
          <circle cx="22" cy="23" r="10" style={{ fill: 'var(--sv-chip-bg)' }} />
          <text x="22" y="27" textAnchor="middle" style={{ fill: 'var(--sv-primary)' }} fontSize="12" fontWeight="800">
            ₹
          </text>
          <text x="39" y="20" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7" fontWeight="700" letterSpacing="0.9">
            LEDGERS
          </text>
          <text x="39" y="33" style={{ fill: 'var(--sv-text)' }} fontSize="10.5" fontWeight="800">
            Ind AS
          </text>
        </g>
      </g>

      {/* Bottom-Right Floating Balance Badge */}
      <g transform="translate(344 274)">
        <g className="svg-float-alt" filter={`url(#${id}-shadow)`}>
          <rect width="114" height="46" rx="13" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.15" />
          <circle cx="22" cy="23" r="10" style={{ fill: 'var(--sv-chip-bg)' }} />
          <path d="M18 23 l2.8 2.8 l5.2 -5.4" fill="none" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <text x="39" y="20" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7" fontWeight="700" letterSpacing="0.9">
            RECONCILED
          </text>
          <text x="39" y="33" style={{ fill: 'var(--sv-text)' }} fontSize="10.5" fontWeight="800">
            DR = CR
          </text>
        </g>
      </g>
    </svg>
  );
}

function PayrollScene({ id }: { id: string }) {
  const paths = [
    'M 164 170 Q 222 106 286 92',
    'M 164 170 L 286 170',
    'M 164 170 Q 222 234 286 248',
  ];
  return (
    <svg viewBox="0 0 480 340" className="w-full h-full block" role="img" aria-label="Payroll and quarterly TDS flow animation">
      <SceneDefs id={id} />
      <Backdrop id={id} gx={120} gy={170} />

      {/* Ambient hub orbit rings */}
      <circle cx="106" cy="170" r="88" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1" opacity="0.45" />
      <g className="svg-orbit-center" style={{ transformBox: 'view-box', transformOrigin: '106px 170px' }}>
        <circle cx="106" cy="170" r="70" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.2" strokeDasharray="5 8" />
        <circle cx="106" cy="100" r="3" style={{ fill: 'var(--sv-secondary)' }} />
      </g>

      <g fill="none" style={{ stroke: 'var(--sv-line)' }} strokeWidth="1.8" strokeOpacity="0.48" strokeDasharray="5 7" className="svg-dash-flow">
        {paths.map((p) => <path key={p} d={p} />)}
      </g>
      {paths.map((p, i) => (
        <DataPacket key={`pp-${i}`} path={p} dur="2.6s" begin={`${i * 0.55}s`} r={3.3} />
      ))}

      {/* Left Hub: TDS & Payroll Engine */}
      <g transform="translate(46 122)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <rect width="120" height="96" rx="18" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.4" />
          <line x1="20" y1="1.2" x2="100" y2="1.2" style={{ stroke: 'var(--sv-accent-border)' }} strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
          <circle cx="60" cy="28" r="13" style={{ fill: 'var(--sv-chip-bg)' }} />
          <text x="60" y="32.5" textAnchor="middle" style={{ fill: 'var(--sv-primary)' }} fontSize="13" fontWeight="800">₹</text>
          <text x="60" y="57" textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.4" fontWeight="700" letterSpacing="1.1">TDS HUB</text>
          <text x="60" y="74" textAnchor="middle" style={{ fill: 'var(--sv-text)' }} fontSize="13.5" fontWeight="800">24Q · 26Q</text>
          <rect x="28" y="82" width="64" height="3.5" rx="1.8" style={{ fill: 'var(--sv-track)' }} />
          <rect x="28" y="82" width="46" height="3.5" rx="1.8" style={{ fill: 'var(--sv-secondary)' }} className="svg-meter" />
        </g>
      </g>

      {/* Top/Bottom Helper Pills on Left */}
      <g transform="translate(48 64)">
        <g className="svg-float-alt" filter={`url(#${id}-shadow)`}>
          <rect width="116" height="28" rx="14" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1" />
          <circle cx="15" cy="14" r="3" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
          <text x="25" y="17.2" style={{ fill: 'var(--sv-text)' }} fontSize="7.4" fontWeight="800" letterSpacing="0.6">QUARTERLY SYNC</text>
        </g>
      </g>
      <g transform="translate(52 248)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <rect width="108" height="28" rx="14" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1" />
          <text x="54" y="17.2" textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.3" fontWeight="800" letterSpacing="0.6">TRACES · EPFO</text>
        </g>
      </g>

      {/* Right Stacked Filing Cards */}
      {[
        { y: 62, title: 'Form 16', sub: 'SALARY TDS', tag: 'PART A/B', w: 96, cls: 'svg-float' },
        { y: 140, title: 'PF & ESIC', sub: 'PAYROLL', tag: 'ECR FILED', w: 84, cls: 'svg-float-alt' },
        { y: 218, title: 'Challan 281', sub: 'MONTHLY', tag: '7TH DUE', w: 90, cls: 'svg-float' },
      ].map((c, i) => (
        <g key={c.title} transform={`translate(286 ${c.y})`}>
          <g className={c.cls} filter={`url(#${id}-shadow)`}>
            <rect width="154" height="60" rx="15" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.2" />
            <g className={`svg-check-${i + 1}`}>
              <circle cx="24" cy="27" r="10.5" style={{ fill: 'var(--sv-chip-bg)' }} />
              <path d="M20 27 l2.8 2.8 l5.2 -5.4" fill="none" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <text x="42" y="21" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7" fontWeight="700" letterSpacing="0.9">{c.sub}</text>
            <text x="42" y="36" style={{ fill: 'var(--sv-text)' }} fontSize="12" fontWeight="800">{c.title}</text>
            <text x="142" y="21" textAnchor="end" style={{ fill: 'var(--sv-secondary)' }} fontSize="6.5" fontWeight="800" letterSpacing="0.5">{c.tag}</text>
            <rect x="42" y="44" width="100" height="4" rx="2" style={{ fill: 'var(--sv-track)' }} />
            <rect x="42" y="44" width={c.w} height="4" rx="2" style={{ fill: i === 1 ? 'var(--sv-primary)' : 'var(--sv-secondary)' }} className="svg-meter" />
          </g>
        </g>
      ))}
    </svg>
  );
}

function FinancialScene({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 480 340" className="w-full h-full block" role="img" aria-label="Financial advisory valuation, CMA projections, and due diligence animation">
      <SceneDefs id={id} />
      <Backdrop id={id} gx={308} gy={140} />

      {/* Concentric Growth Orbit Rings centered cleanly at (326, 124) */}
      <circle cx="326" cy="124" r="94" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1" opacity="0.55" />
      <g className="svg-orbit-center" style={{ transformBox: 'view-box', transformOrigin: '326px 124px' }}>
        <circle cx="326" cy="124" r="64" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.2" strokeDasharray="6 8" />
        <circle cx="390" cy="124" r="3" style={{ fill: 'var(--sv-secondary)' }} opacity="0.8" />
      </g>

      {/* Main Valuation Frame */}
      <g transform="translate(56 64)" filter={`url(#${id}-shadow)`}>
        <rect width="368" height="214" rx="20" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.25" />
        <line x1="24" y1="1.2" x2="344" y2="1.2" style={{ stroke: 'var(--sv-accent-border)' }} strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />

        {/* Horizontal dashed gridlines */}
        {[58, 94, 130, 166].map((gy) => (
          <line key={gy} x1="26" y1={gy} x2="342" y2={gy} style={{ stroke: 'var(--sv-ring)' }} strokeWidth="0.8" strokeDasharray="4 5" opacity="0.55" />
        ))}

        {/* Baseline & Y axis */}
        <line x1="26" y1="184" x2="342" y2="184" style={{ stroke: 'var(--sv-card-border)' }} strokeWidth="1.4" />
        <line x1="26" y1="184" x2="26" y2="42" style={{ stroke: 'var(--sv-card-border)' }} strokeWidth="1.2" />

        {/* Soft Area Fill under Curve */}
        <path
          d="M 42 152 Q 130 120 202 80 T 330 28 L 330 184 L 42 184 Z"
          fill={`url(#${id}-area)`}
          opacity="0.7"
        />

        {/* Ascending Valuation Bars (FY22–FY26) */}
        {[
          { x: 48, h: 40, lbl: 'FY22', fill: 'var(--sv-soft)', cls: 'svg-bar-1' },
          { x: 106, h: 64, lbl: 'FY23', fill: 'var(--sv-soft-strong)', cls: 'svg-bar-2' },
          { x: 164, h: 86, lbl: 'FY24', fill: 'var(--sv-secondary)', cls: 'svg-bar-3', op: 0.68 },
          { x: 222, h: 112, lbl: 'FY25', fill: 'var(--sv-secondary)', cls: 'svg-bar-4' },
          { x: 280, h: 140, lbl: 'FY26', fill: 'var(--sv-primary)', cls: 'svg-bar-2' },
        ].map((b) => (
          <g key={b.lbl}>
            <rect
              x={b.x}
              y={184 - b.h}
              width="34"
              height={b.h}
              rx="6"
              style={{ fill: b.fill }}
              fillOpacity={b.op}
              className={b.cls}
            />
            <text x={b.x + 17} y="200" textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.4" fontWeight="700" letterSpacing="0.5">
              {b.lbl}
            </text>
          </g>
        ))}

        {/* Sweeping DCF Curve + Peak Beacon */}
        <path
          d="M 42 152 Q 130 120 202 80 T 330 28"
          fill="none"
          style={{ stroke: 'var(--sv-text)' }}
          strokeWidth="2.8"
          strokeLinecap="round"
          className="svg-draw-line"
        />
        <circle cx="330" cy="28" r="6" style={{ fill: 'var(--sv-primary)', stroke: 'var(--sv-card)' }} strokeWidth="1.8" className="svg-beacon" />
        <circle cx="330" cy="28" r="13" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.4" className="svg-pulse-ring" />
      </g>

      {/* Top-Left Floating Card: ADVISORY / DCF & CMA (preserved + icon badge) */}
      <g transform="translate(32 28)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <rect width="144" height="52" rx="14" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.2" />
          <circle cx="24" cy="26" r="11" style={{ fill: 'var(--sv-chip-bg)' }} />
          <path d="M18.5 30 l3.5 -4.2 l2.8 2.2 l4.2 -5.2" fill="none" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          <text x="42" y="21" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.3" fontWeight="700" letterSpacing="1">ADVISORY</text>
          <text x="42" y="37" style={{ fill: 'var(--sv-text)' }} fontSize="12" fontWeight="800">DCF &amp; CMA</text>
        </g>
      </g>

      {/* Top-Right Micro Pill: EV / EBITDA */}
      <g transform="translate(332 28)">
        <g className="svg-float-alt" filter={`url(#${id}-shadow)`}>
          <rect width="112" height="32" rx="16" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.1" />
          <circle cx="16" cy="16" r="3.2" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
          <text x="26" y="19.3" style={{ fill: 'var(--sv-text)' }} fontSize="8.2" fontWeight="800" letterSpacing="0.6">EV · NAV READY</text>
        </g>
      </g>

      {/* Bottom-Right Floating Card: DUE DILIGENCE */}
      <g transform="translate(302 272)">
        <g className="svg-float-alt" filter={`url(#${id}-shadow)`}>
          <rect width="144" height="46" rx="13" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.2" />
          <circle cx="22" cy="23" r="10" style={{ fill: 'var(--sv-chip-bg)' }} />
          <path d="M18 23 l2.8 2.8 l5.2 -5.4" fill="none" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <text x="39" y="19.5" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7" fontWeight="700" letterSpacing="0.9">M&amp;A · CREDIT</text>
          <text x="39" y="33" style={{ fill: 'var(--sv-text)' }} fontSize="10.8" fontWeight="800">Due Diligence</text>
        </g>
      </g>
    </svg>
  );
}

function StartupScene({ id }: { id: string }) {
  const arc = 'M 74 268 Q 186 244 294 128';
  const outerArc = 'M 62 282 Q 196 254 320 112';
  return (
    <svg viewBox="0 0 480 340" className="w-full h-full block" role="img" aria-label="Startup growth trajectory, DPIIT recognition, and Virtual CFO compliance animation">
      <SceneDefs id={id} />
      <Backdrop id={id} gx={302} gy={126} />

      {/* Concentric Orbit Rings centered cleanly at the rocket */}
      <circle cx="302" cy="122" r="96" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1" opacity="0.55" />
      <circle cx="302" cy="122" r="68" fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1.2" opacity="0.7" />
      <g className="svg-orbit-center" style={{ transformBox: 'view-box', transformOrigin: '302px 122px' }}>
        <circle cx="302" cy="122" r="82" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.2" strokeDasharray="6 9" opacity="0.45" />
        <circle cx="384" cy="122" r="3.4" style={{ fill: 'var(--sv-secondary)' }} opacity="0.8" />
        <circle cx="220" cy="122" r="2.6" style={{ fill: 'var(--sv-primary)' }} opacity="0.65" />
      </g>

      {/* Subtle Ambient Ascending Bars under the launch arc */}
      <g opacity="0.32">
        <rect x="86" y="258" width="18" height="26" rx="4" style={{ fill: 'var(--sv-soft-strong)' }} className="svg-bar-1" />
        <rect x="122" y="242" width="18" height="42" rx="4" style={{ fill: 'var(--sv-soft-strong)' }} className="svg-bar-2" />
        <rect x="158" y="224" width="18" height="60" rx="4" style={{ fill: 'var(--sv-secondary)' }} className="svg-bar-3" />
        <rect x="194" y="200" width="18" height="84" rx="4" style={{ fill: 'var(--sv-secondary)' }} className="svg-bar-4" />
        <rect x="230" y="170" width="18" height="114" rx="4" style={{ fill: 'var(--sv-primary)' }} fillOpacity="0.65" className="svg-bar-2" />
      </g>

      {/* Soft ambient guide arc + main dashed trajectory arc */}
      <path d={outerArc} fill="none" style={{ stroke: 'var(--sv-ring)' }} strokeWidth="1" strokeDasharray="3 7" opacity="0.5" />
      <path d={arc} fill="none" style={{ stroke: 'var(--sv-line)' }} strokeWidth="2.2" strokeOpacity="0.58" strokeDasharray="6 8" className="svg-dash-flow" />
      <DataPacket path={arc} dur="3.1s" r={3.8} />
      <DataPacket path={arc} dur="3.1s" begin="1.55s" r={2.6} />

      {/* Subtle Star Twinkles in upper sky */}
      <g aria-hidden="true">
        <path d="M236 62 v8 M232 66 h8" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.4" strokeLinecap="round" className="svg-beacon" opacity="0.65" />
        <path d="M402 68 v6 M399 71 h6" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="1.3" strokeLinecap="round" className="svg-beacon" opacity="0.5" />
        <circle cx="378" cy="46" r="2.2" style={{ fill: 'var(--sv-secondary)' }} opacity="0.55" className="svg-beacon" />
        <circle cx="424" cy="148" r="2.5" style={{ fill: 'var(--sv-soft-strong)' }} opacity="0.7" />
        <circle cx="212" cy="96" r="2" style={{ fill: 'var(--sv-primary)' }} opacity="0.4" />
      </g>

      {/* Milestone Nodes along trajectory */}
      <g>
        <circle cx="110" cy="256" r="8" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1" opacity="0.45" className="svg-pulse-ring" />
        <circle cx="110" cy="256" r="5" style={{ fill: 'var(--sv-soft-strong)', stroke: 'var(--sv-card)' }} strokeWidth="1.4" />
        <text x="110" y="294" textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7" fontWeight="700" letterSpacing="0.8">
          INCORP
        </text>

        <circle cx="186" cy="218" r="10" fill="none" style={{ stroke: 'var(--sv-secondary)' }} strokeWidth="1.1" opacity="0.55" className="svg-pulse-ring" />
        <circle cx="186" cy="218" r="6" style={{ fill: 'var(--sv-secondary)', stroke: 'var(--sv-card)' }} strokeWidth="1.6" />
        <text x="186" y="294" textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7" fontWeight="700" letterSpacing="0.8">
          COMPLY
        </text>

        <circle cx="256" cy="166" r="4.5" style={{ fill: 'var(--sv-primary)', stroke: 'var(--sv-card)' }} strokeWidth="1.4" className="svg-beacon" />
        <text x="256" y="294" textAnchor="middle" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7" fontWeight="700" letterSpacing="0.8">
          SCALE
        </text>
      </g>

      {/* Stylized Rocket (preserved silhouette & angle, refined details) */}
      <g transform="translate(302 122) rotate(38)">
        <g className="svg-rocket-bob" filter={`url(#${id}-shadow)`}>
          {/* Layered Exhaust Plume */}
          <path d="M-9 28 Q0 58 9 28 Z" style={{ fill: 'var(--sv-secondary)' }} fillOpacity="0.45" className="svg-flicker" />
          <path d="M-5.5 28 Q0 46 5.5 28 Z" style={{ fill: 'var(--sv-primary)' }} fillOpacity="0.9" className="svg-flicker" />
          {/* Fins */}
          <path d="M-14 13 L-27 28 L-12 28 Z" style={{ fill: 'var(--sv-secondary)' }} />
          <path d="M14 13 L27 28 L12 28 Z" style={{ fill: 'var(--sv-secondary)' }} />
          {/* Center stabilizer fin */}
          <rect x="-2" y="12" width="4" height="17" rx="2" style={{ fill: 'var(--sv-primary)' }} fillOpacity="0.7" />
          {/* Fuselage */}
          <path d="M0 -44 C18 -21 18 12 14 28 H-14 C-18 12 -18 -21 0 -44 Z" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-primary)' }} strokeWidth="1.7" />
          {/* Nose Cone */}
          <path d="M0 -44 C10.5 -29 13.5 -12 13.5 -4 H-13.5 C-13.5 -12 -10.5 -29 0 -44 Z" style={{ fill: 'var(--sv-primary)' }} />
          {/* Porthole Window + glint */}
          <circle cx="0" cy="1" r="7.5" style={{ fill: 'var(--sv-secondary)', stroke: 'var(--sv-card)' }} strokeWidth="2.2" />
          <path d="M-3.5 -1.5 A4 4 0 0 1 1 -3.5" fill="none" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" opacity="0.85" />
          {/* Body stripe */}
          <rect x="-13.5" y="15" width="27" height="3.2" rx="1.6" style={{ fill: 'var(--sv-soft-strong)' }} fillOpacity="0.65" />
        </g>
      </g>

      {/* Top-Left Card: Startup India / DPIIT · 80-IAC (preserved + icon badge) */}
      <g transform="translate(46 66)">
        <g className="svg-float" filter={`url(#${id}-shadow)`}>
          <rect width="144" height="54" rx="14" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1.2" />
          <circle cx="25" cy="27" r="11" style={{ fill: 'var(--sv-chip-bg)' }} />
          <path d="M20.8 27 l2.8 2.9 l5.4 -5.6" fill="none" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <text x="44" y="22" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.3" fontWeight="700" letterSpacing="1">
            STARTUP INDIA
          </text>
          <text x="44" y="38" style={{ fill: 'var(--sv-text)' }} fontSize="11.8" fontWeight="800">
            DPIIT · 80-IAC
          </text>
        </g>
      </g>

      {/* Bottom-Right Card: Governance / Virtual CFO (preserved + icon badge) */}
      <g transform="translate(284 224)">
        <g className="svg-float-alt" filter={`url(#${id}-shadow)`}>
          <rect width="150" height="54" rx="14" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-accent-border)' }} strokeWidth="1.25" />
          <circle cx="25" cy="27" r="11" style={{ fill: 'var(--sv-chip-bg)' }} />
          <path d="M19 31 l3.8 -4.5 l3 2.5 l4.2 -5.5" fill="none" style={{ stroke: 'var(--sv-primary)' }} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="30" cy="23.5" r="1.6" style={{ fill: 'var(--sv-secondary)' }} />
          <text x="44" y="22" style={{ fill: 'var(--sv-text-muted)' }} fontSize="7.3" fontWeight="700" letterSpacing="1">
            GOVERNANCE
          </text>
          <text x="44" y="38" style={{ fill: 'var(--sv-text)' }} fontSize="12" fontWeight="800">
            Virtual CFO
          </text>
        </g>
      </g>

      {/* Subtle Bottom-Left Stage Pill */}
      <g transform="translate(46 140)">
        <g className="svg-float-alt" filter={`url(#${id}-shadow)`}>
          <rect width="102" height="30" rx="15" style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }} strokeWidth="1" />
          <circle cx="15" cy="15" r="3.5" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
          <text x="25" y="18.2" style={{ fill: 'var(--sv-text)' }} fontSize="8.2" fontWeight="800" letterSpacing="0.6">
            SPICe+ READY
          </text>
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
