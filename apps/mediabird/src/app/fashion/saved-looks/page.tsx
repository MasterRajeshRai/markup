import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Heart, Sparkles, ArrowRight } from 'lucide-react';
import { fashionStore } from '@/lib/fashion';
import { SavedLooksClient } from './SavedLooksClient';

export const metadata: Metadata = {
  title: 'My Saved Looks & Wishlist | Media Bird Fashion',
  description:
    'Review your personal AI virtual fittings, saved outfits, and fashion wishlist. Re-open looks in the studio or purchase on Amazon.',
};

export default async function SavedLooksPage() {
  const looks = await fashionStore.getSavedLooks();
  const sampleProducts = await fashionStore.getProducts({ isPublished: true, limit: 6 });

  return (
    <div className="py-12 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-xs font-sans text-stone-500 mb-2">
          <Link href="/fashion" className="hover:text-stone-900 dark:hover:text-white">
            Fashion Gallery
          </Link>
          <span>/</span>
          <span className="text-stone-900 dark:text-white font-semibold">Saved Looks</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-white">
              My Saved Looks &amp; Fittings
            </h1>
            <p className="font-sans text-sm text-stone-600 dark:text-stone-400 mt-1 max-w-2xl">
              Access your personalized virtual fitting history. Compare fits, re-style in the studio,
              or purchase directly with Amazon Prime delivery.
            </p>
          </div>

          <Link
            href="/fashion/try-on"
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 text-white font-sans text-xs font-bold shadow-md hover:opacity-95 transition-opacity shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>New Virtual Fitting</span>
          </Link>
        </div>
      </div>

      {/* Interactive Client View */}
      <SavedLooksClient initialLooks={looks} sampleProducts={sampleProducts} />
    </div>
  );
}
