import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  MapPin, Phone, Mail, Clock, ShieldCheck, CheckCircle2,
  CalendarCheck, Building, Landmark, Compass, MessageCircle,
  ExternalLink, Sparkles, Zap, Award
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
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams?: Promise<{ service?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const preselectedService = resolvedParams?.service || '';

  return (
    <div className="bg-[#F8F9FE] dark:bg-[#0d0e11] text-[#00296b] dark:text-[#f1f0fb] min-h-screen transition-colors duration-300">
      {/* ── 1. HEADER SECTION (ETHEREAL AURORA & REASSURANCE STRIP) ── */}
      <section className="relative bg-gradient-to-b from-[#FFFFFF] via-[#FAF8FF] to-[#F8F9FE] dark:from-[#0d0e11] dark:via-[#15171c] dark:to-[#0d0e11] border-b border-purple-100/90 dark:border-purple-900/40 py-10 sm:py-14 px-4 sm:px-6 overflow-hidden select-none">
        {/* Ambient Glows */}
        <div
          className="absolute -top-32 right-0 w-[42rem] h-[42rem] rounded-full blur-[130px] bg-gradient-to-br from-[#003f88]/12 via-[#4cc9f0]/10 to-transparent pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-36 -left-20 w-[38rem] h-[38rem] rounded-full blur-[130px] bg-gradient-to-tr from-[#00296b]/8 via-[#E8EFF7]/50 to-transparent pointer-events-none"
          aria-hidden="true"
        />
        <div className="absolute inset-0 dot-grid opacity-20 pointer-events-none" aria-hidden="true" />

        <div className="max-w-7xl mx-auto space-y-4 relative z-10">
          <Breadcrumbs tone="light" items={[{ label: 'Contact Us' }]} />

          <div className="max-w-3xl space-y-3 pt-2">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8EFF7] dark:bg-[#1a1d24] text-[#00296b] dark:text-[#4cc9f0] shadow-xs border border-[#003f88]/20 dark:border-blue-800/50">
              <Sparkles className="h-3.5 w-3.5 text-[#00296b]" />
              <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase">
                CONTACT &amp; CONSULTATIONS • DIRECT PARTNER ACCESS
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-[#00296b] dark:text-white tracking-tight leading-[1.14]">
              Connect with Deepesh Varshney &amp; Co.{' '}
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-[#4cc9f0] dark:via-[#60a5fa] dark:to-[#93c5fd] font-extrabold">
                Chartered Accountants
              </span>
            </h1>

            <p className="text-xs sm:text-sm lg:text-[15px] text-gray-600 dark:text-purple-200/80 leading-relaxed font-normal">
              Whether you require immediate assistance with an income tax scrutiny notice, year-end statutory audit, monthly GST filings, or corporate incorporation—our partners are directly accessible.
            </p>
          </div>

          {/* 4-Pill Reassurance Bar */}
          <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 max-w-4xl">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/90 dark:bg-[#15171c]/90 border border-purple-100 dark:border-purple-900/40 shadow-2xs">
              <Zap className="h-4 w-4 text-[#003f88] shrink-0" />
              <span className="text-[11.5px] font-bold text-[#00296b] dark:text-white">1-Day Response Guarantee</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/90 dark:bg-[#15171c]/90 border border-purple-100 dark:border-purple-900/40 shadow-2xs">
              <ShieldCheck className="h-4 w-4 text-[#00296b] shrink-0" />
              <span className="text-[11.5px] font-bold text-[#00296b] dark:text-white">100% Client Confidentiality</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/90 dark:bg-[#15171c]/90 border border-purple-100 dark:border-purple-900/40 shadow-2xs">
              <Award className="h-4 w-4 text-[#003f88] shrink-0" />
              <span className="text-[11.5px] font-bold text-[#00296b] dark:text-white">Senior Partner Review</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/90 dark:bg-[#15171c]/90 border border-purple-100 dark:border-purple-900/40 shadow-2xs">
              <MapPin className="h-4 w-4 text-[#00509d] shrink-0" />
              <span className="text-[11.5px] font-bold text-[#00296b] dark:text-white">Delhi NCR &amp; Virtual</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. MAIN CONSULTATION HUB: DUAL COLUMN (OFFICE DETAILS + FORM) ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">

          {/* Left Column (5 cols): Office Details, Hotlines & Standards */}
          <div className="lg:col-span-5 space-y-5">
            {/* Direct Priority Hotlines Card */}
            <div className="rounded-2xl p-5 sm:p-6 bg-gradient-to-br from-[#001f52] via-[#00296b] to-[#003f88] text-white space-y-4 shadow-xl border border-purple-900/40">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-200">
                    Fast-Response Direct Line
                  </span>
                </div>
                <span className="text-[10px] text-white/70 bg-white/10 px-2 py-0.5 rounded-full">
                  Partner Desk
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <span className="text-[11px] text-purple-200 block">Senior Partner Contact</span>
                  <a
                    href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
                    className="text-xl sm:text-2xl font-bold font-display text-white hover:text-[#4cc9f0] transition-colors block"
                  >
                    {DEEVARS_FIRM_INFO.phonePrimary}
                  </a>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={`https://wa.me/91${DEEVARS_FIRM_INFO.phonePrimary.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-sm"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp Us</span>
                  </a>
                  <a
                    href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-medium transition-all"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>{DEEVARS_FIRM_INFO.emailPrimary}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Delhi Head Office Card */}
            <div className="dv-card p-6 rounded-2xl space-y-4 bg-white border border-[#00296b]/10 shadow-[0_8px_24px_rgba(0, 41, 107, 0.05)]">
              <div className="flex items-center justify-between pb-3 border-b border-purple-50">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-[#E8EFF7] text-[#00296b] flex items-center justify-center">
                    <Landmark className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-black text-[#00296b] dark:text-white uppercase tracking-wider font-display">
                      Delhi Registered Office
                    </h2>
                    <p className="text-[11px] text-gray-500">Head Office</p>
                  </div>
                </div>

                <a
                  href="https://share.google/qQ8cmFZp2yqa795Q8"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-[#00296b] dark:text-[#4cc9f0] hover:text-[#003f88] flex items-center gap-1"
                >
                  <span>Google Map</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-gray-600">
                <div className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-[#00296b] shrink-0 mt-0.5" />
                  <div>
                    <address className="not-italic leading-relaxed font-medium text-[#00296b] dark:text-slate-100">
                      {DEEVARS_FIRM_INFO.registeredOffice}
                    </address>
                    <span className="text-[11px] text-gray-500 block mt-0.5">
                      Near Badarpur Border &amp; Mathura Road (NH-19)
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone className="h-4 w-4 text-[#00296b] shrink-0 mt-0.5" />
                  <div>
                    <a
                      href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
                      className="block font-bold text-[#00296b] dark:text-white hover:text-[#003f88] dark:hover:text-[#4cc9f0] transition-colors"
                    >
                      {DEEVARS_FIRM_INFO.phonePrimary} (Mobile)
                    </a>
                    <span className="block text-gray-500 text-xs">
                      Landline: {DEEVARS_FIRM_INFO.phoneLandline} / {DEEVARS_FIRM_INFO.phoneAlternate}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Clock className="h-4 w-4 text-[#00296b] shrink-0 mt-0.5" />
                  <p className="text-xs text-gray-600">
                    {DEEVARS_FIRM_INFO.workingHours} (Sundays Closed)
                  </p>
                </div>
              </div>
            </div>

            {/* Haryana Branch Office Card */}
            <div className="dv-card p-6 rounded-2xl space-y-3 bg-white border border-[#00296b]/10 shadow-[0_8px_24px_rgba(0, 41, 107, 0.05)]">
              <div className="flex items-center gap-2.5 pb-2.5 border-b border-purple-50">
                <div className="h-8 w-8 rounded-xl bg-purple-50 text-[#003f88] flex items-center justify-center">
                  <Building className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-black text-[#00296b] dark:text-white uppercase tracking-wider font-display">
                    Haryana Branch Office
                  </h2>
                  <p className="text-[11px] text-gray-500">Faridabad Practice Center</p>
                </div>
              </div>

              <div className="space-y-2 text-xs text-gray-600">
                <div className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-[#00296b] shrink-0 mt-0.5" />
                  <address className="not-italic leading-relaxed">
                    {DEEVARS_FIRM_INFO.branchOfficeHaryana}
                  </address>
                </div>
              </div>
            </div>

            {/* Engagement Standards Card */}
            <div className="p-5 rounded-2xl space-y-2.5 bg-[#E8EFF7]/60 dark:bg-[#1a1d24] border border-[#003f88]/20 dark:border-blue-800/50 shadow-2xs">
              <div className="flex items-center gap-2 text-xs font-bold text-[#00296b] dark:text-[#4cc9f0] uppercase tracking-wider">
                <ShieldCheck className="h-4 w-4 text-[#00296b]" />
                <span>Our Engagement Standards</span>
              </div>
              <ul className="space-y-2 text-xs text-gray-700 dark:text-slate-200">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#003f88] dark:text-[#4cc9f0] shrink-0 mt-0.5" />
                  <span>Strict adherence to ICAI Code of Ethics &amp; client privacy</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#003f88] dark:text-[#4cc9f0] shrink-0 mt-0.5" />
                  <span>Prompt response within 1 business day guaranteed</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#003f88] dark:text-[#4cc9f0] shrink-0 mt-0.5" />
                  <span>Both in-person consultations (Delhi NCR) and secure digital meetings</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column (7 cols): Consultation Form */}
          <div className="lg:col-span-7">
            <div className="group relative rounded-[2rem] bg-white dark:bg-[#15171c] border border-[#00296b]/15 dark:border-purple-900/40 shadow-[0_16px_45px_rgba(0, 41, 107, 0.08)] p-6 sm:p-9 space-y-6 overflow-hidden">
              {/* Top ambient highlight line */}
              <div className="absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent via-[#003f88]/30 to-transparent group-hover:via-[#4cc9f0] transition-all duration-500" />

              <div className="space-y-1.5 pb-4 border-b border-purple-50">
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#E8EFF7] dark:bg-[#1a1d24] text-[#00296b] dark:text-[#4cc9f0] text-[10px] font-bold uppercase tracking-wider dark:border dark:border-blue-800/50">
                  <CalendarCheck className="h-3 w-3 text-[#00296b]" />
                  <span>Book An Advisory Session</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#00296b] dark:text-white font-display">
                  Schedule a Consultation
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                  Please provide your contact information and requirement brief. Our senior partners will review your file and respond promptly.
                </p>
              </div>

              <ContactForm preselectedService={preselectedService} />
            </div>
          </div>

        </div>
      </div>

      {/* ── 3. DEDICATED LOCATION & TRAVEL DIRECTIONS SECTION ── */}
      <OfficeLocationDirections />
    </div>
  );
}
