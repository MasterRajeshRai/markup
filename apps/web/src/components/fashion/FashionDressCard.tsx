'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Sparkles, ShoppingBag, ExternalLink, Heart } from 'lucide-react';
import { FashionProduct } from '@/lib/fashion/types';

interface FashionDressCardProps {
  dress?: FashionProduct;
  product?: FashionProduct;
  onTryOn?: (dress: FashionProduct) => void;
  isFavourited?: boolean;
}

export function FashionDressCard({
  dress: propDress,
  product: propProduct,
  onTryOn,
  isFavourited = false,
}: FashionDressCardProps) {
  const dress = propDress || propProduct;
  if (!dress) return null;
  const [favourited, setFavourited] = useState(isFavourited);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleToggleFav = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFavourited(!favourited);
    try {
      await fetch('/api/v1/fashion/favourites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: dress.id, guestSessionId: 'guest_session' }),
      });
    } catch {}
  };

  const handleAffiliateClick = async (e: React.MouseEvent) => {
    // Record click asynchronously without blocking link navigation
    fetch('/api/v1/fashion/affiliate/click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: dress.id,
        source: 'dress_card',
      }),
    }).catch(() => {});
  };

  return (
    <div className="group relative flex flex-col justify-between rounded-xl border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-[#0f172a] overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300">
      {/* Image container */}
      <div className="relative aspect-[3/4] min-h-[220px] overflow-hidden bg-stone-100 dark:bg-slate-900">
        <Link href={`/fashion/dresses/${dress.slug || dress.id}`} className="block w-full h-full">
          <img
            src={dress.primaryImageUrl}
            alt={dress.title}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </Link>

        {/* Brand Tag */}
        {dress.brand && (
          <div className="absolute top-3 left-3 bg-white/90 dark:bg-black/80 backdrop-blur text-stone-900 dark:text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-sm shadow-xs">
            {dress.brand}
          </div>
        )}

        {/* Favorite Button */}
        <button
          onClick={handleToggleFav}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 dark:bg-black/80 backdrop-blur flex items-center justify-center text-stone-700 dark:text-stone-300 hover:text-rose-600 transition-colors shadow-xs"
          title={favourited ? 'Remove from favorites' : 'Save to favorites'}
          aria-label="Save dress"
        >
          <Heart className={`h-4 w-4 ${favourited ? 'fill-rose-600 text-rose-600' : ''}`} />
        </button>

        {/* Try-On Hover Overlay Button */}
        <div className="absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col gap-2">
          <Link
            href={`/fashion/try-on?dressId=${dress.id}`}
            onClick={(e) => {
              if (onTryOn) {
                e.preventDefault();
                onTryOn(dress);
              }
            }}
            className="w-full py-2.5 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-lg transition-transform active:scale-95"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Try On This Dress
          </Link>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex flex-col justify-between flex-1">
        <div>
          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-slate-400 mb-1">
            <span>{dress.colour || 'Design'}</span>
            <span className="font-mono text-[10px] text-stone-400">ASIN: {dress.asin}</span>
          </div>

          <Link
            href={`/fashion/dresses/${dress.slug || dress.id}`}
            className="font-semibold text-sm text-stone-900 dark:text-white line-clamp-1 hover:text-rose-600 transition-colors"
          >
            {dress.title}
          </Link>
        </div>

        <div className="mt-3 pt-3 border-t border-stone-100 dark:border-slate-800/80 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-stone-400 dark:text-slate-500">Price on Amazon</span>
            <span className="text-base font-extrabold text-stone-900 dark:text-white">
              {dress.formattedPrice || `₹${dress.price?.toLocaleString('en-IN')}`}
            </span>
          </div>

          <a
            href={dress.affiliateUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            onClick={handleAffiliateClick}
            className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 dark:text-rose-400 hover:text-rose-700 hover:underline"
          >
            Buy on Amazon <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
