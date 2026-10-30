import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight, ArrowUpRight, CheckCircle2,
  Calculator, Receipt, BookOpen, Shield,
  Building2, Briefcase, Users, Rocket,
  Phone, Mail, Clock, ChevronRight, MapPin,
  FileText, UserCheck, Landmark, Sparkles, HelpCircle,
  FileSpreadsheet, Award, Check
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

const PRACTICE_FOCUS = [
  { title: 'Direct Taxation', icon: Calculator, color: '#66AC4C', bg: '#E8F4EE', items: ['Income Tax Returns (ITR 1–7)', 'Capital Gains & Property Sales', 'Advance Tax & TDS Reconciliation', 'Faceless Assessment Responses'] },
  { title: 'Indirect Taxation', icon: Receipt, color: '#023C6C', bg: '#EAE8F5', items: ['GST Registration & Amendments', 'Monthly GSTR-1 & 3B Filings', 'Annual GSTR-9 & 9C Audit', 'ITC Mismatch Reconciliations'] },
  { title: 'Corporate & Assurance', icon: Briefcase, color: '#B8943A', bg: '#FDF6E3', items: ['Company Incorporation (SPICe+)', 'ROC Annual Filings (AOC-4/MGT-7)', 'Statutory & Tax Audit (Sec 44AB)', 'Director KYC & DIN Compliance'] },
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
    <div className="overflow-x-hidden bg-[#FAFAF6] text-[#023C6C]">

      {/* 1 — COMPACT HERO SLIDER (WHITE BG WITH LIGHT GRADIENTS) */}
      <HeroSlider />

      {/* Firm facts strip */}
      <section aria-label="Firm details" className="bg-white border-b border-gray-100 shadow-sm relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs sm:text-sm">
          <div className="flex items-center gap-3 group">
            <div className="h-9 w-9 rounded-xl bg-emerald-50 flex items-center justify-center text-[#66AC4C] group-hover:scale-105 transition-transform">
              <Landmark className="h-4 w-4" />
            </div>
            <div>
              <strong className="block text-[#023C6C] font-bold">FRN: {DEEVARS_FIRM_INFO.frn}</strong>
              <span className="text-[11px] text-gray-500">ICAI Registered Chartered Accountants</span>
            </div>
          </div>
          <div className="flex items-center gap-3 group">
            <div className="h-9 w-9 rounded-xl bg-emerald-50 flex items-center justify-center text-[#66AC4C] group-hover:scale-105 transition-transform">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <strong className="block text-[#023C6C] font-bold">{DEEVARS_FIRM_INFO.workingHours}</strong>
              <span className="text-[11px] text-gray-500">Available Monday through Saturday</span>
            </div>
          </div>
          <div className="flex items-center gap-3 group">
            <div className="h-9 w-9 rounded-xl bg-emerald-50 flex items-center justify-center text-[#66AC4C] group-hover:scale-105 transition-transform">
              <MapPin className="h-4 w-4" />
            </div>
            <div>
              <strong className="block text-[#023C6C] font-bold">Delhi &amp; Haryana Offices</strong>
              <span className="text-[11px] text-gray-500">Badarpur (Delhi) &amp; Sector 30-33 (Faridabad)</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2 — HIGHLIGHTED LEADERSHIP DUO (CA DEEPESH VARSHNEY & CS KAVITA PARMAR) */}
      <section className="py-16 px-4 sm:px-6 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <span className="section-label">Firm Leadership</span>
            <h2 className="heading-lg mt-1">Led by Experienced Regulatory Practitioners</h2>
            <p className="text-gray-600 text-xs sm:text-sm mt-2">
              Combining 15+ years of Big-Four statutory audit precision and Central PSU secretarial governance.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-stretch">
            {/* CA DEEPESH VARSHNEY */}
            <div className="dv-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between border-2 border-[#023C6C]/10 hover:border-[#66AC4C]/40 transition-all">
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <div className="relative aspect-[3/4] w-28 sm:w-32 rounded-xl overflow-hidden shadow-md bg-gray-100 shrink-0">
                  <Image
                    src="/team/ca-deepesh-varshney.jpg"
                    alt="CA Deepesh Varshney, Founder & Managing Partner"
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    Founder &amp; Principal Partner
                  </span>
                  <h3 className="font-black text-xl text-[#023C6C]">CA Deepesh Varshney</h3>
                  <p className="text-xs font-bold text-[#66AC4C]">FCA · B.Com (Hons), MFC</p>
                  <p className="text-xs text-gray-600 leading-relaxed pt-1">
                    Fellow ICAI Member (2010 batch) with 15+ years of distinguished experience. Former Senior Auditor at <strong>Price Waterhouse (Big 4)</strong> and Ravi Rajan &amp; Co. Specializes in Ind AS transitions, statutory audits, and internal financial controls.
                  </p>
                </div>
              </div>
              <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs font-bold text-gray-500">Ex-Price Waterhouse (5+ Yrs)</span>
                <Link href="/about" className="text-xs font-bold text-[#66AC4C] flex items-center gap-1 hover:underline">
                  View Full Profile <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* CS KAVITA PARMAR */}
            <div className="dv-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between border-2 border-[#66AC4C]/20 hover:border-[#66AC4C]/40 transition-all">
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <div className="relative aspect-[3/4] w-28 sm:w-32 rounded-xl overflow-hidden shadow-md bg-gray-100 shrink-0">
                  <Image
                    src="/team/cs-kavita-parmar.jpg"
                    alt="CS Kavita Parmar, Partner – Corporate Laws"
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900">
                    Partner – Corporate Laws
                  </span>
                  <h3 className="font-black text-xl text-[#023C6C]">CS Kavita Parmar</h3>
                  <p className="text-xs font-bold text-[#66AC4C]">Associate Member, ICSI (2010 Batch)</p>
                  <p className="text-xs text-gray-600 leading-relaxed pt-1">
                    15+ years leading secretarial governance. Former <strong>Company Secretary / Head CS</strong> across premier Central PSUs (WAPCOS, NHIDCL, NHPTL). Expert in IPO due diligence, SEBI DRHP filing, M&amp;A, and Board processes.
                  </p>
                </div>
              </div>
              <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs font-bold text-gray-500">Ex-Central PSU Head CS</span>
                <Link href="/about" className="text-xs font-bold text-[#66AC4C] flex items-center gap-1 hover:underline">
                  View Full Profile <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 — WHO WE SERVE */}
      <section className="py-16 px-4 sm:px-6 bg-[#FAFAF6]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="section-label">Who We Serve</span>
            <h2 className="heading-lg mt-1">Tailored Compliance for Every Stage of Business</h2>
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
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
                  <Image
                    src={profile.image}
                    alt={profile.title}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-80" />
                  <span className="absolute top-4 left-4 green-badge glass-pill shimmer-badge shadow-sm">
                    {profile.badge}
                  </span>
                </div>

                <div className="p-6 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <h3 className="font-bold text-base text-[#023C6C] group-hover:text-[#66AC4C] transition-colors leading-snug">
                      {profile.title}
                    </h3>
                    <p className="text-xs font-semibold text-[#66AC4C] mt-1">
                      {profile.subtitle}
                    </p>
                    <p className="text-xs text-gray-600 leading-relaxed mt-2.5">
                      {profile.desc}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                    <Link
                      href="/contact"
                      className="text-xs font-bold text-[#66AC4C] flex items-center gap-1.5 transition-colors hover:underline"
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
      <section className="bg-white py-16 px-4 sm:px-6 border-y border-gray-100">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-gray-100">
              <Image
                src="/team/team-group.jpg"
                alt="Deepesh Varshney & Co. Partners and Professionals"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-4 -right-4 glass-pill p-4 rounded-xl shadow-lg max-w-xs animate-float-subtle hidden sm:block">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-[#66AC4C] flex items-center justify-center text-white shrink-0">
                  <Shield className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#023C6C]">Institutional Rigor</p>
                  <p className="text-[10px] text-gray-500">Strict adherence to ICAI standards &amp; client privacy</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <span className="section-label">Our Philosophy</span>
              <h2 className="heading-lg mt-1">Compliance &amp; Strategic Insight in Perfect Balance</h2>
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
                  <CheckCircle2 className="h-4 w-4 text-[#66AC4C] shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-gray-700 font-medium">{item}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/about" className="btn-green !text-xs !py-2.5 !px-5">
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
      <section className="bg-[#FAFAF6] py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="section-label">Engagement Workflow</span>
            <h2 className="heading-lg mt-1">How We Get Things Done</h2>
            <p className="text-gray-600 text-xs sm:text-sm mt-2">
              A transparent, dependable client workflow—from initial assessment to execution and ongoing support.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {PROCESS_STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={step.step} className="dv-card p-6 rounded-2xl relative group hover:border-[#66AC4C]/40 transition-all">
                  <div className="absolute top-5 right-6 text-4xl font-black text-gray-200 group-hover:text-[#66AC4C]/20 transition-colors select-none">
                    {step.step}
                  </div>
                  <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-green-100 flex items-center justify-center text-[#66AC4C] mb-4 group-hover:scale-105 transition-transform">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-base text-[#023C6C] mb-1.5">{step.title}</h3>
                  <p className="text-xs text-gray-600 leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6 — CORE SERVICES GRID */}
      <section className="bg-white py-16 px-4 sm:px-6 border-b border-gray-100">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-[300px_1fr] gap-10 items-start">
          <div className="space-y-4 lg:sticky lg:top-28">
            <span className="section-label">Core Disciplines</span>
            <h2 className="heading-lg">End-to-End CA &amp; Corporate Services</h2>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Covering statutory audit, direct tax litigation, GST reconciliation, corporate secretarial compliance, and startup governance.
            </p>
            <div className="pt-2">
              <Link href="/services" className="btn-green w-full justify-center !text-xs !py-3">
                View All {FALLBACK_SERVICES.length} Services <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="p-4 rounded-xl bg-[#FAFAF6] border border-gray-100 space-y-1.5">
              <p className="text-[11px] font-bold text-[#023C6C] uppercase tracking-wide">Have a pending tax notice?</p>
              <p className="text-[11px] text-gray-600 leading-relaxed">
                Connect with our partners for immediate review of Income Tax 143(1), 148, or GST ASMT-10 notices.
              </p>
              <Link href="/contact" className="text-xs font-bold text-[#66AC4C] inline-flex items-center gap-1 hover:underline pt-1">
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
                  <div className="relative aspect-[16/10] w-full bg-gray-100 overflow-hidden">
                    <Image
                      src={svc.img}
                      alt={svc.title}
                      fill
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/95 text-[#023C6C] shadow-sm">
                      {svc.tag}
                    </span>
                  </div>
                  <div className="p-5 flex flex-col flex-1 justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="h-6 w-6 rounded-lg bg-emerald-50 flex items-center justify-center text-[#66AC4C]">
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <h3 className="font-bold text-sm text-[#023C6C] group-hover:text-[#66AC4C] transition-colors leading-snug">
                          {svc.title}
                        </h3>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">
                        {svc.desc}
                      </p>
                    </div>
                    <div className="pt-3 mt-3 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-[#66AC4C]">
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

      {/* 7 — WHY DEEVARS (DARK LUXURY STRIP) */}
      <section className="bg-[#023C6C] py-16 px-4 sm:px-6 relative overflow-hidden text-white">
        <div className="max-w-7xl mx-auto relative z-10 space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <span className="section-label !text-[#66AC4C] before:!bg-[#66AC4C]">Why Deepesh Varshney &amp; Co.</span>
            <h2 className="heading-lg mt-1 !text-white">Our Practice Principles</h2>
            <p className="text-slate-300 text-xs sm:text-sm mt-2">
              Founded on confidentiality, statutory precision, and direct partner access.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHY_DEEVARS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="p-6 rounded-2xl border border-white/10 bg-white/5 hover:border-[#66AC4C]/60 hover:bg-white/[0.08] transition-all">
                  <div className="h-10 w-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-[#66AC4C] mb-3">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-sm text-white mb-1.5">{item.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8 — PRACTICE INSIGHTS & STATUTORY UPDATES */}
      {articles.length > 0 && (
        <section className="bg-white py-16 px-4 sm:px-6 border-b border-gray-100">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="section-label">Thought Leadership</span>
                <h2 className="heading-lg mt-1">Tax Insights &amp; Regulatory Guides</h2>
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
                    className="dv-card rounded-2xl p-6 flex flex-col justify-between group hover:border-[#66AC4C]/60 hover:shadow-lg transition-all"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EDF7EA] text-[#023C6C] border border-[#66AC4C]/30">
                          {art.category || 'Tax Advisory'}
                        </span>
                        <span className="text-gray-400 font-mono text-[11px] flex items-center gap-1">
                          <Clock className="h-3 w-3 text-[#66AC4C]" />
                          {art.readTime || 5} min read
                        </span>
                      </div>

                      <h3 className="font-bold text-base text-[#023C6C] group-hover:text-[#66AC4C] transition-colors leading-snug line-clamp-2">
                        <Link href={`/articles/${art.slug}`}>
                          {art.title}
                        </Link>
                      </h3>

                      <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">
                        {art.summary}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {authorImg ? (
                          <div className="relative h-7 w-7 rounded-full overflow-hidden border border-[#66AC4C]/40 shrink-0">
                            <Image
                              src={authorImg}
                              alt={art.byline}
                              fill
                              className="object-cover"
                              sizes="28px"
                            />
                          </div>
                        ) : (
                          <div className="h-7 w-7 rounded-full bg-[#EDF7EA] text-[#023C6C] flex items-center justify-center font-bold text-[10px] shrink-0">
                            {art.byline.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <span className="text-xs font-semibold text-[#023C6C] truncate max-w-[120px]">
                          {art.byline}
                        </span>
                      </div>

                      <Link
                        href={`/articles/${art.slug}`}
                        className="text-xs font-bold text-[#66AC4C] flex items-center gap-1 hover:underline"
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
      <section className="bg-[#FAFAF6] py-16 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <span className="section-label">Clarifications</span>
            <h2 className="heading-lg mt-1">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.question} className="group dv-card rounded-2xl p-4 sm:p-5 hover:border-[#66AC4C]/40 transition-colors">
                <summary className="cursor-pointer select-none flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-[#023C6C]">
                  <span>{f.question}</span>
                  <span className="text-[#66AC4C] text-lg group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-2.5 text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-2.5">{f.answer}</p>
                <p className="mt-1.5 text-[11px] text-[#66AC4C] font-semibold">Related to: {f.service}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 9 — CLOSING CONTACT BANNER WITH REAL LEADERSHIP PHOTO */}
      <section className="bg-white py-16 px-4 sm:px-6 border-t border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="rounded-3xl overflow-hidden bg-[#023C6C] grid lg:grid-cols-[1.1fr_0.9fr] shadow-2xl relative text-white">
            <div className="p-8 sm:p-12 space-y-5 relative z-10 flex flex-col justify-center">
              <span className="section-label !text-[#66AC4C] before:!bg-[#66AC4C]">Connect With Our Partners</span>
              <h2 className="heading-lg !text-white leading-tight">
                Need Professional Financial or Corporate Consultation?
              </h2>
              <p className="text-slate-200 text-xs sm:text-sm leading-relaxed max-w-md">
                Reach out to CA Deepesh Varshney and CS Kavita Parmar for guidance on statutory audit, tax scrutiny, GST reconciliation, or company secretarial governance.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link href="/contact" className="btn-green !text-xs !py-3 !px-6">
                  Book a Consultation <ArrowRight className="h-4 w-4" />
                </Link>
                <a href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`} className="btn-outline !border-white/30 !text-white hover:!bg-white/10 !text-xs !py-3 !px-6">
                  <Phone className="h-4 w-4" /> Call Partner
                </a>
              </div>
              <div className="pt-3 space-y-2 text-xs text-slate-300 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-[#66AC4C]" />
                  <span>{DEEVARS_FIRM_INFO.phonePrimary} · {DEEVARS_FIRM_INFO.phoneLandline}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[#66AC4C]" />
                  <span>{DEEVARS_FIRM_INFO.emailPrimary}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#66AC4C]" />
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
              <div className="absolute inset-0 bg-gradient-to-r from-[#023C6C] via-[#023C6C]/30 to-transparent lg:block hidden" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#023C6C] via-transparent to-transparent lg:hidden block" />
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
