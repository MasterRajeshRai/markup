import React from 'react';
import type { Metadata } from 'next';
import { ShieldCheck, Lock, CheckCircle2, UserCheck, Mail, Phone, Building2 } from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';

export const metadata: Metadata = {
  title: 'Privacy & Client Confidentiality Policy | Deepesh Varshney & Co.',
  description:
    'Our statutory commitment to professional secrecy, data protection, and confidentiality under ICAI Code of Ethics and the Digital Personal Data Protection Act.',
  alternates: { canonical: 'https://deevars.com/privacy' },
};

export default function PrivacyPage() {
  return (
    <div className="bg-[#FAFAF6] text-[#023C6C] min-h-screen">
      {/* Header */}
      <section className="bg-[#F5F3EC] border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-12 space-y-6">
          <Breadcrumbs tone="light" items={[{ label: 'Privacy Policy' }]} />

          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-[#EDF7EA] text-[#023C6C] border border-[#66AC4C]/40">
              <Lock className="h-3.5 w-3.5 text-[#66AC4C]" />
              <span>Statutory Professional Secrecy</span>
            </div>
            <h1 className="heading-xl">
              Privacy & Client Confidentiality Policy
            </h1>
            <p className="text-xs font-mono text-gray-500">
              Governed by the Chartered Accountants Act 1949 & Digital Personal Data Protection (DPDP) Act • FRN: {DEEVARS_FIRM_INFO.frn}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-10 space-y-8 text-gray-700 leading-relaxed text-sm">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#023C6C] border-b border-gray-100 pb-2 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#66AC4C]" />
              <span>1. Statement of Confidentiality & Code of Ethics</span>
            </h2>
            <p>
              At Deepesh Varshney & Co., Chartered Accountants ("Deevars", "we", "us"), the confidentiality of financial records, business strategies, and client data is an inviolable professional obligation. Under the Chartered Accountants Act 1949 and the Code of Ethics established by the Institute of Chartered Accountants of India (ICAI), Chartered Accountants are legally and ethically bound not to disclose information acquired in the course of professional engagements to third parties without specific authority or statutory requirement.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#023C6C] border-b border-gray-100 pb-2">
              2. Nature of Information Collected
            </h2>
            <p>
              In the ordinary course of our professional engagement and through our website consultation forms, we collect information necessary to deliver professional accounting, auditing, and tax advisory services:
            </p>
            <ul className="space-y-2 text-sm text-gray-700 pt-1">
              {[
                'Contact Information: Name, official email, phone numbers, and corporate entity name.',
                'Statutory Identifiers: Permanent Account Number (PAN), Tax Deduction Account Number (TAN), GSTIN, CIN, and DIN (collected upon formal engagement).',
                'Financial Documentation: Ledgers, trial balances, bank statements, past income tax returns, audit schedules, and payroll registers.',
                'Technical Data: IP address, device metadata, and submission timestamp collected for security and fraud prevention.',
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#66AC4C] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#023C6C] border-b border-gray-100 pb-2">
              3. Strict Purpose Limitation
            </h2>
            <p>
              Information entrusted to Deepesh Varshney & Co. is used exclusively for:
            </p>
            <ul className="space-y-2 text-sm text-gray-700 pt-1">
              {[
                'Evaluating client requirements and preparing professional engagement scopes.',
                'Executing statutory filings, tax computations, transfer pricing documentation, and audit procedures.',
                'Communicating regulatory deadlines, advance tax schedules, and statutory amendments.',
                'Satisfying regulatory requirements mandated by ICAI, MCA, GSTN, and CBDT.',
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#66AC4C] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="pt-2 font-medium text-[#023C6C]">
              We never sell, rent, commercialize, or share client information with third-party brokers, advertisers, or aggregators under any circumstances.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#023C6C] border-b border-gray-100 pb-2">
              4. Data Security & Storage Standards
            </h2>
            <p>
              We implement industry-grade encryption, encrypted storage repositories, and role-based access controls to safeguard confidential records from unauthorized access, accidental alteration, or disclosure. All team members, articled assistants, and administrative staff operate under executed Non-Disclosure Agreements (NDAs).
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#023C6C] border-b border-gray-100 pb-2">
              5. Data Privacy Officer & Inquiries
            </h2>
            <p>
              For inquiries regarding this privacy statement or to exercise your rights under the Digital Personal Data Protection Act, please contact our designated compliance officer:
            </p>

            <div className="p-6 rounded-2xl border border-gray-200 bg-[#F5F3EC] space-y-3 max-w-lg">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-[#EDF7EA] border border-[#66AC4C]/40 flex items-center justify-center font-bold text-xs text-[#023C6C]">
                  DV
                </div>
                <div>
                  <h3 className="font-bold text-[#023C6C] text-base">CA Deepesh Varshney, FCA</h3>
                  <p className="text-xs text-gray-600">Managing Partner & Data Compliance Officer</p>
                </div>
              </div>
              <div className="space-y-1.5 text-xs text-gray-700 font-mono pt-2 border-t border-gray-200">
                <p>Firm: Deepesh Varshney & Co., Chartered Accountants (FRN {DEEVARS_FIRM_INFO.frn})</p>
                <p>Head Office: {DEEVARS_FIRM_INFO.registeredOffice}</p>
                <p>Email: {DEEVARS_FIRM_INFO.emailPrimary}</p>
                <p>Mobile: {DEEVARS_FIRM_INFO.phonePrimary}</p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
