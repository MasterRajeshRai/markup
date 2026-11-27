'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Calculator, Receipt, Shield, Building2, BookOpen, Rocket,
  ArrowRight, ArrowUpRight, CheckCircle2, Phone, Sparkles,
  Layers, ShieldAlert, Award, Clock, FileCheck, LayoutGrid,
  SlidersHorizontal, ChevronRight, UserCheck, Scale, Check
} from 'lucide-react';

interface ServiceItem {
  id: string;
  tag: string;
  category: 'tax' | 'assurance' | 'corporate';
  title: string;
  desc: string;
  url: string;
  img: string;
  icon: React.ElementType;
  statutoryAct: string;
  partnerInCharge: {
    name: string;
    role: string;
    credential: string;
  };
  turnaround: string;
  scopeHighlights: string[];
  statutoryDeliverables: string[];
  keyForms: string[];
}

const SERVICES_DATA: ServiceItem[] = [
  {
    id: 'income-tax-advisory',
    tag: 'Direct Tax',
    category: 'tax',
    title: 'Income Tax & Advisory',
    desc: 'ITR filing, advance tax computation, capital gains structuring, and faceless scrutiny representation.',
    url: '/services/income-tax-advisory',
    img: '/services/income-tax-advisory.jpg',
    icon: Calculator,
    statutoryAct: 'Income Tax Act, 1961 • CBDT Guidelines',
    partnerInCharge: {
      name: 'CA Deepesh Varshney',
      role: 'Principal Partner',
      credential: 'FCA, DISA (ICAI)',
    },
    turnaround: '24-48 Hours Turnaround',
    scopeHighlights: [
      'ITR-1 / ITR-2 / ITR-3 & Corporate ITR-6',
      'Old vs. New Tax Regime Mathematical Comparison',
      'AIS, TIS & 26AS Ledger Reconciliation',
      'Capital Gains Structuring (Real Estate & Shares)',
    ],
    statutoryDeliverables: [
      'Computation of Total Income & Tax Liability',
      'Verified ITR-V Department Acknowledgement',
      'Advance Tax Challans & Quarterly Schedules',
      'Written Submissions for Faceless Scrutiny',
    ],
    keyForms: ['ITR 1-6', 'Sec 143(1)', 'Sec 148', 'Form 10-IEA'],
  },
  {
    id: 'gst-compliance',
    tag: 'Indirect Tax',
    category: 'tax',
    title: 'GST Compliance & Filing',
    desc: 'GSTR-1, GSTR-3B, annual GSTR-9/9C reconciliation, and Input Tax Credit protection.',
    url: '/services/gst-compliance',
    img: '/services/gst-compliance.jpg',
    icon: Receipt,
    statutoryAct: 'CGST / SGST / IGST Acts, 2017',
    partnerInCharge: {
      name: 'CA Deepesh Varshney',
      role: 'Taxation Partner',
      credential: 'FCA, DISA (ICAI)',
    },
    turnaround: 'Monthly & Annual Schedules',
    scopeHighlights: [
      'Monthly / Quarterly GSTR-1 & 3B Verified Submissions',
      'Continuous GSTR-2B vs. Books ITC Matching',
      'Annual GSTR-9 Return & GSTR-9C Reconciliation Statement',
      'Rule 37A ITC Reversal & Re-crediting Audits',
    ],
    statutoryDeliverables: [
      'GSTR-1 & 3B Monthly Portal Receipts',
      'Purchase Ledger Reconciliation Sheet',
      'Form ASMT-10 Reply Dockets & Legal Submissions',
      'Annual ITC Optimization & Audit Certification',
    ],
    keyForms: ['GSTR-1', 'GSTR-3B', 'GSTR-9/9C', 'ASMT-10'],
  },
  {
    id: 'audit-assurance',
    tag: 'Assurance',
    category: 'assurance',
    title: 'Statutory & Tax Audit',
    desc: 'Statutory audits under Companies Act 2013, Section 44AB tax audits, and CARO 2020 reporting.',
    url: '/services/audit-assurance',
    img: '/services/audit-assurance.jpg',
    icon: Shield,
    statutoryAct: 'Companies Act, 2013 • Sec 44AB ITA 1961',
    partnerInCharge: {
      name: 'CA Deepesh Varshney',
      role: 'Lead Audit Partner',
      credential: 'FCA, DISA (ICAI)',
    },
    turnaround: 'Statutory Timeline Governance',
    scopeHighlights: [
      'Company Statutory Audit under Section 139–143',
      'CARO 2020 Order Compliance & Verification',
      'Section 44AB Tax Audit for Businesses & Professionals',
      'Internal Financial Controls (IFC) Testing',
    ],
    statutoryDeliverables: [
      'Independent Auditor’s Report with True & Fair View',
      'Form 3CA/3CB & Form 3CD Tax Audit Reports',
      'UDIN-Generated ICAI Regulatory Filing Pack',
      'Management Representation Letter & Observations',
    ],
    keyForms: ['Form 3CD', 'CARO 2020', 'Sec 44AB', 'UDIN Stamp'],
  },
  {
    id: 'company-incorporation',
    tag: 'Corporate',
    category: 'corporate',
    title: 'Company & LLP Incorporation',
    desc: 'Private Limited, LLP and OPC setup via MCA SPICe+, MOA/AOA drafting, and INC-20A filings.',
    url: '/services/company-incorporation',
    img: '/services/company-incorporation.jpg',
    icon: Building2,
    statutoryAct: 'Ministry of Corporate Affairs (MCA)',
    partnerInCharge: {
      name: 'CS Kavita Parmar',
      role: 'Corporate Legal Partner',
      credential: 'FCS, B.Com (ICSI)',
    },
    turnaround: '5–7 Working Days Fast-Track',
    scopeHighlights: [
      'MCA RUN Name Reservation & SPICe+ Part A/B',
      'Director Identification Number (DIN) & Class 3 DSC',
      'Custom MOA & AOA Object Clause Drafting',
      'Form INC-20A Commencement of Business Mandate',
    ],
    statutoryDeliverables: [
      'Certificate of Incorporation (COI) with CIN',
      'Company PAN, TAN & EPFO/ESIC Registrations',
      'MCA Certified e-MOA & e-AOA Documents',
      'Corporate Kit & Bank Account Opening Resolution',
    ],
    keyForms: ['SPICe+', 'RUN Form', 'INC-20A', 'e-MOA/AOA'],
  },
  {
    id: 'accounting-bookkeeping',
    tag: 'Finance',
    category: 'corporate',
    title: 'Accounting & Bookkeeping',
    desc: 'Cloud accounting, double-entry ledgers, bank reconciliation, and monthly executive MIS.',
    url: '/services/accounting-bookkeeping',
    img: '/services/accounting-bookkeeping.jpg',
    icon: BookOpen,
    statutoryAct: 'Indian Accounting Standards (Ind AS) / AS',
    partnerInCharge: {
      name: 'CA Deepesh Varshney',
      role: 'Assurance Partner',
      credential: 'FCA, DISA (ICAI)',
    },
    turnaround: 'Monthly & Real-Time Sync',
    scopeHighlights: [
      'Zoho Books, QuickBooks & Tally Prime Cloud Migration',
      'Strict Double-Entry Ledger Posting & Journal Audits',
      'Monthly Bank & Payment Gateway Reconciliations',
      'Accounts Payable & Receivable Aging Governance',
    ],
    statutoryDeliverables: [
      'Monthly Balance Sheet, P&L & Cash Flow Statements',
      'Executive MIS Dashboard & KPI Reports',
      'Year-End Trial Balance & Audit-Ready Books',
      'Vendor & Customer Reconciliation Statements',
    ],
    keyForms: ['Trial Balance', 'MIS Dashboard', 'P&L Statement', 'Ledger Audit'],
  },
  {
    id: 'startup-sme-support',
    tag: 'Advisory',
    category: 'corporate',
    title: 'Startup & Virtual CFO Support',
    desc: 'DPIIT recognition, Section 80-IAC tax holiday, ESOP structuring, and fractional Virtual CFO.',
    url: '/services/startup-sme-support',
    img: '/services/startup-sme-support.jpg',
    icon: Rocket,
    statutoryAct: 'Startup India Initiative • DPIIT Framework',
    partnerInCharge: {
      name: 'CA Deepesh Varshney & CS Kavita Parmar',
      role: 'Strategic Advisory Partners',
      credential: 'FCA + FCS Institutional Practice',
    },
    turnaround: 'Dedicated Fractional Retainer',
    scopeHighlights: [
      'DPIIT Startup Recognition & Angel Tax Exemption',
      'Section 80-IAC 3-Year 100% Tax Holiday Submissions',
      'ESOP Scheme Drafting & Cap-Table Structuring',
      'Fractional Virtual CFO & Investor Pitch Modeling',
    ],
    statutoryDeliverables: [
      'DPIIT Certificate of Recognition',
      'Section 80-IAC Eligibility Docket',
      'Formal ESOP Policy & Grant Letters',
      'Board MIS, Runway Tracking & Valuation Opinions',
    ],
    keyForms: ['DPIIT Reg', 'Sec 80-IAC', 'ESOP Scheme', 'Valuation Cert'],
  },
];

type CategoryFilter = 'all' | 'tax' | 'assurance' | 'corporate';

export function CoreServicesShowcase() {
  const [selectedServiceId, setSelectedServiceId] = useState<string>('income-tax-advisory');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [viewMode, setViewMode] = useState<'cockpit' | 'matrix'>('cockpit');

  const filteredServices = SERVICES_DATA.filter((svc) => {
    if (activeCategory === 'all') return true;
    return svc.category === activeCategory;
  });

  const activeService =
    SERVICES_DATA.find((s) => s.id === selectedServiceId) || SERVICES_DATA[0];

  const ActiveIcon = activeService.icon;

  return (
    <div className="relative w-full max-w-7xl mx-auto space-y-7 sm:space-y-9 select-none">
      {/* ── Ambient Theme Gradients ── */}
      <div
        className="absolute -top-20 left-1/4 w-[42rem] h-[42rem] rounded-full bg-gradient-to-br from-[#003f88]/8 via-[#4cc9f0]/6 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-20 right-10 w-[38rem] h-[38rem] rounded-full bg-gradient-to-tr from-[#00296b]/8 via-purple-300/10 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* ── 1. INNOVATIVE SECTION HEADER & CONTROLS ── */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-[#00296b]/10 pb-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8EFF7] dark:bg-purple-950/60 text-[#00296b] dark:text-[#4cc9f0] border border-[#003f88]/20 dark:border-purple-800/60 text-[10.5px] font-bold tracking-wider uppercase">
            <Layers className="h-3.5 w-3.5 text-[#00296b]" />
            <span>INSTITUTIONAL CA PRACTICE • 9 SPECIALIZED SERVICES</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-[36px] font-bold tracking-tight text-[#00296b] dark:text-white font-display leading-[1.2]">
            End-to-End CA &amp; Corporate Services{' '}
            <span className="bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-[#4cc9f0] dark:via-[#60a5fa] dark:to-[#93c5fd] bg-clip-text text-transparent font-extrabold block sm:inline">
              Engineered for Compliance.
            </span>
          </h2>

          <p className="text-xs sm:text-sm text-gray-600 dark:text-purple-200/80 leading-relaxed font-normal">
            Covering statutory audit, direct tax litigation, GST reconciliation, corporate secretarial compliance, and startup governance under senior partner stewardship.
          </p>
        </div>

        {/* View Switcher & All Services CTA */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Cockpit / Matrix Mode Switcher */}
          <div className="inline-flex items-center p-1 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/80 dark:border-purple-800/60 shadow-2xs">
            <button
              type="button"
              onClick={() => setViewMode('cockpit')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'cockpit'
                  ? 'bg-white dark:bg-[#1a1d24] text-[#00296b] dark:text-[#4cc9f0] shadow-xs'
                  : 'text-gray-500 dark:text-purple-300 hover:text-[#00296b] dark:hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Interactive Cockpit</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('matrix')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'matrix'
                  ? 'bg-white dark:bg-[#1a1d24] text-[#00296b] dark:text-[#4cc9f0] shadow-xs'
                  : 'text-gray-500 dark:text-purple-300 hover:text-[#00296b] dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Matrix View</span>
            </button>
          </div>

          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#00296b] to-[#003f88] hover:from-[#003f88] hover:to-[#00509d] text-white text-xs font-bold transition-all shadow-sm hover:shadow hover:-translate-y-0.5"
          >
            <span>View All 9 Services</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* ── 2. LIVE STATUTORY NOTICE DEFENSE RADAR (HIGH-IMPACT EMERGENCY CONSOLE) ── */}
      <div className="relative z-10 rounded-2xl bg-gradient-to-r from-[#001f52] via-[#00296b] to-[#003f88] text-white p-4 sm:p-5 shadow-lg border border-purple-900/40 overflow-hidden">
        {/* Shimmer backdrop effect */}
        <div className="absolute top-0 right-0 w-96 h-full bg-gradient-to-l from-[#4cc9f0]/15 via-[#003f88]/10 to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="relative h-11 w-11 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-amber-300 shrink-0 shadow-md">
              <ShieldAlert className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-amber-400 animate-ping" />
              <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-amber-400" />
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-bold uppercase tracking-wider border border-amber-400/30">
                  Statutory Notice Review Desk
                </span>
                <span className="text-white/60 text-xs hidden sm:inline">•</span>
                <span className="text-purple-200 text-xs font-semibold">
                  24-Hour Scrutiny Turnaround SLA
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-white font-display">
                Have a pending Income Tax or GST notice from the department?
              </h3>
              <p className="text-xs text-purple-200/90 leading-relaxed max-w-3xl">
                Connect directly with our partners for immediate review of Income Tax Section 143(1) intimations, Section 148 reopening notices, or GST ASMT-10 discrepancy intimations before statutory response windows lapse.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 justify-start lg:justify-end pt-1 lg:pt-0">
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-[#00296b] text-xs font-bold transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
              <span>Contact Partner</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <a
              href="tel:+919582537692"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-semibold transition-all"
            >
              <Phone className="h-3.5 w-3.5 text-emerald-400" />
              <span className="hidden sm:inline">+91 95825 37692</span>
              <span className="sm:hidden">Call</span>
            </a>
          </div>
        </div>
      </div>

      {/* ── 3. FILTER PILLS (TAXATION / ASSURANCE / CORPORATE) ── */}
      <div className="flex flex-wrap items-center gap-2 z-10 relative">
        <span className="text-xs font-bold text-gray-500 mr-1 hidden sm:inline">Filter Discipline:</span>
        {[
          { key: 'all', label: 'All Practices (6)' },
          { key: 'tax', label: 'Taxation & Litigations (2)' },
          { key: 'assurance', label: 'Audit & Assurance (1)' },
          { key: 'corporate', label: 'Corporate, Finance & Startups (3)' },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setActiveCategory(item.key as CategoryFilter);
              // if active service is filtered out, select first available
              const nextFiltered = SERVICES_DATA.filter((s) =>
                item.key === 'all' ? true : s.category === item.key
              );
              if (nextFiltered.length > 0 && !nextFiltered.some((s) => s.id === selectedServiceId)) {
                setSelectedServiceId(nextFiltered[0].id);
              }
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
              activeCategory === item.key
                ? 'bg-[#00296b] text-white shadow-xs'
                : 'bg-white dark:bg-[#15171c] text-gray-600 dark:text-purple-200 hover:text-[#00296b] dark:hover:text-white border border-purple-100 dark:border-purple-900/50 hover:border-purple-300'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* ── 4A. INTERACTIVE COCKPIT VIEW (DEFAULT HIGH-TECH SPLIT INTERACTION) ── */}
      {viewMode === 'cockpit' && (
        <div className="relative z-10 space-y-4 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-6 items-stretch">
          {/* Mobile Horizontal Selector (< lg) */}
          <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none snap-x">
            {filteredServices.map((svc, idx) => {
              const Icon = svc.icon;
              const isSelected = svc.id === activeService.id;
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => setSelectedServiceId(svc.id)}
                  className={`snap-start shrink-0 inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border text-left transition-all ${
                    isSelected
                      ? 'bg-white border-[#003f88] shadow-md ring-2 ring-[#003f88]/20'
                      : 'bg-white/80 border-purple-100 text-gray-700'
                  }`}
                >
                  <div
                    className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-gradient-to-tr from-[#00296b] to-[#003f88] text-white'
                        : 'bg-purple-100/70 text-[#00296b]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-[#003f88] uppercase tracking-wider block">
                      0{idx + 1} • {svc.tag}
                    </span>
                    <span
                      className={`text-xs font-bold whitespace-nowrap ${
                        isSelected ? 'text-[#00296b]' : 'text-[#00296b]'
                      }`}
                    >
                      {svc.title}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Desktop Left Service Selector Rail (5 Cols) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col gap-2.5">
            {filteredServices.map((svc, idx) => {
              const Icon = svc.icon;
              const isSelected = svc.id === activeService.id;

              return (
                <div
                  key={svc.id}
                  onClick={() => setSelectedServiceId(svc.id)}
                  onMouseEnter={() => setSelectedServiceId(svc.id)}
                  className={`group relative cursor-pointer rounded-2xl p-4 transition-all duration-300 border text-left ${
                    isSelected
                      ? 'bg-white dark:bg-[#1a1d24] border-[#003f88] dark:border-[#4cc9f0] shadow-[0_10px_30px_rgba(0, 41, 107, 0.12)] -translate-y-0.5 ring-2 ring-[#003f88]/20 dark:ring-[#4cc9f0]/30'
                      : 'bg-white/80 dark:bg-[#15171c]/80 hover:bg-white dark:hover:bg-[#15171c] border-purple-100/80 dark:border-purple-900/40 hover:border-[#003f88]/40 shadow-xs'
                  }`}
                >
                  {/* Left accent bar when active */}
                  {isSelected && (
                    <div className="absolute left-0 top-3 bottom-3 w-1.5 bg-gradient-to-b from-[#00296b] via-[#003f88] to-[#4cc9f0] rounded-r-full" />
                  )}

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-gradient-to-tr from-[#00296b] to-[#003f88] text-white shadow-sm'
                            : 'bg-[#E8EFF7] text-[#00296b] group-hover:bg-[#00296b] group-hover:text-white'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-[#003f88] uppercase tracking-wider">
                            {svc.tag}
                          </span>
                          <span className="text-gray-300 text-xs">•</span>
                          <span className="text-[10px] text-gray-500 font-mono">
                            0{idx + 1}
                          </span>
                        </div>
                        <h4
                          className={`font-bold text-sm sm:text-[15px] truncate transition-colors ${
                            isSelected ? 'text-[#00296b] dark:text-[#4cc9f0]' : 'text-[#00296b] dark:text-white group-hover:text-[#00296b] dark:group-hover:text-[#4cc9f0]'
                          }`}
                        >
                          {svc.title}
                        </h4>
                      </div>
                    </div>

                    <ChevronRight
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        isSelected
                          ? 'text-[#003f88] translate-x-1'
                          : 'text-gray-400 group-hover:text-[#00296b] group-hover:translate-x-0.5'
                      }`}
                    />
                  </div>

                  {/* Micro Deliverable Pills */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5 pl-12">
                    {svc.keyForms.slice(0, 3).map((form, fIdx) => (
                      <span
                        key={fIdx}
                        className={`text-[10px] px-2 py-0.5 rounded-md font-medium font-mono ${
                          isSelected
                            ? 'bg-purple-100/70 dark:bg-purple-900/50 text-[#00296b] dark:text-[#4cc9f0] font-semibold'
                            : 'bg-gray-100 dark:bg-purple-950/40 text-gray-600 dark:text-purple-200'
                        }`}
                      >
                        {form}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Live Stage Cockpit (7 Cols) */}
          <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/15 dark:border-purple-900/40 shadow-[0_16px_45px_rgba(0, 41, 107, 0.08)] overflow-hidden flex flex-col justify-between">
            {/* Stage Visual Banner */}
            <div className="relative aspect-[21/9] sm:aspect-[24/9] w-full overflow-hidden bg-purple-900">
              <Image
                src={activeService.img}
                alt={activeService.title}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#00296b] via-[#00296b]/60 to-transparent" />

              {/* Floating Regulatory Act Tag */}
              <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 dark:bg-[#15171c]/95 backdrop-blur-md text-[#00296b] dark:text-white text-[11px] font-bold shadow-sm border border-purple-200/80 dark:border-purple-800/60">
                <Scale className="h-3.5 w-3.5 text-[#00296b]" />
                <span>{activeService.statutoryAct}</span>
              </div>

              {/* Turnaround Badge */}
              <div className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/90 text-white text-[10.5px] font-bold shadow-sm">
                <Clock className="h-3 w-3" />
                <span>{activeService.turnaround}</span>
              </div>

              {/* Overlaid Title & Category at bottom of image */}
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                <div>
                  <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider block mb-0.5">
                    {activeService.tag} PRACTICE
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-white font-display">
                    {activeService.title}
                  </h3>
                </div>
                <div className="h-11 w-11 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 text-white flex items-center justify-center shadow-md shrink-0">
                  <ActiveIcon className="h-6 w-6" />
                </div>
              </div>
            </div>

            {/* Stage Body */}
            <div className="p-6 sm:p-7 space-y-6 flex-1 flex flex-col justify-between">
              <div className="space-y-5">
                {/* Description */}
                <p className="text-xs sm:text-[13.5px] text-gray-700 dark:text-purple-200 leading-relaxed font-normal">
                  {activeService.desc}
                </p>

                {/* Scope Breakdown (2 Columns) */}
                <div className="grid sm:grid-cols-2 gap-4 pt-1">
                  {/* Left Column: Scope Highlights */}
                  <div className="space-y-2.5 p-3.5 rounded-2xl bg-[#F8F9FE] dark:bg-[#0d0e11]/90 border border-purple-100/80 dark:border-purple-900/40">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#00296b] dark:text-white uppercase tracking-wider">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#003f88]" />
                      <span>Engagement Scope</span>
                    </div>
                    <ul className="space-y-1.5">
                      {activeService.scopeHighlights.map((hl, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-gray-700 dark:text-purple-200 leading-snug">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#003f88] mt-1.5 shrink-0" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Right Column: Statutory Deliverables */}
                  <div className="space-y-2.5 p-3.5 rounded-2xl bg-[#F8F9FE] dark:bg-[#0d0e11]/90 border border-purple-100/80 dark:border-purple-900/40">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#00296b] dark:text-white uppercase tracking-wider">
                      <FileCheck className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Statutory Deliverables</span>
                    </div>
                    <ul className="space-y-1.5">
                      {activeService.statutoryDeliverables.map((deliv, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-gray-700 dark:text-purple-200 leading-snug">
                          <Check className="h-3.5 w-3.5 text-emerald-600 mt-0.5 shrink-0" />
                          <span>{deliv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Partner Lead Attribution */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-purple-50/70 dark:bg-[#0d0e11]/80 border border-purple-100 dark:border-purple-900/40 text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="h-8 w-8 rounded-full bg-[#E8EFF7] text-[#00296b] flex items-center justify-center font-bold text-xs shrink-0">
                      <UserCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-500 uppercase tracking-wider block font-semibold">
                        Partner In Charge
                      </span>
                      <span className="font-bold text-[#00296b] dark:text-white">
                        {activeService.partnerInCharge.name}
                      </span>{' '}
                      <span className="text-gray-500 text-[11px]">
                        ({activeService.partnerInCharge.credential})
                      </span>
                    </div>
                  </div>

                  <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-white dark:bg-[#1a1d24] text-[#00296b] dark:text-[#4cc9f0] font-bold text-[10.5px] border border-purple-200 dark:border-purple-800/60">
                    Direct Partner Review
                  </span>
                </div>
              </div>

              {/* Stage Actions */}
              <div className="pt-4 border-t border-purple-100 flex flex-wrap items-center justify-between gap-3">
                <Link
                  href={activeService.url}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#00296b] hover:bg-[#003f88] text-white text-xs sm:text-[13px] font-bold transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 group"
                >
                  <span>Explore Full Scope &amp; Checklist</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                <div className="flex items-center gap-2">
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-purple-100/70 dark:bg-purple-900/40 hover:bg-purple-200/70 dark:hover:bg-purple-800/50 text-[#00296b] dark:text-[#4cc9f0] text-xs font-bold transition-all"
                  >
                    <span>Schedule Consultation</span>
                  </Link>
                  <a
                    href="tel:+919582537692"
                    className="h-10 w-10 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center justify-center transition-colors shadow-2xs"
                    title="Direct Partner Call"
                  >
                    <Phone className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 4B. MATRIX VIEW (MODERN ASYMMETRIC BENTO GRID) ── */}
      {viewMode === 'matrix' && (
        <div className="relative z-10 grid md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {filteredServices.map((svc, sIdx) => {
            const Icon = svc.icon;
            return (
              <div
                key={svc.id}
                className="group relative rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-purple-900/40 hover:border-[#003f88]/45 dark:hover:border-[#4cc9f0]/40 shadow-[0_10px_30px_rgba(0, 41, 107, 0.06)] hover:shadow-[0_20px_45px_rgba(0, 41, 107, 0.12)] hover:-translate-y-1.5 transition-all duration-400 flex flex-col justify-between overflow-hidden"
              >
                {/* Top image header with badge */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-purple-50">
                  <Image
                    src={svc.img}
                    alt={svc.title}
                    fill
                    sizes="(min-width: 1024px) 33vw, 50vw"
                    className="object-cover group-hover:scale-106 transition-transform duration-600"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#00296b]/85 via-[#00296b]/20 to-transparent" />

                  {/* Category Pill */}
                  <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 dark:bg-[#1a1d24]/95 backdrop-blur-md text-[#00296b] dark:text-[#4cc9f0] font-bold text-[10.5px] uppercase tracking-wider shadow-sm border border-purple-200/60 dark:border-white/10 z-10">
                    <Icon className="h-3 w-3 text-[#00296b]" />
                    <span>{svc.tag}</span>
                  </div>

                  {/* Overlapping Icon Badge */}
                  <div className="absolute -bottom-3.5 right-4 h-10 w-10 rounded-xl bg-gradient-to-tr from-[#00296b] to-[#003f88] group-hover:from-[#003f88] group-hover:to-[#00509d] text-white flex items-center justify-center shadow-md transition-all duration-300 group-hover:scale-110 z-10">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 pt-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-gray-500 font-mono">PRACTICE 0{sIdx + 1}</span>
                    <h3 className="font-bold text-lg text-[#00296b] dark:text-white group-hover:text-[#00296b] dark:group-hover:text-[#4cc9f0] transition-colors leading-snug font-display">
                      {svc.title}
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed pt-1">
                      {svc.desc}
                    </p>
                  </div>

                  {/* Scope Chips */}
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    {svc.keyForms.map((form, fIdx) => (
                      <div
                        key={fIdx}
                        className="flex items-center gap-1.5 p-1.5 rounded-lg bg-[#F8F9FE] dark:bg-[#1a1d24] group-hover:bg-[#E8EFF7] dark:group-hover:bg-purple-900/40 border border-purple-100/70 dark:border-purple-800/40 transition-colors"
                      >
                        <CheckCircle2 className="h-3 w-3 text-[#003f88] shrink-0" />
                        <span className="text-[10.5px] font-semibold text-[#00296b] dark:text-purple-100 truncate">
                          {form}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Footer link */}
                  <div className="pt-3 border-t border-purple-100/70 flex items-center justify-between">
                    <Link
                      href={svc.url}
                      className="text-xs font-bold text-[#00296b] dark:text-[#4cc9f0] group-hover:text-[#003f88] dark:group-hover:text-white inline-flex items-center gap-1 transition-colors"
                    >
                      Explore Scope
                    </Link>
                    <Link
                      href={svc.url}
                      className="h-7 w-7 rounded-full bg-[#E8EFF7] dark:bg-[#1a1d24] group-hover:bg-[#00296b] text-[#00296b] dark:text-[#4cc9f0] group-hover:text-white flex items-center justify-center transition-all duration-300 group-hover:translate-x-1 shadow-2xs"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── 5. BOTTOM CATALOGUE ANCHOR ── */}
      <div className="relative text-center pt-3 z-10">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#E8EFF7] dark:bg-purple-950/60 hover:bg-[#DDD6FE] dark:hover:bg-purple-900/60 text-[#00296b] dark:text-[#4cc9f0] text-xs sm:text-[13px] font-bold transition-all border border-[#003f88]/20 dark:border-purple-800/60 hover:border-[#003f88]/40 group"
        >
          <span>View All 9 Specialized CA &amp; Corporate Services</span>
          <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
