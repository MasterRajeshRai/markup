import React from 'react';
import Link from 'next/link';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Shield,
  ArrowRight,
  Building,
} from 'lucide-react';
import { DEEVARS_FIRM_INFO, FALLBACK_SERVICES } from '@/lib/cms-client';

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-[#060a17] text-slate-400">
      {/* Upper Pre-Footer Callout */}
      <div className="border-b border-slate-800/80 bg-gradient-to-b from-[#0b132b]/60 to-transparent py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-xl md:text-2xl font-bold text-white">
              Schedule a Direct Consultation with Deevars
            </h3>
            <p className="text-sm text-slate-400 max-w-xl">
              Discuss your direct tax, GST, statutory audit, or corporate structuring requirements with qualified Chartered Accountants.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/contact"
              className="px-6 py-3 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2"
            >
              <span>Schedule Consultation</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
              className="px-5 py-3 rounded-xl text-sm font-semibold border border-slate-700 hover:border-slate-500 text-slate-200 transition-colors flex items-center gap-2"
            >
              <Phone className="h-4 w-4 text-amber-400" />
              <span>{DEEVARS_FIRM_INFO.phonePrimary}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main 4-Column Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Column 1: Firm Overview & ICAI Commitment */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-[#1c2541] border border-amber-500/40 flex items-center justify-center">
              <span className="font-extrabold text-amber-400 text-base">D</span>
            </div>
            <div>
              <span className="font-extrabold text-lg text-white tracking-tight">DEEVARS</span>
              <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-medium">
                Chartered Accountants
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Deevars is an established Chartered Accountancy practice in New Delhi offering institutional financial clarity, direct and indirect taxation, corporate governance, and statutory assurance.
          </p>

          <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/60 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
              <Shield className="h-3.5 w-3.5" />
              <span>Professional Standards</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-tight">
              Adhering strictly to the Code of Ethics established by the Institute of Chartered Accountants of India (ICAI).
            </p>
          </div>
        </div>

        {/* Column 2: Core Practice Areas */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
            Practice Disciplines
          </h4>
          <ul className="space-y-2 text-xs">
            {FALLBACK_SERVICES.slice(0, 7).map((s, idx) => (
              <li key={idx}>
                <Link
                  href={`/services/${s.slug}`}
                  className="hover:text-amber-400 transition-colors flex items-center gap-1.5"
                >
                  <span className="text-amber-400/60">•</span>
                  <span>{s.title}</span>
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/services"
                className="text-amber-400 hover:text-amber-300 font-semibold pt-1 inline-block"
              >
                View All 9 Practice Areas →
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Corporate & Client Resources */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
            Client Resources
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/about" className="hover:text-amber-400 transition-colors">
                About Deevars & Founder Profile
              </Link>
            </li>
            <li>
              <Link href="/articles" className="hover:text-amber-400 transition-colors">
                Insights, Tax Updates & Circulars
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-amber-400 transition-colors">
                Book a Consultation
              </Link>
            </li>
            <li>
              <Link href="/services/startup-sme-support" className="hover:text-amber-400 transition-colors">
                Startup India & 80-IAC Advisory
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-amber-400 transition-colors">
                Client Confidentiality Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-amber-400 transition-colors">
                Terms of Engagement
              </Link>
            </li>
            <li>
              <Link href="/disclaimer" className="hover:text-amber-400 transition-colors">
                ICAI Regulatory Disclaimer
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Registered Office & Contact Info */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
            Registered Office
          </h4>
          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <address className="not-italic leading-relaxed text-slate-300">
                {DEEVARS_FIRM_INFO.registeredOffice}
              </address>
            </div>

            <div className="flex items-start gap-2.5 font-mono">
              <Phone className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <a
                  href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
                  className="block hover:text-amber-400 transition-colors text-slate-200"
                >
                  {DEEVARS_FIRM_INFO.phonePrimary}
                </a>
                <span className="block text-slate-400 text-[11px]">
                  Landline: {DEEVARS_FIRM_INFO.phoneLandline}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Mail className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <a
                  href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`}
                  className="block hover:text-amber-400 transition-colors text-slate-200"
                >
                  {DEEVARS_FIRM_INFO.emailPrimary}
                </a>
                <a
                  href={`mailto:${DEEVARS_FIRM_INFO.emailAccounts}`}
                  className="block text-slate-400 text-[11px] hover:text-amber-400"
                >
                  {DEEVARS_FIRM_INFO.emailAccounts}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <span className="text-slate-300">{DEEVARS_FIRM_INFO.workingHours}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Regulatory Disclaimer & Copyright Bar */}
      <div className="border-t border-slate-800/80 bg-[#040710] py-8 px-4 sm:px-6 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 text-[11px] leading-relaxed text-slate-400">
            <span className="font-semibold text-slate-300">ICAI Regulatory Notice: </span>
            As per the rules of the Institute of Chartered Accountants of India (ICAI), Chartered Accountants in India are prohibited from soliciting work or advertising. The contents of this website are intended solely for general informational purposes to provide existing and prospective clients with insight into our firm's practice disciplines upon request. This website does not constitute an advertisement, personal communication, solicitation, invitation, or inducement of any sort whatsoever.
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 text-[11px]">
            <p>© 2026 Deevars & Co., Chartered Accountants. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <Link href="/privacy" className="hover:text-slate-200 transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-slate-200 transition-colors">
                Terms of Use
              </Link>
              <Link href="/disclaimer" className="hover:text-slate-200 transition-colors">
                Disclaimer
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
