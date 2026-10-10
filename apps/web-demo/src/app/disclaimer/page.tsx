import React from 'react';
import type { Metadata } from 'next';
import { Scale, ShieldCheck, AlertCircle } from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';

export const metadata: Metadata = {
  title: 'ICAI Regulatory Disclaimer | Deevars Chartered Accountants',
  description:
    'Mandatory statutory disclaimer adhering to the guidelines issued by the Institute of Chartered Accountants of India (ICAI).',
};

export default function DisclaimerPage() {
  return (
    <div className="py-10 px-4 sm:px-6 max-w-4xl mx-auto space-y-10">
      <Breadcrumbs items={[{ label: 'Regulatory Disclaimer' }]} />

      <header className="space-y-3 border-b border-slate-800 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-400/10 text-amber-300 border border-amber-400/30">
          <Scale className="h-3.5 w-3.5 text-amber-400" />
          <span>Statutory Compliance Notice</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          ICAI Regulatory Disclaimer
        </h1>
        <p className="text-xs font-mono text-slate-400">
          In Accordance with Council Guidelines of the Institute of Chartered Accountants of India (ICAI)
        </p>
      </header>

      <div className="p-6 rounded-2xl border border-amber-500/30 bg-[#0b132b] flex items-start gap-4">
        <AlertCircle className="h-6 w-6 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs sm:text-sm text-slate-200 leading-relaxed">
          <strong className="text-white block font-semibold text-base mb-1">
            Voluntary Access & Non-Solicitation Notice
          </strong>
          <p>
            By accessing this website, the user acknowledges that they are voluntarily seeking information about Deevars & Co., Chartered Accountants, and that there has been no advertisement, personal communication, solicitation, invitation, or inducement of any sort whatsoever by Deevars or any of its partners or members.
          </p>
        </div>
      </div>

      <div className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed space-y-6">
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">1. Adherence to ICAI Regulations</h2>
          <p>
            Under the provisions of the Chartered Accountants Act 1949 and the guidelines issued by the Institute of Chartered Accountants of India (ICAI), Chartered Accountants and CA firms are prohibited from soliciting professional work, advertising, or creating artificial urgency or commercial inducement.
          </p>
          <p>
            This website is maintained solely to provide basic, objective information regarding the firm's areas of practice, registered office location, and general educational material on Indian tax and regulatory developments.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">2. No Guarantee of Outcomes</h2>
          <p>
            Deevars makes no warranty, guarantee, or representation regarding the outcome of any assessment, scrutiny, audit, appeal, refund processing, or tax dispute. Past experience, case studies, or general statutory explanations do not constitute a guarantee of future outcomes before any tax authority, tribunal, or regulatory board.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">3. Informational Content & Professional Consultation</h2>
          <p>
            The information provided on this website does not constitute formal legal, taxation, or accounting advice. Visitors should not act upon any information contained herein without obtaining independent, formal professional counsel tailored to their individual requirements and facts.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">4. Firm Representation</h2>
          <p>
            Deevars & Co., Chartered Accountants operates from its registered office:
          </p>
          <address className="not-italic p-4 rounded-xl border border-slate-800 bg-slate-900/60 font-mono text-xs text-slate-300">
            {DEEVARS_FIRM_INFO.registeredOffice}
            <br />
            Telephone: {DEEVARS_FIRM_INFO.phonePrimary} | Landline: {DEEVARS_FIRM_INFO.phoneLandline}
            <br />
            Email: {DEEVARS_FIRM_INFO.emailPrimary}
          </address>
        </section>
      </div>
    </div>
  );
}
