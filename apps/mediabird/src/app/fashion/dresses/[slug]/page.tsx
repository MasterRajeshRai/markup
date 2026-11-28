import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { fashionStore, recommendationEngine } from '@/lib/fashion';
import { ProductDetailView } from './ProductDetailView';

interface ProductDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = fashionStore.getProductByIdOrSlug(slug);

  if (!product) {
    return {
      title: 'Dress Not Found | Media Bird Fashion',
    };
  }

  return {
    title: `${product.title} - Virtual Try-On & Buy | Media Bird Fashion`,
    description: `Try on ${product.title} by ${product.brand} virtually using AI before buying from Amazon. Available sizes, real drape visualization, and direct Amazon Prime purchase.`,
    openGraph: {
      title: `${product.title} | Media Bird AI Fashion`,
      description: `Virtual Try-On for ${product.title}. See how this dress looks on you before buying.`,
      images: product.primaryImageUrl ? [{ url: product.primaryImageUrl }] : [],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  const product = fashionStore.getProductByIdOrSlug(slug);

  if (!product) {
    notFound();
  }

  const similarProducts = recommendationEngine.getRecommendations({
    similarToProductId: product.id,
    limit: 4,
  });

  return (
    <div className="py-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Breadcrumbs */}
      <div className="flex items-center space-x-2 text-xs font-sans text-stone-500">
        <Link href="/fashion" className="hover:text-stone-900 dark:hover:text-white">
          Fashion Gallery
        </Link>
        <span>/</span>
        <Link href="/fashion/dresses" className="hover:text-stone-900 dark:hover:text-white">
          Dresses
        </Link>
        <span>/</span>
        <span className="text-stone-900 dark:text-white font-semibold truncate max-w-xs sm:max-w-md">
          {product.title}
        </span>
      </div>

      <ProductDetailView product={product} similarProducts={similarProducts} />
    </div>
  );
}
