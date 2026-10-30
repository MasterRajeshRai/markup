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

const PRACTICE_AREAS = [
  { title: 'Income Tax & Advisory', url: '/services/income-tax-advisory', icon: Calculator, desc: 'ITR filing, advance tax & scrutiny defence' },
  { title: 'GST Compliance', url: '/services/gst-compliance', icon: Receipt, desc: 'GSTR-1, 3B, 9C & ITC optimisation' },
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
      <div className="bg-[#023C6C] text-xs text-slate-300 py-1.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-green-400 inline-block" />
            Deevars &amp; Co. · Chartered Accountants · Badarpur, New Delhi
          </span>
          <a href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
             className="hidden sm:flex items-center gap-1.5 font-mono hover:text-green-400 transition-colors">
            <Phone className="h-3 w-3 text-green-400" />
            {DEEVARS_FIRM_INFO.phonePrimary}
          </a>
        </div>
      </div>

      {/* Main nav */}
      <header className={`sticky top-0 z-50 transition-all duration-200 border-b ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-gray-200 shadow-md'
          : 'bg-white border-gray-100'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[4.5rem] flex items-center justify-between">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="h-10 w-10 rounded-xl bg-[#023C6C] flex items-center justify-center shadow-sm group-hover:bg-[#034D8A] transition-colors">
              <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none">
                <path d="M18 3L4 9V17C4 25.5 10 32 18 34C26 32 32 25.5 32 17V9L18 3Z"
                  stroke="#66AC4C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 11H17.5C21.09 11 24 13.91 24 17.5C24 21.09 21.09 24 17.5 24H12V11Z"
                  stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 17.5H23.5" stroke="#66AC4C" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <div className="font-extrabold text-lg tracking-tight text-[#023C6C] leading-none group-hover:text-[#66AC4C] transition-colors">
                DEEVARS
              </div>
              <div className="text-[10px] tracking-widest uppercase text-gray-400 font-medium">
                Chartered Accountants
              </div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {navItems.map((item) => {
              const isServices = item.url === '/services';
              const isActive = item.url === '/' ? pathname === '/' : pathname.startsWith(item.url);
              if (isServices) {
                return (
                  <div key={item.url} className="relative"
                    onMouseEnter={() => setDropOpen(true)}
                    onMouseLeave={() => setDropOpen(false)}>
                    <Link href="/services"
                      className={`px-3.5 py-2 text-sm font-semibold rounded-lg flex items-center gap-1 transition-colors ${
                        isActive ? 'text-[#66AC4C] bg-green-50' : 'text-gray-600 hover:text-[#023C6C] hover:bg-gray-50'
                      }`}
                      aria-expanded={dropOpen}>
                      Services <ChevronDown className={`h-3.5 w-3.5 transition-transform ${dropOpen ? 'rotate-180' : ''}`} />
                    </Link>
                    {dropOpen && (
                      <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 w-[680px] z-50">
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl p-5">
                          <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
                            <div>
                              <p className="font-bold text-sm text-[#023C6C]">Our Practice Disciplines</p>
                              <p className="text-xs text-gray-400">Tax, Audit, Advisory & Corporate Services</p>
                            </div>
                            <Link href="/services" className="text-xs font-bold text-[#66AC4C] hover:text-[#66AC4C] flex items-center gap-1">
                              View All <ArrowRight className="h-3 w-3" />
                            </Link>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            {PRACTICE_AREAS.map((pa, i) => {
                              const Icon = pa.icon;
                              return (
                                <Link key={i} href={pa.url}
                                  className="p-3 rounded-xl border border-gray-100 hover:border-green-200 hover:bg-green-50 transition-all flex gap-2.5 group">
                                  <div className="h-7 w-7 rounded-lg bg-green-50 border border-green-100 flex items-center justify-center text-[#66AC4C] shrink-0 group-hover:bg-green-100 transition-colors">
                                    <Icon className="h-3.5 w-3.5" />
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-[#023C6C] group-hover:text-[#66AC4C] leading-snug">{pa.title}</p>
                                    <p className="text-[11px] text-gray-400 leading-tight mt-0.5">{pa.desc}</p>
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
                  className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors ${
                    isActive ? 'text-[#66AC4C] bg-green-50' : 'text-gray-600 hover:text-[#023C6C] hover:bg-gray-50'
                  }`}>
                  {item.title}
                </Link>
              );
            })}
          </nav>

          {/* CTA */}
          <div className="hidden sm:flex items-center gap-3">
            <Link href="/contact"
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-[#66AC4C] hover:bg-[#66AC4C] transition-all shadow-sm hover:shadow-md flex items-center gap-2">
              Book Consultation <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Mobile toggle */}
          <button onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
            aria-label="Toggle menu" aria-expanded={mobileOpen}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-80 bg-white shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <span className="font-bold text-[#023C6C]">DEEVARS</span>
              <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100">
                <X className="h-5 w-5 text-gray-600" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-4 space-y-1">
              {navItems.map((item) => (
                <Link key={item.url} href={item.url}
                  className="flex items-center px-4 py-3 rounded-xl text-sm font-semibold text-gray-700 hover:bg-green-50 hover:text-[#66AC4C] transition-colors">
                  {item.title}
                </Link>
              ))}
              <div className="pt-2 border-t border-gray-100">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 px-4 py-2">Practice Areas</p>
                {PRACTICE_AREAS.slice(0, 5).map((pa, i) => (
                  <Link key={i} href={pa.url}
                    className="flex items-center px-4 py-2 text-xs text-gray-500 hover:text-[#66AC4C] hover:bg-green-50 rounded-lg transition-colors">
                    • {pa.title}
                  </Link>
                ))}
              </div>
            </nav>
            <div className="p-4 border-t border-gray-100">
              <Link href="/contact"
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm text-white bg-[#66AC4C] hover:bg-[#66AC4C] transition-colors">
                Book Consultation <ArrowRight className="h-4 w-4" />
              </Link>
              <a href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
                className="mt-2 flex items-center justify-center gap-1.5 text-xs text-gray-400 hover:text-[#66AC4C]">
                <Phone className="h-3 w-3" /> {DEEVARS_FIRM_INFO.phonePrimary}
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
