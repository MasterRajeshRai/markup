import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight, ArrowUpRight, CheckCircle2,
  Calculator, Receipt, BookOpen, Shield,
  Building2, Briefcase, Users, Rocket,
  Phone, Mail, Clock, ChevronRight, MapPin,
  FileText, UserCheck, Landmark, Sparkles, HelpCircle,
} from 'lucide-react';
import { cmsClient, DEEVARS_FIRM_INFO, FALLBACK_SERVICES } from '@/lib/cms-client';
import { HeroSlider } from '@/components/hero-slider';

export const dynamic = 'force-dynamic';

/* ─── Service Practice Cards ─── */
const SERVICES = [
  { icon: Calculator, title: 'Income Tax & Advisory', desc: 'ITR filing, advance tax, capital gains structuring, and faceless scrutiny representation.', url: '/services/income-tax-advisory', tag: 'Direct Tax', img: '/services/income-tax-advisory.jpg' },
  { icon: Receipt, title: 'GST Compliance & Filing', desc: 'GSTR-1, GSTR-3B, annual GSTR-9/9C reconciliation, and Input Tax Credit review.', url: '/services/gst-compliance', tag: 'Indirect Tax', img: '/services/gst-compliance.jpg' },
  { icon: Shield, title: 'Statutory & Tax Audit', desc: 'Statutory audits, Section 44AB tax audits, CARO 2020 reporting, and internal control reviews.', url: '/services/audit-assurance', tag: 'Assurance', img: '/services/audit-assurance.jpg' },
  { icon: Building2, title: 'Company Incorporation', desc: 'Private Limited, LLP and OPC setup via SPICe+, with MOA/AOA drafting and post-incorporation filings.', url: '/services/company-incorporation', tag: 'Corporate', img: '/services/company-incorporation.jpg' },
  { icon: BookOpen, title: 'Accounting & Bookkeeping', desc: 'Ledger maintenance, bank reconciliations, and monthly MIS reporting.', url: '/services/accounting-bookkeeping', tag: 'Finance', img: '/services/accounting-bookkeeping.jpg' },
  { icon: Rocket, title: 'Startup & SME Support', desc: 'DPIIT recognition guidance, Section 80-IAC advisory, ESOP documentation, and Virtual CFO support.', url: '/services/startup-sme-support', tag: 'Advisory', img: '/services/startup-sme-support.jpg' },
];

const PROCESS_STEPS = [
  { step: '01', icon: UserCheck, title: 'Initial Consultation', desc: 'We listen to your specific situation and understand your business structure, tax position, and compliance obligations.' },
  { step: '02', icon: FileText, title: 'Document Review & Planning', desc: 'We review your financial records and agree the exact scope of work and the inputs required from you.' },
  { step: '03', icon: Landmark, title: 'Execution & Ongoing Support', desc: 'We execute filings accurately on official portals and stay proactively available for any subsequent notices or queries.' },
];

const WHY_DEEVARS = [
  { icon: Shield, title: 'ICAI Code of Ethics', desc: 'Strict regulatory adherence, confidentiality, and professional independence in all engagements.' },
  { icon: Clock, title: 'Deadline Governance', desc: 'Advance statutory tracking across GST, TDS, advance tax, and ROC calendars.' },
  { icon: CheckCircle2, title: 'Reconciliation Precision', desc: 'Cross-verifying ledgers against AIS/TIS, 26AS, and GSTR-2B before filing.' },
  { icon: Users, title: 'Direct Partner Contact', desc: 'Accessible consultations with qualified professionals, not call center queues.' },
];

const PRACTICE_FOCUS = [
  { title: 'Direct Taxation', icon: Calculator, color: '#66AC4C', bg: '#E8F4EE', items: ['Income Tax Returns (ITR 1–7)', 'Capital Gains & Property Sales', 'Advance Tax & TDS Reconciliation', 'Faceless Assessment Responses'] },
  { title: 'Indirect Taxation', icon: Receipt, color: '#1A2B3C', bg: '#EAE8F5', items: ['GST Registration & Amendments', 'Monthly GSTR-1 & 3B Filings', 'Annual GSTR-9 & 9C Audit', 'ITC Mismatch Reconciliations'] },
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

      {/* 1 — HERO SLIDER */}
      <HeroSlider />

      {/* Firm facts strip */}
      <section aria-label="Firm details" className="bg-white border-b border-gray-100 shadow-sm relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
          <div className="flex items-center gap-3.5 group">
            <div className="h-10 w-10 rounded-xl bg-[#E8F4EE] flex items-center justify-center text-[#66AC4C] group-hover:scale-110 transition-transform">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <strong className="block text-[#023C6C] font-bold">{FALLBACK_SERVICES.length} Practice Disciplines</strong>
              <span className="text-xs text-gray-500">Income Tax, GST, Audit & Corporate</span>
            </div>
          </div>
          <div className="flex items-center gap-3.5 group">
            <div className="h-10 w-10 rounded-xl bg-[#E8F4EE] flex items-center justify-center text-[#66AC4C] group-hover:scale-110 transition-transform">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <strong className="block text-[#023C6C] font-bold">{DEEVARS_FIRM_INFO.workingHours}</strong>
              <span className="text-xs text-gray-500">Available Monday through Saturday</span>
            </div>
          </div>
          <div className="flex items-center gap-3.5 group">
            <div className="h-10 w-10 rounded-xl bg-[#E8F4EE] flex items-center justify-center text-[#66AC4C] group-hover:scale-110 transition-transform">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <strong className="block text-[#023C6C] font-bold">Badarpur, New Delhi</strong>
              <span className="text-xs text-gray-500">South Delhi Registered Office</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2 — WHO WE SERVE (FEATURING AUTHENTIC PHOTOGRAPHY) */}
      <section className="py-20 px-4 sm:px-6 bg-[#FAFAF6]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="section-label">Who We Serve</span>
            <h2 className="heading-lg mt-2">Tailored Compliance for Every Stage of Business</h2>
            <p className="text-gray-600 text-sm mt-3 leading-relaxed">
              Whether you are an individual managing investments, a shopkeeper filing GST, or a company managing board governance — we provide specialized assistance.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {CLIENT_PROFILES.map((profile, idx) => (
              <div
                key={idx}
                className="dv-card rounded-2xl overflow-hidden group flex flex-col h-full hover:shadow-xl transition-all duration-300"
              >
                {/* Photo container with subtle zoom hover */}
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

                <div className="p-6 flex flex-col flex-1 justify-between space-y-4">
                  <div>
                    <h3 className="font-bold text-lg text-[#023C6C] group-hover:text-[#66AC4C] transition-colors leading-snug">
                      {profile.title}
                    </h3>
                    <p className="text-xs font-semibold text-[#66AC4C] mt-1">
                      {profile.subtitle}
                    </p>
                    <p className="text-xs text-gray-600 leading-relaxed mt-3">
                      {profile.desc}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                    <Link
                      href="/contact"
                      className="text-xs font-bold text-[#66AC4C] group-hover:text-[#579940] flex items-center gap-1.5 transition-colors"
                    >
                      <span>Consult With Us</span>
                      <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3 — OUR APPROACH (PHOTO & METHODOLOGY SPLIT) */}
      <section className="bg-white py-20 px-4 sm:px-6 border-y border-gray-100 relative overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: Real-world consultation portrait with layered decorative cards */}
          <div className="relative">
            <div className="relative aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-gray-100">
              <Image
                src="/images/consultation.jpg"
                alt="Deevars professional financial consultation in progress"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#023C6C]/40 via-transparent to-transparent" />
            </div>

            {/* Floating Trust Badge */}
            <div className="absolute -bottom-6 -right-6 sm:bottom-6 sm:right-6 glass-pill p-5 rounded-2xl shadow-xl max-w-xs animate-float-subtle hidden sm:block">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#66AC4C] flex items-center justify-center text-white shrink-0">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#023C6C]">Institutional Precision</p>
                  <p className="text-[11px] text-gray-500">Strict adherence to ICAI standards & confidentiality</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Method details */}
          <div className="space-y-6">
            <div>
              <span className="section-label">Our Approach</span>
              <h2 className="heading-lg mt-2">Financial Strategy &amp; Statutory Compliance, in Harmony</h2>
            </div>
            <p className="text-gray-600 leading-relaxed text-base">
              At Deevars, we believe compliance and forward-looking financial advisory should never be decoupled. We combine rigorous adherence to Indian tax laws with proactive business insight, ensuring you remain completely audit-ready while keeping taxes optimal.
            </p>
            <ul className="space-y-3.5 pt-1">
              {[
                'Thorough historical reconciliation before filing new returns',
                'Customized compliance calendars across GST, TDS, advance tax & ROC',
                'Clear, jargon-free explanations of departmental notices',
                'Absolute client confidentiality backed by professional ethics',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-[#66AC4C] shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700 font-medium">{item}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-4 pt-3">
              <Link href="/about" className="btn-green">
                About Our Firm <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/services" className="btn-outline">
                Explore All Services
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4 — PROCESS */}
      <section className="bg-[#F5F3EC] py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="section-label">Engagement Workflow</span>
            <h2 className="heading-lg mt-2">How We Get Things Done</h2>
            <p className="text-gray-600 text-sm mt-3 leading-relaxed">
              A transparent, dependable client workflow — from initial discovery to active submission and ongoing advice.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {PROCESS_STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={step.step} className="dv-card p-8 relative group hover:border-[#66AC4C]/40 transition-all">
                  <div className="absolute top-6 right-6 text-5xl font-black text-gray-200/80 group-hover:text-[#66AC4C]/15 transition-colors select-none leading-none">
                    {step.step}
                  </div>
                  <div className="h-12 w-12 rounded-2xl bg-[#E8F4EE] border border-green-100 flex items-center justify-center text-[#66AC4C] mb-5 group-hover:scale-110 transition-transform">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-bold text-lg text-[#023C6C] mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{step.desc}</p>
                  {i < PROCESS_STEPS.length - 1 && (
                    <div className="absolute top-1/2 -right-4 hidden md:flex items-center justify-center w-8 h-8 bg-white rounded-full border border-gray-200 shadow-sm z-10 text-[#66AC4C]">
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5 — SERVICES GRID WITH SERVICE ILLUSTRATIONS */}
      <section className="bg-white py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-[320px_1fr] gap-12 items-start">
          <div className="space-y-6 lg:sticky lg:top-28">
            <span className="section-label">Practice Areas</span>
            <h2 className="heading-lg">End-to-End CA Services</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              From income tax computation to statutory audit under the Companies Act, our practice covers every critical milestone.
            </p>
            <div className="pt-2">
              <Link href="/services" className="btn-green w-full justify-center">
                View All {FALLBACK_SERVICES.length} Services <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="p-5 rounded-2xl bg-[#F5F3EC] border border-gray-100 space-y-2">
              <p className="text-xs font-bold text-[#023C6C] uppercase tracking-wide">Have an urgent notice?</p>
              <p className="text-xs text-gray-600 leading-relaxed">
                Connect with us for quick review of Income Tax 143(1), 148 or GST ASMT-10 inquiries.
              </p>
              <Link href="/contact" className="text-xs font-bold text-[#66AC4C] inline-flex items-center gap-1 hover:underline pt-1">
                Contact Partner <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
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
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/95 text-[#023C6C] shadow-sm">
                      {svc.tag}
                    </span>
                  </div>
                  <div className="p-5 flex flex-col flex-1 justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="h-7 w-7 rounded-lg bg-[#E8F4EE] flex items-center justify-center text-[#66AC4C]">
                          <Icon className="h-4 w-4" />
                        </div>
                        <h3 className="font-bold text-base text-[#023C6C] group-hover:text-[#66AC4C] transition-colors leading-snug">
                          {svc.title}
                        </h3>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">
                        {svc.desc}
                      </p>
                    </div>
                    <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-[#66AC4C]">
                      <span>Explore Scope</span>
                      <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6 — WHY DEEVARS (DARK LUXURY STRIP) */}
      <section className="bg-[#023C6C] py-20 px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#66AC4C]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-14">
            <span className="section-label !text-green-400 before:!bg-green-400">Why Deevars</span>
            <h2 className="heading-lg mt-2 !text-white">Our Practice Principles</h2>
            <p className="text-slate-400 text-sm mt-3 max-w-lg mx-auto">
              Built on confidentiality, statutory precision, and direct client access.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_DEEVARS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="p-7 rounded-2xl border border-white/10 bg-white/5 hover:border-green-400/40 hover:bg-white/[0.08] transition-all group">
                  <div className="h-12 w-12 rounded-xl bg-green-500/15 border border-green-500/25 flex items-center justify-center text-green-400 mb-4 group-hover:scale-110 transition-transform">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-bold text-base text-white mb-2">{item.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7 — PRACTICE FOCUS HIGHLIGHTS */}
      <section className="bg-white py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <span className="section-label">Core Competencies</span>
            <h2 className="heading-lg mt-2">Key Areas of Practice</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {PRACTICE_FOCUS.map((col) => {
              const Icon = col.icon;
              return (
                <div key={col.title} className="dv-card rounded-2xl overflow-hidden hover:shadow-lg transition-all">
                  <div className="p-6 flex items-center gap-3.5 border-b border-gray-100" style={{ background: col.bg }}>
                    <div className="h-11 w-11 rounded-xl flex items-center justify-center text-white shadow-sm" style={{ background: col.color }}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-[#023C6C]">{col.title}</h3>
                      <p className="text-xs text-gray-500">Regulatory Advisory</p>
                    </div>
                  </div>
                  <div className="p-6 space-y-3.5">
                    {col.items.map((item) => (
                      <div key={item} className="flex items-center gap-2.5 text-sm text-gray-700">
                        <div className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: col.color }} />
                        <span>{item}</span>
                      </div>
                    ))}
                    <Link href="/services" className="flex items-center gap-1.5 text-xs font-bold mt-4 pt-3 border-t border-gray-100 hover:gap-2.5 transition-all" style={{ color: col.color }}>
                      Explore Practice Scope <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8 — LEADERSHIP PROFILE */}
      <section className="bg-[#F5F3EC] py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <span className="section-label">Leadership</span>
            <h2 className="heading-lg mt-2">Principal Partner</h2>
          </div>
          <div className="dv-card p-8 sm:p-12 rounded-3xl flex flex-col sm:flex-row items-center gap-8 shadow-sm">
            <div className="h-28 w-28 rounded-2xl bg-gradient-to-br from-[#023C6C] to-[#66AC4C] flex items-center justify-center shadow-lg shrink-0 border-2 border-white">
              <span className="text-3xl font-black text-white">DV</span>
            </div>
            <div className="space-y-3 text-center sm:text-left flex-1">
              <div>
                <h3 className="font-bold text-2xl text-[#023C6C]">{DEEVARS_FIRM_INFO.founder}</h3>
                <p className="text-sm font-semibold text-[#66AC4C] mt-0.5">Founder &amp; Principal Partner</p>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">
                Leads {DEEVARS_FIRM_INFO.fullName} from its registered office in Badarpur, New Delhi, focusing on direct tax litigation, GST compliance, and corporate advisory.
              </p>
              <div className="pt-2 flex flex-wrap gap-4 justify-center sm:justify-start">
                <Link href="/about" className="btn-green !py-2.5 !px-5 !text-xs">
                  Firm Profile &amp; Background <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="/contact" className="btn-outline !py-2.5 !px-5 !text-xs">
                  Book Discussion
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9 — INSIGHTS (CMS-DRIVEN) */}
      {articles.length > 0 && (
        <section className="bg-white py-20 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div>
                <span className="section-label">Knowledge Base</span>
                <h2 className="heading-lg mt-2">Insights &amp; Regulatory Updates</h2>
                <p className="text-sm text-gray-600 mt-2">Expert commentary on Indian tax circulars, case laws, and compliance procedures.</p>
              </div>
              <Link href="/articles" className="flex items-center gap-1.5 text-sm font-bold text-[#66AC4C] hover:gap-2.5 transition-all self-start md:self-auto whitespace-nowrap">
                View All Articles <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {articles.slice(0, 3).map((art: any) => (
                <Link key={art.id} href={`/articles/${art.slug}`} className="dv-card rounded-2xl overflow-hidden group hover:shadow-xl transition-all">
                  <div className="h-2 bg-gradient-to-r from-[#66AC4C] to-[#7BC560]" />
                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="green-badge">{art.category || 'Tax Advisory'}</span>
                      <span className="text-[11px] text-gray-500 font-mono flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {art.readTime || 5} min read
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-[#023C6C] group-hover:text-[#66AC4C] transition-colors leading-snug line-clamp-2">
                      {art.title}
                    </h3>
                    <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed">
                      {art.summary}
                    </p>
                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                      <span className="font-semibold text-[#023C6C]">{art.byline}</span>
                      <span>{new Date(art.publishedAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10 — FAQ */}
      <section className="bg-[#F5F3EC] py-20 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <span className="section-label">Clarifications</span>
            <h2 className="heading-lg mt-2">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-4">
            {faqs.map((f) => (
              <details key={f.question} className="group dv-card rounded-2xl p-5 hover:border-[#66AC4C]/40 transition-colors">
                <summary className="cursor-pointer select-none flex items-center justify-between gap-4 font-bold text-sm text-[#023C6C]">
                  <span>{f.question}</span>
                  <span className="text-[#66AC4C] text-lg group-open:rotate-45 transition-transform duration-200">+</span>
                </summary>
                <p className="mt-3 text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3">{f.answer}</p>
                <p className="mt-2 text-[11px] text-[#66AC4C] font-medium">Relates to: {f.service}</p>
              </details>
            ))}
          </div>
          <p className="text-xs text-gray-500 text-center mt-6">
            Informational overview only. For legal advice specific to your business or income, please schedule a formal consultation.
          </p>
        </div>
      </section>

      {/* 11 — CLOSING CONTACT BANNER WITH REAL HUMAN CONSULTATION ARTWORK */}
      <section className="bg-white py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="rounded-3xl overflow-hidden bg-[#023C6C] grid lg:grid-cols-[1.1fr_0.9fr] shadow-2xl relative">
            <div className="p-8 sm:p-14 space-y-6 relative z-10 flex flex-col justify-center">
              <span className="section-label !text-green-400 before:!bg-green-400">Connect With Deevars</span>
              <h2 className="heading-lg !text-white leading-tight">
                Have a Complex Tax or Corporate Question?
              </h2>
              <p className="text-slate-300 text-sm leading-relaxed max-w-md">
                Whether you need assistance with an income tax scrutiny notice, annual GST audit, or setting up a new venture in Delhi NCR — we are here to assist with integrity and speed.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link href="/contact" className="btn-green">
                  Book a Consultation <ArrowRight className="h-4 w-4" />
                </Link>
                <a href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`} className="btn-outline !border-white/30 !text-white hover:!bg-white/10">
                  <Phone className="h-4 w-4" /> Call Partner
                </a>
              </div>
              <div className="pt-4 space-y-2.5 text-xs text-slate-300 border-t border-white/10">
                <div className="flex items-center gap-2.5">
                  <Phone className="h-3.5 w-3.5 text-green-400" />
                  <span>{DEEVARS_FIRM_INFO.phonePrimary} · {DEEVARS_FIRM_INFO.phoneLandline}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="h-3.5 w-3.5 text-green-400" />
                  <span>{DEEVARS_FIRM_INFO.emailPrimary}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-3.5 w-3.5 text-green-400" />
                  <span>{DEEVARS_FIRM_INFO.registeredOffice}</span>
                </div>
              </div>
            </div>

            {/* Right human photo card */}
            <div className="relative min-h-[300px] lg:min-h-full">
              <Image
                src="/images/consultation.jpg"
                alt="Consultation meeting with Deevars Chartered Accountants"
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
            '@type': 'WebSite',
            name: 'Deevars Chartered Accountants',
            url: 'https://deevars.com',
            publisher: { '@type': 'Organization', name: DEEVARS_FIRM_INFO.fullName },
          }),
        }}
      />
    </div>
  );
}
