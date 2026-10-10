import React from 'react';
import Link from 'next/link';
import {
  ArrowRight, ArrowUpRight, CheckCircle2, Star,
  Calculator, Receipt, BookOpen, Shield,
  Building2, Briefcase, Users, TrendingUp, Rocket,
  Phone, Mail, Clock, ChevronRight,
  FileText, UserCheck, Landmark,
} from 'lucide-react';
import { cmsClient } from '@/lib/cms-client';

export const dynamic = 'force-dynamic';

/* ─── Static data (CA-firm specific) ──────────────────────── */

const SERVICES = [
  {
    icon: Calculator,
    title: 'Income Tax & Advisory',
    desc: 'ITR filing (ITR 1–7), advance tax, capital gains structuring, and faceless scrutiny representation.',
    url: '/services/income-tax-advisory',
    tag: 'Direct Tax',
  },
  {
    icon: Receipt,
    title: 'GST Compliance & Filing',
    desc: 'End-to-end GSTR-1, 3B, annual GSTR-9/9C reconciliation, and Input Tax Credit optimisation.',
    url: '/services/gst-compliance',
    tag: 'Indirect Tax',
  },
  {
    icon: Shield,
    title: 'Statutory & Tax Audit',
    desc: 'Risk-based statutory audits, Sec 44AB tax audits, CARO 2020 reporting, and IFC reviews.',
    url: '/services/audit-assurance',
    tag: 'Assurance',
  },
  {
    icon: Building2,
    title: 'Company Incorporation',
    desc: 'Pvt Ltd, LLP, OPC setup via SPICe+, DSC, DIN, MOA/AOA drafting, and post-incorporation compliance.',
    url: '/services/company-incorporation',
    tag: 'Corporate',
  },
  {
    icon: BookOpen,
    title: 'Accounting & Bookkeeping',
    desc: 'Cloud-enabled ledger management on Tally/Zoho, bank reconciliations, and monthly MIS reports.',
    url: '/services/accounting-bookkeeping',
    tag: 'Finance',
  },
  {
    icon: Rocket,
    title: 'Startup & SME Support',
    desc: 'DPIIT recognition, 80-IAC tax holiday, ESOP design, and Virtual CFO services.',
    url: '/services/startup-sme-support',
    tag: 'Advisory',
  },
];

const PROCESS_STEPS = [
  {
    step: '01',
    icon: UserCheck,
    title: 'Initial Consultation',
    desc: 'We understand your business structure, tax posture, and compliance obligations through a detailed discovery session.',
  },
  {
    step: '02',
    icon: FileText,
    title: 'Document Review & Planning',
    desc: 'Our team collects financial records, analyses liability exposure, and prepares a tailored compliance roadmap.',
  },
  {
    step: '03',
    icon: Landmark,
    title: 'Execution & Ongoing Advisory',
    desc: 'We handle all filings, representations, and keep you informed at every stage with proactive guidance.',
  },
];

const TESTIMONIAL = {
  name: 'Rajiv Mehra',
  role: 'Director, Mehra Exports Pvt. Ltd.',
  quote:
    'Deevars has been our trusted CA partner for over four years. Their team is exceptionally responsive, meticulous with our GST reconciliations, and always proactive about upcoming compliance deadlines. Highly recommended for any growing business.',
  rating: 5,
};

const TEAM = [
  {
    name: 'Deepesh Varshney',
    role: 'Founder & Principal Partner',
    qual: 'FCA',
    initials: 'DV',
    color: '#3D7A5C',
    speciality: 'Direct Tax, Audit & Advisory',
  },
  {
    name: 'Tax Practice Team',
    role: 'Senior Associates',
    qual: 'CA, CMA',
    initials: 'TP',
    color: '#1A2B3C',
    speciality: 'GST, Compliance & Corporate Law',
  },
  {
    name: 'Accounts Division',
    role: 'Certified Accountants',
    qual: 'B.Com, MBA',
    initials: 'AD',
    color: '#B8943A',
    speciality: 'Bookkeeping, Payroll & MIS',
  },
];

const WHY_DEEVARS = [
  { icon: Shield, title: 'ICAI Certified Practice', desc: 'Governed by strict ICAI professional standards and ethics.' },
  { icon: Clock, title: 'Deadline Adherence', desc: 'Zero missed deadlines — proactive alerts and advance filing.' },
  { icon: CheckCircle2, title: 'Accurate & Audit-Ready', desc: 'Every figure verified, every filing submission-ready.' },
  { icon: Users, title: 'Dedicated Client Teams', desc: 'A consistent team who knows your business inside out.' },
];

/* ─── HomePage Component ────────────────────────────────── */
export default async function HomePage() {
  let articles: any[] = [];
  try {
    articles = await cmsClient.getArticles();
  } catch {
    /* Use empty fallback gracefully */
  }

  return (
    <div className="overflow-x-hidden">

      {/* ══════════════════════════════════════════════
          SECTION 1 — HERO
      ══════════════════════════════════════════════ */}
      <section className="bg-[#F5F3EC] relative overflow-hidden">
        {/* Dot grid decoration */}
        <div className="absolute inset-0 dot-grid opacity-40 pointer-events-none" />

        {/* Decorative circle */}
        <div className="absolute top-12 right-[38%] h-64 w-64 rounded-full border-2 border-dashed border-[#3D7A5C]/20 pointer-events-none hidden lg:block" />
        <div className="absolute top-24 right-[38%] h-40 w-40 rounded-full border border-[#3D7A5C]/15 pointer-events-none hidden lg:block" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-0 lg:pt-20 grid lg:grid-cols-2 gap-12 items-end">

          {/* Left: Text */}
          <div className="space-y-8 pb-16">
            <div className="space-y-2">
              <span className="section-label">Trusted Since 2012 · Badarpur, New Delhi</span>
              <h1 className="heading-xl">
                Chartered<br />
                Accountancy<br />
                <span className="text-[#3D7A5C]">&amp; Tax Advisory</span>
              </h1>
              <p className="text-base sm:text-lg text-gray-500 max-w-lg leading-relaxed pt-2">
                We deliver end-to-end financial clarity — from income tax planning and GST compliance
                to statutory audit and corporate governance — for individuals, startups, and established businesses.
              </p>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4">
              <Link href="/contact" className="btn-green">
                Book Consultation <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/services" className="btn-outline">
                Explore Services
              </Link>
            </div>

            {/* Social proof */}
            <div className="flex items-center gap-4 pt-2">
              <div className="flex -space-x-2">
                {['DV','RM','SK','AP'].map((init, i) => (
                  <div key={i} className="h-9 w-9 rounded-full border-2 border-white flex items-center justify-center text-xs font-bold text-white"
                    style={{ background: ['#3D7A5C','#1A2B3C','#B8943A','#5D7A8C'][i] }}>
                    {init}
                  </div>
                ))}
              </div>
              <div className="text-sm text-gray-500">
                <span className="font-bold text-[#0F1B2D]">200+</span> clients trust Deevars
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
              <div className="stat-box">
                <div className="text-2xl font-black">12+</div>
                <div className="text-xs text-green-300 font-semibold mt-0.5">Years of Practice</div>
              </div>
              <div className="stat-box-green">
                <div className="text-2xl font-black">500+</div>
                <div className="text-xs text-green-100 font-semibold mt-0.5">Returns Filed</div>
              </div>
              <div className="hidden sm:block p-5 rounded-xl border-2 border-dashed border-[#3D7A5C]/30 flex flex-col justify-center">
                <div className="text-2xl font-black text-[#0F1B2D]">9</div>
                <div className="text-xs text-gray-400 font-semibold mt-0.5">Practice Areas</div>
              </div>
            </div>
          </div>

          {/* Right: Hero image area */}
          <div className="relative h-[480px] hidden lg:block">
            {/* Main image placeholder */}
            <div className="absolute bottom-0 right-0 w-[90%] h-[440px] rounded-t-3xl overflow-hidden bg-gradient-to-br from-[#E8F4EE] to-[#C5E0D2] flex items-center justify-center">
              {/* Professional illustration — CA firm briefing */}
              <div className="text-center space-y-3 p-8">
                <div className="flex justify-center gap-3">
                  {[
                    { icon: Calculator, label: 'Tax', bg: '#3D7A5C' },
                    { icon: Shield, label: 'Audit', bg: '#1A2B3C' },
                    { icon: Briefcase, label: 'Advisory', bg: '#B8943A' },
                  ].map(({ icon: Icon, label, bg }, i) => (
                    <div key={i} className="flex flex-col items-center gap-2">
                      <div className="h-16 w-16 rounded-2xl flex items-center justify-center shadow-lg"
                        style={{ background: bg }}>
                        <Icon className="h-8 w-8 text-white" />
                      </div>
                      <span className="text-xs font-bold text-[#1A2B3C]">{label}</span>
                    </div>
                  ))}
                </div>
                <p className="text-sm text-[#3D7A5C] font-semibold">ICAI Regulated Practice</p>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  {[
                    { label: 'Tax Savings', value: '₹2.4Cr+' },
                    { label: 'Compliance Rate', value: '100%' },
                    { label: 'Clients Active', value: '200+' },
                    { label: 'Cities Served', value: '8+' },
                  ].map((s, i) => (
                    <div key={i} className="bg-white rounded-xl p-3 text-center shadow-sm">
                      <div className="font-black text-lg text-[#0F1B2D]">{s.value}</div>
                      <div className="text-[11px] text-gray-400">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Floating accent card */}
            <div className="absolute top-8 left-0 bg-white rounded-2xl shadow-xl p-4 border border-gray-100 w-44">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-8 w-8 rounded-lg bg-green-100 flex items-center justify-center">
                  <CheckCircle2 className="h-4 w-4 text-[#3D7A5C]" />
                </div>
                <span className="text-xs font-bold text-[#0F1B2D]">Filing Done</span>
              </div>
              <div className="text-[11px] text-gray-400">ITR for FY 2024-25 filed &amp; verified</div>
              <div className="mt-2 flex gap-1">
                {[1,2,3,4,5].map(s => <Star key={s} className="h-3 w-3 fill-amber-400 text-amber-400" />)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          SECTION 2 — OUR APPROACH (split layout)
      ══════════════════════════════════════════════ */}
      <section className="bg-white py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-14 items-center">

          {/* Left: image mosaic */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 h-52 rounded-2xl overflow-hidden bg-gradient-to-br from-[#E8F4EE] to-[#C5E0D2] flex items-center justify-center">
              <div className="text-center p-6">
                <div className="flex justify-center gap-4 mb-4">
                  <div className="h-12 w-12 rounded-xl bg-[#3D7A5C] flex items-center justify-center">
                    <FileText className="h-6 w-6 text-white" />
                  </div>
                  <div className="h-12 w-12 rounded-xl bg-[#1A2B3C] flex items-center justify-center">
                    <Landmark className="h-6 w-6 text-white" />
                  </div>
                </div>
                <p className="text-sm font-bold text-[#1A2B3C]">Strategic Tax Planning</p>
                <p className="text-xs text-[#3D7A5C]">Old Regime vs. New Regime Analysis</p>
              </div>
            </div>
            <div className="h-44 rounded-2xl bg-[#F5F3EC] flex items-center justify-center border border-gray-100">
              <div className="text-center p-4">
                <Receipt className="h-10 w-10 text-[#3D7A5C] mx-auto mb-2" />
                <p className="text-xs font-bold text-[#0F1B2D]">GST Advisory</p>
                <p className="text-[11px] text-gray-400 mt-1">ITC Optimisation</p>
              </div>
            </div>
            <div className="h-44 rounded-2xl bg-[#0F1B2D] flex items-center justify-center">
              <div className="text-center p-4">
                <div className="text-3xl font-black text-white">16+</div>
                <div className="text-xs text-green-400 font-semibold">Compliance<br />Frameworks</div>
              </div>
            </div>
          </div>

          {/* Right: text */}
          <div className="space-y-6">
            <div>
              <span className="section-label">Our Methodology</span>
              <h2 className="heading-lg mt-2">
                Our Structured Approach<br />to Financial Advisory
              </h2>
            </div>
            <p className="text-gray-500 leading-relaxed">
              At Deevars, we believe compliance and financial strategy must work in tandem.
              Our advisory framework combines statutory precision with practical business intelligence —
              ensuring you pay exactly what you owe, never a rupee more.
            </p>
            <ul className="space-y-3">
              {[
                'Comprehensive multi-year tax review before engagement',
                'Industry-specific GST and TDS compliance calendars',
                'Real-time regulatory update alerts for relevant sectors',
                'Dedicated CA-client pairing for continuity and trust',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-[#3D7A5C] shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-600">{item}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/about" className="btn-green">
                About Our Firm <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/services" className="btn-outline">
                All Services
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          SECTION 3 — HOW WE GET THINGS DONE (process)
      ══════════════════════════════════════════════ */}
      <section className="bg-[#F5F3EC] py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="section-label">Our Process</span>
            <h2 className="heading-lg mt-2">How We Get Things Done</h2>
            <p className="text-gray-500 text-sm mt-3 leading-relaxed">
              A clear, structured client journey — from first contact to ongoing financial partnership.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {PROCESS_STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={i} className="dv-card p-8 relative">
                  {/* Step number */}
                  <div className="absolute top-6 right-6 text-5xl font-black text-gray-100 select-none leading-none">
                    {step.step}
                  </div>
                  <div className="h-12 w-12 rounded-2xl bg-[#E8F4EE] border border-green-100 flex items-center justify-center text-[#3D7A5C] mb-5">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-bold text-lg text-[#0F1B2D] mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{step.desc}</p>
                  {i < PROCESS_STEPS.length - 1 && (
                    <div className="absolute top-1/2 -right-3 hidden md:flex items-center justify-center w-6 h-6 bg-white rounded-full border border-gray-200 shadow-sm z-10">
                      <ChevronRight className="h-3 w-3 text-[#3D7A5C]" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          SECTION 4 — SERVICES (heading left, cards right)
      ══════════════════════════════════════════════ */}
      <section className="bg-white py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-[300px_1fr] gap-12 items-start">
            {/* Left sticky heading */}
            <div className="space-y-5">
              <span className="section-label">Practice Areas</span>
              <h2 className="heading-lg">We Offer All Clients Comprehensive CA Services</h2>
              <p className="text-sm text-gray-500 leading-relaxed">
                From ITR filing to statutory audit, our full-service practice covers every
                financial and compliance need of modern Indian businesses.
              </p>
              <Link href="/services" className="btn-green">
                All 9 Services <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Right: service cards */}
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {SERVICES.map((svc, i) => {
                const Icon = svc.icon;
                return (
                  <Link key={i} href={svc.url}
                    className="dv-card p-6 flex flex-col justify-between group">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="h-11 w-11 rounded-xl bg-[#E8F4EE] border border-green-100 flex items-center justify-center text-[#3D7A5C] group-hover:bg-[#3D7A5C] group-hover:text-white transition-colors">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-gray-100 text-gray-400">
                          {svc.tag}
                        </span>
                      </div>
                      <h3 className="font-bold text-base text-[#0F1B2D] group-hover:text-[#3D7A5C] transition-colors mb-2 leading-snug">
                        {svc.title}
                      </h3>
                      <p className="text-xs text-gray-500 leading-relaxed">{svc.desc}</p>
                    </div>
                    <div className="pt-4 mt-4 border-t border-gray-100 flex items-center gap-1 text-xs font-bold text-[#3D7A5C]">
                      <span>Learn More</span>
                      <ArrowUpRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          SECTION 5 — WHY DEEVARS (feature strips)
      ══════════════════════════════════════════════ */}
      <section className="bg-[#0F1B2D] py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="section-label !text-green-400 before:bg-green-400">Why Choose Deevars</span>
            <h2 className="heading-lg mt-2 !text-white">The Deevars Difference</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHY_DEEVARS.map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="p-6 rounded-2xl border border-white/10 bg-white/5 hover:border-green-500/40 hover:bg-white/10 transition-all group">
                  <div className="h-11 w-11 rounded-xl bg-green-500/15 border border-green-500/25 flex items-center justify-center text-green-400 mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-base text-white mb-1.5">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          SECTION 6 — TESTIMONIAL
      ══════════════════════════════════════════════ */}
      <section className="bg-[#F5F3EC] py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <span className="section-label">Client Testimonial</span>
            <h2 className="heading-lg mt-2">Hear From Our Happy Clients!</h2>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="dv-card p-8 sm:p-12 grid md:grid-cols-[200px_1fr] gap-10 items-center">
              {/* Avatar */}
              <div className="text-center">
                <div className="h-32 w-32 rounded-full bg-gradient-to-br from-[#E8F4EE] to-[#C5E0D2] flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-lg">
                  <span className="text-3xl font-black text-[#3D7A5C]">
                    {TESTIMONIAL.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <p className="font-bold text-[#0F1B2D] text-sm">{TESTIMONIAL.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">{TESTIMONIAL.role}</p>
                <div className="flex justify-center gap-1 mt-3">
                  {Array.from({ length: TESTIMONIAL.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
              </div>

              {/* Quote */}
              <div className="space-y-4">
                <div className="text-6xl text-[#3D7A5C]/20 font-serif leading-none">"</div>
                <blockquote className="text-lg sm:text-xl text-[#0F1B2D] font-medium leading-relaxed italic -mt-6">
                  {TESTIMONIAL.quote}
                </blockquote>
                <div className="flex items-center gap-2 pt-2">
                  <div className="h-1 w-8 bg-[#3D7A5C] rounded-full" />
                  <span className="text-xs font-bold text-[#3D7A5C] uppercase tracking-wider">Verified Client</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          SECTION 7 — RECENT HIGHLIGHTS / PRACTICE FOCUS
      ══════════════════════════════════════════════ */}
      <section className="bg-white py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <span className="section-label">Our Practice Focus</span>
            <h2 className="heading-lg mt-2">Areas We Specialise In</h2>
            <p className="text-sm text-gray-500 mt-3 max-w-xl mx-auto">
              Deep expertise across the full spectrum of Indian taxation, corporate law, and financial advisory.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: 'Direct Taxation',
                icon: Calculator,
                color: '#3D7A5C',
                bg: '#E8F4EE',
                items: ['Income Tax Returns (ITR 1–7)', 'Capital Gains Planning', 'Advance Tax & TDS', 'Faceless Assessment'],
              },
              {
                title: 'Indirect Taxation',
                icon: Receipt,
                color: '#1A2B3C',
                bg: '#EAE8F5',
                items: ['GST Registration', 'Monthly GSTR Filing', 'Annual GSTR-9/9C', 'ITC Reconciliation'],
              },
              {
                title: 'Corporate Governance',
                icon: Briefcase,
                color: '#B8943A',
                bg: '#FDF6E3',
                items: ['Company Incorporation', 'ROC Annual Filings', 'Statutory Audit', 'Director Compliance'],
              },
            ].map((col, i) => {
              const Icon = col.icon;
              return (
                <div key={i} className="dv-card overflow-hidden">
                  <div className="p-6 flex items-center gap-3 border-b border-gray-100"
                    style={{ background: col.bg }}>
                    <div className="h-10 w-10 rounded-xl flex items-center justify-center text-white shadow-sm"
                      style={{ background: col.color }}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-bold text-base text-[#0F1B2D]">{col.title}</h3>
                  </div>
                  <div className="p-6 space-y-3">
                    {col.items.map((item, j) => (
                      <div key={j} className="flex items-center gap-2.5 text-sm text-gray-600">
                        <div className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: col.color }} />
                        {item}
                      </div>
                    ))}
                    <Link href="/services" className="flex items-center gap-1.5 text-xs font-bold mt-2 pt-2 border-t border-gray-100 transition-colors hover:gap-2.5"
                      style={{ color: col.color }}>
                      View Services <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          SECTION 8 — PROFESSIONAL TEAM
      ══════════════════════════════════════════════ */}
      <section className="bg-[#F5F3EC] py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <span className="section-label">Our People</span>
            <h2 className="heading-lg mt-2">Professional Team</h2>
            <p className="text-sm text-gray-500 mt-3 max-w-lg mx-auto">
              Led by qualified Chartered Accountants and supported by experienced specialists
              across taxation, audit, and corporate advisory.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {TEAM.map((member, i) => (
              <div key={i} className="dv-card p-7 text-center group">
                <div className="h-20 w-20 rounded-full mx-auto mb-5 flex items-center justify-center text-xl font-black text-white shadow-md"
                  style={{ background: member.color }}>
                  {member.initials}
                </div>
                <div className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-green-100 text-green-700 mb-3">
                  {member.qual}
                </div>
                <h3 className="font-bold text-base text-[#0F1B2D] leading-snug">{member.name}</h3>
                <p className="text-xs text-gray-400 mt-1">{member.role}</p>
                <p className="text-[11px] text-[#3D7A5C] font-semibold mt-2">{member.speciality}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          SECTION 9 — INSIGHTS & NEWS
      ══════════════════════════════════════════════ */}
      {articles.length > 0 && (
        <section className="bg-white py-20 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div>
                <span className="section-label">Tax Insights</span>
                <h2 className="heading-lg mt-2">Find Our Insights &amp; News</h2>
                <p className="text-sm text-gray-500 mt-2">
                  Analytical commentary on Indian taxation, compliance, and corporate law.
                </p>
              </div>
              <Link href="/articles"
                className="flex items-center gap-1.5 text-sm font-bold text-[#3D7A5C] hover:gap-3 transition-all self-start md:self-auto whitespace-nowrap">
                All Insights <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {articles.slice(0, 3).map((art: any) => (
                <Link key={art.id} href={`/articles/${art.slug}`}
                  className="dv-card overflow-hidden group">
                  {/* Coloured top bar */}
                  <div className="h-2 bg-gradient-to-r from-[#3D7A5C] to-[#5DB386]" />
                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="green-badge">{art.category || 'Tax Advisory'}</span>
                      <span className="text-[11px] text-gray-400 font-mono flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {art.readTime || 5} min
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-[#0F1B2D] group-hover:text-[#3D7A5C] transition-colors leading-snug line-clamp-2">
                      {art.title}
                    </h3>
                    <p className="text-xs text-gray-500 line-clamp-3 leading-relaxed">{art.summary}</p>
                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
                      <span className="font-semibold text-[#0F1B2D]">{art.byline}</span>
                      <span>{new Date(art.publishedAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════
          SECTION 10 — CTA BANNER (contact + person)
      ══════════════════════════════════════════════ */}
      <section className="bg-[#F5F3EC] py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="dv-card overflow-hidden grid lg:grid-cols-[1fr_340px]">
            {/* Text side */}
            <div className="p-10 sm:p-14 space-y-6 bg-[#0F1B2D] relative overflow-hidden">
              <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-white/3 -translate-y-1/3 translate-x-1/3" />
              <div className="relative z-10 space-y-5">
                <span className="section-label !text-green-400 before:bg-green-400">Free Initial Consultation</span>
                <h2 className="heading-lg !text-white">
                  Have Questions?<br />
                  Contact Us, We'll Put You<br />
                  On the Right Path
                </h2>
                <p className="text-slate-400 text-sm leading-relaxed max-w-md">
                  Whether you need help with a tax notice, GST reconciliation, or setting up your company —
                  our team is ready to guide you. No obligation, no jargon.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Link href="/contact" className="btn-green">
                    Schedule Consultation <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a href="tel:+919582537692" className="btn-outline !border-white/30 !text-white hover:!bg-white/10 hover:!text-white">
                    <Phone className="h-4 w-4" /> Call Now
                  </a>
                </div>
                <div className="flex flex-wrap gap-6 pt-2 text-sm text-slate-400">
                  <span className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-green-400" /> +91 95825 37692
                  </span>
                  <span className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-green-400" /> deepesh.varshney@deevars.com
                  </span>
                </div>
              </div>
            </div>

            {/* Image / profile side */}
            <div className="hidden lg:flex flex-col items-center justify-center bg-gradient-to-br from-[#E8F4EE] to-[#C5E0D2] p-10 gap-5">
              <div className="h-32 w-32 rounded-full bg-[#3D7A5C] flex items-center justify-center shadow-xl border-4 border-white">
                <span className="text-3xl font-black text-white">DV</span>
              </div>
              <div className="text-center">
                <p className="font-bold text-[#0F1B2D]">Deepesh Varshney</p>
                <p className="text-xs text-[#3D7A5C] font-semibold">FCA · Founder &amp; Principal Partner</p>
                <p className="text-xs text-gray-500 mt-2 max-w-[200px]">
                  12+ years of chartered accountancy practice in New Delhi
                </p>
              </div>
              <div className="flex gap-1 mt-1">
                {[1,2,3,4,5].map(s => <Star key={s} className="h-4 w-4 fill-amber-400 text-amber-400" />)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Schema.org WebSite */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Deevars Chartered Accountants',
        url: 'https://deevars.com',
        description: 'Professional Chartered Accountancy firm in New Delhi providing income tax advisory, GST compliance, statutory audit, and corporate governance.',
        publisher: { '@type': 'Organization', name: 'Deevars & Co., Chartered Accountants' },
      })}} />
    </div>
  );
}
