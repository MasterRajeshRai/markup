import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Scale,
  FileText,
  ShieldCheck,
  ArrowRight,
  Mail,
  Building2,
  MapPin,
} from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';

export const metadata: Metadata = {
  title: 'ICAI Regulatory Disclaimer | Deepesh Varshney & Co.',
  description:
    'Mandatory statutory disclaimer adhering to the guidelines issued by the Institute of Chartered Accountants of India (ICAI).',
  alternates: { canonical: 'https://deevars.com/disclaimer' },
};

const SECTIONS = [
  {
    id: 'icai-adherence',
    num: '01',
    title: 'Adherence to ICAI Regulations',
    summary: 'Non-solicitation & informational scope under CA Act 1949',
  },
  {
    id: 'no-guarantee',
    num: '02',
    title: 'No Guarantee of Outcomes',
    summary: 'Assessments, audits & proceedings depend on facts',
  },
  {
    id: 'informational-content',
    num: '03',
    title: 'Informational Content Only',
    summary: 'Independent formal counsel required before acting',
  },
  {
    id: 'verified-offices',
    num: '04',
    title: 'Verified Firm Representation',
    summary: 'Official ICAI FRN & registered office locations',
  },
];

const KEY_POINTS = [
  {
    label: 'Voluntary Access',
    text: 'No advertisement, solicitation, invitation, or inducement of any sort.',
  },
  {
    label: 'No Outcome Warranty',
    text: 'Past experience does not guarantee future assessment or audit outcomes.',
  },
  {
    label: 'Informational Scope',
    text: 'Content does not constitute formal legal, taxation, or accounting advice.',
  },
];

export default function DisclaimerPage() {
  return (
    <div className="bg-[#F6F8FC] dark:bg-[#0d0e11] text-[#00296b] dark:text-[#f1f0fb] min-h-screen transition-colors duration-300">
      {/* ── 1. EXECUTIVE HERO ── */}
      <section className="relative bg-white dark:bg-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden">
        <div
          className="absolute -top-36 right-0 w-[34rem] h-[34rem] rounded-full bg-[#00509d]/[0.06] dark:bg-[#00509d]/[0.14] blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-12 lg:pb-14 relative">
          <Breadcrumbs tone="light" items={[{ label: 'Regulatory Disclaimer' }]} />

          <div className="mt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-[0.16em] bg-[#00296b]/[0.06] dark:bg-white/[0.06] text-[#003f88] dark:text-slate-200 border border-[#00296b]/12 dark:border-white/12">
                <Scale className="h-3.5 w-3.5" />
                Statutory Compliance Notice
              </span>

              <h1 className="text-[26px] sm:text-[32px] lg:text-[38px] xl:text-[42px] font-medium font-display text-[#00296b] dark:text-white tracking-[-0.018em] leading-[1.22]">
                ICAI Regulatory{' '}
                <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1">
                  Disclaimer
                </em>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                By accessing this website, visitors acknowledge they are voluntarily seeking objective information about {DEEVARS_FIRM_INFO.name}, in full compliance with Council Guidelines of the Institute of Chartered Accountants of India (ICAI).
              </p>
            </div>

            {/* Clean Metadata Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-x-8 gap-y-4 shrink-0 lg:border-l lg:border-[#00296b]/12 dark:lg:border-white/10 lg:pl-8 text-xs">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                  ICAI Registration
                </p>
                <p className="font-mono font-bold text-[#00296b] dark:text-white mt-0.5">
                  FRN {DEEVARS_FIRM_INFO.frn}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                  Regulator
                </p>
                <p className="font-bold text-[#00296b] dark:text-white mt-0.5">
                  ICAI, New Delhi
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                  Sections
                </p>
                <p className="font-mono font-bold text-[#00296b] dark:text-white mt-0.5">
                  04 Clauses
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                  Applies To
                </p>
                <p className="font-bold text-[#00296b] dark:text-white mt-0.5">
                  deevars.com
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. TWO-COLUMN EDITORIAL LEGAL READER ── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT STICKY RAIL */}
          <aside className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-24 space-y-6">
            {/* Table of Contents */}
            <nav
              aria-label="Document sections"
              className="rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 p-5 space-y-4"
            >
              <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400 pb-3 border-b border-[#00296b]/8 dark:border-white/8">
                Contents
              </p>
              <ol className="space-y-1">
                {SECTIONS.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="group flex items-start gap-3 px-2.5 py-2 rounded-xl hover:bg-[#F6F8FC] dark:hover:bg-white/[0.05] transition-colors"
                    >
                      <span className="font-mono text-[11px] font-bold text-[#003f88] dark:text-blue-200/80 pt-0.5 tabular-nums">
                        {s.num}
                      </span>
                      <span className="text-xs font-semibold text-[#00296b] dark:text-slate-200 group-hover:text-[#00509d] dark:group-hover:text-white leading-snug">
                        {s.title}
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            {/* Related Legal Documents */}
            <div className="rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 p-5 space-y-3">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Related Documents
              </p>
              <div className="divide-y divide-[#00296b]/8 dark:divide-white/8 text-xs">
                <Link
                  href="/terms"
                  className="py-2.5 flex items-center justify-between gap-2 font-semibold text-[#00296b] dark:text-slate-200 hover:text-[#00509d] dark:hover:text-white transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <FileText className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200" />
                    Terms of Use
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-60" />
                </Link>
                <Link
                  href="/privacy"
                  className="py-2.5 flex items-center justify-between gap-2 font-semibold text-[#00296b] dark:text-slate-200 hover:text-[#00509d] dark:hover:text-white transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200" />
                    Privacy Policy
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-60" />
                </Link>
              </div>
            </div>

            {/* Clarification Box */}
            <div className="rounded-2xl bg-[#F6F8FC] dark:bg-[#111318] border border-[#00296b]/10 dark:border-white/10 p-5 space-y-2.5">
              <p className="text-xs font-bold font-display text-[#00296b] dark:text-white">
                Regulatory inquiries?
              </p>
              <p className="text-[11.5px] text-slate-600 dark:text-slate-400 leading-relaxed">
                Verify firm registration or write to our office directly for any official communication.
              </p>
              <a
                href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`}
                className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#003f88] dark:text-blue-200 hover:underline pt-1 break-all"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span>{DEEVARS_FIRM_INFO.emailPrimary}</span>
              </a>
            </div>
          </aside>

          {/* RIGHT DOCUMENT SURFACE */}
          <article className="lg:col-span-8 xl:col-span-9 space-y-6">
            {/* At-a-Glance Summary Strip */}
            <div className="relative overflow-hidden rounded-3xl bg-[#040e23] text-white p-6 sm:p-8 border border-white/10">
              <div
                className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#00509d_0%,#003f88_28%,#00296b_58%,#040e23_100%)] opacity-95 pointer-events-none"
                aria-hidden="true"
              />
              <div className="relative z-10 space-y-5">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-blue-200/90">
                  Voluntary Access &amp; Non-Solicitation Notice
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:divide-x divide-white/12">
                  {KEY_POINTS.map((kp, i) => (
                    <div key={kp.label} className={i > 0 ? 'md:pl-6' : ''}>
                      <p className="text-sm font-bold font-display text-white">{kp.label}</p>
                      <p className="text-xs text-blue-100/80 leading-relaxed mt-1">{kp.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Clauses Container */}
            <div className="rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 divide-y divide-[#00296b]/10 dark:divide-white/10 overflow-hidden shadow-[0_12px_36px_rgba(0,41,107,0.04)] dark:shadow-none">
              {/* Clause 01 */}
              <section id="icai-adherence" className="scroll-mt-28 p-6 sm:p-9 lg:p-10">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-7">
                  <span className="font-mono text-2xl font-bold text-[#003f88]/40 dark:text-blue-200/40 leading-none tabular-nums shrink-0 sm:w-10">
                    01
                  </span>
                  <div className="space-y-3 max-w-[66ch]">
                    <div>
                      <h2 className="text-xl sm:text-[22px] font-bold font-display text-[#00296b] dark:text-white tracking-tight">
                        Adherence to ICAI Regulations
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Non-solicitation &amp; informational scope under CA Act 1949
                      </p>
                    </div>
                    <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.8]">
                      Under the provisions of the Chartered Accountants Act 1949 and the guidelines issued by the Institute of Chartered Accountants of India (ICAI), Chartered Accountants and CA firms are prohibited from soliciting professional work, advertising, or creating artificial commercial inducement.
                    </p>
                    <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.8]">
                      This website (
                      <a
                        href="https://deevars.com"
                        className="font-semibold text-[#00296b] dark:text-blue-200 underline underline-offset-4 decoration-[#003f88]/40 hover:decoration-[#00296b] dark:hover:decoration-white transition-colors"
                      >
                        https://deevars.com
                      </a>
                      ) is maintained solely to provide objective information regarding the firm&apos;s areas of practice, registered office locations, leadership credentials, and general educational material on Indian tax and regulatory developments.
                    </p>
                  </div>
                </div>
              </section>

              {/* Clause 02 */}
              <section id="no-guarantee" className="scroll-mt-28 p-6 sm:p-9 lg:p-10">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-7">
                  <span className="font-mono text-2xl font-bold text-[#003f88]/40 dark:text-blue-200/40 leading-none tabular-nums shrink-0 sm:w-10">
                    02
                  </span>
                  <div className="space-y-3 max-w-[66ch]">
                    <div>
                      <h2 className="text-xl sm:text-[22px] font-bold font-display text-[#00296b] dark:text-white tracking-tight">
                        No Guarantee of Outcomes
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Assessments, audits &amp; proceedings depend on facts
                      </p>
                    </div>
                    <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.8]">
                      Deepesh Varshney &amp; Co. makes no warranty, guarantee, or representation regarding the outcome of any assessment, scrutiny, audit, appeal, refund processing, or tax dispute. Past experience, case studies, or general statutory explanations do not constitute a guarantee of future outcomes before any tax authority, tribunal, or regulatory board.
                    </p>
                  </div>
                </div>
              </section>

              {/* Clause 03 */}
              <section id="informational-content" className="scroll-mt-28 p-6 sm:p-9 lg:p-10">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-7">
                  <span className="font-mono text-2xl font-bold text-[#003f88]/40 dark:text-blue-200/40 leading-none tabular-nums shrink-0 sm:w-10">
                    03
                  </span>
                  <div className="space-y-3 max-w-[66ch]">
                    <div>
                      <h2 className="text-xl sm:text-[22px] font-bold font-display text-[#00296b] dark:text-white tracking-tight">
                        Informational Content &amp; Professional Consultation
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Independent formal counsel required before acting
                      </p>
                    </div>
                    <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.8]">
                      The information provided on this website does not constitute formal legal, taxation, or accounting advice. Visitors should not act upon any information contained herein without obtaining independent, formal professional counsel tailored to their individual requirements and facts.
                    </p>
                  </div>
                </div>
              </section>

              {/* Clause 04 */}
              <section id="verified-offices" className="scroll-mt-28 p-6 sm:p-9 lg:p-10">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-7">
                  <span className="font-mono text-2xl font-bold text-[#003f88]/40 dark:text-blue-200/40 leading-none tabular-nums shrink-0 sm:w-10">
                    04
                  </span>
                  <div className="space-y-4 max-w-[66ch] w-full">
                    <div>
                      <h2 className="text-xl sm:text-[22px] font-bold font-display text-[#00296b] dark:text-white tracking-tight">
                        Verified Firm Representation &amp; Offices
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Official ICAI FRN &amp; registered office locations
                      </p>
                    </div>
                    <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.8]">
                      Deepesh Varshney &amp; Co., Chartered Accountants operates under ICAI Firm Registration Number (FRN) <strong className="font-mono text-[#00296b] dark:text-white">{DEEVARS_FIRM_INFO.frn}</strong> across the following verified offices:
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-5 rounded-2xl border border-[#00296b]/12 dark:border-white/10 bg-[#F6F8FC] dark:bg-[#0d0e11] space-y-2">
                        <div className="flex items-center gap-2 text-[#00296b] dark:text-white font-bold text-xs uppercase tracking-wider">
                          <Building2 className="h-4 w-4 text-[#003f88] dark:text-blue-300" />
                          <span>Head Office (New Delhi)</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {DEEVARS_FIRM_INFO.registeredOffice}
                        </p>
                        <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                          Mobile: {DEEVARS_FIRM_INFO.phonePrimary}
                        </p>
                      </div>

                      <div className="p-5 rounded-2xl border border-[#00296b]/12 dark:border-white/10 bg-[#F6F8FC] dark:bg-[#0d0e11] space-y-2">
                        <div className="flex items-center gap-2 text-[#00296b] dark:text-white font-bold text-xs uppercase tracking-wider">
                          <MapPin className="h-4 w-4 text-[#003f88] dark:text-blue-300" />
                          <span>Branch Office (Haryana)</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {DEEVARS_FIRM_INFO.branchOfficeHaryana}
                        </p>
                        <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                          Landline: {DEEVARS_FIRM_INFO.phoneLandline} / {DEEVARS_FIRM_INFO.phoneAlternate}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                      Official Inquiries:{' '}
                      <a
                        href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`}
                        className="font-bold text-[#003f88] dark:text-blue-200 underline underline-offset-4"
                      >
                        {DEEVARS_FIRM_INFO.emailPrimary}
                      </a>
                    </p>
                  </div>
                </div>
              </section>
            </div>

            {/* Bottom Firm Sign-Off Bar */}
            <div className="rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-[#E8EFF7] dark:bg-white/[0.06] border border-[#00296b]/10 dark:border-white/10 text-[#00296b] dark:text-blue-200 flex items-center justify-center shrink-0">
                  <Building2 className="h-4 w-4" />
                </div>
                <div className="text-xs space-y-0.5">
                  <p className="font-bold text-[#00296b] dark:text-white font-display">
                    {DEEVARS_FIRM_INFO.fullName}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    {DEEVARS_FIRM_INFO.registeredOffice} · FRN {DEEVARS_FIRM_INFO.frn}
                  </p>
                </div>
              </div>
              <Link
                href="/contact"
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00296b] hover:bg-[#003f88] dark:bg-white dark:hover:bg-slate-100 text-xs font-bold text-white dark:text-[#00296b] transition-colors self-start sm:self-auto"
              >
                <span>Contact Office</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        </div>
      </main>
    </div>
  );
}
