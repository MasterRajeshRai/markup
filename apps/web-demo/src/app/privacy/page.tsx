import React from 'react';
import type { Metadata } from 'next';
import { ShieldCheck, Lock, CheckCircle2 } from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';

export const metadata: Metadata = {
  title: 'Privacy & Client Confidentiality Policy | Deevars',
  description:
    'Our commitment to professional secrecy, data protection, and confidentiality under ICAI guidelines and Indian data protection laws.',
};

export default function PrivacyPage() {
  return (
    <div className="py-10 px-4 sm:px-6 max-w-4xl mx-auto space-y-10">
      <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />

      <header className="space-y-3 border-b border-slate-800 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-400/10 text-amber-300 border border-amber-400/30">
          <Lock className="h-3.5 w-3.5 text-amber-400" />
          <span>Statutory Professional Secrecy</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          Privacy & Client Confidentiality Policy
        </h1>
        <p className="text-xs font-mono text-slate-400">
          Last Updated: March 2026 • Governed by the Chartered Accountants Act 1949 & Digital Personal Data Protection Act
        </p>
      </header>

      <div className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed space-y-6">
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">1. Statement of Confidentiality</h2>
          <p>
            At Deevars & Co., Chartered Accountants ("Deevars", "we", "us"), the confidentiality of financial records, business strategies, and client data is an inviolable professional obligation. Under the Chartered Accountants Act 1949 and the Code of Ethics established by the Institute of Chartered Accountants of India (ICAI), Chartered Accountants are legally and ethically bound not to disclose information acquired in the course of professional engagements to third parties without specific authority or legal obligation.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">2. Nature of Information Collected</h2>
          <p>
            In the ordinary course of our engagement and through our website consultation forms, we collect information necessary to deliver professional accounting, auditing, and tax advisory services. This includes:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-300">
            <li>Contact details: Name, corporate identity, official email address, telephone numbers.</li>
            <li>Statutory identification: PAN, TAN, GSTIN, CIN, DIN (upon formal client engagement).</li>
            <li>Financial documentation: Ledgers, trial balances, bank statements, previous tax returns, and audit schedules.</li>
            <li>Technical metadata: IP address, browser user-agent, and submission timestamp for security and spam prevention.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">3. Strict Purpose Limitation</h2>
          <p>
            Information provided to Deevars is used exclusively for:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-300">
            <li>Evaluating client requirements and preparing professional service proposals.</li>
            <li>Executing statutory filings, direct/indirect tax computations, and audit procedures.</li>
            <li>Communicating regulatory deadlines, advance tax reminders, and statutory updates.</li>
            <li>Complying with statutory reporting requirements mandated by Indian law.</li>
          </ul>
          <p>
            Deevars never sells, leases, commercializes, or shares client information with marketing agencies or third-party brokers under any circumstances.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">4. Data Security & Storage Standards</h2>
          <p>
            We implement modern encryption standards, access-controlled cloud repositories, and role-based permissions to prevent unauthorized access, accidental alteration, or disclosure of confidential documents. All team members and article assistants are bound by formal Non-Disclosure Agreements (NDAs).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">5. Direct Inquiries & Data Officer</h2>
          <p>
            For any queries concerning this policy or to request the deletion or correction of your submitted contact details, please contact:
          </p>
          <div className="p-4 rounded-xl border border-slate-800 bg-[#0b132b] text-xs space-y-1 font-mono text-slate-300">
            <p className="font-sans font-bold text-white">Deepesh Varshney, FCA</p>
            <p>Principal Partner & Data Compliance Officer</p>
            <p>Deevars & Co., Chartered Accountants</p>
            <p>Registered Office: {DEEVARS_FIRM_INFO.registeredOffice}</p>
            <p>Email: {DEEVARS_FIRM_INFO.emailPrimary}</p>
            <p>Telephone: {DEEVARS_FIRM_INFO.phonePrimary}</p>
          </div>
        </section>
      </div>
    </div>
  );
}
