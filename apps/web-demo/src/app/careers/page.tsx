import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Briefcase,
  BookOpen,
  Scale,
  Users,
  MapPin,
  Mail,
  ArrowRight,
  GraduationCap,
} from 'lucide-react';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';
import { Breadcrumbs } from '@/components/breadcrumbs';

export const metadata: Metadata = {
  title: 'Careers & CA Articleship | Deepesh Varshney & Co. Chartered Accountants',
  description:
    'Explore CA articleship training, semi-qualified, accounting, and CS trainee opportunities at Deepesh Varshney & Co. in New Delhi and Faridabad.',
  openGraph: {
    title: 'Careers & Articleship | Deevars Chartered Accountants',
    description:
      'Build hands-on expertise in statutory audit, direct taxation, GST, and corporate governance.',
    url: 'https://deevars.com/careers',
  },
  alternates: { canonical: 'https://deevars.com/careers' },
};

const HIGHLIGHTS = [
  {
    icon: Scale,
    title: 'Multi-Disciplinary Exposure',
    description: 'Work across statutory audit, direct tax, GST reconciliations, and MCA corporate secretarial filings.',
  },
  {
    icon: Users,
    title: 'Direct Partner Mentorship',
    description: 'Learn directly alongside CA Deepesh Varshney and CS Kavita Parmar rather than in siloed back-office teams.',
  },
  {
    icon: BookOpen,
    title: 'Structured Exam Support',
    description: 'Fair study leave provisions and practical case-study exposure aligned with ICAI & ICSI curricula.',
  },
  {
    icon: GraduationCap,
    title: 'Modern Cloud Workflows',
    description: 'Hands-on experience with Tally Prime, Zoho Books, MCA V3, Income Tax e-filing, and GST portal tools.',
  },
];

const ROLES = [
  {
    title: 'CA Articleship Trainee',
    department: 'Audit, Taxation & Assurance',
    location: 'Badarpur (New Delhi) / Faridabad',
    type: 'Full-Time · ICAI Articleship',
    eligibility: 'Cleared both groups of CA Intermediate (New Scheme) with strong fundamentals in Accounting & Taxation.',
    scope: [
      'Assist in Statutory Audits, Tax Audits (Sec 44AB), and Internal Audits.',
      'Draft ITR computations, GSTR-2B reconciliations, and TDS return working papers.',
      'Participate in client reviews and regulatory documentation preparation.',
    ],
  },
  {
    title: 'Semi-Qualified CA / Audit Executive',
    department: 'Direct Tax & Statutory Audit',
    location: 'Badarpur (New Delhi)',
    type: 'Full-Time',
    eligibility: 'CA Finalist / Inter qualified with 1–3 years of practical articleship or post-articleship experience.',
    scope: [
      'Independently handle finalisation of accounts, balance sheets, and MIS packs.',
      'Manage tax audit schedules (Form 3CD), AIS/26AS reconciliations, and scrutiny replies.',
      'Coordinate junior executives and review monthly compliance trackers.',
    ],
  },
  {
    title: 'Accounting & GST Executive',
    department: 'Indirect Tax & Accounting',
    location: 'Faridabad / New Delhi',
    type: 'Full-Time',
    eligibility: 'B.Com / M.Com with 1–4 years of experience in Tally Prime, GST filings, and payroll/TDS.',
    scope: [
      'Monthly bookkeeping, bank reconciliations, and vendor/debtor ledger hygiene.',
      'Preparation & filing of GSTR-1, GSTR-3B, and quarterly 24Q/26Q TDS returns.',
      'Support client onboarding and documentation under GST & MSME compliance.',
    ],
  },
  {
    title: 'CS Trainee / Secretarial Executive',
    department: 'Corporate Law & MCA',
    location: 'Badarpur (New Delhi)',
    type: 'Full-Time · ICSI Training',
    eligibility: 'CS Executive / Professional cleared candidate with interest in Companies Act & LLP governance.',
    scope: [
      'SPICe+ incorporations, DIR-3 KYC, DPT-3, AOC-4, and MGT-7/7A annual filings.',
      'Drafting board resolutions, AGM notices, minutes, and statutory registers.',
      'Assisting with Startup India (DPIIT) and FEMA/event-based filings.',
    ],
  },
];

export default function CareersPage() {
  return (
    <div className="bg-[#F6F8FC] dark:bg-[#0d0e11] text-[#00296b] dark:text-[#f1f0fb] min-h-screen transition-colors duration-300">
      {/* Executive Hero */}
      <section className="relative bg-white dark:bg-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden">
        <div
          className="absolute -top-36 right-0 w-[36rem] h-[36rem] rounded-full bg-[#00509d]/[0.06] dark:bg-[#00509d]/[0.14] blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-12 lg:pb-16 relative">
          <Breadcrumbs tone="light" items={[{ label: 'Careers' }]} />

          <div className="mt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-[0.16em] bg-[#00296b]/[0.06] dark:bg-white/[0.06] text-[#003f88] dark:text-slate-200 border border-[#00296b]/12 dark:border-white/12">
                <Briefcase className="h-3.5 w-3.5" />
                Careers &amp; Articleship
              </span>

              <h1 className="text-[26px] sm:text-[32px] lg:text-[38px] xl:text-[42px] font-medium tracking-[-0.018em] leading-[1.22] text-[#00296b] dark:text-white font-display">
                Build Your Practice With{' '}
                <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1">
                  Deevars
                </em>
              </h1>

              <p className="text-sm sm:text-base lg:text-[17px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                We welcome disciplined, detail-oriented professionals and CA/CS trainees looking for broad, hands-on exposure across audit, taxation, and corporate governance in Delhi NCR.
              </p>
            </div>

            <a
              href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}?subject=${encodeURIComponent('Application — Deepesh Varshney & Co.')}`}
              className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#00296b] hover:bg-[#003f88] dark:bg-white dark:hover:bg-slate-100 text-white dark:text-[#00296b] text-sm font-bold shadow-sm transition-all self-start lg:self-auto"
            >
              <Mail className="h-4 w-4" />
              <span>Email Your CV</span>
            </a>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16">
        {/* Practice Culture Highlights */}
        <section className="space-y-6">
          <div className="max-w-xl space-y-1.5">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#003f88] dark:text-blue-200/90">
              Why Join Us
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#00296b] dark:text-white tracking-tight">
              A Learning-First Practice Environment
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 space-y-3"
                >
                  <div className="h-10 w-10 rounded-xl bg-[#E8EFF7] dark:bg-white/[0.06] border border-[#00296b]/10 dark:border-white/10 text-[#00296b] dark:text-blue-200 flex items-center justify-center">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <h3 className="text-sm font-bold font-display text-[#00296b] dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Open Roles */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[#00296b]/12 dark:border-white/10">
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#003f88] dark:text-blue-200/90">
                Current Openings
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#00296b] dark:text-white tracking-tight">
                Roles &amp; Articleship Tracks
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Send your resume in PDF format quoting the role title.
            </p>
          </div>

          <div className="space-y-5">
            {ROLES.map((role) => (
              <article
                key={role.title}
                className="rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 p-6 sm:p-7 space-y-5 hover:border-[#003f88]/35 dark:hover:border-white/25 transition-colors"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-0.5 rounded-full bg-[#E8EFF7] dark:bg-white/[0.06] text-[#00296b] dark:text-blue-200 border border-[#00296b]/10 dark:border-white/10">
                        {role.department}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {role.type}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold font-display text-[#00296b] dark:text-white">
                      {role.title}
                    </h3>
                    <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <MapPin className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-300" />
                      <span>{role.location}</span>
                    </p>
                  </div>

                  <a
                    href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}?subject=${encodeURIComponent(`Application: ${role.title}`)}`}
                    className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#00296b] hover:bg-[#003f88] dark:bg-white dark:hover:bg-slate-100 text-white dark:text-[#00296b] text-xs font-bold transition-all self-start"
                  >
                    <span>Apply via Email</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4 border-t border-[#00296b]/8 dark:border-white/8 text-xs sm:text-[13px]">
                  <div className="lg:col-span-5 space-y-1">
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Eligibility
                    </p>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {role.eligibility}
                    </p>
                  </div>
                  <div className="lg:col-span-7 space-y-1.5">
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Key Exposure
                    </p>
                    <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                      {role.scope.map((line) => (
                        <li key={line} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#003f88] dark:bg-blue-300 shrink-0" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* General Application Strip */}
        <section className="relative overflow-hidden rounded-3xl bg-[#040e23] text-white p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 border border-white/10">
          <div
            className="absolute inset-0 bg-[radial-gradient(circle_at_right,#00509d_0%,#00296b_50%,#040e23_100%)] opacity-90 pointer-events-none"
            aria-hidden="true"
          />
          <div className="relative z-10 space-y-1.5 max-w-xl">
            <h2 className="text-xl sm:text-2xl font-bold font-display !text-white">
              Don&apos;t see a matching role listed?
            </h2>
            <p className="text-xs sm:text-sm text-blue-100/80 leading-relaxed">
              We are always pleased to hear from capable graduates, accountants, and ICAI/ICSI trainees. Write to{' '}
              <a href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`} className="text-white font-semibold underline">
                {DEEVARS_FIRM_INFO.emailPrimary}
              </a>
              .
            </p>
          </div>
          <Link
            href="/about"
            className="relative z-10 shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/25 bg-white/[0.08] hover:bg-white/15 text-xs sm:text-sm font-bold text-white transition-colors self-start md:self-auto"
          >
            <span>Learn About Our Firm</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </main>
    </div>
  );
}
