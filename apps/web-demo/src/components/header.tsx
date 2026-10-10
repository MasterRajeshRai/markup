'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  ChevronDown,
  Phone,
  Shield,
  Calculator,
  Receipt,
  BookOpen,
  Building2,
  Briefcase,
  Users,
  TrendingUp,
  Rocket,
  ArrowRight,
} from 'lucide-react';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';

interface NavItem {
  title: string;
  url: string;
}

const PRACTICE_AREAS = [
  {
    title: 'Income Tax & Tax Advisory',
    url: '/services/income-tax-advisory',
    icon: Calculator,
    desc: 'ITR filing, advance tax, capital gains & scrutiny defense',
  },
  {
    title: 'GST Compliance & Filing',
    url: '/services/gst-compliance',
    icon: Receipt,
    desc: 'GSTR-1, 3B, 9/9C reconciliation & ITC optimization',
  },
  {
    title: 'Accounting & Bookkeeping',
    url: '/services/accounting-bookkeeping',
    icon: BookOpen,
    desc: 'Ledger management, cloud accounting & monthly MIS',
  },
  {
    title: 'Statutory & Tax Audit',
    url: '/services/audit-assurance',
    icon: Shield,
    desc: 'Sec 44AB audits, CARO 2020 & internal controls review',
  },
  {
    title: 'Company Incorporation',
    url: '/services/company-incorporation',
    icon: Building2,
    desc: 'Pvt Ltd, LLP, SPICe+ MCA filing & business setup',
  },
  {
    title: 'ROC & Corporate Law',
    url: '/services/roc-compliance',
    icon: Briefcase,
    desc: 'Annual AOC-4, MGT-7, DIR-3 KYC & secretarial filings',
  },
  {
    title: 'Payroll & TDS Compliance',
    url: '/services/payroll-tds-compliance',
    icon: Users,
    desc: 'Quarterly 24Q/26Q filings, Form 16 & PF/ESIC deductions',
  },
  {
    title: 'Financial Valuation & Advisory',
    url: '/services/financial-advisory',
    icon: TrendingUp,
    desc: 'DCF business valuation, bank CMA data & due diligence',
  },
  {
    title: 'Startup & SME Support',
    url: '/services/startup-sme-support',
    icon: Rocket,
    desc: 'DPIIT recognition, 80-IAC tax holiday & Virtual CFO',
  },
];

export function Header({
  navItems = [
    { title: 'Home', url: '/' },
    { title: 'Services', url: '/services' },
    { title: 'About Firm', url: '/about' },
    { title: 'Insights', url: '/articles' },
    { title: 'Contact', url: '/contact' },
  ],
}: {
  navItems?: NavItem[];
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setServicesDropdownOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Top Advisory Strip */}
      <div className="bg-[#0b132b] border-b border-slate-800 text-[11px] text-slate-300 py-1.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1 sm:gap-4">
          <div className="flex items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400" />
            <span className="font-medium tracking-wide">
              Deevars & Co. • Chartered Accountants • Badarpur, New Delhi
            </span>
          </div>
          <div className="flex items-center gap-4 text-slate-400 font-mono text-[11px]">
            <a
              href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
              className="flex items-center gap-1.5 hover:text-amber-400 transition-colors"
            >
              <Phone className="h-3 w-3 text-amber-400" />
              <span>{DEEVARS_FIRM_INFO.phonePrimary}</span>
            </a>
            <span className="hidden md:inline text-slate-700">|</span>
            <span className="hidden md:inline text-slate-400">
              Mon – Sat: 9:30 AM – 6:30 PM IST
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <header
        className={`sticky top-0 z-50 transition-all duration-200 border-b ${
          scrolled
            ? 'bg-[#060a17]/95 backdrop-blur-md border-slate-800/90 shadow-xl shadow-black/40'
            : 'bg-[#060a17] border-slate-800/60'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          {/* Brand Logo & Designation */}
          <Link
            href="/"
            className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg p-1"
          >
            {/* Architectural Monogram Crest */}
            <div className="h-11 w-11 rounded-lg bg-gradient-to-br from-[#1c2541] to-[#0b132b] border border-amber-500/40 flex items-center justify-center shadow-md shadow-black/50 group-hover:border-amber-400 transition-colors">
              <svg
                viewBox="0 0 36 36"
                className="h-7 w-7 text-amber-400"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Outer Shield / Geometric Pillar */}
                <path
                  d="M18 3L4 9V17C4 25.5 10 32 18 34C26 32 32 25.5 32 17V9L18 3Z"
                  stroke="#d4af37"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="opacity-70 group-hover:opacity-100 transition-opacity"
                />
                {/* Stylized 'D' for Deevars */}
                <path
                  d="M12 11H17.5C21.0899 11 24 13.9101 24 17.5C24 21.0899 21.0899 24 17.5 24H12V11Z"
                  stroke="#f1f5f9"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Balance scales bar */}
                <path
                  d="M12 17.5H23.5"
                  stroke="#d4af37"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight text-white group-hover:text-amber-300 transition-colors">
                  DEEVARS
                </span>
                <span className="text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-400/10 text-amber-400 border border-amber-400/30">
                  CA FIRM
                </span>
              </div>
              <span className="text-[10px] tracking-wider uppercase text-slate-400 font-medium">
                Chartered Accountants
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            <Link
              href="/"
              className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                pathname === '/'
                  ? 'text-amber-400 bg-amber-400/10'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              Home
            </Link>

            {/* Services Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setServicesDropdownOpen(true)}
              onMouseLeave={() => setServicesDropdownOpen(false)}
            >
              <Link
                href="/services"
                className={`px-3 py-2 text-sm font-medium rounded-md flex items-center gap-1 transition-colors ${
                  pathname.startsWith('/services')
                    ? 'text-amber-400 bg-amber-400/10'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                }`}
                aria-expanded={servicesDropdownOpen}
              >
                <span>Services</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    servicesDropdownOpen ? 'rotate-180 text-amber-400' : 'text-slate-400'
                  }`}
                />
              </Link>

              {/* Mega Dropdown Panel */}
              {servicesDropdownOpen && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-[720px] pt-2 z-50">
                  <div className="p-6 rounded-2xl bg-[#0b132b] border border-slate-700/80 shadow-2xl shadow-black/80 backdrop-blur-xl">
                    <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
                      <div>
                        <h4 className="font-bold text-sm text-white">Our Practice Disciplines</h4>
                        <p className="text-xs text-slate-400">
                          Comprehensive taxation, audit, and financial advisory services
                        </p>
                      </div>
                      <Link
                        href="/services"
                        className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 group"
                      >
                        <span>View All 9 Services</span>
                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      {PRACTICE_AREAS.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={idx}
                            href={item.url}
                            className="p-3 rounded-xl border border-slate-800/80 bg-slate-900/60 hover:bg-[#1c2541] hover:border-amber-500/40 transition-all flex flex-col gap-1.5 group"
                          >
                            <div className="flex items-center gap-2">
                              <div className="h-7 w-7 rounded-lg bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                                <Icon className="h-3.5 w-3.5" />
                              </div>
                              <span className="text-xs font-semibold text-slate-200 group-hover:text-amber-300 transition-colors leading-snug">
                                {item.title}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 leading-tight line-clamp-2">
                              {item.desc}
                            </p>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/about"
              className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                pathname === '/about'
                  ? 'text-amber-400 bg-amber-400/10'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              About Firm
            </Link>

            <Link
              href="/articles"
              className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                pathname.startsWith('/articles')
                  ? 'text-amber-400 bg-amber-400/10'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              Insights & Updates
            </Link>

            <Link
              href="/contact"
              className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                pathname === '/contact'
                  ? 'text-amber-400 bg-amber-400/10'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Action CTAs */}
          <div className="hidden sm:flex items-center gap-3">
            <Link
              href="/contact"
              className="px-5 py-2.5 rounded-lg text-xs sm:text-sm font-bold text-slate-950 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:from-amber-300 hover:to-amber-400 transition-all shadow-lg shadow-amber-500/20 hover:shadow-amber-500/30 flex items-center gap-2"
            >
              <span>Book Consultation</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-slate-950/80 backdrop-blur-md flex flex-col justify-end">
          <div
            className="fixed inset-0"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative bg-[#0b132b] border-t border-slate-700/80 p-6 max-h-[85vh] overflow-y-auto rounded-t-3xl shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-white">DEEVARS</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-400/10 text-amber-400 border border-amber-400/30">
                  MENU
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-white"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-2">
              <Link
                href="/"
                className="p-3 rounded-xl font-semibold text-slate-200 hover:bg-slate-800 hover:text-amber-400 transition-colors"
              >
                Home
              </Link>
              <Link
                href="/services"
                className="p-3 rounded-xl font-semibold text-slate-200 hover:bg-slate-800 hover:text-amber-400 transition-colors"
              >
                Practice Areas (All Services)
              </Link>

              {/* Sub-list of services */}
              <div className="pl-4 py-1 border-l-2 border-slate-800 flex flex-col gap-1.5 my-1">
                {PRACTICE_AREAS.slice(0, 5).map((s, idx) => (
                  <Link
                    key={idx}
                    href={s.url}
                    className="text-xs text-slate-400 hover:text-amber-300 py-1"
                  >
                    • {s.title}
                  </Link>
                ))}
                <Link
                  href="/services"
                  className="text-xs font-semibold text-amber-400 pt-1"
                >
                  View All 9 Practice Areas →
                </Link>
              </div>

              <Link
                href="/about"
                className="p-3 rounded-xl font-semibold text-slate-200 hover:bg-slate-800 hover:text-amber-400 transition-colors"
              >
                About Firm
              </Link>
              <Link
                href="/articles"
                className="p-3 rounded-xl font-semibold text-slate-200 hover:bg-slate-800 hover:text-amber-400 transition-colors"
              >
                Tax Insights & Updates
              </Link>
              <Link
                href="/contact"
                className="p-3 rounded-xl font-semibold text-slate-200 hover:bg-slate-800 hover:text-amber-400 transition-colors"
              >
                Contact & Office Details
              </Link>
            </nav>

            <div className="pt-6 mt-4 border-t border-slate-800 flex flex-col gap-3">
              <Link
                href="/contact"
                className="w-full text-center py-3 rounded-xl font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 shadow-lg shadow-amber-500/20"
              >
                Book a Consultation
              </Link>

              <div className="text-center pt-2 text-xs text-slate-400 font-mono">
                <a
                  href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
                  className="hover:text-amber-400 flex items-center justify-center gap-1.5"
                >
                  <Phone className="h-3 w-3 text-amber-400" />
                  <span>Direct: {DEEVARS_FIRM_INFO.phonePrimary}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
