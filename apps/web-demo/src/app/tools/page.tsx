import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Calculator, ShieldCheck, ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { TaxToolsHub } from '@/components/tax-tools-hub';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Tax Calculators & Compliance Checklists | Deevars Chartered Accountants',
  description:
    'Free informational Indian tax tools: Old vs. New Tax Regime calculator (FY 2025–26 onwards), quarterly Advance Tax schedule, and checkable ITR/GST/Audit/Incorporation document checklists.',
  openGraph: {
    title: 'Tax Calculators & Checklists | Deevars Chartered Accountants',
    description:
      'Compare Old vs. New income tax regimes, compute Advance Tax instalments, and prepare filing checklists.',
    url: 'https://deevars.com/tools',
  },
  alternates: { canonical: 'https://deevars.com/tools' },
};

export default function ToolsPage() {
  return (
    <div className="bg-[#F6F8FC] dark:bg-[#0d0e11] text-[#00296b] dark:text-[#f1f0fb] min-h-screen transition-colors duration-300">
      {/* Executive Hero */}
      <section className="relative bg-white dark:bg-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden">
        <div
          className="absolute -top-36 right-0 w-[36rem] h-[36rem] rounded-full bg-[#00509d]/[0.06] dark:bg-[#00509d]/[0.14] blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-12 lg:pb-14 relative">
          <Breadcrumbs tone="light" items={[{ label: 'Tools & Checklists' }]} />

          <div className="mt-4 max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-[0.16em] bg-[#00296b]/[0.06] dark:bg-white/[0.06] text-[#003f88] dark:text-slate-200 border border-[#00296b]/12 dark:border-white/12">
              <Calculator className="h-3.5 w-3.5" />
              Informational Utilities
            </span>

            <h1 className="text-[26px] sm:text-[32px] lg:text-[38px] xl:text-[42px] font-medium tracking-[-0.018em] leading-[1.22] text-[#00296b] dark:text-white font-display">
              Tax Calculators &amp;{' '}
              <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1">
                Filing Checklists
              </em>
            </h1>

            <p className="text-sm sm:text-base lg:text-[17px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Practical estimation utilities for comparing income tax regimes, planning Advance Tax instalments, and organizing statutory records prior to filing.
            </p>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
        <TaxToolsHub />

        {/* Disclaimer */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-[#003f88] dark:text-blue-300 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
              <strong className="text-[#00296b] dark:text-white">Informational Notice: </strong>
              These utilities provide illustrative estimates for general planning only and do not constitute formal tax advice. Special-rate incomes (capital gains, VDA, lottery), surcharge above ₹50 lakh, AMT, and entity-specific provisions should be computed separately.
            </p>
          </div>
          <Link
            href="/contact"
            className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-[#00296b] dark:text-white hover:text-[#00509d] dark:hover:text-blue-200 transition-colors print:hidden"
          >
            <span>Discuss Your Computation</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </main>
    </div>
  );
}
