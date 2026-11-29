import React from 'react';
import Link from 'next/link';
import { EDITORIAL_CATEGORIES } from '@/data/categories';
import { AFFILIATE_DISCLOSURE } from '@/lib/monetization';
import { FooterNewsletter } from './FooterNewsletter';
import { getMockSiteState } from '@/lib/settings-store';
import { BrandLogo } from './BrandLogo';

export interface FooterProps {
  initialLogoUrl?: string;
  initialFooterLogoUrl?: string;
  initialAiFashionEnabled?: boolean;
}

export function Footer({
  initialLogoUrl,
  initialFooterLogoUrl,
  initialAiFashionEnabled,
}: FooterProps = {}) {
  const currentYear = new Date().getFullYear();
  const siteState = getMockSiteState();
  const logoUrl =
    initialFooterLogoUrl ||
    siteState.branding?.footerLogoUrl ||
    (siteState.settings?.site_footer_logo as string) ||
    initialLogoUrl ||
    siteState.branding?.logoUrl ||
    (siteState.settings?.site_logo as string) ||
    '';
  const aiFashionEnabled =
    initialAiFashionEnabled !== undefined
      ? initialAiFashionEnabled
      : Boolean(siteState.settings?.ai_fashion_enabled);

  return (
    <footer className="bg-white dark:bg-[#070b14] text-stone-600 dark:text-stone-300 border-t border-stone-200 dark:border-slate-800/80 transition-colors duration-200">
      {/* Upper Footer: Brand, Categories, Newsroom, Legal & Newsletter */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
          {/* Brand Column */}
          <div className="lg:col-span-3 space-y-4">
            <Link href="/" className="inline-flex items-center space-x-2.5 group" aria-label="Media Bird Magazine Homepage">
              <BrandLogo
                initialUrl={logoUrl}
                alt="Media Bird Magazine"
                className="h-10 sm:h-12 w-auto max-w-[220px] object-contain"
                fallbackText={
                  <>
                    <span className="font-sans italic font-extrabold text-3xl sm:text-4xl text-stone-900 dark:text-white tracking-tighter leading-none select-none">
                      MB
                    </span>
                    <div className="flex flex-col -space-y-0.5">
                      <span className="font-sans font-extrabold text-xl sm:text-2xl tracking-tight text-stone-900 dark:text-white leading-tight">
                        Mediabird
                      </span>
                      <span className="font-sans text-[8px] sm:text-[9px] tracking-[0.3em] uppercase font-bold text-editorial-crimson dark:text-red-400">
                        MAGAZINE
                      </span>
                    </div>
                  </>
                }
              />
            </Link>

            <p className="font-sans italic text-base text-stone-700 dark:text-stone-300 max-w-sm">
              “Telling It Slow, Saying It Right!”
            </p>

            <p className="font-sans text-xs text-stone-500 dark:text-stone-400 leading-relaxed max-w-sm">
              An independent editorial magazine committed to reflective journalism, cultural inquiry,
              and intellectual depth across modern society, science, and the arts.
            </p>

            {/* Social Channels */}
            <div className="pt-2 flex items-center space-x-4 text-xs font-sans text-stone-500 dark:text-stone-400">
              <a
                href="https://www.facebook.com/mediabirdmag"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-stone-900 dark:hover:text-white transition-colors"
                aria-label="Media Bird Magazine on Facebook"
              >
                Facebook
              </a>
              <span className="text-stone-300 dark:text-stone-700">•</span>
              <a
                href="https://x.com/mediabirdmag"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-stone-900 dark:hover:text-white transition-colors"
                aria-label="Media Bird Magazine on X"
              >
                X / Twitter
              </a>
              <span className="text-stone-300 dark:text-stone-700">•</span>
              <a
                href="https://www.instagram.com/mediabirdmag"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-stone-900 dark:hover:text-white transition-colors"
                aria-label="Media Bird Magazine on Instagram"
              >
                Instagram
              </a>
            </div>
          </div>

          {/* Categories Column */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-sans text-xs uppercase tracking-widest font-bold text-stone-900 dark:text-stone-200">
              Editorial Categories
            </h3>
            <ul className="space-y-3 text-[15px] font-sans">
              {EDITORIAL_CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="text-stone-600 dark:text-stone-300 hover:text-editorial-crimson dark:hover:text-white transition-colors hover:underline decoration-editorial-crimson underline-offset-4"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsroom & Features Column */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-sans text-xs uppercase tracking-widest font-bold text-stone-900 dark:text-stone-200">
              {aiFashionEnabled ? 'Fashion & Features' : 'Features & Media'}
            </h3>
            <ul className="space-y-3 text-[15px] font-sans">
              <li>
                <Link href="/articles" className="text-stone-600 dark:text-stone-300 hover:text-editorial-crimson dark:hover:text-white transition-colors">
                  All Articles &amp; Blog
                </Link>
              </li>
              {aiFashionEnabled && (
                <>
                  <li>
                    <Link href="/fashion" className="text-amber-700 dark:text-amber-300 hover:text-stone-900 dark:hover:text-white font-medium transition-colors flex items-center space-x-1.5">
                      <span>AI Fashion Gallery</span>
                      <span className="text-[9px] bg-amber-400 text-stone-900 px-1 py-0.2 rounded font-black uppercase">NEW</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/fashion/try-on" className="text-stone-600 dark:text-stone-300 hover:text-editorial-crimson dark:hover:text-white transition-colors">
                      Virtual Try-On Studio
                    </Link>
                  </li>
                  <li>
                    <Link href="/fashion/dresses" className="text-stone-600 dark:text-stone-300 hover:text-editorial-crimson dark:hover:text-white transition-colors">
                      Dress Catalogue
                    </Link>
                  </li>
                  <li>
                    <Link href="/fashion/collections" className="text-stone-600 dark:text-stone-300 hover:text-editorial-crimson dark:hover:text-white transition-colors">
                      Curated Lookbooks
                    </Link>
                  </li>
                  <li>
                    <Link href="/fashion/saved-looks" className="text-stone-600 dark:text-stone-300 hover:text-editorial-crimson dark:hover:text-white transition-colors">
                      My Saved Looks
                    </Link>
                  </li>
                </>
              )}
              <li className="pt-2 border-t border-stone-200 dark:border-stone-800">
                <Link href="/about" className="text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/guest-post" className="text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors">
                  Write for Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors">
                  Contact Newsroom
                </Link>
              </li>
            </ul>
          </div>

          {/* Governance & Policies Column */}
          <div className="lg:col-span-1 space-y-3">
            <h3 className="font-sans text-xs uppercase tracking-widest font-bold text-stone-900 dark:text-stone-200">
              Policies &amp; Legal
            </h3>
            <ul className="space-y-2 text-sm font-sans">
              <li>
                <Link href="/privacy-policy" className="text-stone-600 dark:text-stone-300 hover:text-editorial-crimson dark:hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-use" className="text-stone-600 dark:text-stone-300 hover:text-editorial-crimson dark:hover:text-white transition-colors">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="text-stone-600 dark:text-stone-300 hover:text-editorial-crimson dark:hover:text-white transition-colors">
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link href="/comment-policy" className="text-stone-600 dark:text-stone-300 hover:text-editorial-crimson dark:hover:text-white transition-colors">
                  Comment Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Extreme Right: Newsletter Subscription Card */}
          <div className="lg:col-span-4 pl-0 lg:pl-4">
            <FooterNewsletter />
          </div>
        </div>

        {/* Affiliate Disclosure Box */}
        <div className="mt-12 pt-8 border-t border-stone-200 dark:border-stone-800 text-xs font-sans text-stone-500 dark:text-stone-400 leading-relaxed w-full">
          <p className="w-full">
            <strong className="text-stone-800 dark:text-stone-200">Editorial Disclosure:</strong> {AFFILIATE_DISCLOSURE}
          </p>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-8 pt-6 border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-between text-xs font-sans text-stone-500 dark:text-stone-400">
          <p>© {currentYear} Media Bird Magazine. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">
            Powered by independent journalism and decoupled publishing infrastructure.
          </p>
        </div>
      </div>
    </footer>
  );
}
