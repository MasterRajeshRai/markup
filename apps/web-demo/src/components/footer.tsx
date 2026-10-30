import React from 'react';
import Link from 'next/link';
import { MapPin, Phone, Mail, Clock, Shield, ArrowRight } from 'lucide-react';
import { DEEVARS_FIRM_INFO, FALLBACK_SERVICES } from '@/lib/cms-client';

export function Footer() {
  return (
    <footer className="bg-[#023C6C] text-slate-400">

      {/* Pre-footer CTA strip */}
      <div className="border-b border-white/10 py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-bold text-white">Schedule a Direct Consultation with Deevars</h3>
            <p className="text-sm text-slate-400 mt-1 max-w-xl">
              Discuss your tax, audit, or corporate structuring requirements with qualified Chartered Accountants.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/contact"
              className="px-6 py-3 rounded-xl font-bold text-sm text-white bg-[#66AC4C] hover:bg-[#66AC4C] transition-all flex items-center gap-2 shadow-lg">
              Schedule Consultation <ArrowRight className="h-4 w-4" />
            </Link>
            <a href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
              className="px-5 py-3 rounded-xl text-sm font-semibold border border-white/20 hover:border-white/40 text-slate-200 transition-colors flex items-center gap-2">
              <Phone className="h-4 w-4 text-green-400" />
              {DEEVARS_FIRM_INFO.phonePrimary}
            </a>
          </div>
        </div>
      </div>

      {/* Main 4-column grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

        {/* Column 1: Brand */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/15">
              <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none">
                <path d="M18 3L4 9V17C4 25.5 10 32 18 34C26 32 32 25.5 32 17V9L18 3Z"
                  stroke="#66AC4C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 11H17.5C21.09 11 24 13.91 24 17.5C24 21.09 21.09 24 17.5 24H12V11Z"
                  stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 17.5H23.5" stroke="#66AC4C" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <span className="font-extrabold text-lg text-white tracking-tight">DEEVARS</span>
              <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-medium">Chartered Accountants</span>
            </div>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            An established Chartered Accountancy practice in New Delhi offering financial clarity,
            direct and indirect taxation, corporate governance, and statutory assurance.
          </p>
          <div className="p-3 rounded-xl border border-white/10 bg-white/5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-green-400">
              <Shield className="h-3.5 w-3.5" /> Professional Standards
            </div>
            <p className="text-[11px] text-slate-400 leading-tight">
              Adhering to the Code of Ethics established by the Institute of Chartered Accountants of India (ICAI).
            </p>
          </div>
        </div>

        {/* Column 2: Practice areas */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider pb-2 border-b border-white/10">
            Practice Disciplines
          </h4>
          <ul className="space-y-2 text-xs">
            {FALLBACK_SERVICES.slice(0, 7).map((s, idx) => (
              <li key={idx}>
                <Link href={`/services/${s.slug}`}
                  className="hover:text-green-400 transition-colors flex items-center gap-1.5">
                  <span className="text-green-500/60">•</span> {s.title}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/services" className="text-green-400 hover:text-green-300 font-semibold pt-1 inline-block">
                View All 9 Practice Areas →
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Resources */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider pb-2 border-b border-white/10">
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
                <Link href={link.url} className="hover:text-green-400 transition-colors">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4: Contact */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider pb-2 border-b border-white/10">
            Registered Office
          </h4>
          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-green-400 shrink-0 mt-0.5" />
              <address className="not-italic leading-relaxed text-slate-300">{DEEVARS_FIRM_INFO.registeredOffice}</address>
            </div>
            <div className="flex items-start gap-2.5 font-mono">
              <Phone className="h-4 w-4 text-green-400 shrink-0 mt-0.5" />
              <div>
                <a href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
                  className="block hover:text-green-400 transition-colors text-slate-200">
                  {DEEVARS_FIRM_INFO.phonePrimary}
                </a>
                <span className="block text-slate-500 text-[11px]">Landline: {DEEVARS_FIRM_INFO.phoneLandline}</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="h-4 w-4 text-green-400 shrink-0 mt-0.5" />
              <div>
                <a href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`}
                  className="block hover:text-green-400 transition-colors text-slate-200">
                  {DEEVARS_FIRM_INFO.emailPrimary}
                </a>
                <a href={`mailto:${DEEVARS_FIRM_INFO.emailAccounts}`}
                  className="block text-slate-500 text-[11px] hover:text-green-400">
                  {DEEVARS_FIRM_INFO.emailAccounts}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="h-4 w-4 text-green-400 shrink-0 mt-0.5" />
              <span className="text-slate-300">{DEEVARS_FIRM_INFO.workingHours}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ICAI disclaimer + copyright */}
      <div className="border-t border-white/10 bg-[#01284A] py-8 px-4 sm:px-6 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-[11px] leading-relaxed">
            <span className="font-semibold text-slate-300">ICAI Regulatory Notice: </span>
            As per the rules of the Institute of Chartered Accountants of India (ICAI), Chartered Accountants are prohibited from soliciting work or advertising.
            The contents of this website are intended solely for general informational purposes. This website does not constitute an advertisement, solicitation, invitation, or inducement of any sort.
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1 text-[11px]">
            <p>© {new Date().getFullYear()} Deevars &amp; Co., Chartered Accountants. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <Link href="/privacy" className="hover:text-slate-200 transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-slate-200 transition-colors">Terms of Use</Link>
              <Link href="/disclaimer" className="hover:text-slate-200 transition-colors">Disclaimer</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
