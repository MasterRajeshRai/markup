'use client';

import React from 'react';
import Link from 'next/link';
import {
  Calculator, Receipt, Building2, ArrowRight, CheckCircle2
} from 'lucide-react';

const SECTORS = [
  {
    icon: Calculator,
    tag: 'INDIVIDUALS & EXECUTIVES',
    title: 'Salaried Professionals & HNIs',
    desc: 'Optimized Old vs. New tax regime planning, high-value capital gains, foreign assets, and algorithmic 26AS/AIS reconciliation.',
    points: [
      'Tax Planning & ITR Filing',
      'Capital Gains, ESOPs & RSUs',
      'Sec 148 Scrutiny Representation',
    ],
    href: '/services/income-tax-advisory',
  },
  {
    icon: Receipt,
    tag: 'TRADERS & MSMES',
    title: 'Proprietorships & Retail Businesses',
    desc: 'Continuous monthly GSTR-1 & 3B compliance, Rule 37A ITC protection, Section 44AD presumptive taxation, and year-end audits.',
    points: [
      'Monthly GST & ITC Defense',
      'Presumptive Taxation (44AD)',
      'Vendor Invoice Reconciliation',
    ],
    href: '/services/gst-compliance',
  },
  {
    icon: Building2,
    tag: 'STARTUPS & CORPORATES',
    title: 'Funded Startups & Corporate Boards',
    desc: 'End-to-end SPICe+ entity formation, DPIIT 80-IAC 3-year tax holidays, statutory audits, and fractional Virtual CFO governance.',
    points: [
      'Fast-Track SPICe+ MCA Setup',
      'Statutory & Tax Audit (CARO)',
      'Virtual CFO & Board Compliance',
    ],
    href: '/services/company-incorporation',
  },
];

export function WhoWeServeShowcase() {
  return (
    <div className="relative w-full max-w-7xl mx-auto space-y-10 sm:space-y-12 select-none">
      {/* ── 1. Minimal Header ── */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#003f88] dark:text-[#4cc9f0]">
          PRACTICE DOMAINS
        </p>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#00296b] dark:text-white font-display">
          Tailored Compliance for{' '}
          <span className="bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-[#4cc9f0] dark:via-[#60a5fa] dark:to-[#93c5fd] bg-clip-text text-transparent">
            Every Growth Stage.
          </span>
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-300 leading-relaxed font-normal">
          From individual executive tax planning to institutional corporate governance—dedicated practice groups tailored to your operational scale.
        </p>
      </div>

      {/* ── 2. Minimal 3-Column Grid ── */}
      <div className="grid md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
        {SECTORS.map((sector, idx) => {
          const Icon = sector.icon;
          return (
            <div
              key={idx}
              className="group rounded-2xl bg-white dark:bg-[#15171c] border border-blue-100/80 dark:border-white/10 hover:border-[#003f88]/40 dark:hover:border-[#4cc9f0]/40 p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 hover:shadow-lg"
            >
              <div className="space-y-4">
                {/* Header: Icon & Tag */}
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-xl bg-[#F0F5FA] dark:bg-[#1a1d24] border border-blue-100/60 dark:border-white/10 flex items-center justify-center text-[#00296b] dark:text-[#4cc9f0] group-hover:scale-105 transition-transform">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-[10px] font-bold tracking-wider uppercase text-gray-400 dark:text-slate-400">
                    0{idx + 1}
                  </span>
                </div>

                {/* Title & Tag */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold tracking-wider uppercase text-[#003f88] dark:text-[#4cc9f0]">
                    {sector.tag}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-[#00296b] dark:text-white font-display tracking-tight group-hover:text-[#00296b] dark:group-hover:text-[#4cc9f0] transition-colors">
                    {sector.title}
                  </h3>
                </div>

                {/* Description */}
                <p className="text-xs sm:text-[13px] text-gray-600 dark:text-slate-300 leading-relaxed font-normal">
                  {sector.desc}
                </p>

                {/* Bullet Points */}
                <ul className="space-y-2 pt-2 border-t border-gray-100 dark:border-white/10">
                  {sector.points.map((pt, pIdx) => (
                    <li key={pIdx} className="flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-slate-300">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#003f88] dark:text-[#4cc9f0] shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Link */}
              <div className="pt-6">
                <Link
                  href={sector.href}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00296b] dark:text-[#4cc9f0] hover:text-[#003f88] dark:hover:text-white transition-colors group/link"
                >
                  <span>Explore Practice Scope</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-1" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
