'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu, X, ChevronDown, Phone, Mail, ArrowRight, ArrowUpRight, Search,
  Shield, Calculator, Receipt, BookOpen, CalendarClock,
  Building2, Briefcase, Users, TrendingUp, Rocket,
} from 'lucide-react';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';
import { ThemeToggle } from './theme-toggle';
import { BrandLogo } from './brand-logo';
import { SearchModal, type SearchSeedData } from './search-modal';

const PRACTICE_GROUPS = [
  {
    heading: 'Tax & Accounting',
    items: [
      { title: 'Income Tax & Advisory', url: '/services/income-tax-advisory', icon: Calculator, desc: 'ITR filing, advance tax & scrutiny' },
      { title: 'GST Compliance', url: '/services/gst-compliance', icon: Receipt, desc: 'GSTR-1, 3B, 9/9C & ITC checks' },
      { title: 'Payroll & TDS', url: '/services/payroll-tds-compliance', icon: Users, desc: 'Quarterly 24Q / 26Q & Form 16' },
      { title: 'Accounting & Bookkeeping', url: '/services/accounting-bookkeeping', icon: BookOpen, desc: 'Cloud ledgers & monthly MIS' },
    ],
  },
  {
    heading: 'Audit & Corporate Law',
    items: [
      { title: 'Statutory & Tax Audit', url: '/services/audit-assurance', icon: Shield, desc: 'Sec 44AB, CARO 2020 & IFC' },
      { title: 'Company Incorporation', url: '/services/company-incorporation', icon: Building2, desc: 'Pvt Ltd, LLP & SPICe+ filing' },
      { title: 'ROC & Corporate Law', url: '/services/roc-compliance', icon: Briefcase, desc: 'AOC-4, MGT-7 & DIR-3 KYC' },
    ],
  },
  {
    heading: 'Advisory & Growth',
    items: [
      { title: 'Financial Advisory', url: '/services/financial-advisory', icon: TrendingUp, desc: 'Valuation, CMA & due diligence' },
      { title: 'Startup & SME Support', url: '/services/startup-sme-support', icon: Rocket, desc: 'DPIIT, 80-IAC & Virtual CFO' },
    ],
  },
];

const PRACTICE_AREAS = PRACTICE_GROUPS.flatMap((g) => g.items);

interface NavItem { title: string; url: string }

export function Header({
  navItems = [
    { title: 'Home', url: '/' },
    { title: 'Services', url: '/services' },
    { title: 'About', url: '/about' },
    { title: 'Insights', url: '/insights' },
    { title: 'Contact', url: '/contact' },
  ],
  logoUrl = '',
  logoDarkUrl = '',
  searchData,
}: {
  navItems?: NavItem[];
  logoUrl?: string;
  logoDarkUrl?: string;
  searchData?: SearchSeedData;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); setDropOpen(false); setSearchOpen(false); }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setDropOpen(false);
        setMobileOpen(false);
        setSearchOpen((prev) => !prev);
        return;
      }
      if (e.key === 'Escape') { setDropOpen(false); setMobileOpen(false); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      {/* Top bar */}
      <div className="bg-[#040e23] text-[11px] sm:text-[11.5px] text-slate-300/90 py-1.5 px-4 sm:px-6 border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 min-w-0">
          <span className="flex items-center gap-2 font-medium tracking-wide min-w-0">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-200 inline-block shrink-0" />
            <span className="truncate">
              Deevars &amp; Co. · Chartered Accountants · FRN: 032436N<span className="hidden lg:inline"> · New Delhi</span>
            </span>
          </span>
          <div className="hidden sm:flex items-center gap-4 shrink-0">
            <a
              href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`}
              className="hidden md:inline-flex items-center gap-1.5 text-slate-300/85 hover:text-white transition-colors"
            >
              <Mail className="h-3 w-3 text-blue-200/90" />
              <span>{DEEVARS_FIRM_INFO.emailPrimary}</span>
            </a>
            <span className="hidden md:inline-block h-3 w-px bg-white/15" aria-hidden="true" />
            <a
              href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 font-mono text-white/95 hover:text-blue-200 transition-colors"
            >
              <Phone className="h-3 w-3 text-blue-200" />
              <span>{DEEVARS_FIRM_INFO.phonePrimary}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main nav */}
      <header className={`sticky top-0 z-50 transition-all duration-300 border-b ${
        scrolled
          ? 'bg-white/90 dark:bg-[#0d0e11]/90 backdrop-blur-xl border-[#00296b]/12 dark:border-white/12 shadow-[0_8px_30px_-18px_rgba(0,41,107,0.22)] dark:shadow-black/40'
          : 'bg-white dark:bg-[#0d0e11] border-[#00296b]/[0.08] dark:border-white/[0.08]'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[4.5rem] flex items-center justify-between gap-4">

          {/* Logo */}
          <Link href="/" className="flex items-center group py-1 shrink-0" aria-label="DEEVARS Home">
            <BrandLogo
              logoUrl={logoUrl}
              logoDarkUrl={logoDarkUrl}
              alt="DEEVARS"
              textClassName="text-xl sm:text-[22px] tracking-[0.06em] group-hover:text-[#003f88] dark:group-hover:text-blue-200"
              imgClassName="h-8 sm:h-9 w-auto max-w-[180px]"
            />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex h-full items-center gap-1.5 xl:gap-3" aria-label="Primary navigation">
            {navItems.map((item) => {
              const isServices = item.url === '/services';
              const isActive = item.url === '/' ? pathname === '/' : pathname.startsWith(item.url);
              if (isServices) {
                return (
                  <div key={item.url}
                    className="h-full flex items-center"
                    onMouseEnter={() => setDropOpen(true)}
                    onMouseLeave={() => setDropOpen(false)}>
                    <Link href="/services"
                      onFocus={() => setDropOpen(true)}
                      className={`relative px-3.5 py-2 text-[13.5px] font-semibold rounded-full flex items-center gap-1 transition-all whitespace-nowrap ${
                        isActive || dropOpen
                          ? 'text-[#00296b] dark:text-white bg-[#00296b]/[0.06] dark:bg-white/[0.09]'
                          : 'text-slate-600 dark:text-slate-300 hover:text-[#00296b] dark:hover:text-white hover:bg-[#00296b]/[0.04] dark:hover:bg-white/[0.05]'
                      }`}
                      aria-expanded={dropOpen}>
                      Services <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${dropOpen ? 'rotate-180 text-[#00296b] dark:text-white' : ''}`} />
                    </Link>
                    {dropOpen && (
                      <div className="absolute inset-x-0 top-full z-50 anim-mega-in px-4 sm:px-6 pt-2">
                        <div className="max-w-7xl mx-auto rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/12 shadow-[0_32px_80px_-24px_rgba(0,41,107,0.32)] dark:shadow-[0_32px_80px_-20px_rgba(0,0,0,0.7)] overflow-hidden">
                          <div className="grid grid-cols-[1fr_300px]">
                            {/* Left: Grouped Practice Columns */}
                            <div className="p-7 lg:p-9 grid grid-cols-3 gap-8 lg:gap-10">
                              {PRACTICE_GROUPS.map((group) => (
                                <div key={group.heading} className="space-y-3">
                                  <p className="px-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#00509d] dark:text-slate-400">
                                    {group.heading}
                                  </p>
                                  <ul className="space-y-1">
                                    {group.items.map((pa) => {
                                      const Icon = pa.icon;
                                      const activeItem = pathname === pa.url;
                                      return (
                                        <li key={pa.url}>
                                          <Link
                                            href={pa.url}
                                            onClick={() => setDropOpen(false)}
                                            className={`group flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                                              activeItem
                                                ? 'bg-[#00296b]/[0.07] dark:bg-white/10'
                                                : 'hover:bg-[#00296b]/[0.045] dark:hover:bg-white/[0.06]'
                                            }`}
                                          >
                                            <span className="mt-0.5 h-8 w-8 rounded-lg bg-[#00296b]/[0.06] dark:bg-white/[0.08] text-[#00296b] dark:text-slate-200 flex items-center justify-center shrink-0 group-hover:bg-[#00296b] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-[#00296b] transition-colors">
                                              <Icon className="h-4 w-4" />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                              <span className="flex items-center justify-between gap-1">
                                                <span className="text-[12.5px] font-bold text-[#00296b] dark:text-white leading-snug">
                                                  {pa.title}
                                                </span>
                                                <ArrowUpRight className="h-3 w-3 text-[#00296b] dark:text-white opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all shrink-0" />
                                              </span>
                                              <span className="block text-[11px] text-gray-500 dark:text-slate-400 leading-snug mt-0.5">
                                                {pa.desc}
                                              </span>
                                            </span>
                                          </Link>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                </div>
                              ))}
                            </div>

                            {/* Right: Featured Navy Advisory Rail */}
                            <div className="relative overflow-hidden bg-gradient-to-br from-[#00509d] via-[#003f88] to-[#00296b] dark:from-[#003f88] dark:via-[#00296b] dark:to-[#051129] text-white p-7 lg:p-8 flex flex-col justify-between">
                              <div
                                className="absolute inset-0 opacity-[0.06] pointer-events-none"
                                style={{
                                  backgroundImage:
                                    'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
                                  backgroundSize: '28px 28px',
                                }}
                                aria-hidden="true"
                              />
                              <div className="relative space-y-3">
                                <span className="inline-block text-[10px] font-bold uppercase tracking-[0.18em] text-blue-200">
                                  Partner Guidance
                                </span>
                                <p className="text-lg font-bold leading-snug font-display">
                                  Not sure which service fits?
                                </p>
                                <p className="text-xs text-blue-100/80 leading-relaxed">
                                  Discuss your filings, audits, incorporation, or ongoing compliance directly with our team.
                                </p>
                              </div>

                              <div className="relative space-y-2.5 pt-6">
                                <Link
                                  href="/contact"
                                  onClick={() => setDropOpen(false)}
                                  style={{ backgroundColor: '#ffffff', color: '#00296b' }}
                                  className="group w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold shadow-md hover:-translate-y-0.5 transition-all"
                                >
                                  <span>Book Consultation</span>
                                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                                </Link>
                                <Link
                                  href="/compliance-calendar"
                                  onClick={() => setDropOpen(false)}
                                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.06] hover:bg-white/15 px-4 py-2 text-[11.5px] font-semibold text-white transition-colors"
                                >
                                  <CalendarClock className="h-3.5 w-3.5" />
                                  <span>Compliance Calendar</span>
                                </Link>
                              </div>
                            </div>
                          </div>

                          {/* Bottom Utility Bar */}
                          <div className="flex flex-wrap items-center justify-between gap-4 px-7 lg:px-9 py-3.5 bg-[#F6F8FC] dark:bg-white/[0.03] border-t border-[#00296b]/10 dark:border-white/10">
                            <div className="flex flex-wrap items-center gap-4 text-[11.5px]">
                              <Link
                                href="/tools"
                                onClick={() => setDropOpen(false)}
                                className="font-semibold text-[#00296b] dark:text-slate-200 hover:text-[#00509d] dark:hover:text-white transition-colors"
                              >
                                Tax Calculators &amp; Checklists
                              </Link>
                              <span className="text-[#00296b]/20 dark:text-white/20">·</span>
                              <Link
                                href="/faqs"
                                onClick={() => setDropOpen(false)}
                                className="font-semibold text-[#00296b] dark:text-slate-200 hover:text-[#00509d] dark:hover:text-white transition-colors"
                              >
                                FAQs
                              </Link>
                              <span className="text-[#00296b]/20 dark:text-white/20">·</span>
                              <Link
                                href="/careers"
                                onClick={() => setDropOpen(false)}
                                className="font-semibold text-[#00296b] dark:text-slate-200 hover:text-[#00509d] dark:hover:text-white transition-colors"
                              >
                                Careers
                              </Link>
                            </div>
                            <Link
                              href="/services"
                              onClick={() => setDropOpen(false)}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00296b] dark:text-white hover:text-[#00509d] dark:hover:text-blue-200 transition-colors group"
                            >
                              <span>Explore All Services</span>
                              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }
              return (
                <Link key={item.url} href={item.url}
                  className={`relative px-3.5 py-2 text-[13.5px] font-semibold rounded-full transition-all whitespace-nowrap ${
                    isActive
                      ? 'text-[#00296b] dark:text-white bg-[#00296b]/[0.06] dark:bg-white/[0.09]'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#00296b] dark:hover:text-white hover:bg-[#00296b]/[0.04] dark:hover:bg-white/[0.05]'
                  }`}>
                  {item.title}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls Group (keeps tablet controls flush-right beside menu button) */}
          <div className="flex items-center gap-2 shrink-0">
          {/* Search, CTA & Theme Toggle */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => { setDropOpen(false); setSearchOpen(true); }}
              aria-label="Search site (Ctrl+K)"
              className="group inline-flex items-center gap-2 h-9 px-3 rounded-xl border border-[#00296b]/12 dark:border-white/12 bg-[#F6F8FC] dark:bg-white/[0.04] hover:border-[#00296b]/28 dark:hover:border-white/25 hover:bg-white dark:hover:bg-white/[0.08] text-slate-600 dark:text-slate-300 transition-colors"
            >
              <Search className="h-3.5 w-3.5 text-[#00296b] dark:text-blue-200 shrink-0" />
              <span className="hidden xl:inline text-xs font-medium pr-0.5">Search</span>
              <kbd className="hidden md:inline-flex items-center rounded-md border border-[#00296b]/10 dark:border-white/12 bg-white dark:bg-[#0d0e11] px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-500 dark:text-slate-400">
                Ctrl K
              </kbd>
            </button>
            <ThemeToggle />
            <span className="hidden md:inline-block h-5 w-px bg-[#00296b]/12 dark:bg-white/12 mx-0.5" aria-hidden="true" />
            <Link href="/contact"
              className="group h-9 px-4 xl:px-5 rounded-xl text-[13px] font-semibold text-white bg-gradient-to-r from-[#00296b] to-[#003f88] hover:from-[#003f88] hover:to-[#00509d] transition-all shadow-[0_8px_20px_-10px_rgba(0,41,107,0.45)] hover:-translate-y-0.5 inline-flex items-center gap-1.5 whitespace-nowrap">
              <span>Book Consultation</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Mobile buttons */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => { setMobileOpen(false); setSearchOpen(true); }}
              aria-label="Search site (Ctrl+K)"
              className="sm:hidden h-9 w-9 inline-flex items-center justify-center rounded-xl border border-[#00296b]/15 dark:border-white/15 bg-[#F6F8FC] dark:bg-white/[0.04] text-[#00296b] dark:text-slate-200 hover:bg-[#E8EFF7] dark:hover:bg-white/10 transition-colors"
            >
              <Search className="h-4 w-4" />
            </button>
            <div className="sm:hidden">
              <ThemeToggle />
            </div>
            <button onClick={() => setMobileOpen(!mobileOpen)}
              className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-[#00296b]/15 dark:border-white/15 bg-[#F6F8FC] dark:bg-white/[0.04] text-[#00296b] dark:text-slate-200 hover:bg-[#E8EFF7] dark:hover:bg-white/10 transition-colors"
              aria-label="Toggle menu" aria-expanded={mobileOpen}>
              {mobileOpen ? <X className="h-[18px] w-[18px]" /> : <Menu className="h-[18px] w-[18px]" />}
            </button>
          </div>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-80 bg-white dark:bg-[#15171c] text-slate-700 dark:text-slate-200 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-[#00296b]/10 dark:border-white/10">
              <BrandLogo
                logoUrl={logoUrl}
                logoDarkUrl={logoDarkUrl}
                alt="DEEVARS"
                textClassName="text-lg"
                imgClassName="h-8 w-auto max-w-[150px]"
              />
              <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10">
                <X className="h-5 w-5 text-slate-600 dark:text-slate-300" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-4 space-y-1">
              {navItems.map((item) => (
                <Link key={item.url} href={item.url}
                  className="flex items-center px-4 py-3 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-[#00296b]/[0.06] dark:hover:bg-white/10 hover:text-[#00296b] dark:hover:text-white transition-colors">
                  {item.title}
                </Link>
              ))}
              <div className="pt-2 border-t border-[#00296b]/10 dark:border-white/10">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 px-4 py-2">Practice Areas</p>
                {PRACTICE_AREAS.map((pa, i) => (
                  <Link key={i} href={pa.url}
                    className="flex items-center px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#00296b] dark:hover:text-white hover:bg-[#00296b]/[0.05] dark:hover:bg-white/10 rounded-lg transition-colors">
                    • {pa.title}
                  </Link>
                ))}
              </div>
            </nav>
            <div className="p-4 border-t border-[#00296b]/10 dark:border-white/10">
              <Link href="/contact"
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-[#00296b] to-[#003f88] hover:from-[#003f88] hover:to-[#00509d] transition-colors shadow-md shadow-[#00296b]/20">
                Book Consultation <ArrowRight className="h-4 w-4" />
              </Link>
              <a href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
                className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white">
                <Phone className="h-3.5 w-3.5 text-[#00296b] dark:text-blue-200" /> {DEEVARS_FIRM_INFO.phonePrimary}
              </a>
            </div>
          </div>
        </div>
      )}

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        seedData={searchData}
      />
    </>
  );
}
