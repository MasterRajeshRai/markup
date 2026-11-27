import React from 'react';
import Link from 'next/link';
import { MapPin, Phone, Mail, Clock, Shield, ArrowRight } from 'lucide-react';
import { DEEVARS_FIRM_INFO, FALLBACK_SERVICES } from '@/lib/cms-client';

export function Footer() {
  return (
    <footer className="bg-white dark:bg-[#0d0e11] text-gray-600 dark:text-slate-300 border-t border-purple-100 dark:border-purple-900/40 transition-colors duration-300">

      {/* Pre-footer CTA strip */}
      <div className="border-b border-purple-200/70 dark:border-white/10 py-10 px-4 sm:px-6 bg-gradient-to-r from-[#E8EFF7] via-[#F0F5FA] to-[#E8EFF7] dark:from-[#0d0e11] dark:via-[#15171c] dark:to-[#0d0e11] transition-colors duration-300">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-black text-[#00296b] dark:text-white font-display">
              Schedule a Direct Consultation with Deevars
            </h3>
            <p className="text-sm text-gray-600 dark:text-purple-200/80 mt-1 max-w-xl">
              Discuss your tax, audit, or corporate structuring requirements with experienced Chartered Accountants.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/contact"
              className="px-6 py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-[#00296b] to-[#003f88] hover:from-[#003f88] hover:to-[#00509d] transition-all flex items-center gap-2 shadow-md shadow-[#00296b]/20"
            >
              <span>Schedule Consultation</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
              className="px-5 py-3 rounded-xl text-sm font-semibold border border-[#00296b]/20 dark:border-purple-300/30 hover:border-[#00296b] dark:hover:border-purple-300/60 bg-white dark:bg-transparent text-[#00296b] dark:text-white transition-colors flex items-center gap-2 shadow-2xs"
            >
              <Phone className="h-4 w-4 text-[#00296b] dark:text-[#4cc9f0]" />
              <span>{DEEVARS_FIRM_INFO.phonePrimary}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main 4-column grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

        {/* Column 1: Brand */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-[#00296b] to-[#003f88] flex items-center justify-center border border-white/20 shadow-md">
              <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none">
                <path
                  d="M18 3L4 9V17C4 25.5 10 32 18 34C26 32 32 25.5 32 17V9L18 3Z"
                  stroke="#4cc9f0"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 11H17.5C21.09 11 24 13.91 24 17.5C24 21.09 21.09 24 17.5 24H12V11Z"
                  stroke="#fff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M12 17.5H23.5" stroke="#4cc9f0" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <span className="font-black text-lg text-[#00296b] dark:text-white tracking-tight font-display">
                DEEVARS
              </span>
              <span className="block text-[10px] uppercase tracking-wider text-[#003f88] dark:text-purple-300 font-semibold">
                Chartered Accountants
              </span>
            </div>
          </div>
          <p className="text-xs text-gray-600 dark:text-purple-200/70 leading-relaxed">
            An established Chartered Accountancy practice in New Delhi offering financial clarity,
            direct and indirect taxation, corporate governance, and statutory assurance.
          </p>
          <div className="p-3.5 rounded-xl border border-purple-100 dark:border-white/10 bg-[#F8F9FE] dark:bg-white/5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#00296b] dark:text-[#4cc9f0]">
              <Shield className="h-3.5 w-3.5" /> Professional Standards
            </div>
            <p className="text-[11px] text-gray-500 dark:text-purple-200/70 leading-tight">
              Adhering to the Code of Ethics established by the Institute of Chartered Accountants of India (ICAI).
            </p>
          </div>
        </div>

        {/* Column 2: Practice areas */}
        <div className="space-y-3">
          <h4 className="text-sm font-black text-[#00296b] dark:text-white uppercase tracking-wider pb-2 border-b border-purple-100 dark:border-white/10 font-display">
            Practice Disciplines
          </h4>
          <ul className="space-y-2 text-xs">
            {FALLBACK_SERVICES.slice(0, 7).map((s, idx) => (
              <li key={idx}>
                <Link
                  href={`/services/${s.slug}`}
                  className="hover:text-[#00296b] dark:hover:text-[#4cc9f0] transition-colors flex items-center gap-1.5 text-gray-600 dark:text-purple-200/80"
                >
                  <span className="text-[#003f88] font-bold">•</span> {s.title}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/services"
                className="text-[#00296b] dark:text-[#4cc9f0] hover:underline dark:hover:text-white font-bold pt-1 inline-block"
              >
                View All 9 Practice Areas →
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Resources */}
        <div className="space-y-3">
          <h4 className="text-sm font-black text-[#00296b] dark:text-white uppercase tracking-wider pb-2 border-b border-purple-100 dark:border-white/10 font-display">
            Client Resources
          </h4>
          <ul className="space-y-2 text-xs">
            {[
              { label: 'About Deevars & Founder', url: '/about' },
              { label: 'Tax Insights & Updates', url: '/articles' },
              { label: 'Book a Consultation', url: '/contact' },
              { label: 'Startup India & 80-IAC', url: '/services/startup-sme-support' },
              { label: 'Client Confidentiality Policy', url: '/privacy' },
              { label: 'Terms of Engagement', url: '/terms' },
              { label: 'ICAI Regulatory Disclaimer', url: '/disclaimer' },
            ].map((link, i) => (
              <li key={i}>
                <Link
                  href={link.url}
                  className="hover:text-[#00296b] dark:hover:text-[#4cc9f0] transition-colors text-gray-600 dark:text-purple-200/80"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4: Contact */}
        <div className="space-y-3">
          <h4 className="text-sm font-black text-[#00296b] dark:text-white uppercase tracking-wider pb-2 border-b border-purple-100 dark:border-white/10 font-display">
            Registered Office
          </h4>
          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-[#00296b] dark:text-[#4cc9f0] shrink-0 mt-0.5" />
              <address className="not-italic leading-relaxed text-gray-600 dark:text-purple-200/90">
                {DEEVARS_FIRM_INFO.registeredOffice}
              </address>
            </div>
            <div className="flex items-start gap-2.5 font-mono">
              <Phone className="h-4 w-4 text-[#00296b] dark:text-[#4cc9f0] shrink-0 mt-0.5" />
              <div>
                <a
                  href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
                  className="block hover:text-[#00296b] dark:hover:text-[#4cc9f0] transition-colors text-[#00296b] dark:text-white font-semibold"
                >
                  {DEEVARS_FIRM_INFO.phonePrimary}
                </a>
                <span className="block text-gray-400 dark:text-purple-300/60 text-[11px]">
                  Landline: {DEEVARS_FIRM_INFO.phoneLandline}
                </span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="h-4 w-4 text-[#00296b] dark:text-[#4cc9f0] shrink-0 mt-0.5" />
              <div>
                <a
                  href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`}
                  className="block hover:text-[#00296b] dark:hover:text-[#4cc9f0] transition-colors text-[#00296b] dark:text-white"
                >
                  {DEEVARS_FIRM_INFO.emailPrimary}
                </a>
                <a
                  href={`mailto:${DEEVARS_FIRM_INFO.emailAccounts}`}
                  className="block text-gray-400 dark:text-purple-300/60 text-[11px] hover:text-[#00296b] dark:hover:text-[#4cc9f0]"
                >
                  {DEEVARS_FIRM_INFO.emailAccounts}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="h-4 w-4 text-[#00296b] dark:text-[#4cc9f0] shrink-0 mt-0.5" />
              <span className="text-gray-600 dark:text-purple-200/90">
                {DEEVARS_FIRM_INFO.workingHours}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ICAI disclaimer + copyright */}
      <div className="border-t border-purple-100 dark:border-white/10 bg-[#F8F9FE] dark:bg-[#080415] py-8 px-4 sm:px-6 text-xs text-gray-500 dark:text-purple-300/70 transition-colors duration-300">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="p-4 rounded-xl bg-white dark:bg-white/5 border border-purple-100 dark:border-white/10 text-[11px] leading-relaxed text-gray-600 dark:text-purple-200/80 shadow-2xs">
            <span className="font-bold text-[#00296b] dark:text-white">ICAI Regulatory Notice: </span>
            As per the rules of the Institute of Chartered Accountants of India (ICAI), Chartered Accountants are prohibited from soliciting work or advertising.
            The contents of this website are intended solely for general informational purposes. This website does not constitute an advertisement, solicitation, invitation, or inducement of any sort.
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1 text-[11px]">
            <p>© {new Date().getFullYear()} Deevars &amp; Co., Chartered Accountants. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <Link href="/privacy" className="hover:text-[#00296b] dark:hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-[#00296b] dark:hover:text-white transition-colors">
                Terms of Use
              </Link>
              <Link href="/disclaimer" className="hover:text-[#00296b] dark:hover:text-white transition-colors">
                Disclaimer
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
