import React from 'react';
import type { Metadata } from 'next';
import {
  Phone,
  Mail,
  Clock,
  MessageCircle,
  ArrowUpRight,
  MapPin,
} from 'lucide-react';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { ContactForm } from '@/components/contact-form';
import { OfficeLocationDirections } from '@/components/office-location-directions';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact & Book a Consultation | Deepesh Varshney & Co. Chartered Accountants',
  description:
    'Contact Deepesh Varshney & Co., Chartered Accountants in Delhi & Haryana. Call +91 95825 37692 or submit an online inquiry for direct tax, GST, and statutory audit advisory.',
  openGraph: {
    title: 'Contact & Book a Consultation | Deepesh Varshney & Co.',
    description:
      'Schedule a professional consultation with Deepesh Varshney & Co. Chartered Accountants. Direct lines, registered office address in Badarpur (Delhi) & branch in Faridabad (Haryana).',
    url: 'https://deevars.com/contact',
  },
  alternates: { canonical: 'https://deevars.com/contact' },
};

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Submit Your Brief',
    description:
      'Share your tax, GST, audit, or corporate secretarial requirement along with your preferred meeting mode.',
  },
  {
    num: '02',
    title: 'Partner Assessment',
    description:
      'Our practice partners review statutory timelines, applicable compliance scope, and required documentation.',
  },
  {
    num: '03',
    title: 'Confirmed Consultation',
    description:
      'We follow up during working hours to schedule your video, phone, or in-person session at either office.',
  },
];

export default async function ContactPage({
  searchParams,
}: {
  searchParams?: Promise<{ service?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const preselectedService = resolvedParams?.service || '';

  const phoneHref = `tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`;
  const rawDigits = DEEVARS_FIRM_INFO.phonePrimary.replace(/\D/g, '');
  const whatsappNumber = rawDigits.startsWith('91') ? rawDigits : `91${rawDigits}`;

  return (
    <div className="bg-[#F6F8FC] dark:bg-[#0d0e11] text-[#00296b] dark:text-[#f1f0fb] min-h-screen transition-colors duration-300">
      {/* ── 1. UNIFIED ARCHITECTURAL SPLIT CONSULTATION STAGE ── */}
      <section className="relative overflow-hidden">
        {/* Subtle Top Ambient Radial Accent */}
        <div
          className="absolute -top-40 left-1/2 -translate-x-1/2 w-[72rem] h-[28rem] rounded-full bg-[#00509d]/[0.06] dark:bg-[#00509d]/[0.14] blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-3 pb-14 sm:pb-20">
          <Breadcrumbs tone="light" items={[{ label: 'Contact' }]} />

          {/* Unified Equal-Height Split Container */}
          <div className="mt-2 grid grid-cols-1 lg:grid-cols-12 items-stretch rounded-[28px] overflow-hidden border border-[#00296b]/12 dark:border-white/10 bg-white dark:bg-[#15171c] shadow-[0_24px_70px_rgba(0,41,107,0.09)] dark:shadow-none">
            {/* LEFT 5 COLS: Deep Editorial Navy Partner Panel */}
            <aside className="lg:col-span-5 relative overflow-hidden bg-[#040e23] text-white p-7 sm:p-10 lg:p-11 flex flex-col justify-between gap-10">
              {/* Signature Navy Radial Gradient */}
              <div
                className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,#00509d_0%,#003f88_28%,#00296b_58%,#051129_86%,#040e23_100%)] opacity-95 pointer-events-none"
                aria-hidden="true"
              />
              {/* Subtle Architectural Line Grid */}
              <div
                className="absolute inset-0 opacity-[0.07] pointer-events-none"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)',
                  backgroundSize: '48px 48px',
                }}
                aria-hidden="true"
              />

              {/* Top Editorial Copy */}
              <div className="relative z-10 space-y-5">
                <div className="inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.2em] text-blue-200/90">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span>Contact &amp; Consultations</span>
                </div>

                <h1 className="text-[26px] sm:text-[32px] xl:text-[36px] font-medium font-display !text-white tracking-[-0.018em] leading-[1.24]">
                  Let&apos;s Discuss Your{' '}
                  <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-white via-blue-100 to-blue-200 bg-clip-text text-transparent pr-1">
                    Tax &amp; Compliance
                  </em>{' '}
                  <span className="font-bold">Mandate.</span>
                </h1>

                <p className="text-sm sm:text-[14.5px] text-blue-100/80 leading-relaxed max-w-md">
                  Direct partner access for income tax advisory, GST compliance, statutory audit, and corporate secretarial matters — in person across Delhi NCR or virtually.
                </p>
              </div>

              {/* Clean Hairline Direct Channels */}
              <div className="relative z-10 divide-y divide-white/12 border-y border-white/12">
                {/* Direct Phone + WhatsApp */}
                <div className="py-4 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <Phone className="h-4 w-4 text-blue-200 shrink-0 mt-1" />
                    <div className="min-w-0">
                      <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-blue-200/70">
                        Direct Partner Line
                      </p>
                      <a
                        href={phoneHref}
                        className="mt-0.5 inline-flex items-center gap-1.5 text-[15px] sm:text-base font-bold text-white hover:text-blue-200 transition-colors tabular-nums"
                      >
                        <span>{DEEVARS_FIRM_INFO.phonePrimary}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                      </a>
                    </div>
                  </div>
                  <a
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.1] hover:bg-emerald-600 border border-white/15 hover:border-emerald-500 text-[11px] font-semibold text-white transition-all"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>

                {/* Email */}
                <div className="py-4 flex items-start gap-3.5">
                  <Mail className="h-4 w-4 text-blue-200 shrink-0 mt-1" />
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-blue-200/70">
                      Official Email
                    </p>
                    <a
                      href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`}
                      className="mt-0.5 block text-[14px] sm:text-[15px] font-semibold text-white hover:text-blue-200 transition-colors break-all"
                    >
                      {DEEVARS_FIRM_INFO.emailPrimary}
                    </a>
                  </div>
                </div>

                {/* Landlines & Working Hours */}
                <div className="py-4 flex items-start gap-3.5">
                  <Clock className="h-4 w-4 text-blue-200 shrink-0 mt-1" />
                  <div>
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-blue-200/70">
                      Desk Hours &amp; Landline
                    </p>
                    <p className="mt-0.5 text-[13.5px] font-medium text-white">
                      Mon – Sat · 9:30 AM – 6:30 PM IST
                    </p>
                    <p className="text-xs text-blue-100/70 tabular-nums mt-0.5">
                      {DEEVARS_FIRM_INFO.phoneLandline} · {DEEVARS_FIRM_INFO.phoneAlternate}
                    </p>
                  </div>
                </div>

                {/* Dual Office Link */}
                <div className="py-4 flex items-start gap-3.5">
                  <MapPin className="h-4 w-4 text-blue-200 shrink-0 mt-1" />
                  <div>
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-blue-200/70">
                      Offices
                    </p>
                    <a
                      href="#locations"
                      className="mt-0.5 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-white hover:text-blue-200 transition-colors"
                    >
                      <span>Badarpur, New Delhi &amp; Faridabad, Haryana</span>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-70 shrink-0" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Bottom Partner Oversight Anchor */}
              <div className="relative z-10 flex items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2.5 shrink-0">
                    <img
                      src="/team/ca-deepesh-varshney.jpg"
                      alt="CA Deepesh Varshney"
                      className="h-9 w-9 rounded-full object-cover object-top ring-2 ring-[#040e23]"
                    />
                    <img
                      src="/team/cs-kavita-parmar.jpg"
                      alt="CS Kavita Parmar"
                      className="h-9 w-9 rounded-full object-cover object-top ring-2 ring-[#040e23]"
                    />
                  </div>
                  <div className="leading-tight">
                    <p className="text-xs font-bold text-white">Direct Partner Oversight</p>
                    <p className="text-[11px] text-blue-100/70">CA &amp; CS Leadership Desk</p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[10.5px] font-semibold tracking-wider text-blue-100/75 border border-white/15 bg-white/[0.05] px-2.5 py-1 rounded-lg">
                  FRN {DEEVARS_FIRM_INFO.frn}
                </span>
              </div>
            </aside>

            {/* RIGHT 7 COLS: Clean Architectural Consultation Form */}
            <div className="lg:col-span-7 bg-white dark:bg-[#15171c] p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
              <div className="space-y-7">
                <div className="space-y-1.5">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#003f88] dark:text-blue-200/90">
                    Consultation Request
                  </p>
                  <h2 className="text-2xl sm:text-[30px] font-bold font-display text-[#00296b] dark:text-white tracking-[-0.02em]">
                    Schedule a Consultation
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-lg">
                    Provide your contact information and a short brief. Our team will follow up during working hours to confirm your session.
                  </p>
                </div>

                <ContactForm preselectedService={preselectedService} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. MINIMAL 3-STEP HORIZONTAL PROCESS BAND ── */}
      <section className="bg-white dark:bg-[#111318] border-y border-[#00296b]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#00296b]/10 dark:divide-white/10">
            {PROCESS_STEPS.map((step) => (
              <div
                key={step.num}
                className="py-8 sm:py-10 md:px-8 first:md:pl-0 last:md:pr-0 flex items-start gap-4"
              >
                <span className="font-mono text-sm font-bold text-[#003f88] dark:text-blue-200 tabular-nums shrink-0 pt-0.5">
                  {step.num}
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-[15px] font-bold font-display text-[#00296b] dark:text-white">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. INTERACTIVE DUAL-OFFICE LOCATION EXPLORER ── */}
      <OfficeLocationDirections />
    </div>
  );
}
