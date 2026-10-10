import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ShieldCheck,
  CheckCircle2,
  Lock,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  Award,
  Users2,
  Scale,
  Building,
} from 'lucide-react';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';
import { Breadcrumbs } from '@/components/breadcrumbs';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Deevars | Professional CA Firm in New Delhi',
  description:
    'Learn about Deevars & Co., Chartered Accountants. Led by Deepesh Varshney, providing direct taxation, GST compliance, statutory audit, and corporate governance from New Delhi.',
  openGraph: {
    title: 'About Deevars | Professional CA Firm in New Delhi',
    description:
      'Firm profile, professional philosophy, leadership, and ethical standards of Deevars Chartered Accountants.',
    url: 'https://deevars.com/about',
  },
};

export default function AboutPage() {
  return (
    <div className="py-10 px-4 sm:px-6 max-w-7xl mx-auto space-y-16">
      <Breadcrumbs items={[{ label: 'About Firm' }]} />

      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-400/10 text-amber-300 border border-amber-400/30">
          <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
          <span>Chartered Accountancy Practice • New Delhi</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
          Financial Clarity, Statutory Rigor & Ethical Governance
        </h1>
        <p className="text-base text-slate-300 leading-relaxed">
          Deevars is an established Chartered Accountancy practice founded on the bedrock of precision, confidentiality, and uncompromising professional integrity.
        </p>
      </div>

      {/* Philosophy & Purpose */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="space-y-5">
          <span className="text-xs font-semibold font-mono uppercase text-amber-400 tracking-wider">
            Our Professional Philosophy
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Bridging Traditional Prudence with Modern Digital Agility
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            In an era of relentless regulatory evolution, businesses and individuals cannot afford fragmented compliance or reactive record-keeping. At Deevars, we believe that true financial stewardship lies in anticipating regulatory shifts before they impact cash flow or operations.
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            Whether representing corporate clients in complex scrutiny proceedings, reconciling intricate multi-state GST input credits, or structuring early-stage ventures for institutional investment, we ground every recommendation in statutory law and practical business viability.
          </p>
        </div>

        <div className="deevars-card p-8 rounded-3xl border border-amber-500/20 bg-[#0b132b]/80 space-y-4">
          <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">
            Core Practice Commitments
          </h3>
          <ul className="space-y-3.5 text-xs sm:text-sm text-slate-300">
            <li className="flex items-start gap-3">
              <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Strict ICAI Ethical Adherence: </strong>
                Complete alignment with the Code of Ethics established by the Institute of Chartered Accountants of India.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Lock className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Total Client Confidentiality: </strong>
                Rigorous operational protocols safeguarding financial statements, tax records, and strategic plans.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Scale className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Zero Guesswork & Precision: </strong>
                Every computation is cross-verified against official government notifications, circulars, and statutes.
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* Founder & Principal Profile */}
      <section className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-[#1c2541] via-[#0b132b] to-[#060a17] border border-amber-500/30 shadow-2xl">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <span className="text-xs font-mono font-bold uppercase text-amber-400 tracking-wider">
                Practice Leadership
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                Deepesh Varshney
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Founder & Principal Partner • Chartered Accountant
              </p>
            </div>
            <div className="h-14 w-14 rounded-2xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-400 text-2xl font-black">
              DV
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Leading the practice with over a decade of dedicated professional experience, Deepesh Varshney spearheads direct tax advisory, corporate governance, and complex financial structuring at Deevars. His advisory methodology combines deep analytical rigor with accessible, client-centric counsel.
          </p>

          <p className="text-sm text-slate-400 leading-relaxed">
            Under his leadership, Deevars has supported a diverse clientele encompassing individual taxpayers, emerging technology startups, trading syndicates, and established Private Limited companies across Delhi NCR and pan-India.
          </p>

          <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-slate-300 font-mono">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-amber-400" />
              <a href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`} className="hover:text-amber-400">
                {DEEVARS_FIRM_INFO.emailPrimary}
              </a>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-amber-400" />
              <a href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`} className="hover:text-amber-400">
                {DEEVARS_FIRM_INFO.phonePrimary}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Physical Office & Verifiable Credibility */}
      <section className="deevars-card p-8 sm:p-10 rounded-3xl space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-semibold font-mono uppercase text-amber-400 tracking-wider">
            Registered Presence
          </span>
          <h2 className="text-2xl font-black text-white">
            Accessible Physical Headquarters in Delhi NCR
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            We welcome clients for in-person document reviews and strategic consultations at our registered office in Badarpur, New Delhi.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 text-xs text-slate-300">
          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-2">
            <div className="flex items-center gap-2 text-amber-400 font-bold">
              <MapPin className="h-4 w-4" />
              <span>Office Location</span>
            </div>
            <address className="not-italic text-slate-400 leading-relaxed">
              {DEEVARS_FIRM_INFO.registeredOffice}
            </address>
          </div>

          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-2">
            <div className="flex items-center gap-2 text-amber-400 font-bold">
              <Phone className="h-4 w-4" />
              <span>Direct Telephones</span>
            </div>
            <div className="space-y-1 font-mono text-slate-400">
              <p>Primary: {DEEVARS_FIRM_INFO.phonePrimary}</p>
              <p>Landline: {DEEVARS_FIRM_INFO.phoneLandline}</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-2">
            <div className="flex items-center gap-2 text-amber-400 font-bold">
              <Building className="h-4 w-4" />
              <span>Office Timings</span>
            </div>
            <div className="space-y-1 text-slate-400">
              <p>{DEEVARS_FIRM_INFO.workingHours}</p>
              <p>Sunday: Closed</p>
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <div className="text-center space-y-4 pt-6">
        <h3 className="text-xl font-bold text-white">
          Begin Your Engagement with Deevars
        </h3>
        <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
          Contact our team to schedule a confidential discussion regarding your taxation, accounting, or compliance requirements.
        </p>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 transition-all shadow-xl shadow-amber-500/20"
        >
          <span>Schedule a Consultation</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
