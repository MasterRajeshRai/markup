import React from 'react';
import Link from 'next/link';
import {
  ArrowRight, ArrowUpRight, CheckCircle2,
  Calculator, Receipt, BookOpen, Shield,
  Building2, Briefcase, Users, Rocket,
  Phone, Mail, Clock, ChevronRight, MapPin,
  FileText, UserCheck, Landmark,
} from 'lucide-react';
import { cmsClient, DEEVARS_FIRM_INFO, FALLBACK_SERVICES } from '@/lib/cms-client';

export const dynamic = 'force-dynamic';

/* ─── Content (service names/descriptions mirror the service catalogue) ─── */

const SERVICES = [
  { icon: Calculator, title: 'Income Tax & Advisory', desc: 'ITR filing, advance tax, capital gains structuring, and faceless scrutiny representation.', url: '/services/income-tax-advisory', tag: 'Direct Tax' },
  { icon: Receipt, title: 'GST Compliance & Filing', desc: 'GSTR-1, GSTR-3B, annual GSTR-9/9C reconciliation, and Input Tax Credit review.', url: '/services/gst-compliance', tag: 'Indirect Tax' },
  { icon: Shield, title: 'Statutory & Tax Audit', desc: 'Statutory audits, Section 44AB tax audits, CARO 2020 reporting, and internal control reviews.', url: '/services/audit-assurance', tag: 'Assurance' },
  { icon: Building2, title: 'Company Incorporation', desc: 'Private Limited, LLP and OPC setup via SPICe+, with MOA/AOA drafting and post-incorporation filings.', url: '/services/company-incorporation', tag: 'Corporate' },
  { icon: BookOpen, title: 'Accounting & Bookkeeping', desc: 'Ledger maintenance, bank reconciliations, and monthly MIS reporting.', url: '/services/accounting-bookkeeping', tag: 'Finance' },
  { icon: Rocket, title: 'Startup & SME Support', desc: 'DPIIT recognition guidance, Section 80-IAC advisory, ESOP documentation, and Virtual CFO support.', url: '/services/startup-sme-support', tag: 'Advisory' },
];

const PROCESS_STEPS = [
  { step: '01', icon: UserCheck, title: 'Initial Consultation', desc: 'We listen to your situation and understand your business structure, tax position, and compliance obligations.' },
  { step: '02', icon: FileText, title: 'Document Review & Planning', desc: 'We review your records and agree the scope of work and the information we need from you.' },
  { step: '03', icon: Landmark, title: 'Execution & Ongoing Support', desc: 'We carry out the filings and advisory work, and stay available for queries as the engagement continues.' },
];

const WHY_DEEVARS = [
  { icon: Shield, title: 'Professional Ethics', desc: 'Our practice is guided by the ICAI Code of Ethics.' },
  { icon: Clock, title: 'Deadline Awareness', desc: 'Statutory due dates are tracked so that filings are planned in advance.' },
  { icon: CheckCircle2, title: 'Accuracy & Documentation', desc: 'Figures are reconciled against portal records before filing.' },
  { icon: Users, title: 'Direct Access', desc: 'You can reach the firm directly by phone or email with your queries.' },
];

const PRACTICE_FOCUS = [
  { title: 'Direct Taxation', icon: Calculator, color: '#3D7A5C', bg: '#E8F4EE', items: ['Income Tax Returns', 'Capital Gains Planning', 'Advance Tax & TDS', 'Scrutiny Representation'] },
  { title: 'Indirect Taxation', icon: Receipt, color: '#1A2B3C', bg: '#EAE8F5', items: ['GST Registration', 'Monthly GST Returns', 'Annual Return & Reconciliation', 'ITC Reconciliation'] },
  { title: 'Corporate & Assurance', icon: Briefcase, color: '#B8943A', bg: '#FDF6E3', items: ['Company Incorporation', 'ROC Annual Filings', 'Statutory & Tax Audit', 'Director Compliance'] },
];

/* ─── HomePage ─── */
export default async function HomePage() {
  let articles: any[] = [];
  try {
    articles = await cmsClient.getArticles();
  } catch {
    /* render without insights */
  }

  // FAQs come from the existing service catalogue (no separate hardcoded copy)
  const faqs = FALLBACK_SERVICES.slice(0, 4).map((s) => ({ ...s.faqs[0], service: s.title }));

  return (
    <div className="overflow-x-hidden bg-[#FAFAF6] text-[#0F1B2D]">

      {/* 1 — HERO */}
      <section className="bg-[#F5F3EC] relative overflow-hidden">
        <div className="absolute inset-0 dot-grid opacity-40 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center relative">
          <div className="space-y-8">
            <div className="space-y-3">
              <span className="section-label">Chartered Accountants · Badarpur, New Delhi</span>
              <h1 className="heading-xl">
                Chartered Accountancy<br />
                <span className="text-[#3D7A5C]">&amp; Tax Advisory</span>
              </h1>
              <p className="text-base sm:text-lg text-gray-600 max-w-lg leading-relaxed pt-2">
                Deevars helps individuals, startups and businesses manage income tax, GST, audit,
                accounting and corporate compliance with clarity and care.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link href="/contact" className="btn-green">Book a Consultation <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/services" className="btn-outline">Explore Our Services</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="stat-box">
                <div className="text-2xl font-black">{FALLBACK_SERVICES.length}</div>
                <div className="text-xs text-green-300 font-semibold mt-0.5">Practice Areas</div>
              </div>
              <div className="stat-box-green">
                <div className="text-sm font-black leading-tight">Mon – Sat</div>
                <div className="text-xs text-green-100 font-semibold mt-0.5">9:30 AM – 6:30 PM IST</div>
              </div>
              <div className="p-5 rounded-2xl border-2 border-dashed border-[#3D7A5C]/30">
                <div className="text-sm font-black text-[#0F1B2D] leading-tight">New Delhi</div>
                <div className="text-xs text-gray-500 font-semibold mt-0.5">Badarpur Office</div>
              </div>
            </div>
          </div>

          {/* Right: practice overview panel */}
          <div className="hidden lg:block">
            <div className="rounded-3xl bg-gradient-to-br from-[#E8F4EE] to-[#C5E0D2] p-8 space-y-6 shadow-sm">
              <div className="flex justify-center gap-4">
                {[
                  { icon: Calculator, label: 'Tax', bg: '#3D7A5C' },
                  { icon: Shield, label: 'Audit', bg: '#1A2B3C' },
                  { icon: Briefcase, label: 'Advisory', bg: '#B8943A' },
                ].map(({ icon: Icon, label, bg }) => (
                  <div key={label} className="flex flex-col items-center gap-2">
                    <div className="h-16 w-16 rounded-2xl flex items-center justify-center shadow-lg" style={{ background: bg }}>
                      <Icon className="h-8 w-8 text-white" />
                    </div>
                    <span className="text-xs font-bold text-[#1A2B3C]">{label}</span>
                  </div>
                ))}
              </div>
              <div className="bg-white rounded-2xl p-5 space-y-3 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-[#3D7A5C]">Principal</p>
                <p className="font-bold text-[#0F1B2D]">{DEEVARS_FIRM_INFO.founder}</p>
                <p className="text-xs text-gray-500">Founder &amp; Principal Partner, {DEEVARS_FIRM_INFO.fullName}</p>
                <div className="flex items-start gap-2 text-xs text-gray-500 pt-2 border-t border-gray-100">
                  <MapPin className="h-4 w-4 text-[#3D7A5C] shrink-0 mt-0.5" />
                  <span>{DEEVARS_FIRM_INFO.registeredOffice}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2 — OUR APPROACH */}
      <section className="bg-white py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-14 items-center">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 h-52 rounded-2xl bg-gradient-to-br from-[#E8F4EE] to-[#C5E0D2] flex items-center justify-center">
              <div className="text-center p-6">
                <div className="flex justify-center gap-4 mb-4">
                  <div className="h-12 w-12 rounded-xl bg-[#3D7A5C] flex items-center justify-center"><FileText className="h-6 w-6 text-white" /></div>
                  <div className="h-12 w-12 rounded-xl bg-[#1A2B3C] flex items-center justify-center"><Landmark className="h-6 w-6 text-white" /></div>
                </div>
                <p className="text-sm font-bold text-[#1A2B3C]">Tax Planning</p>
                <p className="text-xs text-[#3D7A5C]">Old &amp; New Regime Comparison</p>
              </div>
            </div>
            <div className="h-44 rounded-2xl bg-[#F5F3EC] flex items-center justify-center border border-gray-100">
              <div className="text-center p-4">
                <Receipt className="h-10 w-10 text-[#3D7A5C] mx-auto mb-2" />
                <p className="text-xs font-bold text-[#0F1B2D]">GST Advisory</p>
                <p className="text-[11px] text-gray-500 mt-1">ITC Reconciliation</p>
              </div>
            </div>
            <div className="h-44 rounded-2xl bg-[#0F1B2D] flex items-center justify-center">
              <div className="text-center p-4">
                <Shield className="h-10 w-10 text-green-400 mx-auto mb-2" />
                <p className="text-xs font-bold text-white">Audit &amp; Assurance</p>
                <p className="text-[11px] text-slate-400 mt-1">ICAI Standards</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <span className="section-label">Our Approach</span>
              <h2 className="heading-lg mt-2">Compliance and Strategy,<br />Working Together</h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              We believe compliance and financial planning should support each other. Our work combines
              statutory accuracy with practical advice, so that you understand your obligations and make informed decisions.
            </p>
            <ul className="space-y-3">
              {[
                'Review of your tax and compliance position before engagement',
                'Compliance calendars for GST, TDS, income tax and ROC due dates',
                'Plain-language explanation of notices and obligations',
                'Confidential handling of your financial information',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-[#3D7A5C] shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700">{item}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/about" className="btn-green">About Our Firm <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/services" className="btn-outline">All Services</Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3 — PROCESS */}
      <section className="bg-[#F5F3EC] py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="section-label">Our Process</span>
            <h2 className="heading-lg mt-2">How We Get Things Done</h2>
            <p className="text-gray-600 text-sm mt-3 leading-relaxed">A clear client journey, from first conversation to ongoing support.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {PROCESS_STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={step.step} className="dv-card p-8 relative">
                  <div className="absolute top-6 right-6 text-5xl font-black text-gray-100 select-none leading-none">{step.step}</div>
                  <div className="h-12 w-12 rounded-2xl bg-[#E8F4EE] border border-green-100 flex items-center justify-center text-[#3D7A5C] mb-5">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-bold text-lg text-[#0F1B2D] mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{step.desc}</p>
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

      {/* 4 — SERVICES */}
      <section className="bg-white py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-[300px_1fr] gap-12 items-start">
          <div className="space-y-5 lg:sticky lg:top-28">
            <span className="section-label">Practice Areas</span>
            <h2 className="heading-lg">Services for Individuals and Businesses</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              From return filing to statutory audit, our practice covers the everyday financial and compliance needs of Indian taxpayers and businesses.
            </p>
            <Link href="/services" className="btn-green">All Services <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {SERVICES.map((svc) => {
              const Icon = svc.icon;
              return (
                <Link key={svc.url} href={svc.url} className="dv-card p-6 flex flex-col justify-between group">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-11 w-11 rounded-xl bg-[#E8F4EE] border border-green-100 flex items-center justify-center text-[#3D7A5C] group-hover:bg-[#3D7A5C] group-hover:text-white transition-colors">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-gray-100 text-gray-500">{svc.tag}</span>
                    </div>
                    <h3 className="font-bold text-base text-[#0F1B2D] group-hover:text-[#3D7A5C] transition-colors mb-2 leading-snug">{svc.title}</h3>
                    <p className="text-xs text-gray-600 leading-relaxed">{svc.desc}</p>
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
      </section>

      {/* 5 — WHY DEEVARS */}
      <section className="bg-[#0F1B2D] py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="section-label !text-green-400 before:!bg-green-400">Why Deevars</span>
            <h2 className="heading-lg mt-2 !text-white">How We Work</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHY_DEEVARS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="p-6 rounded-2xl border border-white/10 bg-white/5 hover:border-green-500/40 transition-all">
                  <div className="h-11 w-11 rounded-xl bg-green-500/15 border border-green-500/25 flex items-center justify-center text-green-400 mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-base text-white mb-1.5">{item.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6 — PRACTICE FOCUS */}
      <section className="bg-white py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <span className="section-label">Our Practice Focus</span>
            <h2 className="heading-lg mt-2">Areas We Work In</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {PRACTICE_FOCUS.map((col) => {
              const Icon = col.icon;
              return (
                <div key={col.title} className="dv-card overflow-hidden">
                  <div className="p-6 flex items-center gap-3 border-b border-gray-100" style={{ background: col.bg }}>
                    <div className="h-10 w-10 rounded-xl flex items-center justify-center text-white shadow-sm" style={{ background: col.color }}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-bold text-base text-[#0F1B2D]">{col.title}</h3>
                  </div>
                  <div className="p-6 space-y-3">
                    {col.items.map((item) => (
                      <div key={item} className="flex items-center gap-2.5 text-sm text-gray-700">
                        <div className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: col.color }} />
                        {item}
                      </div>
                    ))}
                    <Link href="/services" className="flex items-center gap-1.5 text-xs font-bold mt-2 pt-3 border-t border-gray-100" style={{ color: col.color }}>
                      View Services <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7 — LEADERSHIP (verified information only) */}
      <section className="bg-[#F5F3EC] py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <span className="section-label">Leadership</span>
            <h2 className="heading-lg mt-2">Meet the Principal</h2>
          </div>
          <div className="dv-card p-8 sm:p-10 flex flex-col sm:flex-row items-center gap-8">
            <div className="h-28 w-28 rounded-full bg-[#3D7A5C] flex items-center justify-center shadow-md shrink-0">
              <span className="text-3xl font-black text-white">DV</span>
            </div>
            <div className="space-y-2 text-center sm:text-left">
              <h3 className="font-bold text-xl text-[#0F1B2D]">{DEEVARS_FIRM_INFO.founder}</h3>
              <p className="text-sm font-semibold text-[#3D7A5C]">Founder &amp; Principal Partner</p>
              <p className="text-sm text-gray-600 leading-relaxed">
                Leads {DEEVARS_FIRM_INFO.fullName} from its office in Badarpur, New Delhi.
              </p>
              <Link href="/about" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#3D7A5C] pt-1">
                Read about the firm <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8 — INSIGHTS (CMS-driven) */}
      {articles.length > 0 && (
        <section className="bg-white py-20 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div>
                <span className="section-label">Insights</span>
                <h2 className="heading-lg mt-2">Insights &amp; Updates</h2>
                <p className="text-sm text-gray-600 mt-2">Commentary on Indian taxation, compliance, and corporate law.</p>
              </div>
              <Link href="/articles" className="flex items-center gap-1.5 text-sm font-bold text-[#3D7A5C] self-start md:self-auto whitespace-nowrap">
                All Insights <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {articles.slice(0, 3).map((art: any) => (
                <Link key={art.id} href={`/articles/${art.slug}`} className="dv-card overflow-hidden group">
                  <div className="h-2 bg-gradient-to-r from-[#3D7A5C] to-[#5DB386]" />
                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="green-badge">{art.category || 'Tax Advisory'}</span>
                      <span className="text-[11px] text-gray-500 font-mono flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {art.readTime || 5} min
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-[#0F1B2D] group-hover:text-[#3D7A5C] transition-colors leading-snug line-clamp-2">{art.title}</h3>
                    <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed">{art.summary}</p>
                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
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

      {/* 9 — FAQ */}
      <section className="bg-[#F5F3EC] py-20 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <span className="section-label">FAQ</span>
            <h2 className="heading-lg mt-2">Common Questions</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.question} className="group dv-card p-5">
                <summary className="cursor-pointer select-none flex items-center justify-between gap-4 font-bold text-sm text-[#0F1B2D]">
                  <span>{f.question}</span>
                  <span className="text-[#3D7A5C] text-lg group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-3 text-sm text-gray-600 leading-relaxed">{f.answer}</p>
                <p className="mt-2 text-[11px] text-gray-500">Related service: {f.service}</p>
              </details>
            ))}
          </div>
          <p className="text-xs text-gray-500 text-center mt-6">
            General information only. Please consult us for advice specific to your circumstances.
          </p>
        </div>
      </section>

      {/* 10 — CTA */}
      <section className="bg-white py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="rounded-3xl overflow-hidden bg-[#0F1B2D] p-10 sm:p-14 relative">
            <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-white/5 -translate-y-1/3 translate-x-1/3" />
            <div className="relative z-10 grid lg:grid-cols-2 gap-10 items-center">
              <div className="space-y-5">
                <span className="section-label !text-green-400 before:!bg-green-400">Get in Touch</span>
                <h2 className="heading-lg !text-white">Have Questions? Let&apos;s Talk.</h2>
                <p className="text-slate-300 text-sm leading-relaxed max-w-md">
                  Whether it is a tax notice, GST reconciliation, or setting up a company, send us your query and we will guide you on the next step.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Link href="/contact" className="btn-green">Book a Consultation <ArrowRight className="h-4 w-4" /></Link>
                  <a href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`} className="btn-outline !border-white/30 !text-white hover:!bg-white/10">
                    <Phone className="h-4 w-4" /> Call Now
                  </a>
                </div>
              </div>
              <div className="space-y-4 text-sm text-slate-300">
                <div className="flex items-start gap-3"><Phone className="h-4 w-4 text-green-400 mt-0.5" /><span>{DEEVARS_FIRM_INFO.phonePrimary} · {DEEVARS_FIRM_INFO.phoneLandline}</span></div>
                <div className="flex items-start gap-3"><Mail className="h-4 w-4 text-green-400 mt-0.5" /><span>{DEEVARS_FIRM_INFO.emailPrimary}</span></div>
                <div className="flex items-start gap-3"><MapPin className="h-4 w-4 text-green-400 mt-0.5" /><span>{DEEVARS_FIRM_INFO.registeredOffice}</span></div>
                <div className="flex items-start gap-3"><Clock className="h-4 w-4 text-green-400 mt-0.5" /><span>{DEEVARS_FIRM_INFO.workingHours}</span></div>
              </div>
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
