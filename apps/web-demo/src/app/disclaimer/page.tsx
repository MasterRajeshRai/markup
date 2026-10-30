import React from 'react';
import type { Metadata } from 'next';
import { Scale, ShieldCheck, AlertCircle, Building2, MapPin, Phone, Mail } from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';

export const metadata: Metadata = {
  title: 'ICAI Regulatory Disclaimer | Deepesh Varshney & Co.',
  description:
    'Mandatory statutory disclaimer adhering to the guidelines issued by the Institute of Chartered Accountants of India (ICAI).',
  alternates: { canonical: 'https://deevars.com/disclaimer' },
};

export default function DisclaimerPage() {
  return (
    <div className="bg-[#F8F9FE] text-[#1e1045] min-h-screen">
      {/* Header */}
      <section className="bg-white border-b border-purple-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-12 space-y-6">
          <Breadcrumbs tone="light" items={[{ label: 'Regulatory Disclaimer' }]} />

          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/30">
              <Scale className="h-3.5 w-3.5 text-[#3f37c9]" />
              <span>Statutory Compliance Notice</span>
            </div>
            <h1 className="heading-xl font-display">
              ICAI Regulatory Disclaimer
            </h1>
            <p className="text-xs font-mono text-gray-500">
              In Accordance with Council Guidelines of the Institute of Chartered Accountants of India (ICAI) • FRN: {DEEVARS_FIRM_INFO.frn}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        {/* Notice Card */}
        <div className="p-6 sm:p-8 rounded-2xl border border-purple-200 bg-white shadow-sm flex items-start gap-4">
          <AlertCircle className="h-6 w-6 text-[#3a0ca3] shrink-0 mt-0.5" />
          <div className="space-y-2 text-sm text-gray-700 leading-relaxed">
            <strong className="text-[#1e1045] block font-bold text-base font-display">
              Voluntary Access &amp; Non-Solicitation Notice
            </strong>
            <p>
              By accessing this website (<a href="https://deevars.com" className="text-[#3a0ca3] font-bold underline underline-offset-2">https://deevars.com</a>), the user acknowledges that they are voluntarily seeking information about Deepesh Varshney &amp; Co., Chartered Accountants (Deevars), and that there has been no advertisement, personal communication, solicitation, invitation, or inducement of any sort whatsoever by the firm or any of its partners or team members.
            </p>
          </div>
        </div>

        {/* Clauses */}
        <div className="bg-white border border-purple-100 rounded-3xl p-6 sm:p-10 space-y-8 text-gray-700 leading-relaxed text-sm shadow-sm">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#1e1045] border-b border-purple-50 pb-2 font-display">
              1. Adherence to ICAI Regulations
            </h2>
            <p>
              Under the provisions of the Chartered Accountants Act 1949 and the guidelines issued by the Institute of Chartered Accountants of India (ICAI), Chartered Accountants and CA firms are prohibited from soliciting professional work, advertising, or creating artificial commercial inducement.
            </p>
            <p>
              This website is maintained solely to provide objective information regarding the firm&apos;s areas of practice, registered office locations, leadership credentials, and general educational material on Indian tax and regulatory developments.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#1e1045] border-b border-purple-50 pb-2 font-display">
              2. No Guarantee of Outcomes
            </h2>
            <p>
              Deepesh Varshney &amp; Co. makes no warranty, guarantee, or representation regarding the outcome of any assessment, scrutiny, audit, appeal, refund processing, or tax dispute. Past experience, case studies, or general statutory explanations do not constitute a guarantee of future outcomes before any tax authority, tribunal, or regulatory board.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#1e1045] border-b border-purple-50 pb-2 font-display">
              3. Informational Content &amp; Professional Consultation
            </h2>
            <p>
              The information provided on this website does not constitute formal legal, taxation, or accounting advice. Visitors should not act upon any information contained herein without obtaining independent, formal professional counsel tailored to their individual requirements and facts.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#1e1045] border-b border-purple-50 pb-2 font-display">
              4. Verified Firm Representation &amp; Offices
            </h2>
            <p>
              Deepesh Varshney &amp; Co., Chartered Accountants operates under ICAI Firm Registration Number (FRN) <strong>{DEEVARS_FIRM_INFO.frn}</strong> across the following verified offices:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl border border-purple-100 bg-[#F8F9FE] space-y-2">
                <div className="flex items-center gap-2 text-[#1e1045] font-bold text-xs uppercase tracking-wider">
                  <Building2 className="h-4 w-4 text-[#3a0ca3]" />
                  <span>Head Office (New Delhi)</span>
                </div>
                <p className="text-xs text-gray-700">{DEEVARS_FIRM_INFO.registeredOffice}</p>
                <p className="text-xs font-mono text-gray-600">Mobile: {DEEVARS_FIRM_INFO.phonePrimary}</p>
              </div>

              <div className="p-4 rounded-xl border border-purple-100 bg-[#F8F9FE] space-y-2">
                <div className="flex items-center gap-2 text-[#1e1045] font-bold text-xs uppercase tracking-wider">
                  <MapPin className="h-4 w-4 text-[#3a0ca3]" />
                  <span>Branch Office (Haryana)</span>
                </div>
                <p className="text-xs text-gray-700">{DEEVARS_FIRM_INFO.branchOfficeHaryana}</p>
                <p className="text-xs font-mono text-gray-600">Landline: {DEEVARS_FIRM_INFO.phoneLandline} / {DEEVARS_FIRM_INFO.phoneAlternate}</p>
              </div>
            </div>

            <p className="text-xs text-gray-500 pt-2">
              Official Inquiries: <a href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`} className="text-[#3a0ca3] font-bold underline">{DEEVARS_FIRM_INFO.emailPrimary}</a>
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
