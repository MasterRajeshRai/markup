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
import { PracticePrinciplesShowcase } from '@/components/practice-principles-showcase';
import { HomeBlogSection } from '@/components/home-blog-section';

export const dynamic = 'force-dynamic';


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

      {/* 6 — OUR PRACTICE PRINCIPLES (WHY DEEPESH VARSHNEY & CO.) */}
      <section className="relative py-16 sm:py-20 lg:py-24 px-4 sm:px-6 bg-gradient-to-b from-[#FFFFFF] via-[#F8F9FE] to-[#FFFFFF] dark:from-[#0d0e11] dark:via-[#15171c] dark:to-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden select-none">
        <PracticePrinciplesShowcase />
      </section>

      {/* 7 — PRACTICE INSIGHTS & STATUTORY BLOG SHOWCASE */}
      <section className="relative py-16 sm:py-20 lg:py-24 px-4 sm:px-6 bg-gradient-to-b from-[#FFFFFF] via-[#F8F9FE] to-[#FFFFFF] dark:from-[#0d0e11] dark:via-[#15171c] dark:to-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden select-none">
        <HomeBlogSection articles={articles} />
      </section>

      {/* 8 — FAQ */}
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

      {/* 9 — CLOSING CONTACT BANNER WITH REAL LEADERSHIP PHOTO (FULL WIDTH) */}
      <section className="relative w-full bg-gradient-to-r from-[#001f52] via-[#00296b] to-[#003f88] py-16 sm:py-20 lg:py-24 text-white overflow-hidden border-t border-[#00296b]/20 dark:border-white/10">
        {/* Soft Ambient Theme Fluid Gradients */}
        <div className="absolute top-0 right-1/4 w-[40rem] h-[40rem] rounded-full bg-gradient-to-br from-[#003f88]/20 via-[#4cc9f0]/10 to-transparent blur-3xl pointer-events-none" aria-hidden="true" />
        <div className="absolute bottom-0 left-10 w-[30rem] h-[30rem] rounded-full bg-gradient-to-tr from-[#001f52]/40 via-white/5 to-transparent blur-2xl pointer-events-none" aria-hidden="true" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-14 items-center">
          <div className="space-y-6">
            <span className="section-label !text-[#4cc9f0] before:!bg-gradient-to-r before:!from-[#4cc9f0] before:!to-[#003f88]">Connect With Our Partners</span>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold !text-white leading-[1.18] font-display tracking-tight">
              Need Professional Financial or Corporate Consultation?
            </h2>
            <p className="text-blue-100/90 text-sm sm:text-base leading-relaxed max-w-xl font-normal">
              Reach out directly to CA Deepesh Varshney and CS Kavita Parmar for seasoned counsel on statutory audit standards, direct tax scrutiny defense, GST reconciliation, or company secretarial governance.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link href="/contact" className="inline-flex items-center gap-2 bg-white text-[#00296b] hover:bg-blue-50 text-xs sm:text-[13px] py-3.5 px-7 rounded-xl font-bold transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 shrink-0">
                Book a Consultation <ArrowRight className="h-4 w-4" />
              </Link>
              <a href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`} className="btn-outline !border-white/40 !text-white !bg-white/5 hover:!bg-white/15 !text-xs sm:!text-[13px] !py-3.5 !px-6 font-semibold flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#4cc9f0]" /> Call Partner
              </a>
            </div>

            <div className="pt-5 border-t border-white/15 grid sm:grid-cols-2 gap-3 text-xs sm:text-[13px] text-blue-100/90">
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#4cc9f0] shrink-0" />
                <span>{DEEVARS_FIRM_INFO.phonePrimary} · {DEEVARS_FIRM_INFO.phoneLandline}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#4cc9f0] shrink-0" />
                <span>{DEEVARS_FIRM_INFO.emailPrimary}</span>
              </div>
              <div className="flex items-start gap-2.5 sm:col-span-2">
                <MapPin className="h-4 w-4 text-[#4cc9f0] shrink-0 mt-0.5" />
                <span>{DEEVARS_FIRM_INFO.registeredOffice}</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/3] sm:aspect-[16/11] rounded-3xl overflow-hidden shadow-2xl border-4 border-white/20 bg-[#001f52]">
              <Image
                src="/team/team-group.jpg"
                alt="Partners at Deepesh Varshney & Co."
                fill
                priority
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#001f52]/70 via-transparent to-transparent pointer-events-none" />

              {/* Floating verified partner stewardship pill */}
              <div className="absolute bottom-4 left-4 right-4 p-3.5 rounded-2xl bg-[#001f52]/80 backdrop-blur-md border border-white/20 flex items-center justify-between text-white text-xs">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#4cc9f0]" />
                  <span className="font-bold text-white text-xs">Direct Partner Involvement</span>
                </div>
                <span className="text-[11px] font-medium text-blue-200">ICAI &amp; ICSI Registered</span>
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
