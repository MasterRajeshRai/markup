import React from 'react';
import type { Metadata } from 'next';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ShieldCheck,
  CheckCircle2,
  CalendarCheck,
} from 'lucide-react';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { ContactForm } from '@/components/contact-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact & Book a Consultation | Deevars Chartered Accountants',
  description:
    'Contact Deevars & Co., Chartered Accountants in Badarpur, New Delhi. Call +91 95825 37692 or submit an online inquiry for direct tax, GST, and audit advisory.',
  openGraph: {
    title: 'Contact & Book a Consultation | Deevars Chartered Accountants',
    description:
      'Schedule a professional consultation with Deevars Chartered Accountants in New Delhi. Direct lines, registered office address, and consultation form.',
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
    <div className="py-10 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
      <Breadcrumbs items={[{ label: 'Contact Us' }]} />

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-400/10 text-amber-300 border border-amber-400/30">
          <CalendarCheck className="h-3.5 w-3.5 text-amber-400" />
          <span>Professional Consultation & Engagement</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
          Connect with Deevars Chartered Accountants
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          Whether you need urgent assistance with a tax filing deadline, scrutiny notice defense, monthly bookkeeping, or incorporation structuring, we are ready to assist.
        </p>
      </div>

      {/* Dual Column Layout: Contact Info & Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column (5 cols): Office Details, Direct Channels & Assurance */}
        <div className="lg:col-span-5 space-y-8">
          {/* Office Contact Card */}
          <div className="deevars-card p-6 sm:p-8 rounded-3xl border border-amber-500/30 bg-[#0b132b] space-y-6">
            <div className="space-y-1 border-b border-slate-800 pb-4">
              <span className="text-xs font-mono font-bold uppercase text-amber-400">
                Direct Practice Lines
              </span>
              <h2 className="text-xl font-bold text-white">Registered Office</h2>
            </div>

            <div className="space-y-5 text-xs sm:text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-white font-semibold mb-1">
                    Headquarters
                  </strong>
                  <address className="not-italic text-slate-400 leading-relaxed">
                    {DEEVARS_FIRM_INFO.registeredOffice}
                  </address>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="font-mono">
                  <strong className="block text-white font-sans font-semibold mb-1">
                    Telephone Numbers
                  </strong>
                  <a
                    href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
                    className="block text-slate-200 hover:text-amber-400 transition-colors"
                  >
                    Mobile: {DEEVARS_FIRM_INFO.phonePrimary}
                  </a>
                  <span className="block text-slate-400 text-xs mt-0.5">
                    Landline: {DEEVARS_FIRM_INFO.phoneLandline}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-white font-semibold mb-1">
                    Electronic Mail
                  </strong>
                  <a
                    href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`}
                    className="block text-slate-200 hover:text-amber-400 transition-colors"
                  >
                    Direct: {DEEVARS_FIRM_INFO.emailPrimary}
                  </a>
                  <a
                    href={`mailto:${DEEVARS_FIRM_INFO.emailAccounts}`}
                    className="block text-slate-400 text-xs hover:text-amber-400 transition-colors mt-0.5"
                  >
                    Compliance: {DEEVARS_FIRM_INFO.emailAccounts}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-white font-semibold mb-1">
                    Office Hours
                  </strong>
                  <p className="text-slate-400">{DEEVARS_FIRM_INFO.workingHours}</p>
                  <p className="text-slate-500 text-xs">Sundays & Gazetted Holidays: Closed</p>
                </div>
              </div>
            </div>
          </div>

          {/* Engagement Standards Card */}
          <div className="deevars-card p-6 rounded-2xl space-y-4">
            <div className="flex items-center gap-2.5 text-xs font-bold text-amber-400 uppercase tracking-wider">
              <ShieldCheck className="h-4 w-4" />
              <span>Engagement Standards</span>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>Confidential review of your books and past tax filings</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>Response guaranteed within 1 business day</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>Both in-person (Delhi NCR) and secure virtual meetings supported</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Column (7 cols): Consultation Form */}
        <div className="lg:col-span-7">
          <div className="deevars-card p-6 sm:p-10 rounded-3xl border border-slate-800 bg-[#0b132b]/90 space-y-6 shadow-2xl">
            <div className="space-y-1 border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-bold text-white">Book a Professional Consultation</h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Please provide your contact information and brief details regarding your requirement.
              </p>
            </div>

            <ContactForm preselectedService={preselectedService} />
          </div>
        </div>
      </div>
    </div>
  );
}
