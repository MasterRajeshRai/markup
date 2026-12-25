import React from 'react';
import Link from 'next/link';
import {
  Shield,
  Clock,
  CheckCircle2,
  Users,
  ArrowRight,
  ArrowUpRight,
} from 'lucide-react';

interface PrincipleItem {
  icon: React.ElementType;
  num: string;
  tag: string;
  title: string;
  desc: string;
}

const PRINCIPLES: PrincipleItem[] = [
  {
    icon: Shield,
    num: '01',
    tag: 'Statutory Integrity',
    title: 'ICAI Code of Ethics & Confidentiality',
    desc: 'Independent judgment, strict alignment with ICAI standards, and complete confidentiality across every client record.',
  },
  {
    icon: Clock,
    num: '02',
    tag: 'Proactive Scheduling',
    title: 'Advance Compliance Calendars',
    desc: 'Structured timeline governance across GST, TDS, advance tax, and ROC filings—helping prevent late fees and avoidable notices.',
  },
  {
    icon: CheckCircle2,
    num: '03',
    tag: '3-Way Reconciliation',
    title: 'Reconciliation Precision First',
    desc: 'Every return is cross-checked against internal ledgers, portal records, AIS/TIS data, and GSTR-2B before submission.',
  },
  {
    icon: Users,
    num: '04',
    tag: 'Direct Accountability',
    title: 'Direct Partner Stewardship',
    desc: 'Direct consultation and review by CA Deepesh Varshney and CS Kavita Parmar on key mandates—no blind delegation.',
  },
];

export function PracticePrinciplesShowcase() {
  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* Clean Centered Header */}
      <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12 space-y-3">
        <span className="section-label">Why Deepesh Varshney &amp; Co.</span>
        <h2 className="text-[24px] sm:text-[29px] lg:text-[34px] font-medium tracking-[-0.018em] leading-[1.24] text-[#00296b] dark:text-white font-display">
          Four Non-Negotiable Pillars of{' '}
          <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1">
            Our Practice.
          </em>
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
          Institutional integrity, disciplined reconciliation, and direct partner involvement across every compliance cycle.
        </p>
      </div>

      {/* 4 Crisp Equal-Height Cards — swipeable deck on mobile */}
      <div className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 gap-4 pb-2 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-5 lg:gap-6 items-stretch">
        {PRINCIPLES.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.num}
              className="snap-start shrink-0 w-[82%] max-w-[310px] sm:w-auto sm:max-w-none group relative rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 hover:border-[#003f88]/35 dark:hover:border-white/25 p-5 sm:p-7 flex flex-col shadow-[0_10px_30px_-22px_rgba(0,41,107,0.2)] hover:shadow-[0_20px_42px_-24px_rgba(0,41,107,0.3)] hover:-translate-y-1 transition-all duration-300"
            >
              {/* Top Row: Icon + Number */}
              <div className="flex items-center justify-between gap-3 mb-6">
                <span className="h-11 w-11 rounded-xl bg-[#00296b]/[0.06] dark:bg-white/[0.08] border border-[#00296b]/10 dark:border-white/10 flex items-center justify-center text-[#00296b] dark:text-white group-hover:bg-[#00296b] group-hover:border-[#00296b] group-hover:text-white dark:group-hover:bg-white dark:group-hover:border-white dark:group-hover:text-[#00296b] transition-colors duration-300">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-xs font-bold tracking-[0.16em] text-[#00296b]/30 dark:text-white/25 group-hover:text-[#00509d] dark:group-hover:text-slate-300 transition-colors tabular-nums">
                  {item.num}
                </span>
              </div>

              {/* Title & Description */}
              <h3 className="text-base sm:text-[17px] font-bold tracking-tight text-[#00296b] dark:text-white font-display leading-snug">
                {item.title}
              </h3>
              <p className="mt-2.5 text-xs sm:text-[13px] text-gray-600 dark:text-slate-400 leading-relaxed">
                {item.desc}
              </p>

              {/* Aligned Bottom Tag */}
              <div className="mt-auto pt-5">
                <div className="pt-4 border-t border-[#00296b]/8 dark:border-white/10">
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#00509d] dark:text-slate-400">
                    {item.tag}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <p className="sm:hidden mt-2 text-center text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
        Swipe to view all 4 pillars →
      </p>

      {/* Clean Bottom Links */}
      <div className="mt-9 flex flex-wrap items-center justify-center gap-6">
        <Link
          href="/about"
          className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#00296b] hover:text-[#00509d] dark:text-slate-300 dark:hover:text-white transition-colors group"
        >
          <span>About Our Practice</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
        <Link
          href="/contact"
          className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-[#00296b] hover:text-[#00509d] dark:text-white dark:hover:text-blue-200 transition-colors group"
        >
          <span>Consult Partners</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
