import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  Check,
  Calendar,
  ArrowRight,
  ArrowUpRight,
  Phone,
  Mail,
  Users2,
  Clock,
  HelpCircle,
  ShieldCheck,
  Info,
} from 'lucide-react';
import { cmsClient, DEEVARS_FIRM_INFO } from '@/lib/cms-client';
import { getServiceImage } from '@/lib/service-images';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { FaqAccordion } from '@/components/faq-accordion';
import { ServiceAnimatedVisual } from '@/components/service-animated-visual';
import { ServiceAnchorNav } from '@/components/service-anchor-nav';
import { DeliverableMiniVisual } from '@/components/deliverable-mini-visual';
import { ServiceProcessTimeline } from '@/components/service-process-timeline';
import { RelatedServicesCarousel } from '@/components/related-services-carousel';

export const dynamic = 'force-dynamic';

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await cmsClient.getService(slug);
  if (!service) {
    return { title: 'Service Not Found' };
  }
  const image = getServiceImage(service.slug);
  const url = `https://deevars.com/services/${service.slug}`;

  return {
    title: service.seo?.title || `${service.title} | Deevars Chartered Accountants`,
    description: service.seo?.description || service.shortDescription,
    keywords: service.seo?.keywords || [service.title, 'CA firm Delhi', 'Deevars'],
    alternates: { canonical: url },
    openGraph: {
      title: `${service.title} | Deevars Chartered Accountants`,
      description: service.shortDescription,
      url,
      type: 'website',
      images: image ? [{ url: `https://deevars.com${image}`, width: 1200, height: 896 }] : undefined,
    },
  };
}

const NAV = [
  { id: 'overview', label: 'Overview' },
  { id: 'deliverables', label: 'What We Do' },
  { id: 'process', label: 'How We Work' },
  { id: 'deadlines', label: 'Key Dates' },
  { id: 'faq', label: 'FAQ' },
];

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = await cmsClient.getService(slug);
  if (!service) notFound();

  const allServices = await cmsClient.getServices();
  const related = allServices.filter((s) => s.slug !== service.slug);
  const image = getServiceImage(service.slug);

  const enquiryHref = `/contact?service=${encodeURIComponent(service.title)}`;
  const tel = `tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`;

  const hasNotes = !!service.complianceNotes?.length;
  const hasFaqs = !!service.faqs?.length;
  const nav = NAV.filter((n) =>
    n.id === 'deadlines' ? hasNotes : n.id === 'faq' ? hasFaqs : true
  );

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    serviceType: service.category,
    provider: {
      '@type': 'AccountingService',
      name: DEEVARS_FIRM_INFO.fullName,
      url: 'https://deevars.com',
      telephone: DEEVARS_FIRM_INFO.phonePrimary,
      address: {
        '@type': 'PostalAddress',
        streetAddress: '74, Street No.54, H-2, Block E-3, Badarpur',
        addressLocality: 'New Delhi',
        postalCode: '110044',
        addressCountry: 'IN',
      },
    },
    description: service.shortDescription,
    areaServed: 'IN',
  };

  return (
    <div className="bg-white dark:bg-[#0d0e11] text-[#00296b] dark:text-[#f1f0fb] pb-20 md:pb-0 transition-colors duration-300">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />

      {/* ───────── HERO ───────── */}
      <section className="relative bg-[#F6F8FC] dark:bg-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden">
        <div
          className="absolute -top-32 right-0 w-[34rem] h-[34rem] rounded-full bg-[#00509d]/[0.06] blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
          <Breadcrumbs
            tone="light"
            items={[{ label: 'Services', url: '/services' }, { label: service.title }]}
          />

          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-4 pb-14 lg:pb-20">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00296b]/[0.06] dark:bg-white/[0.06] border border-[#00296b]/12 dark:border-white/12 text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#00296b] dark:text-slate-200">
                <span>{service.category}</span>
              </div>

              <h1 className="text-[26px] sm:text-[32px] lg:text-[38px] xl:text-[42px] font-semibold tracking-[-0.018em] leading-[1.22] text-[#00296b] dark:text-white font-display">
                {service.title}
              </h1>

              <p className="text-sm sm:text-base lg:text-[17px] text-gray-600 dark:text-slate-300 leading-relaxed max-w-xl">
                {service.shortDescription}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={enquiryHref}
                  className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#00296b] hover:bg-[#003f88] dark:bg-white dark:hover:bg-blue-50 text-white dark:text-[#00296b] text-xs sm:text-sm font-bold shadow-md hover:-translate-y-0.5 transition-all"
                >
                  <span>Book a Consultation</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <a
                  href={tel}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-[#00296b]/20 dark:border-white/20 hover:border-[#00296b] dark:hover:border-white text-[#00296b] dark:text-white text-xs sm:text-sm font-bold transition-colors"
                >
                  <Phone className="h-4 w-4" />
                  <span>{DEEVARS_FIRM_INFO.phonePrimary}</span>
                </a>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 pt-3 border-t border-[#00296b]/10 dark:border-white/10 text-xs text-gray-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#003f88] dark:text-slate-300" />
                  Guided by ICAI Code of Ethics
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[#003f88] dark:text-slate-300" />
                  {DEEVARS_FIRM_INFO.workingHours}
                </span>
              </div>
            </div>

            {/* Right Bespoke Animated Service Visual */}
            <div className="lg:col-span-6">
              <div className="relative aspect-[480/340] w-full rounded-3xl overflow-hidden border border-[#00296b]/12 dark:border-white/12 bg-[#f3f7fd] dark:bg-[#040e23] shadow-[0_28px_70px_-28px_rgba(0,41,107,0.28)] dark:shadow-[0_28px_70px_-28px_rgba(0,0,0,0.65)]">
                <ServiceAnimatedVisual slug={service.slug} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── STICKY ANCHOR NAV (SCROLL-SPY + READING PROGRESS) ───────── */}
      <ServiceAnchorNav items={nav} enquiryHref={enquiryHref} />

      {/* ───────── OVERVIEW + AUDIENCE ───────── */}
      <section
        id="overview"
        className="bg-white dark:bg-[#0d0e11] py-16 lg:py-24 px-4 sm:px-6 border-b border-[#00296b]/10 dark:border-white/10 scroll-mt-32"
      >
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Editorial Overview */}
          <div className="lg:col-span-7 flex flex-col gap-7">
            <div className="space-y-4">
              <span className="section-label">Overview</span>
              <h2 className="text-[24px] sm:text-[29px] lg:text-[34px] font-semibold tracking-[-0.018em] leading-[1.24] text-[#00296b] dark:text-white font-display">
                About this service
              </h2>
              <p className="text-gray-600 dark:text-slate-300 leading-[1.75] text-[15px] sm:text-[17px] max-w-[62ch]">
                {service.fullDescription}
              </p>
            </div>

            {/* Clean Hairline Engagement Facts (Real Data Only) */}
            <div className="grid grid-cols-3 gap-4 sm:gap-6 py-6 border-y border-[#00296b]/10 dark:border-white/10 max-w-xl">
              <div>
                <p className="text-2xl sm:text-3xl font-bold font-display text-[#00296b] dark:text-white tabular-nums">
                  {String(service.keyDeliverables.length).padStart(2, '0')}
                </p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-slate-400">
                  Deliverables
                </p>
              </div>
              <div className="border-l border-[#00296b]/10 dark:border-white/10 pl-4 sm:pl-6">
                <p className="text-2xl sm:text-3xl font-bold font-display text-[#00296b] dark:text-white tabular-nums">
                  {String(service.processSteps.length).padStart(2, '0')}
                </p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-slate-400">
                  Process Steps
                </p>
              </div>
              <div className="border-l border-[#00296b]/10 dark:border-white/10 pl-4 sm:pl-6">
                <p className="text-2xl sm:text-3xl font-bold font-display text-[#00296b] dark:text-white tabular-nums">
                  {String(service.targetAudience.length).padStart(2, '0')}
                </p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-slate-400">
                  Client Profiles
                </p>
              </div>
            </div>

            <div>
              <Link
                href={enquiryHref}
                className="group inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#00296b]/[0.05] hover:bg-[#00296b] dark:bg-white/[0.06] dark:hover:bg-white border border-[#00296b]/15 dark:border-white/15 text-[#00296b] hover:text-white dark:text-white dark:hover:text-[#00296b] text-xs sm:text-sm font-bold transition-all"
              >
                <span>Discuss your requirement</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* Right Refined "Who this is for" Card */}
          <aside className="lg:col-span-5 relative overflow-hidden rounded-3xl bg-[#F6F8FC] dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 shadow-[0_18px_45px_-28px_rgba(0,41,107,0.18)]">
            {/* Crisp Top Accent Bar */}
            <div
              className="h-1 w-full bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-200 dark:to-transparent"
              aria-hidden="true"
            />

            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between gap-3 pb-5 border-b border-[#00296b]/10 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <span className="h-10 w-10 rounded-xl bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] flex items-center justify-center shrink-0 shadow-xs">
                    <Users2 className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-bold text-lg text-[#00296b] dark:text-white font-display leading-tight">
                      Who this is for
                    </h3>
                    <p className="text-[11px] font-medium text-gray-500 dark:text-slate-400">
                      Tailored engagement segments
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-white dark:bg-white/10 border border-[#00296b]/10 dark:border-white/10 text-[10px] font-bold uppercase tracking-[0.12em] text-[#003f88] dark:text-slate-200 tabular-nums shrink-0">
                  {String(service.targetAudience.length).padStart(2, '0')}
                </span>
              </div>

              <ul className="divide-y divide-[#00296b]/10 dark:divide-white/10">
                {service.targetAudience.map((a, i) => (
                  <li
                    key={i}
                    className="group py-4 flex items-start gap-4 text-sm text-gray-700 dark:text-slate-200"
                  >
                    <span className="shrink-0 mt-0.5 text-[11px] font-bold tracking-[0.14em] text-[#00509d] dark:text-slate-400 tabular-nums w-5">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="flex-1 leading-snug font-medium">
                      {a}
                    </span>
                    <Check className="h-4 w-4 text-[#003f88]/70 dark:text-slate-400 shrink-0 mt-0.5 stroke-[2.2]" />
                  </li>
                ))}
              </ul>

              <div className="pt-4 mt-2 border-t border-[#00296b]/10 dark:border-white/10 flex items-center justify-between">
                <span className="text-[11px] text-gray-500 dark:text-slate-400">
                  Not sure which applies?
                </span>
                <Link
                  href={enquiryHref}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#00296b] dark:text-white hover:text-[#00509d] dark:hover:text-blue-200 transition-colors group"
                >
                  <span>Ask our team</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* ───────── DELIVERABLES ───────── */}
      <section
        id="deliverables"
        className="bg-[#F6F8FC] dark:bg-[#111318] py-16 lg:py-24 px-4 sm:px-6 border-b border-[#00296b]/10 dark:border-white/10 scroll-mt-32"
      >
        <div className="max-w-7xl mx-auto">
          {/* Split Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10 sm:mb-12">
            <div className="max-w-2xl space-y-2.5">
              <span className="section-label">Scope of Assistance</span>
              <h2 className="text-[24px] sm:text-[29px] lg:text-[34px] font-semibold tracking-[-0.018em] leading-[1.24] text-[#00296b] dark:text-white font-display">
                What we do for you
              </h2>
            </div>

            <div className="flex flex-col items-start md:items-end gap-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-white/[0.06] border border-[#00296b]/12 dark:border-white/12 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#003f88] dark:text-slate-200 tabular-nums">
                <span className="h-1.5 w-1.5 rounded-full bg-[#00296b] dark:bg-white" />
                {String(service.keyDeliverables.length).padStart(2, '0')} Core Deliverables
              </span>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 md:text-right max-w-sm">
                Structured, partner-reviewed execution across every filing and representation stage.
              </p>
            </div>
          </div>

          {/* Elevated Deliverable Cards with Transparent Animated Mini SVGs */}
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6 items-stretch">
            {service.keyDeliverables.map((d, i) => (
              <li
                key={i}
                className="group relative overflow-hidden rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 hover:border-[#003f88]/35 dark:hover:border-white/25 p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-[0_10px_30px_-22px_rgba(0,41,107,0.18)] hover:shadow-[0_22px_45px_-24px_rgba(0,41,107,0.28)] hover:-translate-y-1 transition-all duration-300"
              >
                {/* Animated top accent rule on hover */}
                <span
                  className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-0 group-hover:w-full bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-200 dark:to-transparent transition-all duration-500"
                  aria-hidden="true"
                />

                {/* Left transparent animated visual + Right index & copy */}
                <div className="flex items-start gap-4 sm:gap-5">
                  <DeliverableMiniVisual index={i} className="h-14 w-14 sm:h-16 sm:w-16 mt-0.5" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <span className="inline-block text-[11px] font-bold tracking-[0.16em] text-[#00509d] dark:text-slate-400 tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <p className="text-[14.5px] sm:text-[15.5px] font-semibold text-[#00296b] dark:text-white leading-snug">
                      {d}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#00296b]/8 dark:border-white/10 flex items-center justify-between text-[11px] font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-gray-500 dark:text-slate-400">
                    <Check className="h-3.5 w-3.5 text-[#003f88] dark:text-slate-300 stroke-[2.5]" />
                    <span>Included in scope</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-gray-300 dark:text-slate-600 group-hover:text-[#00296b] dark:group-hover:text-white group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all" />
                </div>
              </li>
            ))}
          </ul>

          {/* Clean Bottom Prompt */}
          <div className="mt-9 pt-6 border-t border-[#00296b]/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">
              Every engagement is scoped cleanly to your entity structure and compliance calendar.
            </p>
            <Link
              href={enquiryHref}
              className="shrink-0 inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#00296b] dark:text-white hover:text-[#00509d] dark:hover:text-blue-200 transition-colors group"
            >
              <span>Request custom scope</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ───────── PROCESS (CLEAN MINIMAL TIMELINE) ───────── */}
      <section
        id="process"
        className="bg-white dark:bg-[#0d0e11] py-16 lg:py-24 px-4 sm:px-6 border-b border-[#00296b]/10 dark:border-white/10 scroll-mt-32"
      >
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-12 lg:mb-16 space-y-2.5">
            <span className="section-label">Our Process</span>
            <h2 className="text-[24px] sm:text-[29px] lg:text-[34px] font-semibold tracking-[-0.018em] leading-[1.24] text-[#00296b] dark:text-white font-display">
              How we work with you
            </h2>
          </div>

          <ServiceProcessTimeline steps={service.processSteps} />
        </div>
      </section>

      {/* ───────── KEY DATES & RULES ───────── */}
      {hasNotes && (
        <section
          id="deadlines"
          className="bg-[#F6F8FC] dark:bg-[#111318] py-16 lg:py-24 px-4 sm:px-6 border-b border-[#00296b]/10 dark:border-white/10 scroll-mt-32"
        >
          <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Intro & Live Calendar Shortcut */}
            <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-40">
              <div className="space-y-3">
                <span className="section-label">Compliance Considerations</span>
                <h2 className="text-[24px] sm:text-[29px] lg:text-[34px] font-semibold tracking-[-0.018em] leading-[1.24] text-[#00296b] dark:text-white font-display">
                  Key dates &amp; rules to keep in mind
                </h2>
                <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                  Core statutory deadlines and regulatory provisions that govern this engagement cycle.
                </p>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 p-5 space-y-4">
                <p className="flex items-start gap-2.5 text-xs text-gray-600 dark:text-slate-400 leading-relaxed">
                  <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#003f88] dark:text-slate-300" />
                  <span>
                    Dates and thresholds may change with Finance Acts and CBDT, CBIC, or MCA notifications. Confirm current applicability with us.
                  </span>
                </p>
                <div className="pt-3 border-t border-[#00296b]/10 dark:border-white/10">
                  <Link
                    href="/#compliance-calendar"
                    className="group inline-flex items-center gap-1.5 text-xs font-bold text-[#00296b] dark:text-white hover:text-[#00509d] dark:hover:text-blue-200 transition-colors"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    <span>View Live Compliance Calendar</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Structured Rule Cards */}
            <div className="lg:col-span-8 space-y-4">
              {service.complianceNotes.map((note, i) => {
                const colonIdx = note.indexOf(':');
                const hasPair = colonIdx > 0 && colonIdx < 60;
                const label = hasPair ? note.slice(0, colonIdx).trim() : null;
                const body = hasPair ? note.slice(colonIdx + 1).trim() : note;
                const isAdvanceTaxSchedule = /15% by June 15/i.test(note);

                return (
                  <article
                    key={i}
                    className="group relative overflow-hidden rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 hover:border-[#003f88]/35 dark:hover:border-white/25 p-6 sm:p-7 shadow-[0_10px_30px_-22px_rgba(0,41,107,0.16)] hover:shadow-[0_18px_40px_-24px_rgba(0,41,107,0.24)] transition-all duration-300"
                  >
                    {/* Subtle left accent reveal on hover */}
                    <span
                      className="pointer-events-none absolute left-0 top-5 bottom-5 w-[3px] rounded-r-full bg-[#00296b] dark:bg-white scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center"
                      aria-hidden="true"
                    />

                    <div className="flex items-start gap-4 sm:gap-5">
                      <span className="shrink-0 h-10 w-10 rounded-xl bg-[#00296b]/[0.06] dark:bg-white/[0.08] border border-[#00296b]/10 dark:border-white/10 flex items-center justify-center text-xs font-bold text-[#00296b] dark:text-white tabular-nums group-hover:bg-[#00296b] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-[#00296b] transition-colors">
                        {String(i + 1).padStart(2, '0')}
                      </span>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        {label && (
                          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#00509d] dark:text-slate-400">
                            {label}
                          </p>
                        )}
                        <p className="text-[15.5px] sm:text-base font-semibold text-[#00296b] dark:text-white leading-snug">
                          {body}
                        </p>

                        {/* Visual 4-Instalment Breakdown for Advance Tax */}
                        {isAdvanceTaxSchedule && (
                          <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {[
                              { q: 'Q1', date: 'Jun 15', pct: '15%', bar: 15 },
                              { q: 'Q2', date: 'Sep 15', pct: '45%', bar: 45 },
                              { q: 'Q3', date: 'Dec 15', pct: '75%', bar: 75 },
                              { q: 'Q4', date: 'Mar 15', pct: '100%', bar: 100 },
                            ].map((inst) => (
                              <div
                                key={inst.q}
                                className="rounded-xl bg-[#F6F8FC] dark:bg-white/[0.04] border border-[#00296b]/10 dark:border-white/10 p-3 space-y-2"
                              >
                                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#00509d] dark:text-slate-400">
                                  <span>{inst.q}</span>
                                  <span>{inst.date}</span>
                                </div>
                                <p className="text-lg font-bold font-display text-[#00296b] dark:text-white leading-none tabular-nums">
                                  {inst.pct}
                                </p>
                                <div className="h-1.5 w-full rounded-full bg-[#00296b]/10 dark:bg-white/10 overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-[#00296b] dark:bg-white"
                                    style={{ width: `${inst.bar}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ───────── FAQ ───────── */}
      {hasFaqs && (
        <section
          id="faq"
          className="bg-white dark:bg-[#0d0e11] py-16 lg:py-24 px-4 sm:px-6 border-b border-[#00296b]/10 dark:border-white/10 scroll-mt-32"
        >
          <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-40">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="section-label">FAQ</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#00296b]/[0.06] dark:bg-white/[0.08] border border-[#00296b]/10 dark:border-white/10 text-[10px] font-bold uppercase tracking-[0.12em] text-[#003f88] dark:text-slate-300 tabular-nums">
                    {String(service.faqs.length).padStart(2, '0')} Questions
                  </span>
                </div>
                <h2 className="text-[24px] sm:text-[29px] lg:text-[34px] font-semibold tracking-[-0.018em] leading-[1.24] text-[#00296b] dark:text-white font-display">
                  Common questions
                </h2>
                <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                  General information only. For advice specific to your circumstances, please reach out directly.
                </p>
              </div>

              <div className="relative overflow-hidden rounded-3xl bg-[#F6F8FC] dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10">
                <div
                  className="h-1 w-full bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-200 dark:to-transparent"
                  aria-hidden="true"
                />
                <div className="p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="h-9 w-9 rounded-xl bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] flex items-center justify-center shrink-0">
                      <HelpCircle className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-bold text-sm text-[#00296b] dark:text-white leading-tight">
                        Still have a question?
                      </p>
                      <p className="text-[11px] text-gray-500 dark:text-slate-400">
                        Speak directly with our team
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-[#00296b]/10 dark:divide-white/10 border-y border-[#00296b]/10 dark:border-white/10">
                    <a
                      href={tel}
                      className="flex items-center gap-2.5 py-3 text-xs sm:text-[13px] font-medium text-gray-700 dark:text-slate-200 hover:text-[#00296b] dark:hover:text-white transition-colors"
                    >
                      <Phone className="h-3.5 w-3.5 shrink-0 text-[#003f88] dark:text-slate-400" />
                      <span>{DEEVARS_FIRM_INFO.phonePrimary}</span>
                    </a>
                    <a
                      href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`}
                      className="flex items-center gap-2.5 py-3 text-xs sm:text-[13px] font-medium text-gray-700 dark:text-slate-200 hover:text-[#00296b] dark:hover:text-white break-all transition-colors"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0 text-[#003f88] dark:text-slate-400" />
                      <span>{DEEVARS_FIRM_INFO.emailPrimary}</span>
                    </a>
                  </div>

                  <Link
                    href={enquiryHref}
                    className="group w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#00296b] hover:bg-[#003f88] dark:bg-white dark:hover:bg-blue-50 text-white dark:text-[#00296b] text-xs font-bold shadow-sm transition-all"
                  >
                    <span>Send an Enquiry</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <FaqAccordion items={service.faqs} includeSchema tone="light" />
            </div>
          </div>
        </section>
      )}

      {/* ───────── RELATED SERVICES CAROUSEL ───────── */}
      {related.length > 0 && (
        <section className="bg-[#F6F8FC] dark:bg-[#111318] py-16 lg:py-20 px-4 sm:px-6 overflow-hidden">
          <RelatedServicesCarousel services={related} />
        </section>
      )}

      {/* ───────── FULL-WIDTH CLOSING CTA (MATCHES HOMEPAGE) ───────── */}
      <section className="relative w-full overflow-hidden bg-[#040e23] text-white border-t border-white/10">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#00509d_0%,#003f88_22%,#00296b_45%,#051129_75%,#040e23_100%)] opacity-95 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center space-y-6">
          <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-blue-100">
            Let&apos;s Talk
          </span>
          <h2 className="text-[26px] sm:text-[32px] lg:text-[36px] font-semibold !text-white leading-[1.22] font-display tracking-[-0.018em]">
            Need assistance with {service.title}?
          </h2>
          <p className="mx-auto max-w-xl text-sm sm:text-base text-blue-100/85 leading-relaxed">
            Share your requirement and our team will walk you through the applicable compliance steps and documentation.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href={enquiryHref}
              style={{ backgroundColor: '#ffffff', color: '#00296b' }}
              className="group inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold shadow-lg hover:-translate-y-0.5 transition-all"
            >
              <span>Book a Consultation</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/[0.05] hover:bg-white/12 px-6 py-3.5 text-sm font-semibold text-white transition-colors"
            >
              <span>View All Services</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ───────── MOBILE STICKY CTA ───────── */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#0d0e11]/95 backdrop-blur-md border-t border-[#00296b]/10 dark:border-white/10 p-3 flex gap-3 shadow-lg">
        <a
          href={tel}
          className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl border border-[#00296b]/25 dark:border-white/25 text-[#00296b] dark:text-white font-bold text-sm"
        >
          <Phone className="h-4 w-4" /> Call
        </a>
        <Link
          href={enquiryHref}
          className="flex-[1.4] inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] font-bold text-sm shadow-md"
        >
          Book Consultation <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
