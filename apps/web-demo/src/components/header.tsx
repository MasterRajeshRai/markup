'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu, X, ChevronDown, Phone, ArrowRight,
  Shield, Calculator, Receipt, BookOpen,
  Building2, Briefcase, Users, TrendingUp, Rocket,
} from 'lucide-react';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';
import { ThemeToggle } from './theme-toggle';

const PRACTICE_AREAS = [
  { title: 'Income Tax & Advisory', url: '/services/income-tax-advisory', icon: Calculator, desc: 'ITR filing, advance tax & scrutiny defense' },
  { title: 'GST Compliance', url: '/services/gst-compliance', icon: Receipt, desc: 'GSTR-1, 3B, 9C & ITC optimization' },
  { title: 'Accounting & Bookkeeping', url: '/services/accounting-bookkeeping', icon: BookOpen, desc: 'Ledger, cloud accounting & MIS' },
  { title: 'Statutory & Tax Audit', url: '/services/audit-assurance', icon: Shield, desc: 'Sec 44AB, CARO 2020 & IFC review' },
  { title: 'Company Incorporation', url: '/services/company-incorporation', icon: Building2, desc: 'Pvt Ltd, LLP, SPICe+ MCA filing' },
  { title: 'ROC & Corporate Law', url: '/services/roc-compliance', icon: Briefcase, desc: 'AOC-4, MGT-7, DIR-3 KYC filings' },
  { title: 'Payroll & TDS', url: '/services/payroll-tds-compliance', icon: Users, desc: 'Quarterly 24Q/26Q, Form 16' },
  { title: 'Financial Advisory', url: '/services/financial-advisory', icon: TrendingUp, desc: 'DCF valuation, CMA data & due diligence' },
  { title: 'Startup & SME Support', url: '/services/startup-sme-support', icon: Rocket, desc: 'DPIIT, 80-IAC & Virtual CFO' },
];

interface NavItem { title: string; url: string }

export function Header({ navItems = [
  { title: 'Home', url: '/' },
  { title: 'Services', url: '/services' },
  { title: 'About', url: '/about' },
  { title: 'Insights', url: '/articles' },
  { title: 'Contact', url: '/contact' },
] }: { navItems?: NavItem[] }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); setDropOpen(false); }, [pathname]);

  return (
    <>
      {/* Top bar */}
      <div className="bg-[#1e1045] text-xs text-slate-300 py-2 px-4 sm:px-6 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <span className="flex items-center gap-2 font-medium tracking-wide">
            <span className="h-2 w-2 rounded-full bg-[#4cc9f0] inline-block shadow-[0_0_8px_#4cc9f0]" />
            <span>Deevars &amp; Co. · Chartered Accountants · FRN: 032436N · New Delhi</span>
          </span>
          <a href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
             className="hidden sm:flex items-center gap-2 font-mono hover:text-[#4cc9f0] transition-colors">
            <Phone className="h-3.5 w-3.5 text-[#4cc9f0]" />
            <span>{DEEVARS_FIRM_INFO.phonePrimary}</span>
          </a>
        </div>
      </div>

      {/* Main nav */}
      <header className={`sticky top-0 z-50 transition-all duration-300 border-b ${
        scrolled
          ? 'bg-white/95 dark:bg-[#040e23]/95 backdrop-blur-md border-purple-100 dark:border-purple-900/50 shadow-md shadow-black/5 dark:shadow-black/30'
          : 'bg-white dark:bg-[#040e23] border-gray-100 dark:border-purple-900/30'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[4.75rem] flex items-center justify-between">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-3.5 group">
            <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-[#3a0ca3] to-[#3f37c9] flex items-center justify-center shadow-md shadow-[#3a0ca3]/20 group-hover:scale-105 transition-all">
              <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none">
                <path d="M18 3L4 9V17C4 25.5 10 32 18 34C26 32 32 25.5 32 17V9L18 3Z"
                  stroke="#4cc9f0" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 11H17.5C21.09 11 24 13.91 24 17.5C24 21.09 21.09 24 17.5 24H12V11Z"
                  stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 17.5H23.5" stroke="#4cc9f0" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <div className="font-extrabold text-xl tracking-tight text-[#1e1045] dark:text-white leading-none group-hover:text-[#3a0ca3] dark:group-hover:text-[#4cc9f0] transition-colors font-display">
                DEEVARS
              </div>
              <div className="text-[10px] tracking-widest uppercase text-gray-500 dark:text-purple-300 font-semibold mt-1">
                Chartered Accountants
              </div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const isServices = item.url === '/services';
              const isActive = item.url === '/' ? pathname === '/' : pathname.startsWith(item.url);
              if (isServices) {
                return (
                  <div key={item.url} className="relative"
                    onMouseEnter={() => setDropOpen(true)}
                    onMouseLeave={() => setDropOpen(false)}>
                    <Link href="/services"
                      className={`px-3.5 py-2 text-sm font-bold rounded-lg flex items-center gap-1 transition-colors ${
                        isActive
                          ? 'text-[#3a0ca3] dark:text-[#4cc9f0] bg-[#EDE9FE] dark:bg-purple-950/60'
                          : 'text-gray-700 dark:text-gray-200 hover:text-[#3a0ca3] dark:hover:text-[#4cc9f0] hover:bg-[#F8F9FE] dark:hover:bg-white/5'
                      }`}
                      aria-expanded={dropOpen}>
                      Services <ChevronDown className={`h-3.5 w-3.5 transition-transform ${dropOpen ? 'rotate-180 text-[#3a0ca3] dark:text-[#4cc9f0]' : ''}`} />
                    </Link>
                    {dropOpen && (
                      <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 w-[720px] z-50">
                        <div className="bg-white dark:bg-[#051129] rounded-2xl border border-purple-100 dark:border-purple-900/60 shadow-2xl p-5">
                          <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100 dark:border-purple-900/40">
                            <div>
                              <p className="font-extrabold text-sm text-[#1e1045] dark:text-white">Our Practice Disciplines</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Institutional Tax, Audit, Corporate Law &amp; Advisory</p>
                            </div>
                            <Link href="/services" className="text-xs font-bold text-[#3a0ca3] dark:text-[#4cc9f0] hover:text-[#3f37c9] flex items-center gap-1">
                              View All <ArrowRight className="h-3 w-3" />
                            </Link>
                          </div>
                          <div className="grid grid-cols-3 gap-2.5">
                            {PRACTICE_AREAS.map((pa, i) => {
                              const Icon = pa.icon;
                              return (
                                <Link key={i} href={pa.url}
                                  className="p-3 rounded-xl border border-gray-100 dark:border-purple-900/40 hover:border-purple-200 dark:hover:border-purple-700 hover:bg-[#F8F9FE] dark:hover:bg-purple-950/50 transition-all flex gap-3 group">
                                  <div className="h-8 w-8 rounded-lg bg-[#EDE9FE] dark:bg-purple-900/40 border border-purple-100 dark:border-purple-800/40 flex items-center justify-center text-[#3a0ca3] dark:text-[#4cc9f0] shrink-0 group-hover:bg-[#3a0ca3] group-hover:text-white transition-all">
                                    <Icon className="h-4 w-4" />
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-[#1e1045] dark:text-white group-hover:text-[#3a0ca3] dark:group-hover:text-[#4cc9f0] leading-snug">{pa.title}</p>
                                    <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-tight mt-0.5">{pa.desc}</p>
                                  </div>
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }
              return (
                <Link key={item.url} href={item.url}
                  className={`px-3.5 py-2 text-sm font-bold rounded-lg transition-colors ${
                    isActive
                      ? 'text-[#3a0ca3] dark:text-[#4cc9f0] bg-[#EDE9FE] dark:bg-purple-950/60'
                      : 'text-gray-700 dark:text-gray-200 hover:text-[#3a0ca3] dark:hover:text-[#4cc9f0] hover:bg-[#F8F9FE] dark:hover:bg-white/5'
                  }`}>
                  {item.title}
                </Link>
              );
            })}
          </nav>

          {/* CTA & Theme Toggle */}
          <div className="hidden sm:flex items-center gap-3">
            <ThemeToggle />
            <Link href="/contact"
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9] hover:from-[#31098e] hover:to-[#352ea8] transition-all shadow-md shadow-[#3a0ca3]/20 flex items-center gap-2">
              Book Consultation <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Mobile buttons */}
          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle />
            <button onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-lg border border-purple-100 dark:border-purple-900/50 text-gray-700 dark:text-gray-200 hover:bg-[#F8F9FE] dark:hover:bg-white/5"
              aria-label="Toggle menu" aria-expanded={mobileOpen}>
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-80 bg-white dark:bg-[#051129] text-gray-700 dark:text-gray-200 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-purple-900/40">
              <span className="font-extrabold text-[#1e1045] dark:text-white font-display">DEEVARS</span>
              <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10">
                <X className="h-5 w-5 text-gray-600 dark:text-gray-300" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-4 space-y-1">
              {navItems.map((item) => (
                <Link key={item.url} href={item.url}
                  className="flex items-center px-4 py-3 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-[#EDE9FE] dark:hover:bg-purple-950/60 hover:text-[#3a0ca3] dark:hover:text-[#4cc9f0] transition-colors">
                  {item.title}
                </Link>
              ))}
              <div className="pt-2 border-t border-gray-100 dark:border-purple-900/40">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-purple-300 px-4 py-2">Practice Areas</p>
                {PRACTICE_AREAS.slice(0, 5).map((pa, i) => (
                  <Link key={i} href={pa.url}
                    className="flex items-center px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:text-[#3a0ca3] dark:hover:text-[#4cc9f0] hover:bg-[#EDE9FE] dark:hover:bg-purple-950/40 rounded-lg transition-colors">
                    • {pa.title}
                  </Link>
                ))}
              </div>
            </nav>
            <div className="p-4 border-t border-gray-100 dark:border-purple-900/40">
              <Link href="/contact"
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9] hover:from-[#31098e] hover:to-[#352ea8] transition-colors shadow-md shadow-[#3a0ca3]/20">
                Book Consultation <ArrowRight className="h-4 w-4" />
              </Link>
              <a href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
                className="mt-3 flex items-center justify-center gap-1.5 text-xs text-gray-500 dark:text-purple-300 hover:text-[#3a0ca3] dark:hover:text-[#4cc9f0]">
                <Phone className="h-3.5 w-3.5 text-[#3a0ca3] dark:text-[#4cc9f0]" /> {DEEVARS_FIRM_INFO.phonePrimary}
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
