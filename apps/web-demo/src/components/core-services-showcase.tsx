'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Calculator, Receipt, Shield, Building2, BookOpen, Rocket,
  ArrowRight, ArrowUpRight, CheckCircle2, AlertCircle, Phone,
  Sparkles, Layers, ShieldAlert, Award
} from 'lucide-react';

interface ServiceCardItem {
  tag: string;
  title: string;
  desc: string;
  url: string;
  img: string;
  icon: React.ElementType;
  scopePills: string[];
}

const CORE_SERVICES: ServiceCardItem[] = [
  {
    tag: 'Direct Tax',
    title: 'Income Tax & Advisory',
    desc: 'ITR filing, advance tax, capital gains structuring, and faceless scrutiny representation.',
    url: '/services/income-tax-advisory',
    img: '/services/income-tax-advisory.jpg',
    icon: Calculator,
    scopePills: [
      'ITR-1 / 2 / 3 / 7',
      'Capital Gains Structuring',
      'Sec 148 Scrutiny Defense',
      '26AS & AIS Match',
    ],
  },
  {
    tag: 'Indirect Tax',
    title: 'GST Compliance & Filing',
    desc: 'GSTR-1, GSTR-3B, annual GSTR-9/9C reconciliation, and Input Tax Credit review.',
    url: '/services/gst-compliance',
    img: '/services/gst-compliance.jpg',
    icon: Receipt,
    scopePills: [
      'Monthly GSTR-1 & 3B',
      'GSTR-9/9C Annual Audit',
      'Rule 37A ITC Protection',
      'ASMT-10 Notice Defense',
    ],
  },
  {
    tag: 'Assurance',
    title: 'Statutory & Tax Audit',
    desc: 'Statutory audits under Companies Act 2013, Section 44AB tax audits, and CARO 2020 reporting.',
    url: '/services/audit-assurance',
    img: '/services/audit-assurance.jpg',
    icon: Shield,
    scopePills: [
      'Companies Act 2013',
      'Tax Audit (Sec 44AB)',
      'CARO 2020 Compliance',
      'Internal Financial Controls',
    ],
  },
  {
    tag: 'Corporate',
    title: 'Company & LLP Incorporation',
    desc: 'Private Limited, LLP and OPC setup via MCA SPICe+, MOA/AOA drafting, and INC-20A filings.',
    url: '/services/company-incorporation',
    img: '/services/company-incorporation.jpg',
    icon: Building2,
    scopePills: [
      'SPICe+ MCA Setup',
      'MOA & AOA Drafting',
      'INC-20A Commencement',
      'DIN & DSC Registration',
    ],
  },
  {
    tag: 'Finance',
    title: 'Accounting & Bookkeeping',
    desc: 'Cloud accounting, double-entry ledgers, bank reconciliation, and monthly executive MIS.',
    url: '/services/accounting-bookkeeping',
    img: '/services/accounting-bookkeeping.jpg',
    icon: BookOpen,
    scopePills: [
      'Cloud Accounting',
      'Double-Entry Ledgers',
      'Monthly Executive MIS',
      'Bank & Vendor Reconcile',
    ],
  },
  {
    tag: 'Advisory',
    title: 'Startup & Virtual CFO Support',
    desc: 'DPIIT recognition, Section 80-IAC tax holiday, ESOP structuring, and fractional Virtual CFO.',
    url: '/services/startup-sme-support',
    img: '/services/startup-sme-support.jpg',
    icon: Rocket,
    scopePills: [
      'DPIIT Recognition',
      '80-IAC Tax Holiday',
      'Virtual CFO Advisory',
      'ESOP & Valuation Advisory',
    ],
  },
];

export function CoreServicesShowcase() {
  return (
    <div className="relative w-full max-w-7xl mx-auto space-y-9 sm:space-y-11 select-none">
      {/* ── Ambient Background Glows ── */}
      <div
        className="absolute -top-24 left-10 w-96 h-96 rounded-full bg-gradient-to-br from-[#3f37c9]/8 via-[#4cc9f0]/6 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-24 right-10 w-96 h-96 rounded-full bg-gradient-to-tr from-[#3a0ca3]/8 via-[#EDE9FE]/40 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* ── 1. SECTION HEADER (THEME BRAND ALIGNMENT) ── */}
      <div className="relative text-center max-w-3xl mx-auto space-y-2.5 z-10">
        <div className="flex items-center justify-center gap-3 sm:gap-4">
          <span className="h-[1.5px] w-12 sm:w-20 bg-gradient-to-r from-transparent via-[#3f37c9]/30 to-[#3f37c9]/50" />
          <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1 rounded-full bg-[#EDE9FE] text-[#3a0ca3] shadow-xs border border-[#3f37c9]/20 transition-all duration-300 hover:border-[#3f37c9]/40">
            <Layers className="h-3.5 w-3.5 text-[#3a0ca3]" />
            <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase">
              PRACTICE SCOPE • FULL-SPECTRUM ADVISORY
            </span>
          </div>
          <span className="h-[1.5px] w-12 sm:w-20 bg-gradient-to-l from-transparent via-[#3f37c9]/30 to-[#3f37c9]/50" />
        </div>

        <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-bold tracking-tight leading-[1.18] font-display text-[#1e1045]">
          End-to-End CA &amp; Corporate Services{' '}
          <span className="block bg-gradient-to-r from-[#3a0ca3] via-[#3f37c9] to-[#4cc9f0] bg-clip-text text-transparent font-extrabold">
            Built for Regulatory Precision.
          </span>
        </h2>

        <p className="text-gray-600 text-xs sm:text-[13.5px] max-w-2xl mx-auto leading-relaxed font-normal">
          Covering statutory audit, direct tax litigation, GST reconciliation, corporate secretarial compliance, and startup governance under direct partner stewardship.
        </p>

        <div className="w-12 h-1 bg-gradient-to-r from-[#3a0ca3] via-[#3f37c9] to-[#4cc9f0] rounded-full mx-auto mt-2 shadow-xs" />
      </div>

      {/* ── 2. HIGH-PRIORITY NOTICE DEFENSE CALLOUT BANNER ── */}
      <div className="relative rounded-2xl bg-gradient-to-r from-[#1e1045] via-[#240046] to-[#3a0ca3] text-white p-5 sm:p-6 shadow-xl border border-purple-900/40 z-10 overflow-hidden">
        {/* Shimmer light effect */}
        <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-[#4cc9f0]/10 via-[#3f37c9]/10 to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-amber-300 shrink-0 shadow-md">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
                <h3 className="text-sm sm:text-base font-bold text-white font-display">
                  Have a pending tax or GST notice?
                </h3>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-bold uppercase tracking-wider">
                  Urgent Notice Review
                </span>
              </div>
              <p className="text-xs sm:text-[13px] text-purple-200 leading-relaxed max-w-2xl">
                Connect with our senior partners for immediate statutory review of Income Tax Section 143(1), 148, or GST ASMT-10 notices before statutory timelines lapse.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-stretch sm:self-auto justify-end">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-[#1e1045] text-xs font-bold transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
              <span>Contact Partner</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <a
              href="tel:+919582537692"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-semibold transition-all"
            >
              <Phone className="h-3.5 w-3.5 text-emerald-400" />
              <span className="hidden sm:inline">+91 95825 37692</span>
              <span className="sm:hidden">Call</span>
            </a>
          </div>
        </div>
      </div>

      {/* ── 3. SIX CORE SERVICES GRID (PREMIUM EXECUTIVE CARDS) ── */}
      <div className="relative grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch z-10">
        {CORE_SERVICES.map((svc) => {
          const Icon = svc.icon;
          return (
            <Link
              key={svc.url}
              href={svc.url}
              className="group relative rounded-[2rem] bg-white border border-[#3a0ca3]/10 hover:border-[#3f37c9]/45 shadow-[0_12px_36px_rgba(58,12,163,0.06)] hover:shadow-[0_24px_55px_rgba(58,12,163,0.14)] hover:-translate-y-2 transition-all duration-500 flex flex-col justify-between overflow-hidden"
            >
              {/* Top ambient highlight line with cyan shimmer on hover */}
              <div className="absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent via-[#3f37c9]/25 to-transparent group-hover:via-[#4cc9f0] transition-all duration-500 z-20" />

              {/* Card Image Banner with Vignette Overlay */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-purple-50">
                <Image
                  src={svc.img}
                  alt={svc.title}
                  fill
                  sizes="(min-width: 1024px) 33vw, 50vw"
                  className="object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#1e1045]/85 via-[#1e1045]/30 to-transparent" />

                {/* Category Pill on Top-Left */}
                <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#3a0ca3] font-bold text-[10.5px] uppercase tracking-wider shadow-sm border border-purple-200/60 z-10">
                  <Icon className="h-3 w-3 text-[#3a0ca3]" />
                  <span>{svc.tag}</span>
                </div>

                {/* Floating Overlapping Icon Badge */}
                <div className="absolute -bottom-3.5 right-5 h-10 w-10 rounded-xl bg-gradient-to-tr from-[#3a0ca3] to-[#3f37c9] group-hover:from-[#31098e] group-hover:to-[#4361ee] text-white flex items-center justify-center shadow-md transition-all duration-300 group-hover:scale-110 z-10">
                  <Icon className="h-5 w-5" />
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 sm:p-7 pt-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <h3 className="font-bold text-lg sm:text-[19px] text-[#1e1045] group-hover:text-[#3a0ca3] transition-colors duration-300 leading-snug font-display">
                    {svc.title}
                  </h3>

                  <p className="text-xs sm:text-[12.5px] text-gray-600 leading-relaxed font-normal pt-1">
                    {svc.desc}
                  </p>
                </div>

                {/* 4 Scope Deliverable Chips */}
                <div className="grid grid-cols-2 gap-1.5 pt-2">
                  {svc.scopePills.map((pill, pIdx) => (
                    <div
                      key={pIdx}
                      className="flex items-center gap-1.5 p-1.5 rounded-lg bg-[#F8F9FE] group-hover:bg-[#EDE9FE] border border-purple-100/70 transition-colors duration-200"
                    >
                      <CheckCircle2 className="h-3 w-3 text-[#3f37c9] shrink-0" />
                      <span className="text-[10.5px] sm:text-[11px] font-semibold text-[#1e1045] truncate">
                        {pill}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Card Footer with "Explore Scope" CTA */}
                <div className="pt-3 border-t border-purple-100/70 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#3a0ca3] group-hover:text-[#3f37c9] flex items-center gap-1 transition-colors">
                    Explore Scope
                  </span>
                  <div className="h-7 w-7 rounded-full bg-[#EDE9FE] group-hover:bg-[#3a0ca3] text-[#3a0ca3] group-hover:text-white flex items-center justify-center transition-all duration-300 group-hover:translate-x-1 shadow-2xs">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* ── 4. BOTTOM ACTION & CATALOGUE NAVIGATION ── */}
      <div className="relative text-center pt-2 z-10">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9] hover:from-[#31098e] hover:to-[#352ea8] text-white text-xs sm:text-[13px] font-bold transition-all shadow-[0_4px_16px_rgba(58,12,163,0.22)] hover:shadow-[0_8px_24px_rgba(58,12,163,0.32)] hover:-translate-y-0.5 group/btn"
        >
          <span>View All 9 Specialized Services</span>
          <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1.5 transition-transform duration-300" />
        </Link>
      </div>
    </div>
  );
}
