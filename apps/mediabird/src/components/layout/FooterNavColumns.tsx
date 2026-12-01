'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { EDITORIAL_CATEGORIES } from '@/data/categories';

interface FooterNavItem {
  id?: string;
  title: string;
  url: string;
  target?: string;
  isActive?: boolean;
}

const DEFAULT_CATEGORIES: FooterNavItem[] = EDITORIAL_CATEGORIES.map((c) => ({
  id: c.slug,
  title: c.name,
  url: `/category/${c.slug}`,
  target: '_self',
}));

const DEFAULT_PUBLICATION: FooterNavItem[] = [
  { id: 'pub_articles', title: 'All Articles', url: '/articles' },
  { id: 'pub_about', title: 'About Us', url: '/about' },
  { id: 'pub_guest', title: 'Write for Us', url: '/guest-post' },
  { id: 'pub_contact', title: 'Contact', url: '/contact' },
];

const DEFAULT_LEGAL: FooterNavItem[] = [
  { id: 'leg_privacy', title: 'Privacy Policy', url: '/privacy-policy' },
  { id: 'leg_terms', title: 'Terms of Use', url: '/terms-of-use' },
  { id: 'leg_disclaimer', title: 'Disclaimer', url: '/disclaimer' },
  { id: 'leg_comment', title: 'Comment Policy', url: '/comment-policy' },
];

function renderNavLink(item: FooterNavItem, className: string) {
  const isExternal = item.target === '_blank' || /^https?:\/\//i.test(item.url);
  if (isExternal) {
    return (
      <a href={item.url} target="_blank" rel="noopener noreferrer" className={className}>
        {item.title}
      </a>
    );
  }
  return (
    <Link href={item.url || '/'} className={className}>
      {item.title}
    </Link>
  );
}

export function FooterNavColumns({ aiFashionEnabled }: { aiFashionEnabled: boolean }) {
  const [categories, setCategories] = useState<FooterNavItem[]>(DEFAULT_CATEGORIES);
  const [publication, setPublication] = useState<FooterNavItem[]>(DEFAULT_PUBLICATION);
  const [legal, setLegal] = useState<FooterNavItem[]>(DEFAULT_LEGAL);

  useEffect(() => {
    const loadMenu = async (slug: string, setter: (items: FooterNavItem[]) => void) => {
      try {
        const res = await fetch(`/api/v1/navigation/${slug}`);
        if (!res.ok) return;
        const json = await res.json();
        const items = json?.data?.items;
        if (Array.isArray(items) && items.length > 0) {
          const active = items.filter((it: FooterNavItem) => it && it.isActive !== false);
          if (active.length > 0) setter(active);
        }
      } catch {
        // Keep defaults
      }
    };

    loadMenu('header-main', setCategories);
    loadMenu('footer-publication', setPublication);
    loadMenu('footer-legal', setLegal);
  }, []);

  return (
    <>
      {/* Categories Column */}
      <div className="lg:col-span-2 space-y-3">
        <h3 className="font-sans text-xs uppercase tracking-widest font-bold text-stone-900 dark:text-stone-200">
          Editorial Categories
        </h3>
        <ul className="space-y-3 text-[15px] font-sans">
          {categories.map((item, idx) => (
            <li key={item.id || `${item.url}-${idx}`}>
              {renderNavLink(
                item,
                'text-stone-600 dark:text-stone-300 hover:text-editorial-crimson dark:hover:text-white transition-colors hover:underline decoration-editorial-crimson underline-offset-4'
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Publication & Features Column */}
      <div className="lg:col-span-2 space-y-3">
        <h3 className="font-sans text-xs uppercase tracking-widest font-bold text-stone-900 dark:text-stone-200">
          {aiFashionEnabled ? 'Fashion & Publication' : 'Publication'}
        </h3>
        <ul className="space-y-3 text-[15px] font-sans">
          {publication.map((item, idx) => (
            <li key={item.id || `${item.url}-${idx}`}>
              {renderNavLink(
                item,
                'text-stone-600 dark:text-stone-300 hover:text-editorial-crimson dark:hover:text-white transition-colors'
              )}
            </li>
          ))}
          {aiFashionEnabled && (
            <>
              <li className="pt-2 border-t border-stone-200 dark:border-stone-800">
                <Link
                  href="/fashion"
                  className="text-amber-700 dark:text-amber-300 hover:text-stone-900 dark:hover:text-white font-medium transition-colors flex items-center space-x-1.5"
                >
                  <span>AI Fashion Gallery</span>
                  <span className="text-[9px] bg-amber-400 text-stone-900 px-1 py-0.2 rounded font-black uppercase">
                    NEW
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/fashion/try-on"
                  className="text-stone-600 dark:text-stone-300 hover:text-editorial-crimson dark:hover:text-white transition-colors"
                >
                  Virtual Try-On Studio
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>

      {/* Governance & Policies Column */}
      <div className="lg:col-span-1 space-y-3">
        <h3 className="font-sans text-xs uppercase tracking-widest font-bold text-stone-900 dark:text-stone-200">
          Policies &amp; Legal
        </h3>
        <ul className="space-y-2 text-sm font-sans">
          {legal.map((item, idx) => (
            <li key={item.id || `${item.url}-${idx}`}>
              {renderNavLink(
                item,
                'text-stone-600 dark:text-stone-300 hover:text-editorial-crimson dark:hover:text-white transition-colors'
              )}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
