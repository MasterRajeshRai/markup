import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import { fashionStore } from '@/lib/fashion';
import { DressesClient } from './DressesClient';

export const metadata: Metadata = {
  title: 'All Dresses | AI Fashion Gallery | Media Bird',
  description:
    'Browse the complete designer dress collection synchronized via Amazon Creators API. Try on any dress virtually using our AI Studio.',
};

interface DressesPageProps {
  searchParams: Promise<{
    category?: string;
    search?: string;
  }>;
}

export default async function DressesPage({ searchParams }: DressesPageProps) {
  const resolvedParams = await searchParams;
  const productsRes = await fashionStore.getProducts({ isPublished: true, limit: 100 });
  const safeProducts = Array.isArray(productsRes) ? [...productsRes] : ((productsRes as any)?.data || []);
  const categories = await fashionStore.getCategories();

  return (
    <div className="py-12 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Page Title & Breadcrumbs */}
      <div>
        <div className="flex items-center space-x-2 text-xs font-sans text-stone-500 mb-2">
          <Link href="/fashion" className="hover:text-stone-900 dark:hover:text-white">
            Fashion Gallery
          </Link>
          <span>/</span>
          <span className="text-stone-900 dark:text-white font-semibold">Dress Catalogue</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-white">
              Curated Dress Catalogue
            </h1>
            <p className="font-sans text-sm text-stone-600 dark:text-stone-400 mt-1 max-w-2xl">
              Explore thousands of evening gowns, cocktail dresses, casual sundresses, and ethnic wear.
              Every dress is ready for immediate neural virtual try-on.
            </p>
          </div>

          <Link
            href="/fashion/try-on"
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 text-white font-sans text-xs font-bold shadow-md hover:opacity-95 transition-opacity shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Open Virtual Try-On Studio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Interactive Catalog Client */}
      <DressesClient
        initialProducts={safeProducts}
        categories={categories}
        initialCategory={resolvedParams.category}
      />

      {/* Compliance Note */}
      <div className="p-4 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-[11px] font-sans text-stone-500 flex items-center space-x-2">
        <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
        <span>
          Prices, ratings, and stock status are refreshed periodically via the Amazon Creators API.
          Official Amazon product pages govern final pricing at checkout.
        </span>
      </div>
    </div>
  );
}
