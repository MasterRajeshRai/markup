import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight, ArrowUpRight, CheckCircle2,
  Calculator, Receipt, BookOpen, Shield,
  Building2, Briefcase, Users, Rocket,
  Phone, Mail, Clock, ChevronRight, MapPin,
  FileText, UserCheck, Landmark, Sparkles, HelpCircle,
  FileSpreadsheet, Award, Check, ShieldCheck
} from 'lucide-react';
import { cmsClient, DEEVARS_FIRM_INFO, FALLBACK_SERVICES } from '@/lib/cms-client';
import { HeroSlider } from '@/components/hero-slider';

export const dynamic = 'force-dynamic';

/* ─── Service Practice Cards ─── */
const SERVICES = [
  { icon: Calculator, title: 'Income Tax & Advisory', desc: 'ITR filing, advance tax, capital gains structuring, and faceless scrutiny representation.', url: '/services/income-tax-advisory', tag: 'Direct Tax', img: '/services/income-tax-advisory.jpg' },
  { icon: Receipt, title: 'GST Compliance & Filing', desc: 'GSTR-1, GSTR-3B, annual GSTR-9/9C reconciliation, and Input Tax Credit review.', url: '/services/gst-compliance', tag: 'Indirect Tax', img: '/services/gst-compliance.jpg' },
  { icon: Shield, title: 'Statutory & Tax Audit', desc: 'Statutory audits under Companies Act 2013, Section 44AB tax audits, and CARO 2020 reporting.', url: '/services/audit-assurance', tag: 'Assurance', img: '/services/audit-assurance.jpg' },
  { icon: Building2, title: 'Company & LLP Incorporation', desc: 'Private Limited, LLP and OPC setup via MCA SPICe+, MOA/AOA drafting, and INC-20A filings.', url: '/services/company-incorporation', tag: 'Corporate', img: '/services/company-incorporation.jpg' },
  { icon: BookOpen, title: 'Accounting & Bookkeeping', desc: 'Cloud accounting, double-entry ledgers, bank reconciliation, and monthly executive MIS.', url: '/services/accounting-bookkeeping', tag: 'Finance', img: '/services/accounting-bookkeeping.jpg' },
  { icon: Rocket, title: 'Startup & Virtual CFO Support', desc: 'DPIIT recognition, Section 80-IAC tax holiday, ESOP structuring, and fractional Virtual CFO.', url: '/services/startup-sme-support', tag: 'Advisory', img: '/services/startup-sme-support.jpg' },
];

const PROCESS_STEPS = [
  { step: '01', icon: UserCheck, title: 'Initial Consultation', desc: 'We assess your specific situation, historical filing status, and regulatory deadlines across taxation or corporate law.' },
  { step: '02', icon: FileText, title: 'Document Audit & Strategy', desc: 'We conduct rigorous reconciliation across ledgers, AIS/26AS or portal data, and agree on an actionable engagement scope.' },
  { step: '03', icon: Landmark, title: 'Execution & Ongoing Defense', desc: 'Our team completes verified portal submissions and provides active representation for any department notices or queries.' },
];

const WHY_DEEVARS = [
  { icon: Shield, title: 'ICAI Code of Ethics', desc: 'Strict regulatory adherence, absolute confidentiality, and professional independence in all engagements.' },
  { icon: Clock, title: 'Deadline Governance', desc: 'Advance statutory tracking across GST, TDS, advance tax, and ROC annual compliance calendars.' },
  { icon: CheckCircle2, title: 'Reconciliation Precision', desc: 'Cross-verifying ledgers against AIS/TIS, 26AS, and GSTR-2B before filing any return.' },
  { icon: Users, title: 'Direct Partner Contact', desc: 'Accessible consultations with experienced partners—CA Deepesh Varshney and CS Kavita Parmar.' },
];

const CLIENT_PROFILES = [
  {
    title: 'Individual Taxpayers & Salaried Executives',
    subtitle: 'ITR-1 / ITR-2, Capital Gains, Foreign Assets & Scrutiny',
    desc: 'Navigating Old vs. New tax regimes, claiming eligible exemptions, verifying AIS/TIS mismatches, and filing verified returns smoothly.',
    image: '/images/taxpayer.jpg',
    badge: 'Direct Tax',
  },
  {
    title: 'Proprietorships, Retailers & Traders',
    subtitle: 'GST Compliance, Presumptive Taxation & Bookkeeping',
    desc: 'Regular monthly GSTR-1/3B filings, Section 44AD/44ADA presumptive income analysis, and continuous tax guidance for peace of mind.',
    image: '/images/business-owner.jpg',
    badge: 'GST & Business',
  },
  {
    title: 'Startups, SMEs & Corporate Entities',
    subtitle: 'Incorporation, Statutory Audits, ROC & Virtual CFO',
    desc: 'End-to-end support from SPICe+ MCA incorporation to monthly bookkeeping, TDS returns, Board governance, and statutory audit representation.',
    image: '/images/consultation.jpg',
    badge: 'Corporate Law',
  },
];

/* ─── HomePage ─── */
export default async function HomePage() {
  let articles: any[] = [];
  try {
    articles = await cmsClient.getArticles();
  } catch {
    /* render without insights */
  }

  // FAQs come from the existing service catalogue
  const faqs = FALLBACK_SERVICES.slice(0, 4).map((s) => ({ ...s.faqs[0], service: s.title }));

  return (
    <div className="overflow-x-hidden bg-[#F8F9FE] text-[#1e1045]">

      {/* 1 — COMPACT HERO SLIDER (ANIMATED AURORA GRADIENT & REAL RELEVANT IMAGES) */}
      <HeroSlider />

      {/* 2 — HIGHLIGHTED LEADERSHIP DUO (CA DEEPESH VARSHNEY & CS KAVITA PARMAR) */}
      <section className="relative py-20 lg:py-24 px-4 sm:px-6 bg-gradient-to-b from-[#FFFFFF] via-[#FAF8FF] to-[#FFFFFF] border-b border-purple-100/90 overflow-hidden select-none">
        {/* Subtle Ambient Background Light Gradients */}
        <div className="absolute inset-0 dot-grid opacity-15 pointer-events-none" aria-hidden="true" />
        <div className="absolute -top-32 right-1/4 w-[32rem] h-[32rem] rounded-full bg-gradient-to-br from-[#3f37c9]/6 to-transparent blur-3xl pointer-events-none" aria-hidden="true" />
        <div className="absolute -bottom-32 left-1/4 w-[32rem] h-[32rem] rounded-full bg-gradient-to-tr from-[#3a0ca3]/5 to-transparent blur-3xl pointer-events-none" aria-hidden="true" />

        <div className="relative max-w-7xl mx-auto space-y-12">
          {/* Section Header: Prestigious Executive Presentation */}
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/95 backdrop-blur-md text-[#3a0ca3] border border-purple-200/80 shadow-[0_2px_12px_rgba(58,12,163,0.06)] mb-3">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3f37c9] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#3a0ca3]"></span>
              </span>
              <span className="tracking-wider uppercase text-[10.5px]">FIRM LEADERSHIP</span>
              <span className="text-gray-300">·</span>
              <span className="text-gray-600 font-medium text-[11.5px]">ICAI &amp; ICSI Senior Practitioners</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold text-[#1e1045] font-display tracking-tight leading-[1.2]">
              Led by Experienced{' '}
              <span className="bg-gradient-to-r from-[#3a0ca3] via-[#3f37c9] to-[#4361ee] bg-clip-text text-transparent font-bold">
                Regulatory Practitioners
              </span>
            </h2>
            <p className="text-gray-600 text-sm sm:text-base mt-3 leading-relaxed font-normal">
              Combining 15+ years of Big-Four statutory audit precision and Central PSU secretarial governance under direct partner stewardship.
            </p>
          </div>

          {/* Partner Cards: Class, Premium, Enterprise Level Grid */}
          <div className="grid md:grid-cols-2 gap-8 lg:gap-10 items-stretch">
            {/* ── PARTNER 1: CA DEEPESH VARSHNEY ── */}
            <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl p-6 sm:p-8 lg:p-9 border border-purple-100 hover:border-[#3f37c9]/40 shadow-[0_4px_24px_rgba(58,12,163,0.05)] hover:shadow-[0_20px_48px_rgba(58,12,163,0.12)] transition-all duration-300 flex flex-col justify-between group overflow-hidden">
              {/* Top ambient highlight line */}
              <div className="absolute top-0 left-6 right-6 h-[2px] bg-gradient-to-r from-transparent via-[#3f37c9]/35 to-transparent group-hover:via-[#3f37c9]/80 transition-all duration-300" />

              <div>
                <div className="flex flex-col sm:flex-row gap-6 items-start">
                  {/* Portrait & Marquee Floating Pedigree Tag */}
                  <div className="flex flex-col items-center sm:items-start shrink-0">
                    <div className="relative aspect-[3/4] w-28 sm:w-36 rounded-2xl overflow-hidden shadow-lg border-2 border-white ring-1 ring-purple-100 bg-gradient-to-br from-purple-50 to-indigo-50 group-hover:shadow-xl transition-all">
                      <Image
                        src="/team/ca-deepesh-varshney.jpg"
                        alt="CA Deepesh Varshney, Founder & Principal Partner"
                        fill
                        sizes="(max-width: 640px) 120px, 160px"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    {/* Marquee Institutional Tag */}
                    <span className="mt-3 inline-flex items-center gap-1.5 text-[10.5px] font-bold text-[#3a0ca3] bg-[#EDE9FE] border border-[#3f37c9]/25 px-2.5 py-1 rounded-lg shadow-2xs">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#3a0ca3] shrink-0" />
                      Ex-Price Waterhouse (5+ Yrs)
                    </span>
                  </div>

                  {/* Partner Details */}
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/20">
                        Founder &amp; Principal Partner
                      </span>
                      <span className="text-[10px] font-semibold text-gray-400">ICAI 2010 Batch</span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-bold text-[#1e1045] font-display tracking-tight group-hover:text-[#3a0ca3] transition-colors">
                      CA Deepesh Varshney
                    </h3>

                    <p className="text-xs sm:text-[13px] font-semibold text-[#3f37c9] flex items-center gap-1.5">
                      <Award className="h-3.5 w-3.5 text-[#3f37c9] shrink-0" />
                      FCA · B.Com (Hons), MFC
                    </p>

                    <p className="text-xs sm:text-[13px] text-gray-600 leading-relaxed pt-1 font-normal">
                      Fellow ICAI Member (2010 batch) with 15+ years of distinguished experience. Former Senior Auditor at <strong>Price Waterhouse (Big 4)</strong> and Ravi Rajan &amp; Co. Specializes in Ind AS transitions, statutory audits, and internal financial controls.
                    </p>

                    {/* Enterprise Competency Badges */}
                    <div className="pt-2 flex flex-wrap gap-1.5">
                      {['Ind AS Transitions', 'CARO 2020 Statutory Audit', 'IFC Internal Controls', 'Section 148 Tax Defense'].map((tag, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 text-[10.5px] font-medium text-gray-700 bg-gray-50 border border-gray-200/80 px-2 py-0.5 rounded-md group-hover:border-purple-200 transition-colors"
                        >
                          <CheckCircle2 className="h-2.5 w-2.5 text-[#3f37c9]" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="pt-5 mt-6 border-t border-purple-100/80 flex items-center justify-between gap-4">
                <span className="text-[11.5px] font-medium text-gray-500 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  ICAI Fellowship · FRN 032436N
                </span>

                <Link
                  href="/about"
                  className="group/btn inline-flex items-center gap-1.5 text-xs font-semibold text-[#3a0ca3] bg-[#FAF8FF] hover:bg-[#EDE9FE] px-3.5 py-1.5 rounded-xl border border-purple-200/70 hover:border-purple-300 transition-all shadow-2xs"
                >
                  View Full Profile <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </div>

            {/* ── PARTNER 2: CS KAVITA PARMAR ── */}
            <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl p-6 sm:p-8 lg:p-9 border border-purple-100 hover:border-[#3f37c9]/40 shadow-[0_4px_24px_rgba(58,12,163,0.05)] hover:shadow-[0_20px_48px_rgba(58,12,163,0.12)] transition-all duration-300 flex flex-col justify-between group overflow-hidden">
              {/* Top ambient highlight line */}
              <div className="absolute top-0 left-6 right-6 h-[2px] bg-gradient-to-r from-transparent via-[#3f37c9]/35 to-transparent group-hover:via-[#3f37c9]/80 transition-all duration-300" />

              <div>
                <div className="flex flex-col sm:flex-row gap-6 items-start">
                  {/* Portrait & Marquee Floating Pedigree Tag */}
                  <div className="flex flex-col items-center sm:items-start shrink-0">
                    <div className="relative aspect-[3/4] w-28 sm:w-36 rounded-2xl overflow-hidden shadow-lg border-2 border-white ring-1 ring-purple-100 bg-gradient-to-br from-purple-50 to-indigo-50 group-hover:shadow-xl transition-all">
                      <Image
                        src="/team/cs-kavita-parmar.jpg"
                        alt="CS Kavita Parmar, Partner – Corporate Laws"
                        fill
                        sizes="(max-width: 640px) 120px, 160px"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    {/* Marquee Institutional Tag */}
                    <span className="mt-3 inline-flex items-center gap-1.5 text-[10.5px] font-bold text-[#3a0ca3] bg-[#EDE9FE] border border-[#3f37c9]/25 px-2.5 py-1 rounded-lg shadow-2xs">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#3a0ca3] shrink-0" />
                      Ex-Central PSU Head CS
                    </span>
                  </div>

                  {/* Partner Details */}
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/20">
                        Partner – Corporate Laws
                      </span>
                      <span className="text-[10px] font-semibold text-gray-400">ICSI 2010 Batch</span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-bold text-[#1e1045] font-display tracking-tight group-hover:text-[#3a0ca3] transition-colors">
                      CS Kavita Parmar
                    </h3>

                    <p className="text-xs sm:text-[13px] font-semibold text-[#3f37c9] flex items-center gap-1.5">
                      <Award className="h-3.5 w-3.5 text-[#3f37c9] shrink-0" />
                      Associate Member, ICSI (2010 Batch)
                    </p>

                    <p className="text-xs sm:text-[13px] text-gray-600 leading-relaxed pt-1 font-normal">
                      15+ years leading secretarial governance. Former <strong>Company Secretary / Head CS</strong> across premier Central PSUs (WAPCOS, NHIDCL, NHPTL). Expert in IPO due diligence, SEBI DRHP filing, M&amp;A, and Board processes.
                    </p>

                    {/* Enterprise Competency Badges */}
                    <div className="pt-2 flex flex-wrap gap-1.5">
                      {['IPO Due Diligence & DRHP', 'Central PSU Secretarial', 'SEBI & MCA Governance', 'M&A Board Protocols'].map((tag, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 text-[10.5px] font-medium text-gray-700 bg-gray-50 border border-gray-200/80 px-2 py-0.5 rounded-md group-hover:border-purple-200 transition-colors"
                        >
                          <CheckCircle2 className="h-2.5 w-2.5 text-[#3f37c9]" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="pt-5 mt-6 border-t border-purple-100/80 flex items-center justify-between gap-4">
                <span className="text-[11.5px] font-medium text-gray-500 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  ICSI Associate · Ministry of Corporate Affairs
                </span>

                <Link
                  href="/about"
                  className="group/btn inline-flex items-center gap-1.5 text-xs font-semibold text-[#3a0ca3] bg-[#FAF8FF] hover:bg-[#EDE9FE] px-3.5 py-1.5 rounded-xl border border-purple-200/70 hover:border-purple-300 transition-all shadow-2xs"
                >
                  View Full Profile <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 — WHO WE SERVE */}
      <section className="py-16 px-4 sm:px-6 bg-[#F8F9FE]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="section-label">Who We Serve</span>
            <h2 className="heading-lg mt-1 font-display">Tailored Compliance for Every Stage of Business</h2>
            <p className="text-gray-600 text-xs sm:text-sm mt-2 leading-relaxed">
              Whether you are an individual taxpayer, a retail trader, or a corporation managing board governance—we deliver specialized solutions.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {CLIENT_PROFILES.map((profile, idx) => (
              <div
                key={idx}
                className="dv-card rounded-2xl overflow-hidden group flex flex-col h-full hover:shadow-xl transition-all duration-300"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-purple-50">
                  <Image
                    src={profile.image}
                    alt={profile.title}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />
                  <span className="absolute top-4 left-4 green-badge glass-pill shimmer-badge shadow-sm">
                    {profile.badge}
                  </span>
                </div>

                <div className="p-6 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <h3 className="font-bold text-base text-[#1e1045] group-hover:text-[#3a0ca3] transition-colors leading-snug font-display">
                      {profile.title}
                    </h3>
                    <p className="text-xs font-bold text-[#3f37c9] mt-1">
                      {profile.subtitle}
                    </p>
                    <p className="text-xs text-gray-600 leading-relaxed mt-2.5">
                      {profile.desc}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-purple-50 flex items-center justify-between">
                    <Link
                      href="/contact"
                      className="text-xs font-bold text-[#3a0ca3] flex items-center gap-1.5 transition-colors hover:text-[#3f37c9] hover:underline"
                    >
                      <span>Schedule Consultation</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4 — OUR APPROACH */}
      <section className="bg-white py-16 px-4 sm:px-6 border-y border-purple-100">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-purple-50">
              <Image
                src="/team/team-group.jpg"
                alt="Deepesh Varshney & Co. Partners and Professionals"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-4 -right-4 glass-pill p-4 rounded-xl shadow-lg max-w-xs animate-float-subtle hidden sm:block border border-purple-100">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-[#3a0ca3] to-[#3f37c9] flex items-center justify-center text-white shrink-0 shadow-md">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#1e1045]">Institutional Rigor</p>
                  <p className="text-[10px] text-gray-500">Strict adherence to ICAI standards &amp; client privacy</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <span className="section-label">Our Philosophy</span>
              <h2 className="heading-lg mt-1 font-display">Compliance &amp; Strategic Insight in Perfect Balance</h2>
            </div>
            <p className="text-gray-600 leading-relaxed text-xs sm:text-sm">
              At Deepesh Varshney &amp; Co., we believe compliance and forward-looking financial advisory should never be decoupled. We combine statutory precision with business acumen so you remain completely audit-ready while keeping taxes optimal.
            </p>
            <ul className="space-y-2.5 pt-1">
              {[
                'Historical reconciliation before filing any statutory return',
                'Advance compliance calendars across GST, TDS, advance tax & ROC',
                'Clear, jargon-free explanations of departmental notices',
                'Firm values rooted in ethics, integrity and service to the nation',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#3f37c9] shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-gray-700 font-medium">{item}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/about" className="btn-primary !text-xs !py-2.5 !px-5">
                About Our Firm <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/services" className="btn-outline !text-xs !py-2.5 !px-5">
                Explore All Services
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5 — ENGAGEMENT PROCESS */}
      <section className="bg-[#F8F9FE] py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="section-label">Engagement Workflow</span>
            <h2 className="heading-lg mt-1 font-display">How We Get Things Done</h2>
            <p className="text-gray-600 text-xs sm:text-sm mt-2">
              A transparent, dependable client workflow—from initial assessment to execution and ongoing support.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {PROCESS_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.step} className="dv-card p-6 rounded-2xl relative group hover:border-[#3f37c9]/40 transition-all">
                  <div className="absolute top-5 right-6 text-4xl font-black text-purple-200/50 group-hover:text-[#3f37c9]/20 transition-colors select-none font-display">
                    {step.step}
                  </div>
                  <div className="h-10 w-10 rounded-xl bg-[#EDE9FE] border border-purple-100 flex items-center justify-center text-[#3a0ca3] mb-4 group-hover:scale-105 transition-transform">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-base text-[#1e1045] mb-1.5 font-display">{step.title}</h3>
                  <p className="text-xs text-gray-600 leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6 — CORE SERVICES GRID */}
      <section className="bg-white py-16 px-4 sm:px-6 border-b border-purple-100">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-[300px_1fr] gap-10 items-start">
          <div className="space-y-4 lg:sticky lg:top-28">
            <span className="section-label">Core Disciplines</span>
            <h2 className="heading-lg font-display">End-to-End CA &amp; Corporate Services</h2>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Covering statutory audit, direct tax litigation, GST reconciliation, corporate secretarial compliance, and startup governance.
            </p>
            <div className="pt-2">
              <Link href="/services" className="btn-primary w-full justify-center !text-xs !py-3">
                View All {FALLBACK_SERVICES.length} Services <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="p-4 rounded-xl bg-[#F8F9FE] border border-purple-100 space-y-1.5">
              <p className="text-[11px] font-bold text-[#1e1045] uppercase tracking-wide">Have a pending tax notice?</p>
              <p className="text-[11px] text-gray-600 leading-relaxed">
                Connect with our partners for immediate review of Income Tax 143(1), 148, or GST ASMT-10 notices.
              </p>
              <Link href="/contact" className="text-xs font-bold text-[#3a0ca3] inline-flex items-center gap-1 hover:text-[#3f37c9] hover:underline pt-1">
                Contact Partner <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {SERVICES.map((svc) => {
              const Icon = svc.icon;
              return (
                <Link
                  key={svc.url}
                  href={svc.url}
                  className="dv-card rounded-2xl overflow-hidden flex flex-col justify-between group hover:-translate-y-1 transition-all"
                >
                  <div className="relative aspect-[16/10] w-full bg-purple-50 overflow-hidden">
                    <Image
                      src={svc.img}
                      alt={svc.title}
                      fill
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/95 text-[#1e1045] shadow-sm border border-purple-100">
                      {svc.tag}
                    </span>
                  </div>
                  <div className="p-5 flex flex-col flex-1 justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="h-7 w-7 rounded-lg bg-[#EDE9FE] flex items-center justify-center text-[#3a0ca3] shrink-0">
                          <Icon className="h-4 w-4" />
                        </div>
                        <h3 className="font-bold text-sm text-[#1e1045] group-hover:text-[#3a0ca3] transition-colors leading-snug font-display">
                          {svc.title}
                        </h3>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">
                        {svc.desc}
                      </p>
                    </div>
                    <div className="pt-3 mt-3 border-t border-purple-50 flex items-center justify-between text-xs font-bold text-[#3a0ca3] group-hover:text-[#3f37c9]">
                      <span>Explore Scope</span>
                      <ArrowUpRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7 — WHY DEEVARS (DEEP INDIGO-PURPLE LUXURY STRIP) */}
      <section className="bg-gradient-to-r from-[#1e1045] via-[#240046] to-[#1e1045] py-16 px-4 sm:px-6 relative overflow-hidden text-white">
        <div className="max-w-7xl mx-auto relative z-10 space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <span className="section-label !text-[#4cc9f0] before:!bg-gradient-to-r before:!from-[#4cc9f0] before:!to-[#3f37c9]">Why Deepesh Varshney &amp; Co.</span>
            <h2 className="heading-lg mt-1 !text-white font-display">Our Practice Principles</h2>
            <p className="text-purple-200/80 text-xs sm:text-sm mt-2">
              Founded on confidentiality, statutory precision, and direct partner access.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHY_DEEVARS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="p-6 rounded-2xl border border-white/10 bg-white/5 hover:border-[#3f37c9]/60 hover:bg-white/[0.08] transition-all">
                  <div className="h-10 w-10 rounded-xl bg-[#3f37c9]/25 border border-[#3f37c9]/40 flex items-center justify-center text-[#4cc9f0] mb-3">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-sm text-white mb-1.5 font-display">{item.title}</h3>
                  <p className="text-xs text-purple-200/70 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8 — PRACTICE INSIGHTS & STATUTORY UPDATES */}
      {articles.length > 0 && (
        <section className="bg-white py-16 px-4 sm:px-6 border-b border-purple-100">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="section-label">Thought Leadership</span>
                <h2 className="heading-lg mt-1 font-display">Tax Insights &amp; Regulatory Guides</h2>
                <p className="text-gray-600 text-xs sm:text-sm mt-1">
                  Practical compliance briefings authored by CA Deepesh Varshney, CS Kavita Parmar, and our team.
                </p>
              </div>
              <Link
                href="/articles"
                className="btn-outline !text-xs !py-2.5 !px-5 inline-flex items-center gap-1.5 self-start sm:self-auto"
              >
                <span>Browse All Articles</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {articles.slice(0, 3).map((art: any) => {
                const isDeepesh = art.byline.toLowerCase().includes('deepesh');
                const isKavita = art.byline.toLowerCase().includes('kavita');
                const authorImg = isDeepesh
                  ? '/team/ca-deepesh-varshney.jpg'
                  : isKavita
                  ? '/team/cs-kavita-parmar.jpg'
                  : null;

                return (
                  <article
                    key={art.id}
                    className="dv-card rounded-2xl p-6 flex flex-col justify-between group hover:border-[#3f37c9]/60 hover:shadow-lg transition-all"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/25">
                          {art.category || 'Tax Advisory'}
                        </span>
                        <span className="text-gray-400 font-mono text-[11px] flex items-center gap-1">
                          <Clock className="h-3 w-3 text-[#3f37c9]" />
                          {art.readTime || 5} min read
                        </span>
                      </div>

                      <h3 className="font-bold text-base text-[#1e1045] group-hover:text-[#3a0ca3] transition-colors leading-snug line-clamp-2 font-display">
                        <Link href={`/articles/${art.slug}`}>
                          {art.title}
                        </Link>
                      </h3>

                      <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">
                        {art.summary}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-purple-50 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {authorImg ? (
                          <div className="relative h-7 w-7 rounded-full overflow-hidden border border-[#3f37c9]/40 shrink-0">
                            <Image
                              src={authorImg}
                              alt={art.byline}
                              fill
                              className="object-cover"
                              sizes="28px"
                            />
                          </div>
                        ) : (
                          <div className="h-7 w-7 rounded-full bg-[#EDE9FE] text-[#3a0ca3] flex items-center justify-center font-bold text-[10px] shrink-0">
                            {art.byline.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <span className="text-xs font-semibold text-[#1e1045] truncate max-w-[120px]">
                          {art.byline}
                        </span>
                      </div>

                      <Link
                        href={`/articles/${art.slug}`}
                        className="text-xs font-bold text-[#3a0ca3] flex items-center gap-1 hover:text-[#3f37c9] hover:underline"
                      >
                        <span>Read</span>
                        <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 9 — FAQ */}
      <section className="bg-[#F8F9FE] py-16 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <span className="section-label">Clarifications</span>
            <h2 className="heading-lg mt-1 font-display">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.question} className="group dv-card rounded-2xl p-4 sm:p-5 hover:border-[#3f37c9]/40 transition-colors">
                <summary className="cursor-pointer select-none flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-[#1e1045]">
                  <span>{f.question}</span>
                  <span className="text-[#3f37c9] text-lg group-open:rotate-45 transition-transform font-bold">+</span>
                </summary>
                <p className="mt-2.5 text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-purple-50 pt-2.5">{f.answer}</p>
                <p className="mt-1.5 text-[11px] text-[#3a0ca3] font-bold">Related to: {f.service}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 10 — CLOSING CONTACT BANNER WITH REAL LEADERSHIP PHOTO */}
      <section className="bg-white py-16 px-4 sm:px-6 border-t border-purple-100">
        <div className="max-w-7xl mx-auto">
          <div className="rounded-3xl overflow-hidden bg-gradient-to-r from-[#1e1045] via-[#240046] to-[#1e1045] grid lg:grid-cols-[1.1fr_0.9fr] shadow-2xl relative text-white">
            <div className="p-8 sm:p-12 space-y-5 relative z-10 flex flex-col justify-center">
              <span className="section-label !text-[#4cc9f0] before:!bg-gradient-to-r before:!from-[#4cc9f0] before:!to-[#3f37c9]">Connect With Our Partners</span>
              <h2 className="heading-lg !text-white leading-tight font-display">
                Need Professional Financial or Corporate Consultation?
              </h2>
              <p className="text-purple-200/80 text-xs sm:text-sm leading-relaxed max-w-md">
                Reach out to CA Deepesh Varshney and CS Kavita Parmar for guidance on statutory audit, tax scrutiny, GST reconciliation, or company secretarial governance.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link href="/contact" className="btn-primary !text-xs !py-3 !px-6">
                  Book a Consultation <ArrowRight className="h-4 w-4" />
                </Link>
                <a href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`} className="btn-outline !border-white/30 !text-white !bg-transparent hover:!bg-white/10 !text-xs !py-3 !px-6">
                  <Phone className="h-4 w-4 text-[#4cc9f0]" /> Call Partner
                </a>
              </div>
              <div className="pt-3 space-y-2 text-xs text-purple-200/80 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-[#4cc9f0]" />
                  <span>{DEEVARS_FIRM_INFO.phonePrimary} · {DEEVARS_FIRM_INFO.phoneLandline}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[#4cc9f0]" />
                  <span>{DEEVARS_FIRM_INFO.emailPrimary}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#4cc9f0]" />
                  <span>{DEEVARS_FIRM_INFO.registeredOffice}</span>
                </div>
              </div>
            </div>

            <div className="relative min-h-[280px] lg:min-h-full">
              <Image
                src="/team/team-group.jpg"
                alt="Partners at Deepesh Varshney & Co."
                fill
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#1e1045] via-[#1e1045]/40 to-transparent lg:block hidden" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1e1045] via-transparent to-transparent lg:hidden block" />
            </div>
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'AccountingService',
            name: DEEVARS_FIRM_INFO.fullName,
            url: DEEVARS_FIRM_INFO.website,
            telephone: DEEVARS_FIRM_INFO.phonePrimary,
            founder: {
              '@type': 'Person',
              name: 'CA Deepesh Varshney',
              jobTitle: 'Founder & Principal Partner',
            },
            employee: [
              {
                '@type': 'Person',
                name: 'CS Kavita Parmar',
                jobTitle: 'Partner – Corporate Laws & Secretarial Services',
              },
            ],
            address: {
              '@type': 'PostalAddress',
              streetAddress: '74, 54-H/2, Molarband Ext., Badarpur',
              addressLocality: 'New Delhi',
              postalCode: '110044',
              addressCountry: 'IN',
            },
          }),
        }}
      />
    </div>
  );
}
