import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CalendarClock, ShieldCheck, ArrowRight } from 'lucide-react';
import {
  getCurrentFyStartYear,
  getFinancialYearDueDates,
} from '@/lib/compliance-calendar';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { ComplianceCalendarFull } from '@/components/compliance-calendar-full';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Statutory Compliance Calendar — GST, TDS, Advance Tax & ROC Due Dates | Deevars',
  description:
    'Complete Indian statutory compliance calendar covering monthly GST (GSTR-1, GSTR-3B), TDS/TCS, Advance Tax instalments, ITR, Tax Audit, and ROC/MCA filings.',
  openGraph: {
    title: 'Indian Statutory Compliance Calendar | Deevars Chartered Accountants',
    description:
      'Filter, search, export (.ICS), or print standard statutory due dates for GST, TDS, Income Tax, Advance Tax, and ROC filings.',
    url: 'https://deevars.com/compliance-calendar',
  },
  alternates: { canonical: 'https://deevars.com/compliance-calendar' },
};

const formatFy = (startYear: number) =>
  `FY ${startYear}–${String((startYear + 1) % 100).padStart(2, '0')}`;

export default function ComplianceCalendarPage() {
  const currentFy = getCurrentFyStartYear();
  const fyOptions = [
    {
      startYear: currentFy,
      label: formatFy(currentFy),
      events: getFinancialYearDueDates(currentFy),
    },
    {
      startYear: currentFy + 1,
      label: formatFy(currentFy + 1),
      events: getFinancialYearDueDates(currentFy + 1),
    },
  ];

  const upcomingCount = fyOptions[0].events.filter((e) => e.daysLeft >= 0).length;

  return (
    <div className="bg-[#F6F8FC] dark:bg-[#0d0e11] text-[#00296b] dark:text-[#f1f0fb] min-h-screen transition-colors duration-300">
      {/* Executive Hero */}
      <section className="relative bg-white dark:bg-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden">
        <div
          className="absolute -top-36 right-0 w-[36rem] h-[36rem] rounded-full bg-[#00509d]/[0.06] dark:bg-[#00509d]/[0.14] blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-12 lg:pb-14 relative">
          <Breadcrumbs tone="light" items={[{ label: 'Compliance Calendar' }]} />

          <div className="mt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-[0.16em] bg-[#00296b]/[0.06] dark:bg-white/[0.06] text-[#003f88] dark:text-slate-200 border border-[#00296b]/12 dark:border-white/12">
                <CalendarClock className="h-3.5 w-3.5" />
                Statutory Due Dates
              </span>

              <h1 className="text-[26px] sm:text-[32px] lg:text-[38px] xl:text-[42px] font-medium tracking-[-0.018em] leading-[1.22] text-[#00296b] dark:text-white font-display">
                Statutory{' '}
                <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1">
                  Compliance Calendar
                </em>
              </h1>

              <p className="text-sm sm:text-base lg:text-[17px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                Full-year schedule of recurring GST, TDS/TCS, Advance Tax, Income Tax, and ROC (MCA) deadlines. Filter by compliance type, search filings, or export directly to your calendar.
              </p>
            </div>

            <div className="flex items-center gap-6 sm:gap-8 shrink-0 pt-2 lg:pt-0 lg:border-l lg:border-[#00296b]/12 dark:lg:border-white/10 lg:pl-8">
              <div>
                <p className="text-2xl sm:text-3xl font-bold font-display text-[#00296b] dark:text-white tabular-nums">
                  {String(upcomingCount).padStart(2, '0')}
                </p>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                  Remaining in {formatFy(currentFy)}
                </p>
              </div>
              <div className="border-l border-[#00296b]/12 dark:border-white/10 pl-6 sm:pl-8">
                <p className="text-sm font-bold text-[#00296b] dark:text-white font-display">5 Categories</p>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                  GST · TDS · IT · ROC
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
        <ComplianceCalendarFull fyOptions={fyOptions} />

        {/* Statutory Note */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-[#003f88] dark:text-blue-300 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
              <strong className="text-[#00296b] dark:text-white">Disclaimer: </strong>
              Dates listed reflect standard statutory due dates under the Income-tax Act, CGST Act, and Companies Act. Due-date extensions notified by CBDT, CBIC, or MCA, and QRMP/state-specific schedules, should be verified before filing.
            </p>
          </div>
          <Link
            href="/contact"
            className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-[#00296b] dark:text-white hover:text-[#00509d] dark:hover:text-blue-200 transition-colors print:hidden"
          >
            <span>Need Filing Support?</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </main>
    </div>
  );
}
