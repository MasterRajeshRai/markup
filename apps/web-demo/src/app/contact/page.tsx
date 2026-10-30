import React from 'react';
import type { Metadata } from 'next';
import {
  MapPin, Phone, Mail, Clock, ShieldCheck, CheckCircle2,
  CalendarCheck, Building, Landmark, Compass
} from 'lucide-react';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { ContactForm } from '@/components/contact-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact & Book a Consultation | Deepesh Varshney & Co.',
  description:
    'Contact Deepesh Varshney & Co., Chartered Accountants in Delhi & Haryana. Call +91 95825 37692 or submit an online inquiry for direct tax, GST, and statutory audit advisory.',
  openGraph: {
    title: 'Contact & Book a Consultation | Deepesh Varshney & Co.',
    description:
      'Schedule a professional consultation with Deepesh Varshney & Co. Chartered Accountants. Direct lines, registered office address in Badarpur (Delhi) & branch in Faridabad (Haryana).',
    url: 'https://deevars.com/contact',
  },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams?: Promise<{ service?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const preselectedService = resolvedParams?.service || '';

  return (
    <div className="bg-[#F8F9FE] text-[#1e1045] pb-16">
      {/* ── HEADER SECTION ── */}
      <section className="bg-white border-b border-purple-100 py-10 px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute inset-0 dot-grid opacity-25 pointer-events-none" />
        <div className="max-w-7xl mx-auto space-y-4 relative">
          <Breadcrumbs tone="light" items={[{ label: 'Contact Us' }]} />

          <div className="max-w-3xl space-y-3 pt-2">
            <span className="section-label">Direct Practice Lines</span>
            <h1 className="heading-xl font-display text-[#1e1045]">
              Connect with Deepesh Varshney &amp; Co.{' '}
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#3a0ca3] via-[#3f37c9] to-[#4361ee]">
                Chartered Accountants
              </span>
            </h1>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed font-normal">
              Whether you require immediate assistance with an income tax scrutiny notice, year-end statutory audit, monthly GST filings, or incorporation structuring—our partners are here to assist.
            </p>
          </div>
        </div>
      </section>

      {/* ── MAIN CONTENT: DUAL COLUMN ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

          {/* Left Column (5 cols): Office Details & Standards */}
          <div className="lg:col-span-5 space-y-6">
            {/* Delhi Head Office */}
            <div className="dv-card p-6 sm:p-7 rounded-2xl space-y-4 border border-purple-100">
              <div className="flex items-center gap-2.5 pb-3 border-b border-purple-50">
                <div className="h-9 w-9 rounded-xl bg-[#EDE9FE] text-[#3a0ca3] flex items-center justify-center">
                  <Landmark className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-black text-[#1e1045] uppercase tracking-wider font-display">Delhi Registered Office</h2>
                  <p className="text-[11px] text-gray-500">Head Office</p>
                </div>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-gray-600">
                <div className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-[#3a0ca3] shrink-0 mt-0.5" />
                  <address className="not-italic leading-relaxed">
                    {DEEVARS_FIRM_INFO.registeredOffice}
                  </address>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone className="h-4 w-4 text-[#3a0ca3] shrink-0 mt-0.5" />
                  <div>
                    <a
                      href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
                      className="block font-bold text-[#1e1045] hover:text-[#3a0ca3] transition-colors"
                    >
                      {DEEVARS_FIRM_INFO.phonePrimary} (Primary)
                    </a>
                    <span className="block text-gray-500 text-xs">
                      Landline: {DEEVARS_FIRM_INFO.phoneLandline} / {DEEVARS_FIRM_INFO.phoneAlternate}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Mail className="h-4 w-4 text-[#3a0ca3] shrink-0 mt-0.5" />
                  <div>
                    <a
                      href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`}
                      className="block font-semibold text-[#1e1045] hover:text-[#3a0ca3]"
                    >
                      {DEEVARS_FIRM_INFO.emailPrimary}
                    </a>
                    <a
                      href={`mailto:${DEEVARS_FIRM_INFO.emailSecondary}`}
                      className="block text-xs text-gray-500 hover:text-[#3a0ca3]"
                    >
                      {DEEVARS_FIRM_INFO.emailSecondary}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Haryana Branch Office */}
            <div className="dv-card p-6 sm:p-7 rounded-2xl space-y-4 border border-purple-100">
              <div className="flex items-center gap-2.5 pb-3 border-b border-purple-50">
                <div className="h-9 w-9 rounded-xl bg-purple-50 text-[#3f37c9] flex items-center justify-center">
                  <Building className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-black text-[#1e1045] uppercase tracking-wider font-display">Haryana Branch Office</h2>
                  <p className="text-[11px] text-gray-500">Faridabad Center</p>
                </div>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-gray-600">
                <div className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-[#3a0ca3] shrink-0 mt-0.5" />
                  <address className="not-italic leading-relaxed">
                    {DEEVARS_FIRM_INFO.branchOfficeHaryana}
                  </address>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="h-4 w-4 text-[#3a0ca3] shrink-0 mt-0.5" />
                  <p className="text-xs text-gray-500">
                    {DEEVARS_FIRM_INFO.workingHours} (Sundays Closed)
                  </p>
                </div>
              </div>
            </div>

            {/* Engagement Standards Card */}
            <div className="dv-card p-6 rounded-2xl space-y-3 bg-[#EDE9FE]/50 border-purple-200">
              <div className="flex items-center gap-2 text-xs font-bold text-[#3a0ca3] uppercase tracking-wider">
                <ShieldCheck className="h-4 w-4 text-[#3f37c9]" />
                <span>Our Engagement Standards</span>
              </div>
              <ul className="space-y-2 text-xs text-gray-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#3f37c9] shrink-0 mt-0.5" />
                  <span>Confidential review of your books and past tax filings</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#3f37c9] shrink-0 mt-0.5" />
                  <span>Prompt response within 1 business day guaranteed</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#3f37c9] shrink-0 mt-0.5" />
                  <span>Both in-person consultations (Delhi NCR) and secure digital meetings</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column (7 cols): Consultation Form */}
          <div className="lg:col-span-7">
            <div className="dv-card p-6 sm:p-10 rounded-3xl border border-purple-100 shadow-xl space-y-6">
              <div className="space-y-1 pb-4 border-b border-purple-50">
                <h2 className="text-xl sm:text-2xl font-black text-[#1e1045] font-display">
                  Schedule a Consultation
                </h2>
                <p className="text-xs sm:text-sm text-gray-500">
                  Please provide your contact information and requirement brief. Our senior partners will review and respond promptly.
                </p>
              </div>

              <ContactForm preselectedService={preselectedService} />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
