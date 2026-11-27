'use client';

import React from 'react';
import Link from 'next/link';
import {
  Shield, Clock, CheckCircle2, Users, Award,
  ArrowRight, FileCheck, Lock, Sparkles, Scale
} from 'lucide-react';

interface PrincipleItem {
  icon: React.ElementType;
  num: string;
  badge: string;
  title: string;
  desc: string;
  bullets: string[];
}

const PRINCIPLES: PrincipleItem[] = [
  {
    icon: Shield,
    num: '01',
    badge: 'STATUTORY INTEGRITY',
    title: 'ICAI Code of Ethics & Confidentiality',
    desc: 'Uncompromising professional independence, rigorous compliance with ICAI standards, and complete non-disclosure security on all corporate files.',
    bullets: [
      'Zero conflict of interest',
      'Encrypted client documentation',
      'True & fair statutory opinions',
    ],
  },
  {
    icon: Clock,
    num: '02',
    badge: 'ZERO PENALTY SLA',
    title: 'Proactive Compliance Calendars',
    desc: 'Advance timeline governance across GST, TDS, advance tax, and ROC annual returns—eliminating late filing fees and avoidable scrutiny triggers.',
    bullets: [
      'Multi-tier deadline alarms',
      'Advance challan preparation',
      '100% on-time filing track record',
    ],
  },
  {
    icon: CheckCircle2,
    num: '03',
    badge: '3-WAY AUDIT SHIELD',
    title: 'Reconciliation Precision First',
    desc: 'Every return undergoes exhaustive cross-matching between internal financial ledgers, portal data, AIS/TIS records, and GSTR-2B before filing.',
    bullets: [
      'Algorithmic 26AS/AIS matching',
      'Rule 37A ITC verification',
      'Zero unexplained variance policy',
    ],
  },
  {
    icon: Users,
    num: '04',
    badge: 'DIRECT ACCOUNTABILITY',
    title: 'Direct Partner Stewardship',
    desc: 'Direct consultation and sign-off by CA Deepesh Varshney and CS Kavita Parmar on critical mandates—no delegation to junior or outsourced staff.',
    bullets: [
      'Direct partner mobile & email access',
      'Personal representation before authorities',
      'Strategic CFO advisory continuity',
    ],
  },
];

export function PracticePrinciplesShowcase() {
  return (
    <div className="relative w-full max-w-7xl mx-auto space-y-12 sm:space-y-16 select-none">
      {/* ── Ambient Background Glows ── */}
      <div
        className="absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-gradient-to-br from-[#003f88]/8 via-[#4cc9f0]/6 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-24 left-1/4 w-96 h-96 rounded-full bg-gradient-to-tr from-[#00296b]/8 via-[#E8EFF7]/50 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* ── 1. Section Header ── */}
      <div className="relative text-center max-w-3xl mx-auto space-y-3 z-10">
        <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1 rounded-full bg-[#E8EFF7] dark:bg-[#1a1d24] text-[#00296b] dark:text-[#4cc9f0] shadow-xs border border-[#003f88]/20 dark:border-white/10 transition-all duration-300">
          <Award className="h-3.5 w-3.5 text-[#00296b] dark:text-[#4cc9f0]" />
          <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase">
            WHY DEEPESH VARSHNEY &amp; CO.
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#00296b] dark:text-white font-display leading-[1.18]">
          Four Non-Negotiable Pillars of{' '}
          <span className="bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-[#4cc9f0] dark:via-[#60a5fa] dark:to-[#93c5fd] bg-clip-text text-transparent font-extrabold">
            Our Practice.
          </span>
        </h2>

        <p className="text-gray-600 dark:text-slate-300 text-xs sm:text-sm max-w-2xl mx-auto leading-relaxed font-normal">
          Founded on institutional integrity, algorithmic reconciliation precision, and direct partner access across every compliance lifecycle.
        </p>

        <div className="w-12 h-1 bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] rounded-full mx-auto mt-2 shadow-xs" />
      </div>

      {/* ── 2. 4 High-Impact Principle Cards ── */}
      <div className="relative grid sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch z-10">
        {PRINCIPLES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.num}
              className="group relative rounded-3xl bg-white dark:bg-[#15171c] border border-blue-100/80 dark:border-white/10 hover:border-[#003f88]/40 dark:hover:border-[#4cc9f0]/40 p-6 sm:p-7 flex flex-col justify-between transition-all duration-400 hover:shadow-xl hover:-translate-y-1.5 overflow-hidden"
            >
              {/* Top ambient highlight line with cyan shimmer on hover */}
              <div className="absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent via-[#003f88]/25 to-transparent group-hover:via-[#4cc9f0] transition-all duration-500" />

              {/* Watermark Number */}
              <div className="absolute top-4 right-5 text-4xl sm:text-5xl font-black text-gray-100 dark:text-white/5 select-none font-display pointer-events-none group-hover:text-blue-100/60 dark:group-hover:text-[#4cc9f0]/10 transition-colors">
                {item.num}
              </div>

              <div className="space-y-4 relative z-10">
                {/* Icon Box */}
                <div className="h-12 w-12 rounded-2xl bg-[#F0F5FA] dark:bg-[#1a1d24] border border-blue-100/80 dark:border-white/10 flex items-center justify-center text-[#00296b] dark:text-[#4cc9f0] group-hover:scale-105 group-hover:bg-[#00296b] group-hover:text-white transition-all duration-300 shadow-xs">
                  <Icon className="h-6 w-6 transition-colors" />
                </div>

                {/* Badge & Title */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold tracking-wider uppercase text-[#003f88] dark:text-[#4cc9f0]">
                    {item.badge}
                  </span>
                  <h3 className="text-base sm:text-[17px] font-bold text-[#00296b] dark:text-white font-display tracking-tight leading-snug group-hover:text-[#00296b] dark:group-hover:text-[#4cc9f0] transition-colors">
                    {item.title}
                  </h3>
                </div>

                {/* Description */}
                <p className="text-xs sm:text-[12.5px] text-gray-600 dark:text-slate-300 leading-relaxed font-normal">
                  {item.desc}
                </p>

                {/* Micro Bullets */}
                <ul className="space-y-2 pt-3 border-t border-gray-100 dark:border-white/10">
                  {item.bullets.map((bullet, bIdx) => (
                    <li key={bIdx} className="flex items-center gap-2 text-[11.5px] font-medium text-gray-700 dark:text-slate-300">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#003f88] dark:text-[#4cc9f0] shrink-0" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── 3. Bottom Trust Strip ── */}
      <div className="relative z-10 rounded-2xl bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] text-white p-6 sm:p-8 shadow-lg overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-white/10 via-transparent to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <h4 className="text-base sm:text-lg font-bold font-display text-white">
              Institutional Standards. Partner Care.
            </h4>
            <p className="text-xs sm:text-sm text-blue-100 max-w-xl font-normal">
              Experience the certainty of true-and-fair statutory compliance with proactive advisory at every milestone.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              href="/about"
              className="px-5 py-2.5 rounded-xl font-semibold text-xs text-[#00296b] bg-white hover:bg-blue-50 transition-all shadow-md hover:shadow-lg"
            >
              About Our Practice
            </Link>
            <Link
              href="/contact"
              className="px-5 py-2.5 rounded-xl font-semibold text-xs text-white border border-white/30 hover:bg-white/10 transition-all flex items-center gap-1.5"
            >
              <span>Consult Partners</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
