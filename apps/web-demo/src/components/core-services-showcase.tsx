'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ServiceAnimatedVisual } from './service-animated-visual';
import {
  Calculator,
  Receipt,
  Shield,
  Building2,
  BookOpen,
  Rocket,
  ArrowRight,
  ArrowUpRight,
  Check,
  Phone,
  Layers,
  Clock,
  FileCheck,
  LayoutGrid,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Scale,
  ListChecks,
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
    statutoryAct: 'Income Tax Act, 1961 · CBDT Guidelines',
    turnaround: '24–48 Hours Turnaround',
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
    keyForms: ['ITR 1–6', 'Sec 143(1)', 'Sec 148', 'Form 10-IEA'],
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
    statutoryAct: 'Companies Act, 2013 · Sec 44AB ITA 1961',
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
    statutoryAct: 'Startup India Initiative · DPIIT Framework',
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
  const chipTrackRef = useRef<HTMLDivElement>(null);
  const cardTouchX = useRef<number | null>(null);
  const cardTouchY = useRef<number | null>(null);

  const filteredServices = SERVICES_DATA.filter((svc) => {
    if (activeCategory === 'all') return true;
    return svc.category === activeCategory;
  });

  const activeService =
    filteredServices.find((s) => s.id === selectedServiceId) ||
    SERVICES_DATA.find((s) => s.id === selectedServiceId) ||
    SERVICES_DATA[0];

  const ActiveIcon = activeService.icon;
  const activeIdx = Math.max(
    0,
    SERVICES_DATA.findIndex((s) => s.id === activeService.id)
  );
  const filteredIdx = Math.max(
    0,
    filteredServices.findIndex((s) => s.id === activeService.id)
  );

  const stepService = (dir: -1 | 1) => {
    if (filteredServices.length <= 1) return;
    const next = (filteredIdx + dir + filteredServices.length) % filteredServices.length;
    setSelectedServiceId(filteredServices[next].id);
  };

  useEffect(() => {
    const track = chipTrackRef.current;
    if (!track || window.innerWidth >= 1024) return;
    const activeBtn = track.querySelector(`[data-svc-id="${activeService.id}"]`) as HTMLElement | null;
    if (!activeBtn) return;
    const left = activeBtn.offsetLeft - track.clientWidth / 2 + activeBtn.clientWidth / 2;
    track.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }, [activeService.id]);

  return (
    <div className="relative w-full max-w-7xl mx-auto min-w-0 space-y-6 sm:space-y-8">
      {/* Subtle Theme Glows */}
      <div
        className="absolute -top-24 left-1/4 w-[38rem] h-[38rem] rounded-full bg-[#00509d]/[0.05] blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-24 right-0 w-[34rem] h-[34rem] rounded-full bg-[#00296b]/[0.05] blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* ── 1. SECTION HEADER & CONTROLS ── */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#00296b]/10 dark:border-white/10 pb-6">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00296b]/[0.06] dark:bg-white/[0.06] text-[#00296b] dark:text-slate-200 border border-[#00296b]/12 dark:border-white/12 text-[10.5px] font-bold tracking-[0.14em] uppercase">
            <Layers className="h-3.5 w-3.5" />
            <span>Institutional CA Practice · 9 Specialized Services</span>
          </div>

          <h2 className="text-[24px] sm:text-[29px] lg:text-[34px] font-medium tracking-[-0.018em] text-[#00296b] dark:text-white font-display leading-[1.24]">
            End-to-End CA &amp; Corporate Services{' '}
            <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1 block sm:inline">
              Engineered for Compliance.
            </em>
          </h2>

          <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
            Covering statutory audit, direct tax litigation, GST reconciliation, corporate secretarial compliance, and startup governance under senior partner stewardship.
          </p>
        </div>

        {/* View Switcher & CTA */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Service layout mode"
            className="inline-flex items-center p-1 rounded-xl bg-[#00296b]/[0.05] dark:bg-white/[0.05] border border-[#00296b]/10 dark:border-white/10"
          >
            <button
              type="button"
              onClick={() => setViewMode('cockpit')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'cockpit'
                  ? 'bg-white dark:bg-[#1a1d24] text-[#00296b] dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Interactive View</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('matrix')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'matrix'
                  ? 'bg-white dark:bg-[#1a1d24] text-[#00296b] dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Grid View</span>
            </button>
          </div>

          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00296b] hover:bg-[#003f88] dark:bg-white dark:hover:bg-blue-50 text-white dark:text-[#00296b] text-xs font-bold transition-all shadow-sm hover:-translate-y-0.5"
          >
            <span>All 9 Services</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* ── 2. DISCIPLINE FILTER PILLS ── */}
      <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 z-10 relative w-full min-w-0 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-slate-400 mr-1.5 hidden sm:inline">
          Filter:
        </span>
        {[
          { key: 'all', label: 'All Practices (6)' },
          { key: 'tax', label: 'Taxation & Litigation (2)' },
          { key: 'assurance', label: 'Audit & Assurance (1)' },
          { key: 'corporate', label: 'Corporate, Finance & Startups (3)' },
        ].map((item) => {
          const isActive = activeCategory === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setActiveCategory(item.key as CategoryFilter);
                const nextFiltered = SERVICES_DATA.filter((s) =>
                  item.key === 'all' ? true : s.category === item.key
                );
                if (
                  nextFiltered.length > 0 &&
                  !nextFiltered.some((s) => s.id === selectedServiceId)
                ) {
                  setSelectedServiceId(nextFiltered[0].id);
                }
              }}
              className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                isActive
                  ? 'bg-[#00296b] text-white border-[#00296b] dark:bg-white dark:text-[#00296b] dark:border-white shadow-sm'
                  : 'bg-white dark:bg-[#15171c] text-gray-600 dark:text-slate-300 border-[#00296b]/12 dark:border-white/10 hover:border-[#00296b]/35 dark:hover:border-white/30 hover:text-[#00296b] dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* ── 3A. INTERACTIVE SPLIT VIEW ── */}
      {viewMode === 'cockpit' && (
        <div className="relative z-10 flex flex-col lg:grid lg:grid-cols-12 gap-4 lg:gap-5 items-stretch w-full min-w-0 lg:h-[740px]">
          {/* Mobile Horizontal Selector (< lg) */}
          <div className="lg:hidden space-y-2 w-full min-w-0">
            <div
              ref={chipTrackRef}
              className="flex items-center gap-2 w-full min-w-0 overflow-x-auto no-scrollbar pb-1 snap-x snap-mandatory"
            >
              {filteredServices.map((svc, idx) => {
                const Icon = svc.icon;
                const isSelected = svc.id === activeService.id;
                return (
                  <button
                    key={svc.id}
                    data-svc-id={svc.id}
                    type="button"
                    onClick={() => setSelectedServiceId(svc.id)}
                    className={`snap-start shrink-0 inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border text-left transition-all ${
                      isSelected
                        ? 'bg-[#00296b] border-[#00296b] text-white dark:bg-white dark:border-white dark:text-[#00296b] shadow-sm'
                        : 'bg-white dark:bg-[#15171c] border-[#00296b]/12 dark:border-white/10 text-[#00296b] dark:text-slate-200'
                    }`}
                  >
                    <div
                      className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-white/15 text-white dark:bg-[#00296b]/10 dark:text-[#00296b]'
                          : 'bg-[#00296b]/[0.06] dark:bg-white/10 text-[#00296b] dark:text-slate-200'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <span
                        className={`text-[9px] font-bold uppercase tracking-wider block ${
                          isSelected ? 'text-blue-100 dark:text-[#00509d]' : 'text-[#00509d] dark:text-slate-400'
                        }`}
                      >
                        0{idx + 1} · {svc.tag}
                      </span>
                      <span className="text-xs font-bold whitespace-nowrap">{svc.title}</span>
                    </div>
                  </button>
                );
              })}
            </div>
            {filteredServices.length > 1 && (
              <div className="flex items-center justify-between text-[10.5px] font-semibold text-slate-500 dark:text-slate-400 px-0.5">
                <span className="uppercase tracking-[0.12em]">Swipe card to switch service</span>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepService(-1)}
                    aria-label="Previous service"
                    className="h-7 w-7 rounded-full border border-[#00296b]/15 dark:border-white/15 bg-white dark:bg-[#15171c] text-[#00296b] dark:text-white flex items-center justify-center"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <span className="tabular-nums font-mono text-[11px] min-w-[32px] text-center">
                    {filteredIdx + 1}/{filteredServices.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepService(1)}
                    aria-label="Next service"
                    className="h-7 w-7 rounded-full border border-[#00296b]/15 dark:border-white/15 bg-white dark:bg-[#15171c] text-[#00296b] dark:text-white flex items-center justify-center"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Desktop Left Service Selector Rail (5 Cols — matched height with right panel) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col gap-2.5 h-full">
            {filteredServices.map((svc, idx) => {
              const Icon = svc.icon;
              const isSelected = svc.id === activeService.id;

              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => setSelectedServiceId(svc.id)}
                  onMouseEnter={() => setSelectedServiceId(svc.id)}
                  className={`group relative w-full ${filteredServices.length >= 4 ? 'flex-1' : ''} flex flex-col justify-center rounded-2xl px-4 py-3 lg:px-5 transition-all duration-250 border text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#003f88] dark:focus-visible:ring-white ${
                    isSelected
                      ? 'bg-white dark:bg-[#1a1d24] border-[#00296b]/35 dark:border-white/30 shadow-[0_14px_34px_-16px_rgba(0,41,107,0.28)]'
                      : 'bg-white/75 dark:bg-[#15171c]/70 hover:bg-white dark:hover:bg-[#1a1d24]/80 border-[#00296b]/10 dark:border-white/8 hover:border-[#00296b]/25 dark:hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-200 ${
                          isSelected
                            ? 'bg-[#00296b] text-white dark:bg-white dark:text-[#00296b] shadow-sm'
                            : 'bg-[#00296b]/[0.06] dark:bg-white/[0.07] text-[#00296b] dark:text-slate-200 group-hover:bg-[#00296b] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-[#00296b]'
                        }`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-[#00509d] dark:text-slate-400 uppercase tracking-[0.14em]">
                            {svc.tag}
                          </span>
                          <span className="text-gray-300 dark:text-slate-600 text-[10px]">·</span>
                          <span className="text-[10px] text-gray-400 dark:text-slate-500 font-mono tabular-nums">
                            0{idx + 1}
                          </span>
                        </div>
                        <p className="font-bold text-sm sm:text-[15px] text-[#00296b] dark:text-white truncate font-display">
                          {svc.title}
                        </p>
                      </div>
                    </div>

                    <ChevronRight
                      className={`h-4 w-4 shrink-0 transition-all duration-200 ${
                        isSelected
                          ? 'text-[#00296b] dark:text-white translate-x-0.5'
                          : 'text-gray-300 dark:text-slate-600 group-hover:text-[#00296b] dark:group-hover:text-white group-hover:translate-x-0.5'
                      }`}
                    />
                  </div>

                  {/* Subtle form reference tags */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5 pl-[54px]">
                    {svc.keyForms.slice(0, 3).map((form) => (
                      <span
                        key={form}
                        className={`text-[10px] px-2 py-0.5 rounded-md font-mono font-medium transition-colors ${
                          isSelected
                            ? 'bg-[#00296b]/[0.07] dark:bg-white/10 text-[#00296b] dark:text-slate-100'
                            : 'bg-gray-100/90 dark:bg-white/[0.04] text-gray-500 dark:text-slate-400'
                        }`}
                      >
                        {form}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* ── RIGHT LIVE DETAIL PANEL (7 Cols — Swipeable on mobile) ── */}
          <div
            key={activeService.id}
            onTouchStart={(e) => {
              cardTouchX.current = e.touches[0]?.clientX ?? null;
              cardTouchY.current = e.touches[0]?.clientY ?? null;
            }}
            onTouchEnd={(e) => {
              if (cardTouchX.current === null || cardTouchY.current === null) return;
              const dx = (e.changedTouches[0]?.clientX ?? cardTouchX.current) - cardTouchX.current;
              const dy = (e.changedTouches[0]?.clientY ?? cardTouchY.current) - cardTouchY.current;
              if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                stepService(dx < 0 ? 1 : -1);
              }
              cardTouchX.current = null;
              cardTouchY.current = null;
            }}
            className="lg:col-span-7 w-full min-w-0 lg:h-full rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 shadow-[0_24px_60px_-28px_rgba(0,41,107,0.22)] overflow-hidden flex flex-col"
          >
            {/* Clean Compact Header Strip + Full-Width Theme-Matched Animated SVG Stage */}
            <div className="w-full flex-1 flex flex-col min-h-0 border-b border-[#00296b]/10 dark:border-white/10">
              {/* Compact Title & Statutory Meta Header */}
              <div className="shrink-0 px-5 sm:px-6 py-3 sm:py-3.5 flex flex-wrap items-center justify-between gap-2.5 bg-white dark:bg-[#15171c] border-b border-[#00296b]/[0.07] dark:border-white/[0.07]">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-9 w-9 rounded-xl bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] flex items-center justify-center shrink-0 shadow-sm">
                    <ActiveIcon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.15em] text-[#00509d] dark:text-blue-200">
                      <span className="tabular-nums">0{activeIdx + 1}</span>
                      <span className="h-px w-2.5 bg-[#00509d]/40 dark:bg-blue-200/40 shrink-0" aria-hidden="true" />
                      <span className="truncate">{activeService.tag} Practice</span>
                    </div>
                    <h3 className="text-base sm:text-[19px] font-bold text-[#00296b] dark:text-white leading-tight tracking-tight font-display truncate">
                      {activeService.title}
                    </h3>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-medium text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F6F8FC] dark:bg-white/[0.06] border border-[#00296b]/10 dark:border-white/10">
                    <Scale className="h-3 w-3 text-[#003f88] dark:text-blue-200 shrink-0" />
                    <span className="truncate max-w-[190px] sm:max-w-none">{activeService.statutoryAct}</span>
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F6F8FC] dark:bg-white/[0.06] border border-[#00296b]/10 dark:border-white/10">
                    <Clock className="h-3 w-3 text-[#003f88] dark:text-blue-200 shrink-0" />
                    <span>{activeService.turnaround}</span>
                  </span>
                </div>
              </div>

              {/* Generous Full-Width Animated SVG Stage (absorbs spare height so zero white gap & 0px jump) */}
              <div className="relative flex-1 flex items-center w-full bg-[#f3f7fd] dark:bg-[#040e23] px-2 sm:px-3 py-2 min-h-[215px] sm:min-h-[285px]">
                <div className="relative w-full h-[215px] sm:h-full min-h-[215px] sm:min-h-[270px] mx-auto">
                  <ServiceAnimatedVisual slug={activeService.id} transparent />
                </div>
              </div>
            </div>

            {/* Clean Structured Body */}
            <div className="shrink-0 p-4 sm:p-5 flex flex-col gap-3">
              <div className="space-y-3.5">
                {/* Summary + Key Forms inline */}
                <div className="space-y-2.5 pb-3 border-b border-[#00296b]/10 dark:border-white/10">
                  <p className="text-[13px] text-gray-700 dark:text-slate-300 leading-snug lg:min-h-[36px]">
                    {activeService.desc}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-gray-400 dark:text-slate-500 mr-1">
                      Key Filings
                    </span>
                    {activeService.keyForms.map((form) => (
                      <span
                        key={form}
                        className="px-2 py-0.5 rounded-md border border-[#00296b]/12 dark:border-white/12 bg-[#F6F8FC] dark:bg-white/[0.04] text-[10.5px] font-mono font-semibold text-[#00296b] dark:text-slate-200"
                      >
                        {form}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Open Hairline 2-Column Breakdown (no nested boxes) */}
                <div className="grid sm:grid-cols-2 gap-4 sm:gap-0">
                  {/* Engagement Scope */}
                  <div className="sm:pr-5 space-y-2">
                    <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#00296b] dark:text-white">
                      <ListChecks className="h-3.5 w-3.5 text-[#00509d] dark:text-slate-300" />
                      <span>Engagement Scope</span>
                    </div>
                    <ul className="space-y-1.5">
                      {activeService.scopeHighlights.map((hl) => (
                        <li
                          key={hl}
                          className="flex items-start gap-2 text-[12px] text-gray-600 dark:text-slate-300 leading-snug"
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-[#003f88] dark:bg-slate-400 mt-1.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Statutory Deliverables */}
                  <div className="pt-4 sm:pt-0 sm:pl-5 border-t sm:border-t-0 sm:border-l border-[#00296b]/10 dark:border-white/10 space-y-2">
                    <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#00296b] dark:text-white">
                      <FileCheck className="h-3.5 w-3.5 text-[#00509d] dark:text-slate-300" />
                      <span>Statutory Deliverables</span>
                    </div>
                    <ul className="space-y-1.5">
                      {activeService.statutoryDeliverables.map((deliv) => (
                        <li
                          key={deliv}
                          className="flex items-start gap-2 text-[12px] text-gray-600 dark:text-slate-300 leading-snug"
                        >
                          <Check className="h-3.5 w-3.5 text-[#00296b] dark:text-white mt-0.5 shrink-0 stroke-[2.5]" />
                          <span>{deliv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3.5 border-t border-[#00296b]/10 dark:border-white/10">
                <Link
                  href={activeService.url}
                  className="group w-full sm:w-auto justify-center inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00296b] hover:bg-[#003f88] dark:bg-white dark:hover:bg-blue-50 text-white dark:text-[#00296b] text-xs font-bold transition-all shadow-md hover:-translate-y-0.5"
                >
                  <span>Explore Full Scope</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Link
                    href="/contact"
                    className="flex-1 sm:flex-none justify-center inline-flex items-center px-4 py-2.5 rounded-xl border border-[#00296b]/20 dark:border-white/20 hover:border-[#00296b] dark:hover:border-white text-[#00296b] dark:text-white text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    Schedule Consultation
                  </Link>
                  <a
                    href="tel:+919582537692"
                    className="h-10 w-10 rounded-xl border border-[#00296b]/20 dark:border-white/20 hover:bg-[#00296b] hover:border-[#00296b] hover:text-white dark:hover:bg-white dark:hover:border-white dark:hover:text-[#00296b] text-[#00296b] dark:text-white flex items-center justify-center transition-colors"
                    title="Call Partner"
                    aria-label="Call partner directly"
                  >
                    <Phone className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 3B. GRID VIEW (Swipeable carousel on mobile) ── */}
      {viewMode === 'matrix' && (
        <div className="relative z-10 flex w-full min-w-0 overflow-x-auto no-scrollbar snap-x snap-mandatory gap-4 pb-2 md:pb-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6 items-stretch">
          {filteredServices.map((svc, sIdx) => {
            const Icon = svc.icon;
            return (
              <div
                key={svc.id}
                className="snap-start shrink-0 w-[85%] max-w-[330px] md:w-auto md:max-w-none min-w-0 group relative rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 hover:border-[#003f88]/40 dark:hover:border-white/30 shadow-[0_12px_30px_-20px_rgba(0,41,107,0.2)] hover:shadow-[0_22px_45px_-22px_rgba(0,41,107,0.3)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                <div className="relative aspect-[480/340] w-full overflow-hidden bg-[#f3f7fd] dark:bg-[#040e23] border-b border-[#00296b]/[0.06] dark:border-white/[0.06]">
                  <div className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03]">
                    <ServiceAnimatedVisual slug={svc.id} />
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#00509d] dark:text-blue-200">
                        <Icon className="h-3 w-3 shrink-0" />
                        <span>{svc.tag}</span>
                      </span>
                      <span className="text-[10px] text-gray-400 dark:text-slate-500 font-mono tracking-wider tabular-nums">
                        0{sIdx + 1}
                      </span>
                    </div>
                    <h3 className="font-bold text-lg text-[#00296b] dark:text-white leading-snug font-display">
                      {svc.title}
                    </h3>
                    <p className="text-xs text-gray-600 dark:text-slate-400 leading-relaxed pt-1">
                      {svc.desc}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {svc.keyForms.map((form) => (
                      <span
                        key={form}
                        className="px-2 py-0.5 rounded-md bg-[#F4F7FC] dark:bg-white/[0.05] border border-[#00296b]/10 dark:border-white/10 text-[10.5px] font-mono font-medium text-[#00296b] dark:text-slate-300"
                      >
                        {form}
                      </span>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[#00296b]/10 dark:border-white/10 flex items-center justify-between">
                    <Link
                      href={svc.url}
                      className="text-xs font-bold text-[#00296b] dark:text-white hover:text-[#00509d] dark:hover:text-blue-200 transition-colors"
                    >
                      Explore Scope
                    </Link>
                    <Link
                      href={svc.url}
                      aria-label={`Explore ${svc.title}`}
                      className="h-8 w-8 rounded-full bg-[#00296b]/[0.06] dark:bg-white/10 group-hover:bg-[#00296b] dark:group-hover:bg-white text-[#00296b] dark:text-white group-hover:text-white dark:group-hover:text-[#00296b] flex items-center justify-center transition-all duration-250"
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

      {/* ── 4. BOTTOM CATALOGUE ANCHOR ── */}
      <div className="relative text-center pt-2 z-10">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white dark:bg-[#15171c] hover:bg-[#00296b] dark:hover:bg-white text-[#00296b] dark:text-white hover:text-white dark:hover:text-[#00296b] text-xs sm:text-[13px] font-bold transition-all border border-[#00296b]/20 dark:border-white/20 hover:border-[#00296b] dark:hover:border-white group shadow-xs"
        >
          <span>View All 9 Specialized CA &amp; Corporate Services</span>
          <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
