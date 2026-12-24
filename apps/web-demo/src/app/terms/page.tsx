import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  FileText,
  Scale,
  ShieldCheck,
  ArrowRight,
  Mail,
  Building2,
} from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';

export const metadata: Metadata = {
  title: 'Terms of Use & Engagement Guidelines | Deepesh Varshney & Co.',
  description:
    'Terms of website use, intellectual property, and professional engagement guidelines for Deepesh Varshney & Co., Chartered Accountants.',
  alternates: { canonical: 'https://deevars.com/terms' },
};

const SECTIONS = [
  {
    id: 'acceptance',
    num: '01',
    title: 'Acceptance of Terms',
    summary: 'Conditions governing your access to deevars.com',
  },
  {
    id: 'informational',
    num: '02',
    title: 'No Client Relationship Formed',
    summary: 'Website content is informational, not an engagement',
  },
  {
    id: 'counsel',
    num: '03',
    title: 'Not a Substitute for Professional Counsel',
    summary: 'Dynamic statutory laws require fact-specific advice',
  },
  {
    id: 'ip',
    num: '04',
    title: 'Intellectual Property Rights',
    summary: 'Ownership of articles, graphics, and firm marks',
  },
  {
    id: 'governing-law',
    num: '05',
    title: 'Governing Law & Jurisdiction',
    summary: 'Laws of India & competent courts in New Delhi',
  },
];

const KEY_POINTS = [
  {
    label: 'Informational Only',
    text: 'Articles, tools, and guides are published strictly for general statutory awareness.',
  },
  {
    label: 'Formal Engagement',
    text: 'A CA-client relationship begins solely upon signing a formal Letter of Engagement.',
  },
  {
    label: 'Indian Jurisdiction',
    text: 'Governed by the laws of India with exclusive jurisdiction in New Delhi courts.',
  },
];

export default function TermsPage() {
  return (
    <div className="bg-[#F6F8FC] dark:bg-[#0d0e11] text-[#00296b] dark:text-[#f1f0fb] min-h-screen transition-colors duration-300">
      {/* ── 1. EXECUTIVE HERO ── */}
      <section className="relative bg-white dark:bg-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden">
        <div
          className="absolute -top-36 right-0 w-[34rem] h-[34rem] rounded-full bg-[#00509d]/[0.06] dark:bg-[#00509d]/[0.14] blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-12 lg:pb-14 relative">
          <Breadcrumbs tone="light" items={[{ label: 'Terms of Use' }]} />

          <div className="mt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-[0.16em] bg-[#00296b]/[0.06] dark:bg-white/[0.06] text-[#003f88] dark:text-slate-200 border border-[#00296b]/12 dark:border-white/12">
                <FileText className="h-3.5 w-3.5" />
                Practice Guidelines
              </span>

              <h1 className="text-[26px] sm:text-[32px] lg:text-[38px] xl:text-[42px] font-medium font-display text-[#00296b] dark:text-white tracking-[-0.018em] leading-[1.22]">
                Terms of Use &amp;{' '}
                <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1">
                  Engagement Guidelines
                </em>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                Please review the conditions governing access to this website, use of its informational resources, and how formal professional engagements are established with {DEEVARS_FIRM_INFO.name}.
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
                  Jurisdiction
                </p>
                <p className="font-bold text-[#00296b] dark:text-white mt-0.5">
                  New Delhi, India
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
                  href="/privacy"
                  className="py-2.5 flex items-center justify-between gap-2 font-semibold text-[#00296b] dark:text-slate-200 hover:text-[#00509d] dark:hover:text-white transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200" />
                    Privacy Policy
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
                Questions on these terms?
              </p>
              <p className="text-[11.5px] text-slate-600 dark:text-slate-400 leading-relaxed">
                Reach out to our office for clarification regarding formal Letters of Engagement.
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
              <section id="acceptance" className="scroll-mt-28 p-6 sm:p-9 lg:p-10">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-7">
                  <span className="font-mono text-2xl font-bold text-[#003f88]/40 dark:text-blue-200/40 leading-none tabular-nums shrink-0 sm:w-10">
                    01
                  </span>
                  <div className="space-y-3 max-w-[66ch]">
                    <div>
                      <h2 className="text-xl sm:text-[22px] font-bold font-display text-[#00296b] dark:text-white tracking-tight">
                        Acceptance of Terms
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Conditions governing your access to deevars.com
                      </p>
                    </div>
                    <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.8]">
                      By accessing or browsing this website (
                      <a
                        href="https://deevars.com"
                        className="font-semibold text-[#00296b] dark:text-blue-200 underline underline-offset-4 decoration-[#003f88]/40 hover:decoration-[#00296b] dark:hover:decoration-white transition-colors"
                      >
                        https://deevars.com
                      </a>
                      ), you acknowledge that you have read, understood, and agreed to be bound by these Terms of Use and the statutory regulatory guidelines issued by the Institute of Chartered Accountants of India (ICAI). If you do not agree with these terms, you should discontinue use of the website immediately.
                    </p>
                  </div>
                </div>
              </section>

              {/* Clause 02 */}
              <section id="informational" className="scroll-mt-28 p-6 sm:p-9 lg:p-10">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-7">
                  <span className="font-mono text-2xl font-bold text-[#003f88]/40 dark:text-blue-200/40 leading-none tabular-nums shrink-0 sm:w-10">
                    02
                  </span>
                  <div className="space-y-3 max-w-[66ch]">
                    <div>
                      <h2 className="text-xl sm:text-[22px] font-bold font-display text-[#00296b] dark:text-white tracking-tight">
                        Informational Character — No Client Relationship Formed
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Website content is informational, not an engagement
                      </p>
                    </div>
                    <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.8]">
                      All content, articles, statutory tax summaries, calculators, and explainers published on this website are provided strictly for general informational and educational purposes. Transmission, receipt, or browsing of information on this website does not create a Chartered Accountant–client relationship between you and Deepesh Varshney &amp; Co.
                    </p>
                    <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.8]">
                      A formal professional relationship is established solely upon mutual execution of a formal Letter of Engagement outlining the specific scope of services, statutory responsibilities, and agreed professional consideration.
                    </p>
                  </div>
                </div>
              </section>

              {/* Clause 03 */}
              <section id="counsel" className="scroll-mt-28 p-6 sm:p-9 lg:p-10">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-7">
                  <span className="font-mono text-2xl font-bold text-[#003f88]/40 dark:text-blue-200/40 leading-none tabular-nums shrink-0 sm:w-10">
                    03
                  </span>
                  <div className="space-y-3 max-w-[66ch]">
                    <div>
                      <h2 className="text-xl sm:text-[22px] font-bold font-display text-[#00296b] dark:text-white tracking-tight">
                        Not a Substitute for Professional Counsel
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Dynamic statutory laws require fact-specific advice
                      </p>
                    </div>
                    <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.8]">
                      Tax laws, GST notifications, and corporate regulations in India change frequently through circulars and judicial precedents. Generic information on this website should never be acted upon without obtaining personalized professional counsel tailored to your specific financial and legal facts. Deepesh Varshney &amp; Co. expressly disclaims any liability for actions taken or omitted based on any content on this website.
                    </p>
                  </div>
                </div>
              </section>

              {/* Clause 04 */}
              <section id="ip" className="scroll-mt-28 p-6 sm:p-9 lg:p-10">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-7">
                  <span className="font-mono text-2xl font-bold text-[#003f88]/40 dark:text-blue-200/40 leading-none tabular-nums shrink-0 sm:w-10">
                    04
                  </span>
                  <div className="space-y-3 max-w-[66ch]">
                    <div>
                      <h2 className="text-xl sm:text-[22px] font-bold font-display text-[#00296b] dark:text-white tracking-tight">
                        Intellectual Property Rights
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Ownership of articles, graphics, and firm marks
                      </p>
                    </div>
                    <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.8]">
                      All original editorial articles, infographics, branding marks, and proprietary compilations hosted on this website are the intellectual property of Deepesh Varshney &amp; Co., Chartered Accountants. Unauthorized reproduction, distribution, or commercial exploitation is prohibited without prior written consent.
                    </p>
                  </div>
                </div>
              </section>

              {/* Clause 05 */}
              <section id="governing-law" className="scroll-mt-28 p-6 sm:p-9 lg:p-10">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-7">
                  <span className="font-mono text-2xl font-bold text-[#003f88]/40 dark:text-blue-200/40 leading-none tabular-nums shrink-0 sm:w-10">
                    05
                  </span>
                  <div className="space-y-3 max-w-[66ch]">
                    <div>
                      <h2 className="text-xl sm:text-[22px] font-bold font-display text-[#00296b] dark:text-white tracking-tight">
                        Governing Law &amp; Jurisdiction
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Laws of India &amp; competent courts in New Delhi
                      </p>
                    </div>
                    <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.8]">
                      These Terms of Use shall be governed by and construed in accordance with the laws of the Republic of India. Any disputes arising out of the use of this website shall be subject to the exclusive jurisdiction of the competent courts in New Delhi, India.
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
