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
import { ComplianceCalendarShowcase } from '@/components/compliance-calendar-showcase';
import { getUpcomingDueDates } from '@/lib/compliance-calendar';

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

  return (
    <div className="overflow-x-hidden bg-[#F8F9FE] dark:bg-[#0d0e11] text-[#00296b] dark:text-[#f1f0fb] transition-colors duration-300">

      {/* 1 — COMPACT HERO SLIDER (ANIMATED AURORA GRADIENT & REAL RELEVANT IMAGES) */}
      <HeroSlider />

      {/* 2 — HIGHLIGHTED LEADERSHIP DUO (CA DEEPESH VARSHNEY & CS KAVITA PARMAR) */}
      <section className="relative py-12 sm:py-14 lg:py-16 px-4 sm:px-6 bg-gradient-to-b from-[#F0F5FA] via-[#FFFFFF] to-[#F2F7FC] dark:from-[#0d0e11] dark:via-[#15171c] dark:to-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden">
        {/* Soft Ambient Theme Fluid Gradients (#00296b & #00509d) */}
        <div className="absolute -top-32 -right-32 w-[36rem] h-[36rem] rounded-full bg-gradient-to-br from-[#003f88]/8 via-[#00509d]/6 to-transparent blur-3xl pointer-events-none" aria-hidden="true" />
        <div className="absolute -bottom-32 -left-32 w-[36rem] h-[36rem] rounded-full bg-gradient-to-tr from-[#00296b]/6 via-[#00509d]/10 to-transparent blur-3xl pointer-events-none" aria-hidden="true" />

        <div className="relative max-w-7xl mx-auto">
          <ExecutiveLeadershipShowcase />
        </div>
      </section>

      {/* 3 — WHO WE SERVE */}
      <section className="relative py-12 sm:py-14 lg:py-16 px-4 sm:px-6 bg-white dark:bg-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-x-clip">
        <WhoWeServeShowcase />
      </section>

      {/* 4 — CORE SERVICES SHOWCASE (END-TO-END CA & CORPORATE SERVICES) */}
      <section className="relative py-12 sm:py-14 lg:py-16 px-4 sm:px-6 bg-gradient-to-b from-[#F0F5FA] via-[#FFFFFF] to-[#F2F7FC] dark:from-[#0d0e11] dark:via-[#15171c] dark:to-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden">
        <CoreServicesShowcase />
      </section>


      {/* 5 — OUR APPROACH */}
      <section className="bg-white dark:bg-[#0d0e11] py-14 sm:py-16 px-4 sm:px-6 border-y border-[#00296b]/10 dark:border-white/10 overflow-x-clip">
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
                  <CheckCircle2 className="h-4 w-4 text-[#003f88] dark:text-blue-200 shrink-0 mt-0.5" />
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

      {/* 5b — COMPLIANCE CALENDAR (UPCOMING STATUTORY DUE DATES) */}
      <section id="compliance-calendar" className="relative py-16 sm:py-20 lg:py-24 px-4 sm:px-6 bg-white dark:bg-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden scroll-mt-24">
        <div className="absolute -top-40 right-0 w-[36rem] h-[36rem] rounded-full bg-[#00509d]/[0.06] blur-3xl pointer-events-none" aria-hidden="true" />
        <ComplianceCalendarShowcase items={getUpcomingDueDates(new Date(), 12)} />
      </section>

      {/* 6 — OUR PRACTICE PRINCIPLES (WHY DEEPESH VARSHNEY & CO.) */}
      <section className="relative py-14 sm:py-20 lg:py-24 px-4 sm:px-6 bg-[#F6F8FC] dark:bg-[#0d0e11] border-y border-[#00296b]/10 dark:border-white/10 transition-colors duration-300 overflow-x-clip">
        <PracticePrinciplesShowcase />
      </section>

      {/* 7 — PRACTICE INSIGHTS & STATUTORY BLOG SHOWCASE */}
      <section className="relative py-16 sm:py-20 lg:py-24 px-4 sm:px-6 bg-gradient-to-b from-[#FFFFFF] via-[#F8F9FE] to-[#FFFFFF] dark:from-[#0d0e11] dark:via-[#15171c] dark:to-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden select-none">
        <HomeBlogSection articles={articles} />
      </section>

      {/* 9 — CLOSING CONSULTATION BANNER (FULL WIDTH, IMAGE-FREE) */}
      <section className="relative w-full overflow-hidden bg-[#040e23] text-white border-t border-[#00296b]/20 dark:border-white/10">
        {/* Layered theme gradient canvas */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#00509d_0%,#003f88_22%,#00296b_45%,#051129_75%,#040e23_100%)] opacity-95" aria-hidden="true" />
        {/* Fine grid texture */}
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          }}
          aria-hidden="true"
        />
        {/* Concentric rings */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] sm:w-[820px] sm:h-[820px] rounded-full border border-white/[0.06] pointer-events-none" aria-hidden="true" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[440px] h-[440px] sm:w-[580px] sm:h-[580px] rounded-full border border-white/[0.08] pointer-events-none" aria-hidden="true" />
        {/* Soft glows */}
        <div className="absolute -bottom-40 -left-32 w-[32rem] h-[32rem] rounded-full bg-[#00509d]/25 blur-3xl pointer-events-none" aria-hidden="true" />
        <div className="absolute -top-40 -right-32 w-[32rem] h-[32rem] rounded-full bg-[#003f88]/30 blur-3xl pointer-events-none" aria-hidden="true" />
        {/* Top hairline accent */}
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" aria-hidden="true" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 lg:py-28 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] backdrop-blur-sm px-4 py-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-blue-100">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-white/70 animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
            </span>
            Connect With Our Partners
          </span>

          <h2 className="mt-6 text-[26px] sm:text-[34px] lg:text-[40px] font-medium !text-white leading-[1.22] font-display tracking-[-0.018em]">
            Need Professional Financial
            <br className="hidden sm:block" />{' '}
            <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-white via-blue-100 to-blue-200 bg-clip-text text-transparent pr-1">
              or Corporate Consultation?
            </em>
          </h2>

          <p className="mt-6 mx-auto max-w-2xl text-blue-100/85 text-sm sm:text-lg leading-relaxed">
            Reach out directly to CA Deepesh Varshney and CS Kavita Parmar for seasoned counsel on statutory audit standards, direct tax scrutiny defense, GST reconciliation, or company secretarial governance.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/contact"
              style={{ backgroundColor: '#ffffff', color: '#00296b' }}
              className="group inline-flex items-center gap-2.5 text-sm py-4 px-8 rounded-xl font-bold transition-all shadow-[0_10px_40px_-10px_rgba(255,255,255,0.45)] hover:shadow-[0_14px_50px_-8px_rgba(255,255,255,0.6)] hover:-translate-y-0.5"
            >
              <span>Book a Consultation</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/about"
              className="group inline-flex items-center gap-2 text-sm py-4 px-7 rounded-xl font-semibold text-white border border-white/25 bg-white/[0.04] hover:bg-white/10 hover:border-white/40 backdrop-blur-sm transition-all"
            >
              <span>About Our Firm</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-10 sm:mt-16 flex overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 gap-3 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 sm:gap-px sm:rounded-2xl sm:overflow-hidden sm:border sm:border-white/10 sm:bg-white/10 text-left">
            {[
                { icon: Users, title: 'Partner-Led Engagements', text: 'Every matter is handled directly by CA & CS partners.' },
                { icon: ShieldCheck, title: 'ICAI & ICSI Registered', text: 'Advice grounded in professional standards & compliance.' },
                { icon: Award, title: 'Confidential Counsel', text: 'Your financial and corporate matters stay strictly private.' },
              ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="snap-start shrink-0 w-[82%] max-w-[300px] sm:w-auto sm:max-w-none rounded-2xl sm:rounded-none border border-white/12 sm:border-0 bg-[#051129]/75 backdrop-blur-sm p-5 sm:p-6 flex gap-3.5 sm:gap-4 items-start hover:bg-[#00296b]/60 transition-colors">
                <div className="shrink-0 h-10 w-10 rounded-xl bg-gradient-to-br from-[#00509d] to-[#00296b] border border-white/15 flex items-center justify-center shadow-lg">
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white">{title}</p>
                  <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-blue-100/70">{text}</p>
                </div>
              </div>
            ))}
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
