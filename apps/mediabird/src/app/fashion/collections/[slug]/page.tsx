import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Layers, ArrowRight, Sparkles, ArrowLeft } from 'lucide-react';
import { fashionStore } from '@/lib/fashion';
import { FashionProduct } from '@/lib/fashion/types';
import { FashionDressCard } from '@/components/fashion/FashionDressCard';

interface CollectionDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: CollectionDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const collections = await fashionStore.getCollections(false);
  const col = collections.find((c) => c.slug === slug || c.id === slug);

  if (!col) {
    return {
      title: 'Collection Not Found | Media Bird Fashion',
    };
  }

  const colName = col.name || col.title;
  const colImage = col.coverImageUrl || col.heroImage;

  return {
    title: `${colName} - Fashion Lookbook | Media Bird`,
    description: col.description || `Curated fashion collection for ${colName}.`,
    openGraph: {
      title: `${colName} | Media Bird Fashion`,
      description: col.description || `Explore ${colName} lookbook.`,
      images: colImage ? [{ url: colImage }] : [],
    },
  };
}

export default async function CollectionDetailPage({
  params,
}: CollectionDetailPageProps) {
  const { slug } = await params;
  const collections = await fashionStore.getCollections(false);
  const col = collections.find((c) => c.slug === slug || c.id === slug);

  if (!col) {
    notFound();
  }

  const colName = col.name || col.title;
  const colImage = col.coverImageUrl || col.heroImage;

  // Get products in this collection
  const allProductsRes = await fashionStore.getProducts({ isPublished: true, limit: 100 });
  const allProducts: FashionProduct[] = Array.isArray(allProductsRes) ? allProductsRes : (allProductsRes as any).data || [];
  const collectionProducts = col.productIds && col.productIds.length > 0
    ? allProducts.filter((p: FashionProduct) => col.productIds?.includes(p.id))
    : allProducts.slice(0, 8);

  return (
    <div className="py-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      {/* Breadcrumbs */}
      <div className="flex items-center space-x-2 text-xs font-sans text-stone-500">
        <Link href="/fashion" className="hover:text-stone-900 dark:hover:text-white">
          Fashion Gallery
        </Link>
        <span>/</span>
        <Link href="/fashion/collections" className="hover:text-stone-900 dark:hover:text-white">
          Collections
        </Link>
        <span>/</span>
        <span className="text-stone-900 dark:text-white font-semibold">{colName}</span>
      </div>

      {/* Collection Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-stone-900 text-white min-h-[320px] flex items-end p-8 sm:p-12 border border-stone-800 shadow-xl">
        {colImage && (
          <Image
            src={colImage}
            alt={colName}
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-40"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-transparent" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-sans font-bold uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5" />
            <span>Curated Lookbook</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight">
            {colName}
          </h1>

          <p className="font-sans text-stone-300 text-sm sm:text-base leading-relaxed">
            {col.description}
          </p>

          <div className="pt-2 flex items-center space-x-4">
            <Link
              href="/fashion/try-on"
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 text-white font-sans text-xs font-bold shadow-md hover:opacity-95 transition-opacity"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Try On Outfits in Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <span className="text-xs font-sans text-stone-400">
              {collectionProducts.length} dresses in this edit
            </span>
          </div>
        </div>
      </div>

      {/* Dresses Grid */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-white">
            Outfits in this Edit
          </h2>
          <span className="text-xs font-sans text-stone-500">
            Click “Try On” on any dress to preview it immediately
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {collectionProducts.map((dress: FashionProduct) => (
            <FashionDressCard key={dress.id} dress={dress} />
          ))}
        </div>
      </div>
    </div>
  );
}
