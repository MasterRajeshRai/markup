import React from 'react';
import Link from 'next/link';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Shield,
  ArrowUpRight,
  ArrowUp,
  MessageCircle,
  Navigation,
} from 'lucide-react';
import { DEEVARS_FIRM_INFO, FALLBACK_SERVICES } from '@/lib/cms-client';
import { BrandLogo } from './brand-logo';

const RESOURCE_LINKS = [
  { label: 'About Firm', url: '/about' },
  { label: 'Insights', url: '/insights' },
  { label: 'Compliance Calendar', url: '/compliance-calendar' },
  { label: 'Tax Tools & Checklists', url: '/tools' },
  { label: 'FAQs', url: '/faqs' },
  { label: 'Careers & Articleship', url: '/careers' },
  { label: 'Contact & Offices', url: '/contact' },
];

export function Footer({
  logoUrl = '',
  logoDarkUrl = '',
}: {
  logoUrl?: string;
  logoDarkUrl?: string;
} = {}) {
  const phoneHref = `tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`;
  const rawDigits = DEEVARS_FIRM_INFO.phonePrimary.replace(/\D/g, '');
  const whatsappNumber = rawDigits.startsWith('91') ? rawDigits : `91${rawDigits}`;

  return (
    <footer className="relative overflow-hidden bg-[#F6F8FC] dark:bg-[#0a0b0e] text-slate-600 dark:text-slate-300 border-t border-[#00296b]/12 dark:border-white/10 transition-colors duration-300">
      {/* Subtle Top Signature Navy Hairline */}
      <div
        className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#00296b]/45 dark:via-blue-300/35 to-transparent pointer-events-none"
        aria-hidden="true"
      />

      {/* Main 12-Column Grid */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
        {/* Column 1: Brand & Registration (4 cols) */}
        <div className="lg:col-span-4 space-y-5 lg:pr-6">
          <Link href="/" className="inline-flex items-center group" aria-label="DEEVARS Home">
            <BrandLogo
              logoUrl={logoUrl}
              logoDarkUrl={logoDarkUrl}
              alt="DEEVARS"
              textClassName="text-xl sm:text-[22px] group-hover:text-[#003f88] dark:group-hover:text-blue-200"
              imgClassName="h-9 w-auto max-w-[180px]"
            />
          </Link>

          <p className="text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
            {DEEVARS_FIRM_INFO.fullName} provides direct and indirect taxation, statutory audit, corporate secretarial, and financial advisory across Delhi NCR and India.
          </p>

          {/* Compact Registration Badge */}
          <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-[#00296b]/10 dark:border-white/10 bg-white dark:bg-white/[0.04] text-[11px] shadow-xs dark:shadow-none">
            <Shield className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200 shrink-0" />
            <span className="font-mono font-bold text-[#00296b] dark:text-white">
              FRN {DEEVARS_FIRM_INFO.frn}
            </span>
            <span className="text-[#00296b]/20 dark:text-white/20">·</span>
            <span className="text-slate-500 dark:text-slate-400">ICAI Regulated Practice</span>
          </div>

          {/* Quick Utility Actions */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <a
              href={`https://wa.me/${whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#00296b]/12 dark:border-white/12 bg-white dark:bg-white/[0.04] hover:bg-[#E8EFF7] dark:hover:bg-white/[0.09] text-[11.5px] font-semibold text-[#00296b] dark:text-slate-200 transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>WhatsApp</span>
            </a>
            <a
              href="https://share.google/qQ8cmFZp2yqa795Q8"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#00296b]/12 dark:border-white/12 bg-white dark:bg-white/[0.04] hover:bg-[#E8EFF7] dark:hover:bg-white/[0.09] text-[11.5px] font-semibold text-[#00296b] dark:text-slate-200 transition-colors"
            >
              <Navigation className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200" />
              <span>Directions</span>
            </a>
          </div>
        </div>

        {/* Column 2: Practice Areas (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          <h4 className="text-[10.5px] font-bold text-[#003f88] dark:text-blue-200/90 uppercase tracking-[0.18em]">
            Practice Areas
          </h4>
          <ul className="space-y-2.5 text-[12.5px]">
            {FALLBACK_SERVICES.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/services/${s.slug}`}
                  className="text-slate-600 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white transition-colors leading-snug block"
                >
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/services"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#00296b] dark:text-white hover:text-[#00509d] dark:hover:text-blue-200 pt-1 transition-colors group"
          >
            <span>All Services Overview</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Column 3: Resources (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <h4 className="text-[10.5px] font-bold text-[#003f88] dark:text-blue-200/90 uppercase tracking-[0.18em]">
            Resources
          </h4>
          <ul className="space-y-2.5 text-[12.5px]">
            {RESOURCE_LINKS.map((link) => (
              <li key={link.url}>
                <Link
                  href={link.url}
                  className="text-slate-600 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white transition-colors leading-snug block"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4: Offices & Contact (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          <h4 className="text-[10.5px] font-bold text-[#003f88] dark:text-blue-200/90 uppercase tracking-[0.18em]">
            Offices &amp; Desk
          </h4>

          <div className="space-y-3 text-xs">
            {/* Delhi Head Office */}
            <div className="flex items-start gap-2.5">
              <MapPin className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200 shrink-0 mt-0.5" />
              <address className="not-italic leading-snug text-slate-600 dark:text-slate-400">
                <span className="font-bold text-[#00296b] dark:text-white">Delhi HQ: </span>
                {DEEVARS_FIRM_INFO.registeredOffice}
              </address>
            </div>

            {/* Faridabad Branch */}
            <div className="flex items-start gap-2.5">
              <MapPin className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200 shrink-0 mt-0.5 opacity-70" />
              <address className="not-italic leading-snug text-slate-600 dark:text-slate-400">
                <span className="font-bold text-[#00296b] dark:text-white">Faridabad: </span>
                {DEEVARS_FIRM_INFO.branchOfficeHaryana}
              </address>
            </div>

            {/* Direct Contact Lines */}
            <div className="pt-2.5 border-t border-[#00296b]/8 dark:border-white/8 space-y-2 text-xs">
              <div className="flex items-start gap-2.5">
                <Phone className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200 shrink-0 mt-0.5" />
                <div className="leading-snug">
                  <a
                    href={phoneHref}
                    className="font-mono font-bold text-[#00296b] dark:text-white hover:text-[#00509d] dark:hover:text-blue-200 transition-colors block"
                  >
                    {DEEVARS_FIRM_INFO.phonePrimary}
                  </a>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {DEEVARS_FIRM_INFO.phoneLandline} / {DEEVARS_FIRM_INFO.phoneAlternate}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Mail className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200 shrink-0" />
                <a
                  href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`}
                  className="font-medium text-[#00296b] dark:text-white hover:text-[#00509d] dark:hover:text-blue-200 transition-colors truncate"
                >
                  {DEEVARS_FIRM_INFO.emailPrimary}
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <Clock className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200 shrink-0" />
                <span className="text-slate-500 dark:text-slate-400">
                  Mon – Sat · 9:30 AM – 6:30 PM IST
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Unified ICAI Notice + Copyright Bar (Same Footer Surface) */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pb-8">
        <div className="border-t border-[#00296b]/10 dark:border-white/10 pt-6 space-y-5">
          <div className="flex gap-3 sm:gap-4 items-start rounded-2xl border border-[#00296b]/10 dark:border-white/10 bg-white dark:bg-white/[0.03] px-4 sm:px-5 py-4">
            <div className="shrink-0 h-8 w-8 rounded-lg bg-[#00296b]/[0.07] dark:bg-white/10 flex items-center justify-center">
              <Shield className="h-4 w-4 text-[#00296b] dark:text-white" />
            </div>
            <p className="text-[11px] sm:text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              <span className="font-bold text-[#00296b] dark:text-white">ICAI Regulatory Notice: </span>
              As per the rules of the Institute of Chartered Accountants of India (ICAI), Chartered Accountants are prohibited from soliciting work or advertising.
              The contents of this website are intended solely for general informational purposes. This website does not constitute an advertisement, solicitation, invitation, or inducement of any sort.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500 dark:text-slate-400">
            <p>
              © {new Date().getFullYear()} {DEEVARS_FIRM_INFO.fullName}. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              <Link href="/privacy" className="hover:text-[#00296b] dark:hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-[#00296b] dark:hover:text-white transition-colors">
                Terms of Use
              </Link>
              <Link href="/disclaimer" className="hover:text-[#00296b] dark:hover:text-white transition-colors">
                ICAI Disclaimer
              </Link>
              <a
                href="#"
                className="inline-flex items-center gap-1 font-semibold text-[#00296b] dark:text-slate-200 hover:text-[#00509d] dark:hover:text-white transition-colors"
                aria-label="Back to top"
              >
                <span>Back to top</span>
                <ArrowUp className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Signature Oversized Watermark */}
      <div
        className="pointer-events-none select-none overflow-hidden max-w-7xl mx-auto px-4 -mb-6 sm:-mb-10"
        aria-hidden="true"
      >
        <p className="font-display font-black uppercase tracking-[0.14em] text-center leading-none text-[clamp(4.5rem,17vw,14rem)] text-[#00296b]/[0.035] dark:text-white/[0.03]">
          DEEVARS
        </p>
      </div>
    </footer>
  );
}
