'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  UserCheck, Store, Building2, ArrowRight,
  ShieldCheck, Calculator, Receipt, Briefcase,
  CheckCircle2, Sparkles
} from 'lucide-react';

interface ProfileItem {
  badge: string;
  badgeIcon: React.ElementType;
  title: string;
  subtitle: string;
  desc: string;
  image: string;
  accentPills: string[];
}

const CLIENT_PROFILES: ProfileItem[] = [
  {
    badge: 'Direct Tax',
    badgeIcon: Calculator,
    title: 'Individual Taxpayers & Salaried Executives',
    subtitle: 'ITR-1 / ITR-2, Capital Gains, Foreign Assets & Scrutiny',
    desc: 'Navigating Old vs. New tax regimes, claiming eligible exemptions, verifying AIS/TIS mismatches, and filing verified returns smoothly.',
    image: '/images/taxpayer.jpg',
    accentPills: [
      'Old vs. New Regime',
      'Capital Gains & ESOP',
      'AIS / TIS Matching',
      'Sec 148 Notice Defense',
    ],
  },
  {
    badge: 'GST & Business',
    badgeIcon: Receipt,
    title: 'Proprietorships, Retailers & Traders',
    subtitle: 'GST Compliance, Presumptive Taxation & Bookkeeping',
    desc: 'Regular monthly GSTR-1/3B filings, Section 44AD/44ADA presumptive income analysis, and continuous tax guidance for peace of mind.',
    image: '/images/business-owner.jpg',
    accentPills: [
      'Monthly GSTR-1 & 3B',
      'Sec 44AD/44ADA',
      'Vendor ITC Matching',
      'Continuous Advisory',
    ],
  },
  {
    badge: 'Corporate Law',
    badgeIcon: Building2,
    title: 'Startups, SMEs & Corporate Entities',
    subtitle: 'Incorporation, Statutory Audits, ROC & Virtual CFO',
    desc: 'End-to-end support from SPICe+ MCA incorporation to monthly bookkeeping, TDS returns, Board governance, and statutory audit representation.',
    image: '/images/consultation.jpg',
    accentPills: [
      'SPICe+ MCA Setup',
      'Statutory & Tax Audit',
      'Annual ROC Governance',
      'Virtual CFO Advisory',
    ],
  },
];

export function WhoWeServeShowcase() {
  return (
    <div className="relative w-full max-w-7xl mx-auto space-y-10 sm:space-y-12 select-none">
      {/* ── Ambient Background Glows ── */}
      <div
        className="absolute -top-24 left-1/4 w-80 h-80 rounded-full bg-gradient-to-br from-[#003f88]/8 via-[#4cc9f0]/6 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-24 right-1/4 w-80 h-80 rounded-full bg-gradient-to-tr from-[#00296b]/8 via-[#E8EFF7]/40 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* ── Section Header (Brand Theme Alignment) ── */}
      <div className="relative text-center max-w-3xl mx-auto space-y-2.5 z-10">
        {/* Top Centered Pill with Flanking Lines */}
        <div className="flex items-center justify-center gap-3 sm:gap-4">
          <span className="h-[1.5px] w-12 sm:w-20 bg-gradient-to-r from-transparent via-[#003f88]/30 to-[#003f88]/50" />
          <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1 rounded-full bg-[#E8EFF7] dark:bg-purple-950/60 text-[#00296b] dark:text-[#4cc9f0] shadow-xs border border-[#003f88]/20 dark:border-purple-800/60 transition-all duration-300 hover:border-[#003f88]/40">
            <Briefcase className="h-3.5 w-3.5 text-[#00296b]" />
            <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase">
              WHO WE SERVE • PRACTICE DOMAINS
            </span>
          </div>
          <span className="h-[1.5px] w-12 sm:w-20 bg-gradient-to-l from-transparent via-[#003f88]/30 to-[#003f88]/50" />
        </div>

        {/* Two-Line High-Impact Headline */}
        <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-bold tracking-tight leading-[1.18] font-display">
          <span className="text-[#00296b] dark:text-white">Tailored Compliance for</span>{' '}
          <span className="bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-[#4cc9f0] dark:via-[#60a5fa] dark:to-[#93c5fd] bg-clip-text text-transparent font-extrabold">
            Every Stage of Business.
          </span>
        </h2>

        {/* Subtitle */}
        <p className="text-gray-600 dark:text-purple-200/80 text-xs sm:text-[13.5px] max-w-2xl mx-auto leading-relaxed font-normal">
          Whether you are an individual taxpayer, a retail trader, or a corporation managing board governance—we deliver specialized statutory solutions.
        </p>

        {/* Brand Accent Bar */}
        <div className="w-12 h-1 bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] rounded-full mx-auto mt-2 shadow-xs" />
      </div>

      {/* ── 3 Executive Cards Grid ── */}
      <div className="relative grid md:grid-cols-3 gap-6 lg:gap-8 items-stretch z-10">
        {CLIENT_PROFILES.map((profile, idx) => {
          const BadgeIcon = profile.badgeIcon;
          return (
            <div
              key={idx}
              className="group relative rounded-[2rem] bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-purple-900/40 hover:border-[#003f88]/40 dark:hover:border-[#4cc9f0]/40 shadow-[0_12px_36px_rgba(0, 41, 107, 0.06)] hover:shadow-[0_24px_55px_rgba(0, 41, 107, 0.14)] hover:-translate-y-2 transition-all duration-500 flex flex-col justify-between overflow-hidden"
            >
              {/* Top ambient highlight line with cyan shimmer on hover */}
              <div className="absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent via-[#003f88]/25 to-transparent group-hover:via-[#4cc9f0] transition-all duration-500 z-20" />

              {/* ── Card Image Header with Overlays ── */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-purple-50">
                <Image
                  src={profile.image}
                  alt={profile.title}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                  className="object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                />

                {/* Dark Vignette Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#00296b]/85 via-[#00296b]/30 to-transparent" />

                {/* Floating Category Pill */}
                <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 dark:bg-[#1a1d24]/95 backdrop-blur-md text-[#00296b] dark:text-[#4cc9f0] font-bold text-[10.5px] uppercase tracking-wider shadow-sm border border-purple-200/60 dark:border-white/10 z-10">
                  <BadgeIcon className="h-3 w-3 text-[#00296b]" />
                  <span>{profile.badge}</span>
                </div>

                {/* Overlapping Floating Icon Badge */}
                <div className="absolute -bottom-3.5 right-5 h-10 w-10 rounded-xl bg-gradient-to-tr from-[#00296b] to-[#003f88] group-hover:from-[#003f88] group-hover:to-[#00509d] text-white flex items-center justify-center shadow-md transition-all duration-300 group-hover:scale-110 z-10">
                  <BadgeIcon className="h-5 w-5" />
                </div>
              </div>

              {/* ── Card Content ── */}
              <div className="p-6 sm:p-7 pt-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="font-bold text-lg sm:text-[19px] text-[#00296b] dark:text-white group-hover:text-[#00296b] dark:group-hover:text-[#4cc9f0] transition-colors duration-300 leading-snug font-display">
                    {profile.title}
                  </h3>

                  <p className="text-xs font-semibold text-[#003f88] dark:text-[#4cc9f0] leading-tight">
                    {profile.subtitle}
                  </p>

                  <p className="text-xs sm:text-[12.5px] text-gray-600 dark:text-purple-200/80 leading-relaxed font-normal pt-1">
                    {profile.desc}
                  </p>
                </div>

                {/* 4 Characteristic Capability Pills */}
                <div className="grid grid-cols-2 gap-1.5 pt-2">
                  {profile.accentPills.map((pill, pIdx) => (
                    <div
                      key={pIdx}
                      className="flex items-center gap-1.5 p-1.5 rounded-lg bg-[#F8F9FE] dark:bg-[#1a1d24] hover:bg-[#E8EFF7] dark:hover:bg-purple-900/40 border border-purple-100/70 dark:border-purple-800/50 transition-colors duration-200"
                    >
                      <CheckCircle2 className="h-3 w-3 text-[#003f88] shrink-0" />
                      <span className="text-[10.5px] sm:text-[11px] font-semibold text-[#00296b] dark:text-purple-100 truncate">
                        {pill}
                      </span>
                    </div>
                  ))}
                </div>

                {/* ── Card Footer Action Button ── */}
                <div className="pt-3 border-t border-purple-100/70">
                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-full bg-gradient-to-r from-[#00296b] to-[#003f88] hover:from-[#003f88] hover:to-[#00509d] text-white text-xs sm:text-[12.5px] font-bold transition-all shadow-[0_4px_14px_rgba(0, 41, 107, 0.2)] hover:shadow-[0_6px_20px_rgba(0, 41, 107, 0.32)] hover:-translate-y-0.5 group/btn"
                  >
                    <span>Schedule Consultation</span>
                    <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-1.5 transition-transform duration-300" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
