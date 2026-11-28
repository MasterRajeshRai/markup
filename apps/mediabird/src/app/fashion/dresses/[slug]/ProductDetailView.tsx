'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Sparkles,
  ShoppingBag,
  ExternalLink,
  Heart,
  Share2,
  Check,
  ShieldCheck,
  RotateCcw,
  Truck,
  Star,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { FashionProduct } from '@/lib/fashion/types';
import { FashionDressCard } from '@/components/fashion/FashionDressCard';

interface ProductDetailViewProps {
  product: FashionProduct;
  similarProducts: FashionProduct[];
}

export function ProductDetailView({ product, similarProducts }: ProductDetailViewProps) {
  // Permitted image URLs from Amazon (never downloaded binary)
  const allImages = [
    product.primaryImageUrl,
    ...(product.imageUrls || []),
  ].filter(Boolean) as string[];

  const [activeImage, setActiveImage] = useState(allImages[0] || '');
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes?.[0] || 'M');
  const [isCopied, setIsCopied] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);

  // Affiliate link tracking
  const handleAmazonClick = async () => {
    try {
      await fetch('/api/v1/fashion/affiliate/click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          asin: product.asin,
          marketplace: product.marketplace || 'IN',
          sourcePage: `/fashion/dresses/${product.slug || product.id}`,
        }),
      });
    } catch (e) {
      // Non-blocking telemetry
    }
  };

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const currencySymbol = product.currency === 'USD' ? '$' : product.currency === 'GBP' ? '£' : '₹';
  const priceFormatted = product.currentPrice
    ? `${currencySymbol}${product.currentPrice.toLocaleString('en-IN')}`
    : 'Check Price';

  const originalPriceFormatted = product.originalPrice
    ? `${currencySymbol}${product.originalPrice.toLocaleString('en-IN')}`
    : null;

  const discountPercent =
    product.currentPrice && product.originalPrice && product.originalPrice > product.currentPrice
      ? Math.round(((product.originalPrice - product.currentPrice) / product.originalPrice) * 100)
      : null;

  return (
    <div className="space-y-16">
      {/* Product Hero Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Permitted Amazon Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-md">
            {activeImage ? (
              <Image
                src={activeImage}
                alt={product.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-stone-400">
                No image available
              </div>
            )}

            {/* AI Fitting Badge */}
            <div className="absolute top-4 left-4 z-10">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-stone-900/80 backdrop-blur-md text-amber-300 text-xs font-sans font-bold border border-amber-400/30">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ready for AI Try-On</span>
              </span>
            </div>

            {/* Marketplace Tag */}
            <div className="absolute top-4 right-4 z-10">
              <span className="px-2.5 py-1 rounded-md bg-stone-900/80 backdrop-blur-md text-white text-[11px] font-sans font-bold">
                Amazon {product.marketplace || 'IN'}
              </span>
            </div>
          </div>

          {/* Thumbnails */}
          {allImages.length > 1 && (
            <div className="flex items-center space-x-3 overflow-x-auto pb-2">
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`relative w-20 aspect-[3/4] rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                    activeImage === img
                      ? 'border-rose-600 shadow-md scale-102'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <Image src={img} alt={`Thumbnail ${idx + 1}`} fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Details & Actions */}
        <div className="lg:col-span-6 space-y-6">
          {/* Breadcrumb & Brand */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-sans font-bold tracking-widest text-rose-600 dark:text-rose-400">
                {product.brand || 'Designer Label'}
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setIsFavorited(!isFavorited)}
                  className="p-2 rounded-full border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 transition-colors"
                  title="Save to favorites"
                >
                  <Heart className={`w-4 h-4 ${isFavorited ? 'fill-rose-500 text-rose-500' : ''}`} />
                </button>
                <button
                  onClick={handleShare}
                  className="p-2 rounded-full border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 transition-colors"
                  title="Share dress"
                >
                  {isCopied ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-stone-900 dark:text-white leading-tight">
              {product.title}
            </h1>

            {/* Ratings & ASIN */}
            <div className="flex items-center space-x-4 text-xs font-sans text-stone-500">
              {product.rating && (
                <div className="flex items-center space-x-1 text-amber-500 font-semibold">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{product.rating.toFixed(1)}</span>
                  {product.reviewCount && <span className="text-stone-400">({product.reviewCount} reviews)</span>}
                </div>
              )}
              <span>•</span>
              <span>ASIN: <code className="font-mono text-stone-700 dark:text-stone-300 font-bold">{product.asin}</code></span>
              <span>•</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                {product.availability || 'In Stock'}
              </span>
            </div>
          </div>

          {/* Pricing Box with Required Amazon Disclaimer */}
          <div className="p-4 sm:p-5 rounded-2xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2">
            <div className="flex items-baseline space-x-3">
              <span className="text-3xl font-sans font-extrabold text-stone-900 dark:text-white tracking-tight">
                {priceFormatted}
              </span>
              {originalPriceFormatted && (
                <span className="text-lg font-sans text-stone-400 line-through">
                  {originalPriceFormatted}
                </span>
              )}
              {discountPercent && (
                <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-sans font-bold">
                  {discountPercent}% OFF
                </span>
              )}
            </div>

            {/* Mandatory Amazon Compliance Disclaimer */}
            <p className="text-[11px] font-sans text-stone-500 dark:text-stone-400 leading-relaxed border-t border-stone-200 dark:border-stone-800 pt-2">
              Product prices and availability are accurate as of{' '}
              {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}{' '}
              and are subject to change. Any price and availability information displayed on Amazon at the time
              of purchase will apply to the purchase of this product.
            </p>
          </div>

          {/* Color & Size Selector */}
          <div className="space-y-4 pt-2">
            {product.color && (
              <div>
                <span className="block text-xs font-sans uppercase font-bold text-stone-500 mb-2">
                  Colour: <strong className="text-stone-900 dark:text-white">{product.color}</strong>
                </span>
              </div>
            )}

            {product.sizes && product.sizes.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-sans uppercase font-bold text-stone-500">
                    Select Size
                  </span>
                  <span className="text-[11px] text-stone-400">Regular Fit</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`min-w-12 px-3 py-2 rounded-xl text-xs font-sans font-bold transition-all border ${
                        selectedSize === sz
                          ? 'border-rose-600 bg-rose-600 text-white shadow-sm'
                          : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-200 hover:border-stone-400'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* CTAs: Try On in Studio & Buy on Amazon */}
          <div className="space-y-3 pt-4">
            {/* Primary: Virtual Try-On */}
            <Link
              href={`/fashion/try-on?dress=${product.id}`}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-rose-600 via-rose-500 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-sans text-sm font-bold shadow-lg shadow-rose-950/20 transition-all flex items-center justify-center space-x-2.5 text-center"
            >
              <Sparkles className="w-5 h-5 text-amber-200" />
              <span>Try This Dress On in AI Studio</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>

            {/* Secondary: Buy on Amazon with Affiliate Partner Tag */}
            <a
              href={product.affiliateUrl || `https://www.amazon.in/dp/${product.asin}?tag=mediabird-21`}
              target="_blank"
              rel="sponsored noopener noreferrer"
              onClick={handleAmazonClick}
              className="w-full py-3.5 px-6 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-sans text-sm font-bold transition-all flex items-center justify-center space-x-2 text-center shadow-xs"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Buy on Amazon with Prime</span>
              <ExternalLink className="w-4 h-4 text-stone-700" />
            </a>

            <div className="text-center pt-1">
              <span className="text-[11px] font-sans text-stone-400">
                Official Amazon Associates affiliate partner link. Eligible for fast Prime shipping &amp; returns.
              </span>
            </div>
          </div>

          {/* Product Highlights Strip */}
          <div className="pt-6 border-t border-stone-200 dark:border-stone-800 grid grid-cols-2 gap-4 text-xs font-sans text-stone-600 dark:text-stone-400">
            <div className="flex items-center space-x-2">
              <Truck className="w-4 h-4 text-stone-500" />
              <span>Amazon Prime Eligible</span>
            </div>
            <div className="flex items-center space-x-2">
              <RotateCcw className="w-4 h-4 text-stone-500" />
              <span>Hassle-Free Amazon Returns</span>
            </div>
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-stone-500" />
              <span>100% Genuine Branded Garment</span>
            </div>
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-stone-500" />
              <span>AI Silhouette Optimized</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dress Description and Specifications */}
      <div className="p-8 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-6">
        <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-white">
          Garment Specifications &amp; Design Notes
        </h2>

        {product.description && (
          <p className="font-sans text-sm text-stone-600 dark:text-stone-300 leading-relaxed max-w-4xl">
            {product.description}
          </p>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-4 border-t border-stone-100 dark:border-stone-800 text-xs font-sans">
          <div>
            <span className="text-stone-400 block uppercase font-bold text-[10px] tracking-wider mb-1">
              Category
            </span>
            <span className="font-semibold text-stone-800 dark:text-stone-200">{product.category}</span>
          </div>

          <div>
            <span className="text-stone-400 block uppercase font-bold text-[10px] tracking-wider mb-1">
              Colour
            </span>
            <span className="font-semibold text-stone-800 dark:text-stone-200">{product.color || 'Multi-colour'}</span>
          </div>

          <div>
            <span className="text-stone-400 block uppercase font-bold text-[10px] tracking-wider mb-1">
              Marketplace
            </span>
            <span className="font-semibold text-stone-800 dark:text-stone-200">Amazon {product.marketplace}</span>
          </div>

          <div>
            <span className="text-stone-400 block uppercase font-bold text-[10px] tracking-wider mb-1">
              Virtual Try-Ons
            </span>
            <span className="font-semibold text-stone-800 dark:text-stone-200">
              {product.tryOnCount || 128} fittings
            </span>
          </div>
        </div>
      </div>

      {/* Similar Outfits You Might Love */}
      {similarProducts && similarProducts.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs uppercase font-sans font-bold tracking-widest text-rose-600 dark:text-rose-400">
                AI Recommendations
              </span>
              <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-white mt-0.5">
                Similar Styles You Might Love
              </h2>
            </div>
            <Link
              href="/fashion/dresses"
              className="text-xs font-sans font-bold text-stone-500 hover:text-rose-600 flex items-center space-x-1"
            >
              <span>Explore More</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {similarProducts.map((p) => (
              <FashionDressCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
