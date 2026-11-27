import React from 'react';
import type { Metadata } from 'next';
import { FileText, ShieldCheck, Scale, Building2 } from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';

export const metadata: Metadata = {
  title: 'Terms of Use & Engagement Guidelines | Deepesh Varshney & Co.',
  description:
    'Terms of website use, intellectual property, and professional engagement guidelines for Deepesh Varshney & Co., Chartered Accountants.',
  alternates: { canonical: 'https://deevars.com/terms' },
};

export default function TermsPage() {
  return (
    <div className="bg-[#F8F9FE] text-[#00296b] min-h-screen">
      {/* Header */}
      <section className="bg-white border-b border-purple-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-12 space-y-6">
          <Breadcrumbs tone="light" items={[{ label: 'Terms of Use' }]} />

          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-[#E8EFF7] text-[#00296b] border border-[#003f88]/30">
              <FileText className="h-3.5 w-3.5 text-[#003f88]" />
              <span>Practice Guidelines</span>
            </div>
            <h1 className="heading-xl font-display">
              Terms of Website Use &amp; Professional Guidelines
            </h1>
            <p className="text-xs font-mono text-gray-500">
              Deepesh Varshney &amp; Co., Chartered Accountants • FRN: {DEEVARS_FIRM_INFO.frn}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="bg-white border border-purple-100 rounded-3xl p-6 sm:p-10 space-y-8 text-gray-700 leading-relaxed text-sm shadow-sm">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#00296b] border-b border-purple-50 pb-2 font-display">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or browsing this website (<a href="https://deevars.com" className="text-[#00296b] font-bold underline">https://deevars.com</a>), you acknowledge that you have read, understood, and agreed to be bound by these Terms of Use and the statutory regulatory guidelines issued by the Institute of Chartered Accountants of India (ICAI). If you do not agree with these terms, you should discontinue use of the website immediately.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#00296b] border-b border-purple-50 pb-2 font-display">
              2. Informational Character — No Client Relationship Formed
            </h2>
            <p>
              All content, articles, statutory tax summaries, calculators, and explainers published on this website are provided strictly for general informational and educational purposes. Transmission, receipt, or browsing of information on this website does not create a Chartered Accountant-client relationship between you and Deepesh Varshney &amp; Co.
            </p>
            <p>
              A formal professional relationship is established solely upon mutual execution of a formal Letter of Engagement outlining the specific scope of services, statutory responsibilities, and agreed professional consideration.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#00296b] border-b border-purple-50 pb-2 font-display">
              3. Not a Substitute for Professional Counsel
            </h2>
            <p>
              Tax laws, GST notifications, and corporate regulations in India change frequently through circulars and judicial precedents. Generic information on this website should never be acted upon without obtaining personalized professional counsel tailored to your specific financial and legal facts. Deepesh Varshney &amp; Co. expressly disclaims any liability for actions taken or omitted based on any content on this website.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#00296b] border-b border-purple-50 pb-2 font-display">
              4. Intellectual Property Rights
            </h2>
            <p>
              All original editorial articles, infographics, branding marks, and proprietary compilations hosted on this website are the intellectual property of Deepesh Varshney &amp; Co., Chartered Accountants. Unauthorized reproduction, distribution, or commercial exploitation is prohibited without prior written consent.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#00296b] border-b border-purple-50 pb-2 font-display">
              5. Governing Law &amp; Jurisdiction
            </h2>
            <p>
              These Terms of Use shall be governed by and construed in accordance with the laws of the Republic of India. Any disputes arising out of the use of this website shall be subject to the exclusive jurisdiction of the competent courts in New Delhi, India.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
