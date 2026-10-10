import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ShieldCheck, Phone } from 'lucide-react';
import { cmsClient, DEEVARS_FIRM_INFO } from '@/lib/cms-client';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { ServicesFilter } from '@/components/services-filter';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Chartered Accountancy Practice Areas & Services | Deevars',
  description:
    'Comprehensive Chartered Accountancy services in Delhi: Income Tax Advisory, GST Compliance, Statutory Audit, Company Incorporation, ROC Filings, and Financial Valuation.',
  openGraph: {
    title: 'Chartered Accountancy Practice Areas & Services | Deevars',
    description:
      'Explore Deevars 9 core CA practice disciplines covering taxation, statutory audit, corporate law, and business advisory.',
    url: 'https://deevars.com/services',
  },
};

export default async function ServicesPage() {
  const services = await cmsClient.getServices();

  return (
    <div className="py-10 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
      <Breadcrumbs items={[{ label: 'Practice Areas' }]} />

      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-400/10 text-amber-300 border border-amber-400/30">
          <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
          <span>ICAI Aligned Practice Disciplines</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
          Comprehensive Chartered Accountancy & Financial Governance
        </h1>
        <p className="text-base text-slate-300 leading-relaxed">
          From direct taxation and GST compliance to statutory audits and corporate structuring, Deevars delivers institutional-grade precision tailored to Indian regulatory frameworks.
        </p>
      </div>

      {/* Filterable Services Grid */}
      <ServicesFilter services={services} />

      {/* Customized Scope Consultation Banner */}
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-[#1c2541] via-[#0b132b] to-[#060a17] border border-amber-500/30 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
        <div className="space-y-2 text-center md:text-left">
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            Need a Customized Compliance or Advisory Scope?
          </h3>
          <p className="text-sm text-slate-300 max-w-xl">
            We structure comprehensive monthly retainer and project-based advisory packages for startups, growing SMEs, and corporations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/contact"
            className="px-6 py-3.5 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 transition-all shadow-xl shadow-amber-500/20 flex items-center gap-2"
          >
            <span>Request Practice Proposal</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
            className="px-5 py-3.5 rounded-xl text-sm font-semibold border border-slate-700 hover:border-slate-500 text-slate-200 transition-colors flex items-center gap-2"
          >
            <Phone className="h-4 w-4 text-amber-400" />
            <span>{DEEVARS_FIRM_INFO.phonePrimary}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
