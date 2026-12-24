'use client';

import React, { useEffect, useId, useRef, useState } from 'react';

interface ProcessStep {
  title: string;
  description: string;
}

/** Live-synced animated SVG visual sitting on the right side of the vertical timeline. */
function ProcessSyncVisual({
  activeIdx,
  steps,
}: {
  activeIdx: number;
  steps: ProcessStep[];
}) {
  const reactId = useId();
  const id = `pv-${reactId.replace(/[^a-z0-9]/gi, '')}`;
  const total = Math.max(1, steps.length);
  const progress = (activeIdx + 1) / total;
  const circumference = 2 * Math.PI * 84; // ~527.8
  const dashOffset = circumference * (1 - progress);
  const activeStep = steps[activeIdx];
  const pct = Math.round(progress * 100);

  return (
    <div className="sv-canvas relative rounded-3xl overflow-hidden border border-[#00296b]/12 dark:border-white/12 shadow-[0_24px_60px_-30px_rgba(0,41,107,0.24)] dark:shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65)] aspect-[480/460] w-full">
      <svg
        viewBox="0 0 480 460"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
        role="img"
        aria-label={`Animated workflow progress: Step ${activeIdx + 1} of ${total}`}
      >
        <defs>
          <radialGradient id={`${id}-bg`} cx="75%" cy="20%" r="90%">
            <stop offset="0%" style={{ stopColor: 'var(--sv-bg-a)' }} />
            <stop offset="50%" style={{ stopColor: 'var(--sv-bg-b)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--sv-bg-c)' }} />
          </radialGradient>
          <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" style={{ stopColor: 'var(--sv-glow)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--sv-glow)', stopOpacity: 0 }} />
          </radialGradient>
          <pattern id={`${id}-dots`} width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1.1" style={{ fill: 'var(--sv-grid)' }} />
          </pattern>
          <filter id={`${id}-shadow`} x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow
              dx="0"
              dy="12"
              stdDeviation="14"
              style={{ floodColor: 'var(--sv-shadow-color)', floodOpacity: 'var(--sv-shadow-opacity)' }}
            />
          </filter>
        </defs>

        {/* Adaptive Background */}
        <rect width="480" height="460" fill={`url(#${id}-bg)`} />
        <rect width="480" height="460" fill={`url(#${id}-dots)`} />
        <circle cx="240" cy="215" r="180" fill={`url(#${id}-glow)`} className="svg-glow-breathe" />

        {/* Outer Rotating Orbit Ring */}
        <g transform="translate(240 210)">
          <g className="svg-spin-slow">
            <circle
              r="142"
              fill="none"
              style={{ stroke: 'var(--sv-ring)' }}
              strokeWidth="1.2"
              strokeDasharray="4 10"
            />
            <circle cx="142" cy="0" r="4" style={{ fill: 'var(--sv-secondary)' }} />
            <circle cx="-142" cy="0" r="3.5" style={{ fill: 'var(--sv-primary)' }} opacity="0.65" />
          </g>
        </g>

        {/* Inner Counter-Rotating Ring */}
        <g transform="translate(240 210)">
          <g className="svg-spin-rev">
            <circle
              r="112"
              fill="none"
              style={{ stroke: 'var(--sv-ring)' }}
              strokeWidth="1.2"
              strokeDasharray="18 14"
            />
          </g>
        </g>

        {/* Pulsing Core Halo */}
        <circle
          cx="240"
          cy="210"
          r="84"
          fill="none"
          style={{ stroke: 'var(--sv-secondary)' }}
          strokeWidth="1.2"
          className="svg-pulse-ring"
        />

        {/* Progress Ring Track + Animated Arc */}
        <g transform="translate(240 210)">
          <circle r="84" fill="none" style={{ stroke: 'var(--sv-track)' }} strokeWidth="9" />
          <circle
            r="84"
            fill="none"
            style={{
              stroke: 'var(--sv-secondary)',
              strokeDasharray: circumference,
              strokeDashoffset: dashOffset,
              transform: 'rotate(-90deg)',
              transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            strokeWidth="9"
            strokeLinecap="round"
          />
        </g>

        {/* Center Crisp Card Disc */}
        <g transform="translate(240 210)" filter={`url(#${id}-shadow)`}>
          <circle
            r="68"
            style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }}
            strokeWidth="1.2"
          />
          <text
            y="-18"
            textAnchor="middle"
            style={{ fill: 'var(--sv-text-muted)' }}
            fontSize="9.5"
            fontWeight="700"
            letterSpacing="1.6"
          >
            PHASE {String(activeIdx + 1).padStart(2, '0')}
          </text>
          <text
            y="18"
            textAnchor="middle"
            style={{ fill: 'var(--sv-text)' }}
            fontSize="38"
            fontWeight="800"
          >
            {pct}%
          </text>
          <text
            y="38"
            textAnchor="middle"
            style={{ fill: 'var(--sv-text-muted)' }}
            fontSize="9.5"
            fontWeight="700"
            letterSpacing="1"
          >
            OF WORKFLOW
          </text>
        </g>

        {/* Orbiting Milestone Nodes around Outer Ring */}
        {steps.map((_, i) => {
          const angle = -Math.PI / 2 + (i / total) * Math.PI * 2;
          const nx = 240 + Math.cos(angle) * 142;
          const ny = 210 + Math.sin(angle) * 142;
          const isCurrent = i === activeIdx;
          const isDone = i <= activeIdx;
          return (
            <g key={i} transform={`translate(${nx} ${ny})`}>
              {isCurrent && (
                <circle
                  r="17"
                  fill="none"
                  style={{ stroke: 'var(--sv-secondary)' }}
                  strokeWidth="1.5"
                  className="svg-pulse-ring"
                />
              )}
              <circle
                r={isCurrent ? 17 : 13}
                style={{
                  fill: isDone ? 'var(--sv-primary)' : 'var(--sv-card)',
                  stroke: isDone ? 'var(--sv-primary)' : 'var(--sv-card-border)',
                  transition: 'all 0.45s ease',
                }}
                strokeWidth="1.5"
              />
              <text
                y="4"
                textAnchor="middle"
                style={{
                  fill: isDone ? 'var(--sv-text-on-primary)' : 'var(--sv-text)',
                }}
                fontSize={isCurrent ? 10.5 : 9.5}
                fontWeight="800"
              >
                {String(i + 1).padStart(2, '0')}
              </text>
            </g>
          );
        })}

        {/* Floating Active Step Status Card */}
        <g transform="translate(56 368)">
          <g className="svg-float" filter={`url(#${id}-shadow)`}>
            <rect
              width="368"
              height="58"
              rx="16"
              style={{ fill: 'var(--sv-card)', stroke: 'var(--sv-card-border)' }}
              strokeWidth="1.2"
            />
            <circle cx="28" cy="29" r="10" style={{ fill: 'var(--sv-chip-bg)' }} />
            <circle cx="28" cy="29" r="4" style={{ fill: 'var(--sv-secondary)' }} className="svg-beacon" />
            <text
              x="48"
              y="24"
              style={{ fill: 'var(--sv-text-muted)' }}
              fontSize="8.5"
              fontWeight="700"
              letterSpacing="1.2"
            >
              ACTIVE STAGE · {activeIdx + 1} OF {total}
            </text>
            <text
              x="48"
              y="41"
              style={{ fill: 'var(--sv-text)' }}
              fontSize="13.5"
              fontWeight="800"
            >
              {(activeStep?.title ?? '').slice(0, 34)}
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}

export function ServiceProcessTimeline({ steps }: { steps: ProcessStep[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setInView(true);
      setPaused(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Gentle auto-progression spotlight across steps
  useEffect(() => {
    if (!inView || paused || steps.length <= 1) return;
    const t = setInterval(() => {
      setActiveIdx((i) => (i + 1) % steps.length);
    }, 2800);
    return () => clearInterval(t);
  }, [inView, paused, steps.length]);

  return (
    <div
      ref={ref}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="grid lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-center"
    >
      {/* Left: Ultra-Clean Vertical Stepwise Timeline */}
      <ol className="lg:col-span-7 relative">
        {steps.map((s, i) => {
          const isCurrent = i === activeIdx;
          const isCompleted = i <= activeIdx;
          const isLast = i === steps.length - 1;

          return (
            <li
              key={i}
              onMouseEnter={() => setActiveIdx(i)}
              className="group relative grid grid-cols-[44px_1fr] sm:grid-cols-[52px_1fr] gap-x-5 sm:gap-x-7 items-center py-5 sm:py-6 cursor-default transition-all duration-700 ease-out"
              style={{
                opacity: inView ? 1 : 0,
                transform: inView ? 'translateY(0px)' : 'translateY(14px)',
                transitionDelay: `${i * 110}ms`,
              }}
            >
              {/* Vertical Spine + Node */}
              <div className="relative self-stretch flex items-center justify-center">
                {!isLast && (
                  <div
                    className="pointer-events-none absolute top-1/2 -bottom-5 sm:-bottom-6 left-1/2 -translate-x-1/2 w-px bg-[#00296b]/15 dark:bg-white/15 overflow-hidden"
                    aria-hidden="true"
                  >
                    <div
                      className="w-full bg-[#00296b] dark:bg-white transition-all duration-700 ease-out"
                      style={{ height: i < activeIdx && inView ? '100%' : '0%' }}
                    />
                  </div>
                )}

                {i > 0 && (
                  <div
                    className="pointer-events-none absolute -top-5 sm:-top-6 bottom-1/2 left-1/2 -translate-x-1/2 w-px bg-[#00296b]/15 dark:bg-white/15 overflow-hidden"
                    aria-hidden="true"
                  >
                    <div
                      className="w-full bg-[#00296b] dark:bg-white transition-all duration-700 ease-out"
                      style={{ height: isCompleted && inView ? '100%' : '0%' }}
                    />
                  </div>
                )}

                <div className="relative z-10">
                  {inView && isCurrent && (
                    <span
                      className="pointer-events-none absolute inset-0 rounded-full border border-[#003f88]/50 dark:border-white/50 svg-pulse-ring"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`relative h-10 w-10 rounded-full text-xs font-bold flex items-center justify-center tabular-nums ring-8 ring-white dark:ring-[#0d0e11] transition-all duration-500 ${
                      isCompleted
                        ? 'bg-[#00296b] dark:bg-white text-white dark:text-[#00296b]'
                        : 'bg-white dark:bg-[#15171c] text-[#00296b] dark:text-white border border-[#00296b]/25 dark:border-white/25'
                    } ${
                      isCurrent
                        ? 'scale-110 shadow-[0_8px_22px_-8px_rgba(0,41,107,0.5)] dark:shadow-[0_8px_22px_-8px_rgba(255,255,255,0.4)]'
                        : ''
                    }`}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
              </div>

              {/* Clean Title & Description */}
              <div
                className={`min-w-0 py-2 flex flex-col justify-center ${
                  !isLast ? 'border-b border-[#00296b]/10 dark:border-white/10 self-stretch' : ''
                }`}
              >
                <h3
                  className={`text-lg sm:text-xl font-bold tracking-tight font-display leading-snug transition-colors duration-300 ${
                    isCurrent
                      ? 'text-[#00296b] dark:text-white'
                      : 'text-[#00296b]/80 dark:text-slate-200 group-hover:text-[#00296b] dark:group-hover:text-white'
                  }`}
                >
                  {s.title}
                </h3>
                <p className="mt-1.5 text-sm sm:text-[15px] text-gray-600 dark:text-slate-400 leading-relaxed max-w-lg">
                  {s.description}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Right: Live-Synced Animated Workflow SVG */}
      <div className="lg:col-span-5 lg:sticky lg:top-40">
        <ProcessSyncVisual activeIdx={activeIdx} steps={steps} />
      </div>
    </div>
  );
}
