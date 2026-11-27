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
import { cmsClient, DEEVARS_FIRM_INFO, FALLBACK_SERVICES, FALLBACK_ARTICLES } from '@/lib/cms-client';
import { HeroSlider } from '@/components/hero-slider';
import { ExecutiveLeadershipShowcase } from '@/components/executive-leadership-showcase';
import { WhoWeServeShowcase } from '@/components/who-we-serve-showcase';
import { CoreServicesShowcase } from '@/components/core-services-showcase';
import { HomeBlogSection } from '@/components/home-blog-section';

export const dynamic = 'force-dynamic';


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


/* ─── HomePage ─── */
export default async function HomePage() {
  let articles: any[] = [];
  try {
    articles = await cmsClient.getArticles();
  } catch {
    articles = FALLBACK_ARTICLES;
  }
  if (!articles || articles.length === 0) {
    articles = FALLBACK_ARTICLES;
  }

  // FAQs come from the existing service catalogue
  const faqs = FALLBACK_SERVICES.slice(0, 4).map((s) => ({ ...s.faqs[0], service: s.title }));

  return (
    <div className="overflow-x-hidden bg-[#F8F9FE] dark:bg-[#0d0e11] text-[#00296b] dark:text-[#f1f0fb] transition-colors duration-300">

      {/* 1 — COMPACT HERO SLIDER (ANIMATED AURORA GRADIENT & REAL RELEVANT IMAGES) */}
      <HeroSlider />

      {/* 2 — HIGHLIGHTED LEADERSHIP DUO (CA DEEPESH VARSHNEY & CS KAVITA PARMAR) */}
      <section className="relative py-8 sm:py-10 lg:py-12 px-4 sm:px-6 bg-gradient-to-b from-[#F0F5FA] via-[#FFFFFF] to-[#F2F7FC] dark:from-[#0d0e11] dark:via-[#15171c] dark:to-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden select-none">
        {/* Soft Ambient Theme Fluid Gradients (#00296b & #4cc9f0) */}
        <div className="absolute -top-32 -right-32 w-[36rem] h-[36rem] rounded-full bg-gradient-to-br from-[#003f88]/8 via-[#4cc9f0]/6 to-transparent blur-3xl pointer-events-none" aria-hidden="true" />
        <div className="absolute -bottom-32 -left-32 w-[36rem] h-[36rem] rounded-full bg-gradient-to-tr from-[#00296b]/6 via-[#00509d]/10 to-transparent blur-3xl pointer-events-none" aria-hidden="true" />

        <div className="relative max-w-7xl mx-auto">
          <ExecutiveLeadershipShowcase />
        </div>
      </section>

      {/* 3 — WHO WE SERVE */}
      <section className="relative py-14 sm:py-16 lg:py-20 px-4 sm:px-6 bg-gradient-to-b from-[#FFFFFF] via-[#F8F9FE] to-[#FFFFFF] dark:from-[#0d0e11] dark:via-[#15171c] dark:to-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden select-none">
        <WhoWeServeShowcase />
      </section>

      {/* 4 — CORE SERVICES SHOWCASE (END-TO-END CA & CORPORATE SERVICES) */}
      <section className="relative py-16 sm:py-20 lg:py-24 px-4 sm:px-6 bg-gradient-to-b from-[#F0F5FA] via-[#FFFFFF] to-[#F2F7FC] dark:from-[#0d0e11] dark:via-[#15171c] dark:to-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden select-none">
        <CoreServicesShowcase />
      </section>


      {/* 5 — OUR APPROACH */}
      <section className="bg-white dark:bg-[#0d0e11] py-16 px-4 sm:px-6 border-y border-[#00296b]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-4 border-white dark:border-[#1a1d24] bg-[#E8EFF7]/40 dark:bg-[#15171c]">
              <Image
                src="/team/team-group.jpg"
                alt="Deepesh Varshney & Co. Partners and Professionals"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-4 -right-4 glass-pill p-4 rounded-xl shadow-lg max-w-xs animate-float-subtle hidden sm:block border border-[#00296b]/10 dark:border-white/10">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-[#00296b] to-[#003f88] flex items-center justify-center text-white shrink-0 shadow-md">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#00296b]">Institutional Rigor</p>
                  <p className="text-[10px] text-gray-500">Strict adherence to ICAI standards &amp; client privacy</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <span className="section-label">Our Philosophy</span>
              <h2 className="heading-lg mt-1 font-display text-[#00296b] dark:text-white">Compliance &amp; Strategic Insight in Perfect Balance</h2>
            </div>
            <p className="text-gray-600 dark:text-slate-300 leading-relaxed text-xs sm:text-sm">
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
                  <CheckCircle2 className="h-4 w-4 text-[#003f88] dark:text-[#4cc9f0] shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-gray-700 dark:text-slate-200 font-medium">{item}</span>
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

      {/* 6 — ENGAGEMENT PROCESS */}
      <section className="bg-[#F8F9FE] dark:bg-[#0d0e11] py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="section-label">Engagement Workflow</span>
            <h2 className="heading-lg mt-1 font-display text-[#00296b] dark:text-white">How We Get Things Done</h2>
            <p className="text-gray-600 dark:text-slate-300 text-xs sm:text-sm mt-2">
              A transparent, dependable client workflow—from initial assessment to execution and ongoing support.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {PROCESS_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.step} className="dv-card p-6 rounded-2xl relative group hover:border-[#003f88]/40 transition-all">
                  <div className="absolute top-5 right-6 text-4xl font-black text-blue-200/50 group-hover:text-[#003f88]/20 transition-colors select-none font-display">
                    {step.step}
                  </div>
                  <div className="h-10 w-10 rounded-xl bg-[#E8EFF7] border border-[#00296b]/10 dark:border-white/10 flex items-center justify-center text-[#00296b] mb-4 group-hover:scale-105 transition-transform">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-base text-[#00296b] dark:text-white mb-1.5 font-display">{step.title}</h3>
                  <p className="text-xs text-gray-600 dark:text-slate-300 leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7 — WHY DEEVARS (NAVY BRAND LUXURY STRIP) */}
      <section className="bg-gradient-to-r from-[#001f52] via-[#00296b] to-[#003f88] py-16 px-4 sm:px-6 relative overflow-hidden text-white">
        <div className="max-w-7xl mx-auto relative z-10 space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <span className="section-label !text-[#4cc9f0] before:!bg-gradient-to-r before:!from-[#4cc9f0] before:!to-[#003f88]">Why Deepesh Varshney &amp; Co.</span>
            <h2 className="heading-lg mt-1 !text-white font-display">Our Practice Principles</h2>
            <p className="text-slate-300 text-xs sm:text-sm mt-2">
              Founded on confidentiality, statutory precision, and direct partner access.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHY_DEEVARS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="p-6 rounded-2xl border border-white/10 bg-white/5 hover:border-[#003f88]/60 hover:bg-white/[0.08] transition-all">
                  <div className="h-10 w-10 rounded-xl bg-[#003f88]/25 border border-[#003f88]/40 flex items-center justify-center text-[#4cc9f0] mb-3">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-sm text-white mb-1.5 font-display">{item.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8 — PRACTICE INSIGHTS & STATUTORY BLOG SHOWCASE */}
      <section className="relative py-16 sm:py-20 lg:py-24 px-4 sm:px-6 bg-gradient-to-b from-[#FFFFFF] via-[#F8F9FE] to-[#FFFFFF] dark:from-[#0d0e11] dark:via-[#15171c] dark:to-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden select-none">
        <HomeBlogSection articles={articles} />
      </section>

      {/* 9 — FAQ */}
      <section className="bg-[#F8F9FE] dark:bg-[#0d0e11] py-16 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <span className="section-label">Clarifications</span>
            <h2 className="heading-lg mt-1 font-display text-[#00296b] dark:text-white">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.question} className="group dv-card rounded-2xl p-4 sm:p-5 hover:border-[#003f88]/40 transition-colors">
                <summary className="cursor-pointer select-none flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-[#00296b] dark:text-white">
                  <span>{f.question}</span>
                  <span className="text-[#003f88] dark:text-[#4cc9f0] text-lg group-open:rotate-45 transition-transform font-bold">+</span>
                </summary>
                <p className="mt-2.5 text-xs sm:text-sm text-gray-600 dark:text-slate-300 leading-relaxed border-t border-blue-50 dark:border-white/10 pt-2.5">{f.answer}</p>
                <p className="mt-1.5 text-[11px] text-[#00296b] dark:text-[#4cc9f0] font-bold">Related to: {f.service}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 10 — CLOSING CONTACT BANNER WITH REAL LEADERSHIP PHOTO */}
      <section className="bg-white dark:bg-[#0d0e11] py-16 px-4 sm:px-6 border-t border-[#00296b]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="rounded-3xl overflow-hidden bg-gradient-to-r from-[#001f52] via-[#00296b] to-[#003f88] grid lg:grid-cols-[1.1fr_0.9fr] shadow-2xl relative text-white">
            <div className="p-8 sm:p-12 space-y-5 relative z-10 flex flex-col justify-center">
              <span className="section-label !text-[#4cc9f0] before:!bg-gradient-to-r before:!from-[#4cc9f0] before:!to-[#003f88]">Connect With Our Partners</span>
              <h2 className="heading-lg !text-white leading-tight font-display">
                Need Professional Financial or Corporate Consultation?
              </h2>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-md">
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
              <div className="pt-3 space-y-2 text-xs text-slate-300 border-t border-white/10">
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
              <div className="absolute inset-0 bg-gradient-to-r from-[#00296b] via-[#00296b]/40 to-transparent lg:block hidden" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#00296b] via-transparent to-transparent lg:hidden block" />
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
