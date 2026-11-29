'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Mail, Menu, X, Sparkles } from 'lucide-react';
import { EDITORIAL_CATEGORIES } from '@/data/categories';
import { SearchModal } from '@/components/layout/SearchModal';
import { NewsletterModal } from '@/components/layout/NewsletterModal';
import { ThemeToggle } from '@/components/theme/ThemeToggle';

export interface HeaderProps {
  initialLogoUrl?: string;
  initialAiFashionEnabled?: boolean;
}

export function Header({ initialLogoUrl = '', initialAiFashionEnabled = false }: HeaderProps = {}) {
  const [logoUrl, setLogoUrl] = useState(initialLogoUrl);
  const [logoFallback, setLogoFallback] = useState('');
  const [imageError, setImageError] = useState(false);
  const [aiFashionEnabled, setAiFashionEnabled] = useState(initialAiFashionEnabled);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [newsletterModalOpen, setNewsletterModalOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setLogoFallback('');
    setImageError(false);
  }, [logoUrl]);

  useEffect(() => {
    fetch('/api/v1/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        const foundLogo = data.site?.branding?.logoUrl || data.settings?.site_logo || '';
        setLogoUrl(foundLogo);
        setImageError(false);
        if (data.settings?.ai_fashion_enabled !== undefined) {
          setAiFashionEnabled(Boolean(data.settings.ai_fashion_enabled));
        }
      })
      .catch(() => {});

    const handleSettingsUpdated = (e: any) => {
      setImageError(false);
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
            {/* Logo & Identity matching reference */}
            <div className="flex items-center space-x-3">
              <Link href="/" className="flex items-center space-x-2.5 group" aria-label="Media Bird Magazine Homepage">
                {logoUrl && !imageError ? (
                  <img
                    src={logoFallback || logoUrl}
                    alt="Media Bird Magazine"
                    onError={() => {
                      if (!logoFallback && logoUrl.includes('media.mediabirdmag.com')) {
                        const filename = logoUrl.split('/').pop();
                        setLogoFallback(`https://api.mediabirdmag.com/uploads/branding/${filename}`);
                      } else {
                        setImageError(true);
                      }
                    }}
                    className="h-9 sm:h-[42px] w-auto max-w-[220px] object-contain transition-transform group-hover:scale-[1.02]"
                  />
                ) : (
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
                )}
              </Link>
            </div>

            {/* Desktop Category Navigation matching reference (No underline lines) */}
            <nav className="hidden lg:flex items-center gap-5 xl:gap-7 2xl:gap-8" aria-label="Main Navigation">
              {EDITORIAL_CATEGORIES.map((cat) => {
                const isActive = pathname === `/category/${cat.slug}`;
                return (
                  <Link
                    key={cat.slug}
                    href={`/category/${cat.slug}`}
                    className={`font-sans text-[15.5px] xl:text-[16.5px] whitespace-nowrap tracking-normal xl:tracking-wide font-semibold py-1.5 px-0.5 xl:px-1 transition-colors flex items-center space-x-1.5 ${
                      isActive
                        ? 'text-white font-bold opacity-100'
                        : 'text-white/85 hover:text-white'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="text-white/70 text-sm font-normal">+</span>
                  </Link>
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

            {/* Right Actions: Theme Toggle, Search button, Mail icon & Mobile Menu button */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              {/* Dark / Light Mode Toggle Button */}
              <ThemeToggle />

              {/* Search Toggle Button: Launches Modal */}
              <button
                onClick={() => setSearchModalOpen(true)}
                className="p-2 text-white/90 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                aria-label="Open search modal"
                title="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Newsletter Modal Launch Button */}
              <button
                onClick={() => setNewsletterModalOpen(true)}
                className="p-2 text-white/90 hover:text-white hover:bg-white/10 rounded-full transition-colors hidden sm:inline-flex cursor-pointer"
                aria-label="Subscribe to newsletter"
                title="Subscribe to Newsletter"
              >
                <Mail className="w-5 h-5" />
              </button>

              {/* Mobile Hamburger Toggle */}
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
            {/* Search Launcher inside mobile menu */}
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

            {/* Newsletter Launcher inside mobile menu */}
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

            {/* Dark / Light Mode Switch in Mobile Menu */}
            <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-white/10">
              <span className="text-xs font-sans font-bold uppercase tracking-wider text-white/80">
                Appearance
              </span>
              <ThemeToggle showLabel className="bg-white/15 hover:bg-white/25 text-white px-3 py-1.5 rounded-lg" />
            </div>

            {/* AI Fashion & Virtual Try-On Mobile Entry */}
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
                Editorial Categories
              </div>
              {EDITORIAL_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-3.5 py-2.5 text-[17px] font-sans font-semibold rounded-md transition-colors ${
                    pathname === `/category/${cat.slug}`
                      ? 'bg-white text-[#931b1c]'
                      : 'text-white hover:bg-white/10'
                  }`}
                >
                  {cat.name}
                </Link>
              ))}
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

      {/* Lightweight Neat and Clean Search Modal */}
      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
      />

      {/* Beautiful Newsletter Modal */}
      <NewsletterModal
        isOpen={newsletterModalOpen}
        onClose={() => setNewsletterModalOpen(false)}
      />
    </>
  );
}
