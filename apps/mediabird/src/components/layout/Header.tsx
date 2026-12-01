'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Mail, Menu, X, Sparkles, ChevronDown, ExternalLink } from 'lucide-react';
import { EDITORIAL_CATEGORIES } from '@/data/categories';
import { SearchModal } from '@/components/layout/SearchModal';
import { NewsletterModal } from '@/components/layout/NewsletterModal';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { BrandLogo } from '@/components/layout/BrandLogo';

export interface NavItem {
  id?: string;
  title: string;
  url: string;
  target?: string;
  isActive?: boolean;
  children?: NavItem[];
}

export interface HeaderProps {
  initialLogoUrl?: string;
  initialAiFashionEnabled?: boolean;
}

const FALLBACK_NAV_ITEMS: NavItem[] = EDITORIAL_CATEGORIES.map((cat) => ({
  id: cat.slug,
  title: cat.name,
  url: `/category/${cat.slug}`,
  target: '_self',
  isActive: true,
  children: [],
}));

function isExternalUrl(url: string, target?: string) {
  return target === '_blank' || /^https?:\/\//i.test(url);
}

export function Header({ initialLogoUrl = '', initialAiFashionEnabled = false }: HeaderProps = {}) {
  const [logoUrl, setLogoUrl] = useState(initialLogoUrl);
  const [aiFashionEnabled, setAiFashionEnabled] = useState(initialAiFashionEnabled);
  const [navItems, setNavItems] = useState<NavItem[]>(FALLBACK_NAV_ITEMS);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [newsletterModalOpen, setNewsletterModalOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/v1/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        const foundLogo = data.site?.branding?.logoUrl || data.settings?.site_logo || '';
        if (foundLogo) setLogoUrl(foundLogo);
        if (data.settings?.ai_fashion_enabled !== undefined) {
          setAiFashionEnabled(Boolean(data.settings.ai_fashion_enabled));
        }
      })
      .catch(() => {});

    fetch('/api/v1/navigation/header-main')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        const items = json?.data?.items;
        if (Array.isArray(items) && items.length > 0) {
          const activeItems = items.filter((item: NavItem) => item && item.isActive !== false);
          if (activeItems.length > 0) setNavItems(activeItems);
        }
      })
      .catch(() => {});

    const handleSettingsUpdated = (e: any) => {
      if (e.detail?.branding?.logoUrl !== undefined) {
        setLogoUrl(e.detail.branding.logoUrl);
      } else if (e.detail?.logoUrl !== undefined) {
        setLogoUrl(e.detail.logoUrl);
      }
      if (e.detail?.settings?.ai_fashion_enabled !== undefined) {
        setAiFashionEnabled(Boolean(e.detail.settings.ai_fashion_enabled));
      }
    };

    window.addEventListener('cms-settings-updated', handleSettingsUpdated);
    return () => window.removeEventListener('cms-settings-updated', handleSettingsUpdated);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#931b1c] text-white shadow-md transition-all">
        {/* Main Masthead / Logo & Primary Navigation */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-[68px]">
            {/* Logo & Identity */}
            <div className="flex items-center space-x-3">
              <Link href="/" className="flex items-center space-x-2.5 group" aria-label="Media Bird Magazine Homepage">
                <BrandLogo
                  initialUrl={logoUrl}
                  alt="Media Bird Magazine"
                  className="h-9 sm:h-[42px] w-auto max-w-[220px] object-contain transition-transform group-hover:scale-[1.02]"
                  fallbackText={
                    <>
                      <span className="font-sans italic font-extrabold text-2xl sm:text-3xl text-white tracking-tighter leading-none select-none">
                        MB
                      </span>
                      <div className="flex flex-col -space-y-0.5">
                        <span className="font-sans font-extrabold text-lg sm:text-xl tracking-tight text-white leading-tight">
                          Mediabird
                        </span>
                        <span className="font-sans text-[7.5px] sm:text-[8px] tracking-[0.3em] uppercase font-bold text-white/90">
                          MAGAZINE
                        </span>
                      </div>
                    </>
                  }
                />
              </Link>
            </div>

            {/* Desktop Dynamic Navigation (Synced with Admin) */}
            <nav className="hidden lg:flex items-center gap-5 xl:gap-7 2xl:gap-8" aria-label="Main Navigation">
              {navItems.map((item, idx) => {
                const isActive = pathname === item.url;
                const activeChildren = (item.children || []).filter((c) => c && c.isActive !== false);
                const hasDropdown = activeChildren.length > 0;
                const external = isExternalUrl(item.url, item.target);

                const linkClass = `font-sans text-[15.5px] xl:text-[16.5px] whitespace-nowrap tracking-normal xl:tracking-wide font-semibold py-1.5 px-0.5 xl:px-1 transition-colors flex items-center space-x-1 ${
                  isActive ? 'text-white font-bold opacity-100' : 'text-white/85 hover:text-white'
                }`;

                return (
                  <div key={item.id || `${item.url}-${idx}`} className="relative group">
                    {external ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={linkClass}
                      >
                        <span>{item.title}</span>
                        <ExternalLink className="w-3 h-3 opacity-70" />
                      </a>
                    ) : (
                      <Link href={item.url || '/'} className={linkClass}>
                        <span>{item.title}</span>
                        {hasDropdown ? (
                          <ChevronDown className="w-3.5 h-3.5 text-white/75 transition-transform group-hover:rotate-180" />
                        ) : (
                          <span className="text-white/70 text-sm font-normal">+</span>
                        )}
                      </Link>
                    )}

                    {/* Nested Dropdown Children */}
                    {hasDropdown && (
                      <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-150 absolute left-0 top-full pt-2 z-50 min-w-[210px]">
                        <div className="rounded-xl bg-white dark:bg-[#0d1424] text-stone-800 dark:text-slate-100 shadow-xl border border-stone-200 dark:border-slate-800 py-1.5 overflow-hidden">
                          {activeChildren.map((child, cIdx) => {
                            const childExternal = isExternalUrl(child.url, child.target);
                            return childExternal ? (
                              <a
                                key={child.id || `${child.url}-${cIdx}`}
                                href={child.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-between px-4 py-2 text-sm font-medium hover:bg-stone-100 dark:hover:bg-slate-800/80 hover:text-[#931b1c] dark:hover:text-white transition-colors"
                              >
                                <span>{child.title}</span>
                                <ExternalLink className="w-3 h-3 opacity-60" />
                              </a>
                            ) : (
                              <Link
                                key={child.id || `${child.url}-${cIdx}`}
                                href={child.url || '/'}
                                className="block px-4 py-2 text-sm font-medium hover:bg-stone-100 dark:hover:bg-slate-800/80 hover:text-[#931b1c] dark:hover:text-white transition-colors"
                              >
                                {child.title}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* AI Fashion & Virtual Try-On link */}
              {aiFashionEnabled && (
                <Link
                  href="/fashion"
                  className={`font-sans text-xs xl:text-[13.5px] whitespace-nowrap tracking-wider font-bold py-1.5 px-3.5 xl:px-4 rounded-full transition-all flex items-center space-x-1.5 border shadow-xs ml-1 xl:ml-2 ${
                    pathname?.startsWith('/fashion')
                      ? 'bg-amber-400 text-stone-900 border-amber-300'
                      : 'bg-white/10 text-amber-200 border-amber-300/30 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300/40" />
                  <span>AI FASHION</span>
                  <span className="text-[9.5px] xl:text-[10px] px-1.5 py-0.2 rounded-full bg-stone-900 text-amber-300 uppercase tracking-widest font-black">TRY-ON</span>
                </Link>
              )}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              <ThemeToggle />

              <button
                onClick={() => setSearchModalOpen(true)}
                className="p-2 text-white/90 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                aria-label="Open search modal"
                title="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              <button
                onClick={() => setNewsletterModalOpen(true)}
                className="p-2 text-white/90 hover:text-white hover:bg-white/10 rounded-full transition-colors hidden sm:inline-flex cursor-pointer"
                aria-label="Subscribe to newsletter"
                title="Subscribe to Newsletter"
              >
                <Mail className="w-5 h-5" />
              </button>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-white hover:bg-white/10 rounded-full lg:hidden transition-colors cursor-pointer"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#821718] px-4 pt-4 pb-6 space-y-4">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setSearchModalOpen(true);
              }}
              className="w-full flex items-center space-x-2.5 px-3.5 py-2.5 text-sm bg-white/10 text-white/70 hover:text-white rounded-xl transition-colors text-left cursor-pointer"
            >
              <Search className="w-4 h-4 text-white/70" />
              <span>Search stories, ideas, topics...</span>
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setNewsletterModalOpen(true);
              }}
              className="w-full flex items-center space-x-2.5 px-3.5 py-2.5 text-sm bg-white/10 text-white/90 hover:text-white rounded-xl transition-colors text-left cursor-pointer"
            >
              <Mail className="w-4 h-4 text-white/80" />
              <span>Subscribe to Weekly Dispatch</span>
            </button>

            <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-white/10">
              <span className="text-xs font-sans font-bold uppercase tracking-wider text-white/80">
                Appearance
              </span>
              <ThemeToggle showLabel className="bg-white/15 hover:bg-white/25 text-white px-3 py-1.5 rounded-lg" />
            </div>

            {aiFashionEnabled && (
              <Link
                href="/fashion"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all border ${
                  pathname?.startsWith('/fashion')
                    ? 'bg-amber-400 text-stone-900 border-amber-300 font-bold'
                    : 'bg-white/10 text-amber-200 border-amber-300/30 hover:bg-white/15'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <Sparkles className="w-5 h-5 text-amber-300" />
                  <span className="font-sans font-bold text-sm tracking-wide">AI Fashion &amp; Virtual Try-On</span>
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-stone-900 text-amber-300">
                  TRY NOW
                </span>
              </Link>
            )}

            <div className="space-y-1.5">
              <div className="text-[12px] font-sans font-bold uppercase tracking-wider text-white/70 px-3 py-1">
                Navigation
              </div>
              {navItems.map((item, idx) => {
                const external = isExternalUrl(item.url, item.target);
                const activeChildren = (item.children || []).filter((c) => c && c.isActive !== false);
                return (
                  <div key={item.id || `${item.url}-${idx}`} className="space-y-1">
                    {external ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between px-3.5 py-2.5 text-[17px] font-sans font-semibold rounded-md text-white hover:bg-white/10 transition-colors"
                      >
                        <span>{item.title}</span>
                        <ExternalLink className="w-4 h-4 opacity-70" />
                      </a>
                    ) : (
                      <Link
                        href={item.url || '/'}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`block px-3.5 py-2.5 text-[17px] font-sans font-semibold rounded-md transition-colors ${
                          pathname === item.url ? 'bg-white text-[#931b1c]' : 'text-white hover:bg-white/10'
                        }`}
                      >
                        {item.title}
                      </Link>
                    )}

                    {activeChildren.length > 0 && (
                      <div className="pl-5 space-y-1">
                        {activeChildren.map((child, cIdx) => {
                          const childExternal = isExternalUrl(child.url, child.target);
                          return childExternal ? (
                            <a
                              key={child.id || `${child.url}-${cIdx}`}
                              href={child.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setMobileMenuOpen(false)}
                              className="block px-3 py-1.5 text-[15px] font-sans text-white/85 hover:text-white"
                            >
                              {child.title}
                            </a>
                          ) : (
                            <Link
                              key={child.id || `${child.url}-${cIdx}`}
                              href={child.url || '/'}
                              onClick={() => setMobileMenuOpen(false)}
                              className="block px-3 py-1.5 text-[15px] font-sans text-white/85 hover:text-white"
                            >
                              {child.title}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-4 space-y-1">
              <div className="text-[12px] font-sans font-bold uppercase tracking-wider text-white/70 px-3 py-1">
                Publication
              </div>
              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-1.5 text-[15px] font-sans text-white/85 hover:text-white"
              >
                About Media Bird
              </Link>
              <Link
                href="/guest-post"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-1.5 text-[15px] font-sans text-white/85 hover:text-white"
              >
                Write for Us
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-1.5 text-[15px] font-sans text-white/85 hover:text-white"
              >
                Contact the Newsroom
              </Link>
              <Link
                href="/privacy-policy"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-1.5 text-[15px] font-sans text-white/85 hover:text-white"
              >
                Privacy Policy
              </Link>
            </div>
          </div>
        )}
      </header>

      <SearchModal isOpen={searchModalOpen} onClose={() => setSearchModalOpen(false)} />
      <NewsletterModal isOpen={newsletterModalOpen} onClose={() => setNewsletterModalOpen(false)} />
    </>
  );
}
