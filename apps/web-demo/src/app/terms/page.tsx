import React from 'react';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';

export const metadata: Metadata = {
  title: 'Terms of Use & Engagement Guidelines | Deevars',
  description:
    'Terms of website use, intellectual property, and professional engagement guidelines for Deevars Chartered Accountants.',
};

export default function TermsPage() {
  return (
    <div className="py-10 px-4 sm:px-6 max-w-4xl mx-auto space-y-10">
      <Breadcrumbs items={[{ label: 'Terms of Use' }]} />

      <header className="space-y-3 border-b border-slate-800 pb-6">
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          Terms of Website Use & Professional Guidelines
        </h1>
        <p className="text-xs font-mono text-slate-400">
          Last Updated: March 2026 • Deevars & Co., Chartered Accountants
        </p>
      </header>

      <div className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed space-y-6">
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">1. Acceptance of Terms</h2>
          <p>
            By accessing or browsing this website (https://deevars.com), you acknowledge that you have read, understood, and agreed to be bound by these Terms of Use and the statutory regulatory guidelines issued by the Institute of Chartered Accountants of India (ICAI). If you do not agree with these terms, you should discontinue use of the website immediately.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">2. Informational Character — No Client Relationship Formed</h2>
          <p>
            All content, articles, statutory tax summaries, calculators, and explainers published on this website are provided strictly for general informational and educational purposes. Transmission, receipt, or browsing of information on this website does not create a Chartered Accountant-client relationship between you and Deevars.
          </p>
          <p>
            A formal professional relationship is established solely upon mutual execution of a formal Letter of Engagement outlining the specific scope of services, statutory responsibilities, and agreed consideration.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">3. Not a Substitute for Professional Counsel</h2>
          <p>
            Tax laws, GST notifications, and corporate regulations in India change frequently through circulars and judicial precedents. Generic information on this website should never be acted upon without obtaining personalized professional counsel tailored to your specific financial and legal facts. Deevars expressly disclaims any liability for actions taken or omitted based on any content on this website.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">4. Intellectual Property Rights</h2>
          <p>
            All original editorial articles, infographics, branding marks, and proprietary compilations hosted on this website are the intellectual property of Deevars & Co., Chartered Accountants. Unauthorized reproduction, distribution, or commercial exploitation is prohibited without prior written consent.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">5. Governing Law & Jurisdiction</h2>
          <p>
            These Terms of Use shall be governed by and construed in accordance with the laws of the Republic of India. Any disputes arising out of the use of this website shall be subject to the exclusive jurisdiction of the competent courts in New Delhi, India.
          </p>
        </section>
      </div>
    </div>
  );
}
