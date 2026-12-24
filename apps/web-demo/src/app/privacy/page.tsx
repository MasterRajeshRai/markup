import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Lock,
  FileText,
  Scale,
  ArrowRight,
  Mail,
  Building2,
  CheckCircle2,
  Phone,
} from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';

export const metadata: Metadata = {
  title: 'Privacy & Client Confidentiality Policy | Deepesh Varshney & Co.',
  description:
    'Our statutory commitment to professional secrecy, data protection, and confidentiality under ICAI Code of Ethics and the Digital Personal Data Protection Act.',
  alternates: { canonical: 'https://deevars.com/privacy' },
};

const SECTIONS = [
  {
    id: 'confidentiality',
    num: '01',
    title: 'Statement of Confidentiality',
    summary: 'Statutory obligation under CA Act 1949 & ICAI Ethics',
  },
  {
    id: 'information-collected',
    num: '02',
    title: 'Nature of Information Collected',
    summary: 'Contact, statutory, financial & technical records',
  },
  {
    id: 'purpose-limitation',
    num: '03',
    title: 'Strict Purpose Limitation',
    summary: 'Exclusive use for engagements & statutory filings',
  },
  {
    id: 'data-security',
    num: '04',
    title: 'Data Security & Storage Standards',
    summary: 'Encryption, role-based access & signed NDAs',
  },
  {
    id: 'privacy-officer',
    num: '05',
    title: 'Data Privacy Officer & Inquiries',
    summary: 'Designated compliance contact under DPDP Act',
  },
];

const KEY_POINTS = [
  {
    label: 'Statutory Secrecy',
    text: 'Bound by the Chartered Accountants Act 1949 and ICAI Code of Ethics.',
  },
  {
    label: 'Zero Commercialization',
    text: 'We never sell, rent, or share client records with brokers or advertisers.',
  },
  {
    label: 'Protected Access',
    text: 'Encrypted storage, role-based controls, and executed staff NDAs.',
  },
];

export default function PrivacyPage() {
  return (
    <div className="bg-[#F6F8FC] dark:bg-[#0d0e11] text-[#00296b] dark:text-[#f1f0fb] min-h-screen transition-colors duration-300">
      {/* ── 1. EXECUTIVE HERO ── */}
      <section className="relative bg-white dark:bg-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden">
        <div
          className="absolute -top-36 right-0 w-[34rem] h-[34rem] rounded-full bg-[#00509d]/[0.06] dark:bg-[#00509d]/[0.14] blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-12 lg:pb-14 relative">
          <Breadcrumbs tone="light" items={[{ label: 'Privacy Policy' }]} />

          <div className="mt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-[0.16em] bg-[#00296b]/[0.06] dark:bg-white/[0.06] text-[#003f88] dark:text-slate-200 border border-[#00296b]/12 dark:border-white/12">
                <Lock className="h-3.5 w-3.5" />
                Statutory Professional Secrecy
              </span>

              <h1 className="text-[26px] sm:text-[32px] lg:text-[38px] xl:text-[42px] font-medium font-display text-[#00296b] dark:text-white tracking-[-0.018em] leading-[1.22]">
                Privacy &amp;{' '}
                <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1">
                  Client Confidentiality
                </em>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                Our commitment to professional secrecy, financial record protection, and client privacy under the Chartered Accountants Act 1949 and the Digital Personal Data Protection (DPDP) Act.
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
                  Statute
                </p>
                <p className="font-bold text-[#00296b] dark:text-white mt-0.5">
                  DPDP Act &amp; CA Act
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                  Sections
                </p>
                <p className="font-mono font-bold text-[#00296b] dark:text-white mt-0.5">
                  05 Clauses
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
                  href="/disclaimer"
                  className="py-2.5 flex items-center justify-between gap-2 font-semibold text-[#00296b] dark:text-slate-200 hover:text-[#00509d] dark:hover:text-white transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <Scale className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200" />
                    ICAI Disclaimer
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-60" />
                </Link>
              </div>
            </div>

            {/* Clarification Box */}
            <div className="rounded-2xl bg-[#F6F8FC] dark:bg-[#111318] border border-[#00296b]/10 dark:border-white/10 p-5 space-y-2.5">
              <p className="text-xs font-bold font-display text-[#00296b] dark:text-white">
                Data privacy inquiries?
              </p>
              <p className="text-[11.5px] text-slate-600 dark:text-slate-400 leading-relaxed">
                Contact our designated compliance officer for DPDP Act requests or confidentiality queries.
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
                  Summary at a Glance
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
              <section id="confidentiality" className="scroll-mt-28 p-6 sm:p-9 lg:p-10">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-7">
                  <span className="font-mono text-2xl font-bold text-[#003f88]/40 dark:text-blue-200/40 leading-none tabular-nums shrink-0 sm:w-10">
                    01
                  </span>
                  <div className="space-y-3 max-w-[66ch]">
                    <div>
                      <h2 className="text-xl sm:text-[22px] font-bold font-display text-[#00296b] dark:text-white tracking-tight">
                        Statement of Confidentiality &amp; Code of Ethics
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Statutory obligation under CA Act 1949 &amp; ICAI Ethics
                      </p>
                    </div>
                    <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.8]">
                      At Deepesh Varshney &amp; Co., Chartered Accountants (&quot;Deevars&quot;, &quot;we&quot;, &quot;us&quot;), the confidentiality of financial records, business strategies, and client data is an inviolable professional obligation. Under the Chartered Accountants Act 1949 and the Code of Ethics established by the Institute of Chartered Accountants of India (ICAI), Chartered Accountants are legally and ethically bound not to disclose information acquired in the course of professional engagements to third parties without specific authority or statutory requirement.
                    </p>
                  </div>
                </div>
              </section>

              {/* Clause 02 */}
              <section id="information-collected" className="scroll-mt-28 p-6 sm:p-9 lg:p-10">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-7">
                  <span className="font-mono text-2xl font-bold text-[#003f88]/40 dark:text-blue-200/40 leading-none tabular-nums shrink-0 sm:w-10">
                    02
                  </span>
                  <div className="space-y-4 max-w-[66ch]">
                    <div>
                      <h2 className="text-xl sm:text-[22px] font-bold font-display text-[#00296b] dark:text-white tracking-tight">
                        Nature of Information Collected
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Contact, statutory, financial &amp; technical records
                      </p>
                    </div>
                    <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.8]">
                      In the ordinary course of our professional engagement and through our website consultation forms, we collect information necessary to deliver professional accounting, auditing, and tax advisory services:
                    </p>
                    <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {[
                        'Contact Information: Name, official email, phone numbers, and corporate entity name.',
                        'Statutory Identifiers: Permanent Account Number (PAN), Tax Deduction Account Number (TAN), GSTIN, CIN, and DIN (collected upon formal engagement).',
                        'Financial Documentation: Ledgers, trial balances, bank statements, past income tax returns, audit schedules, and payroll registers.',
                        'Technical Data: IP address, device metadata, and submission timestamp collected for security and fraud prevention.',
                      ].map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-[#003f88] dark:text-blue-300 shrink-0 mt-1" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              {/* Clause 03 */}
              <section id="purpose-limitation" className="scroll-mt-28 p-6 sm:p-9 lg:p-10">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-7">
                  <span className="font-mono text-2xl font-bold text-[#003f88]/40 dark:text-blue-200/40 leading-none tabular-nums shrink-0 sm:w-10">
                    03
                  </span>
                  <div className="space-y-4 max-w-[66ch]">
                    <div>
                      <h2 className="text-xl sm:text-[22px] font-bold font-display text-[#00296b] dark:text-white tracking-tight">
                        Strict Purpose Limitation
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Exclusive use for engagements &amp; statutory filings
                      </p>
                    </div>
                    <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.8]">
                      Information entrusted to Deepesh Varshney &amp; Co. is used exclusively for:
                    </p>
                    <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {[
                        'Evaluating client requirements and preparing professional engagement scopes.',
                        'Executing statutory filings, tax computations, transfer pricing documentation, and audit procedures.',
                        'Communicating regulatory deadlines, advance tax schedules, and statutory amendments.',
                        'Satisfying regulatory requirements mandated by ICAI, MCA, GSTN, and CBDT.',
                      ].map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-[#003f88] dark:text-blue-300 shrink-0 mt-1" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="pt-2 text-sm font-bold text-[#00296b] dark:text-white leading-relaxed">
                      We never sell, rent, commercialize, or share client information with third-party brokers, advertisers, or aggregators under any circumstances.
                    </p>
                  </div>
                </div>
              </section>

              {/* Clause 04 */}
              <section id="data-security" className="scroll-mt-28 p-6 sm:p-9 lg:p-10">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-7">
                  <span className="font-mono text-2xl font-bold text-[#003f88]/40 dark:text-blue-200/40 leading-none tabular-nums shrink-0 sm:w-10">
                    04
                  </span>
                  <div className="space-y-3 max-w-[66ch]">
                    <div>
                      <h2 className="text-xl sm:text-[22px] font-bold font-display text-[#00296b] dark:text-white tracking-tight">
                        Data Security &amp; Storage Standards
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Encryption, role-based access &amp; signed NDAs
                      </p>
                    </div>
                    <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.8]">
                      We implement industry-grade encryption, encrypted storage repositories, and role-based access controls to safeguard confidential records from unauthorized access, accidental alteration, or disclosure. All team members, articled assistants, and administrative staff operate under executed Non-Disclosure Agreements (NDAs).
                    </p>
                  </div>
                </div>
              </section>

              {/* Clause 05 */}
              <section id="privacy-officer" className="scroll-mt-28 p-6 sm:p-9 lg:p-10">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-7">
                  <span className="font-mono text-2xl font-bold text-[#003f88]/40 dark:text-blue-200/40 leading-none tabular-nums shrink-0 sm:w-10">
                    05
                  </span>
                  <div className="space-y-4 max-w-[66ch] w-full">
                    <div>
                      <h2 className="text-xl sm:text-[22px] font-bold font-display text-[#00296b] dark:text-white tracking-tight">
                        Data Privacy Officer &amp; Inquiries
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Designated compliance contact under DPDP Act
                      </p>
                    </div>
                    <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.8]">
                      For inquiries regarding this privacy statement or to exercise your rights under the Digital Personal Data Protection Act, please contact our designated compliance officer:
                    </p>

                    <div className="p-5 sm:p-6 rounded-2xl border border-[#00296b]/12 dark:border-white/10 bg-[#F6F8FC] dark:bg-[#0d0e11] space-y-4">
                      <div className="flex items-center gap-3.5">
                        <div className="h-11 w-11 rounded-full bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] flex items-center justify-center font-bold text-xs font-display shrink-0">
                          DV
                        </div>
                        <div>
                          <h3 className="font-bold text-[#00296b] dark:text-white text-base font-display">
                            CA Deepesh Varshney, FCA
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Managing Partner &amp; Data Compliance Officer
                          </p>
                        </div>
                      </div>
                      <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-3 border-t border-[#00296b]/10 dark:border-white/10">
                        <p>
                          <span className="font-semibold text-[#00296b] dark:text-white">Firm: </span>
                          {DEEVARS_FIRM_INFO.fullName} (FRN {DEEVARS_FIRM_INFO.frn})
                        </p>
                        <p>
                          <span className="font-semibold text-[#00296b] dark:text-white">Head Office: </span>
                          {DEEVARS_FIRM_INFO.registeredOffice}
                        </p>
                        <div className="flex flex-wrap gap-x-5 gap-y-1 pt-1">
                          <a
                            href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`}
                            className="inline-flex items-center gap-1.5 font-semibold text-[#003f88] dark:text-blue-200 hover:underline"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            <span>{DEEVARS_FIRM_INFO.emailPrimary}</span>
                          </a>
                          <a
                            href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
                            className="inline-flex items-center gap-1.5 font-semibold font-mono text-[#003f88] dark:text-blue-200 hover:underline"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            <span>{DEEVARS_FIRM_INFO.phonePrimary}</span>
                          </a>
                        </div>
                      </div>
                    </div>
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
