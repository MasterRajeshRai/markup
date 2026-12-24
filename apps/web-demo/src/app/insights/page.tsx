import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, ShieldCheck, ArrowRight } from 'lucide-react';
import { cmsClient } from '@/lib/cms-client';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { InsightsBrowser } from '@/components/insights-browser';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Tax Insights, Circulars & Regulatory Updates | Deevars',
  description:
    'Expert analysis on Indian direct taxation, GST amendments, Companies Act compliance, and startup advisory by Deepesh Varshney & Co., Chartered Accountants.',
  openGraph: {
    title: 'Tax Insights & Regulatory Updates | Deevars Chartered Accountants',
    description:
      'Authoritative statutory explainers and compliance guides for Indian taxpayers, founders, and corporate boards.',
    url: 'https://deevars.com/insights',
  },
  alternates: { canonical: 'https://deevars.com/insights' },
};

export default async function InsightsPage() {
  const articles = await cmsClient.getArticles();

  return (
    <div className="bg-white dark:bg-[#0d0e11] text-[#00296b] dark:text-[#f1f0fb] min-h-screen transition-colors duration-300">
      {/* Executive Hero */}
      <section className="relative bg-[#F6F8FC] dark:bg-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden">
        <div
          className="absolute -top-36 right-0 w-[36rem] h-[36rem] rounded-full bg-[#00509d]/[0.06] dark:bg-[#00509d]/[0.14] blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-14 lg:pb-16 relative">
          <Breadcrumbs tone="light" items={[{ label: 'Insights' }]} />

          <div className="mt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-[0.16em] bg-[#00296b]/[0.06] dark:bg-white/[0.06] text-[#003f88] dark:text-slate-200 border border-[#00296b]/12 dark:border-white/12">
                <BookOpen className="h-3.5 w-3.5" />
                Statutory &amp; Practice Analysis
              </span>

              <h1 className="text-[26px] sm:text-[32px] lg:text-[38px] xl:text-[42px] font-medium tracking-[-0.018em] leading-[1.22] text-[#00296b] dark:text-white font-display">
                Insights, Circulars &amp;{' '}
                <em className="block font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1 mt-1">
                  Compliance Guides
                </em>
              </h1>

              <p className="text-sm sm:text-base lg:text-[17px] text-gray-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                Objective commentary, decision frameworks, and regulatory breakdowns authored by CA Deepesh Varshney, CS Kavita Parmar, and the Deevars practice team.
              </p>
            </div>

            <div className="flex items-center gap-6 sm:gap-8 shrink-0 pt-2 lg:pt-0 lg:border-l lg:border-[#00296b]/12 dark:lg:border-white/10 lg:pl-8">
              <div>
                <p className="text-2xl sm:text-3xl font-bold font-display text-[#00296b] dark:text-white tabular-nums">
                  {String(articles.length).padStart(2, '0')}
                </p>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-gray-500 dark:text-slate-400">
                  Publications
                </p>
              </div>
              <div className="border-l border-[#00296b]/12 dark:border-white/10 pl-6 sm:pl-8">
                <p className="text-sm font-bold text-[#00296b] dark:text-white font-display">Partner-Authored</p>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-gray-500 dark:text-slate-400">
                  ICAI &amp; ICSI Standards
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-12">
        <InsightsBrowser articles={articles} />

        {/* ICAI Professional Compliance Note */}
        <div className="p-6 rounded-2xl bg-[#F6F8FC] dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-[#003f88] dark:text-slate-300 shrink-0 mt-0.5" />
            <p className="text-xs text-gray-600 dark:text-slate-400 leading-relaxed max-w-2xl">
              <strong className="text-[#00296b] dark:text-white">ICAI Professional Compliance Note: </strong>
              The insights published on this platform are compiled strictly for academic, informational, and statutory awareness purposes. They do not constitute formal legal or tax opinions.
            </p>
          </div>
          <Link
            href="/contact"
            className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-[#00296b] dark:text-white hover:text-[#00509d] dark:hover:text-blue-200 transition-colors"
          >
            <span>Submit an Enquiry</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </main>

      {/* Closing CTA */}
      <section className="relative w-full overflow-hidden bg-[#040e23] text-white border-t border-white/10">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#00509d_0%,#003f88_22%,#00296b_45%,#051129_75%,#040e23_100%)] opacity-95 pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center space-y-6">
          <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-blue-100">
            Let&apos;s Talk
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold !text-white leading-[1.15] font-display tracking-tight">
            Need clarity on a statutory or tax matter?
          </h2>
          <p className="mx-auto max-w-xl text-sm sm:text-base text-blue-100/85 leading-relaxed">
            Share your requirement and our team will walk you through the applicable compliance steps and documentation.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/contact"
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
    </div>
  );
}
