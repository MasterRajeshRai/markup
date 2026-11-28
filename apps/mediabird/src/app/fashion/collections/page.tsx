import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Layers, ArrowRight, Sparkles } from 'lucide-react';
import { fashionStore } from '@/lib/fashion';

export const metadata: Metadata = {
  title: 'Fashion Collections & Curated Lookbooks | Media Bird',
  description:
    'Explore curated editorial lookbooks — from Evening Glamour to Resort & Summer linen. Try on full collections virtually.',
};

export default async function CollectionsPage() {
  const collections = await fashionStore.getCollections(true);

  return (
    <div className="py-12 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-xs font-sans text-stone-500 mb-2">
          <Link href="/fashion" className="hover:text-stone-900 dark:hover:text-white">
            Fashion Gallery
          </Link>
          <span>/</span>
          <span className="text-stone-900 dark:text-white font-semibold">Collections</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-white">
              Curated Fashion Lookbooks
            </h1>
            <p className="font-sans text-sm text-stone-600 dark:text-stone-400 mt-1 max-w-2xl">
              Editorial edits handpicked by our fashion directors. Browse themed wardrobes designed
              for specific occasions, seasons, and aesthetic palettes.
            </p>
          </div>

          <Link
            href="/fashion/try-on"
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 text-white font-sans text-xs font-bold shadow-md hover:opacity-95 transition-opacity shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Launch Virtual Try-On</span>
          </Link>
        </div>
      </div>

      {/* Collections Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {collections.map((col) => (
          <Link
            key={col.id}
            href={`/fashion/collections/${col.slug}`}
            className="group block rounded-2xl overflow-hidden bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm hover:shadow-xl transition-all"
          >
            {/* Cover Image */}
            <div className="relative aspect-[16/10] bg-stone-800 overflow-hidden">
              {(col.coverImageUrl || col.heroImage) ? (
                <Image
                  src={col.coverImageUrl || col.heroImage!}
                  alt={col.name || col.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-stone-500">
                  <Layers className="w-8 h-8" />
                </div>
              )}
              <div className="absolute top-3 right-3">
                <span className="px-2.5 py-1 rounded-md bg-stone-900/80 backdrop-blur-md text-amber-300 text-[11px] font-sans font-bold">
                  {col.productCount || col.productIds?.length || 8} Outfits
                </span>
              </div>
            </div>

            {/* Info */}
            <div className="p-6 space-y-3">
              <span className="text-[11px] font-sans uppercase font-bold tracking-widest text-rose-600 dark:text-rose-400">
                Editorial Edit
              </span>
              <h3 className="font-serif text-xl font-bold text-stone-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                {col.name || col.title}
              </h3>
              <p className="font-sans text-xs text-stone-600 dark:text-stone-400 line-clamp-2 leading-relaxed">
                {col.description}
              </p>

              <div className="pt-2 flex items-center justify-between text-xs font-sans font-bold text-stone-800 dark:text-stone-200">
                <span className="group-hover:text-rose-600 dark:group-hover:text-rose-400 flex items-center space-x-1.5">
                  <span>Explore Lookbook</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
                <span className="text-stone-400 font-normal">Ready for Try-On</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
