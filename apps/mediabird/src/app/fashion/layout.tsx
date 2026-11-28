import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Sparkles, Shirt, Layers, Heart, Wand2 } from 'lucide-react';
import { isAiFashionEnabled } from '@/lib/settings-store';

export const metadata: Metadata = {
  title: 'AI Fashion Gallery & Virtual Try-On Studio | Media Bird',
  description:
    'Experience high-fashion garments on your own photograph using state-of-the-art AI fitting technology. Browse curated Amazon fashion collections and shop with confidence.',
  openGraph: {
    title: 'AI Fashion Gallery & Virtual Try-On Studio | Media Bird',
    description:
      'Realistic virtual dress fittings and curated fashion collections powered by AI and Amazon Creators integration.',
    type: 'website',
  },
};

export default function FashionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isAiFashionEnabled()) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 transition-colors">
      {/* Sub-navigation bar */}
      <div className="border-b border-stone-200 dark:border-stone-800 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md sticky top-16 sm:top-20 z-40">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-12 overflow-x-auto no-scrollbar py-2">
            <div className="flex items-center space-x-1 sm:space-x-3 text-xs sm:text-sm font-sans font-semibold">
              <Link
                href="/fashion"
                className="px-3 py-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors flex items-center space-x-1.5 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Showcase</span>
              </Link>

              <Link
                href="/fashion/dresses"
                className="px-3 py-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors flex items-center space-x-1.5 whitespace-nowrap"
              >
                <Shirt className="w-3.5 h-3.5 text-rose-500" />
                <span>All Dresses</span>
              </Link>

              <Link
                href="/fashion/collections"
                className="px-3 py-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors flex items-center space-x-1.5 whitespace-nowrap"
              >
                <Layers className="w-3.5 h-3.5 text-blue-500" />
                <span>Lookbooks</span>
              </Link>

              <Link
                href="/fashion/saved-looks"
                className="px-3 py-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors flex items-center space-x-1.5 whitespace-nowrap"
              >
                <Heart className="w-3.5 h-3.5 text-red-500" />
                <span>Saved Looks</span>
              </Link>
            </div>

            <div className="flex items-center pl-4">
              <Link
                href="/fashion/try-on"
                className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-500 via-rose-500 to-red-600 text-white font-sans text-xs font-bold shadow-xs hover:opacity-95 transition-opacity whitespace-nowrap"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>Open AI Studio</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <main>{children}</main>
    </div>
  );
}
