'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Sparkles,
  ShoppingBag,
  ExternalLink,
  Star,
  CheckCircle2,
  TrendingUp,
  Percent,
  ShieldCheck,
} from 'lucide-react';

export interface AmazonAffiliateProduct {
  id: string;
  asin: string;
  title: string;
  brand: string;
  category: string;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  currency: string;
  formattedPrice: string;
  formattedOriginalPrice?: string;
  discountPercent?: number;
  imageUrl: string;
  rating: number;
  reviewsCount: number;
  isPrime: boolean;
  isBestSeller?: boolean;
  isDealOfTheDay?: boolean;
  affiliateUrl: string;
  features?: string[];
  clicksCount?: number;
}

const DEFAULT_FALLBACK_PRODUCTS: AmazonAffiliateProduct[] = [
  {
    id: 'aff_prod_01',
    asin: 'B0D9W8M7K1',
    title: 'Google Pixel 9 Pro 5G (Hazel, 128GB, Super Actua OLED, Tensor G4)',
    brand: 'Google',
    category: 'tech-gadgets',
    categoryLabel: 'Tech & AI',
    price: 109999,
    originalPrice: 124999,
    currency: '₹',
    formattedPrice: '₹1,09,999',
    formattedOriginalPrice: '₹1,24,999',
    discountPercent: 12,
    imageUrl: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80',
    rating: 4.8,
    reviewsCount: 3240,
    isPrime: true,
    isDealOfTheDay: true,
    affiliateUrl: 'https://www.amazon.in/dp/B0D9W8M7K1?tag=mediabird-21&linkCode=ll1&ref_=as_li_ss_tl',
  },
  {
    id: 'aff_prod_03',
    asin: 'B0CHX1W1XY',
    title: 'Apple iPhone 16 Pro (Natural Titanium, 128GB, A18 Pro Chip)',
    brand: 'Apple',
    category: 'tech-gadgets',
    categoryLabel: 'Tech & AI',
    price: 119900,
    originalPrice: 129900,
    currency: '₹',
    formattedPrice: '₹1,19,900',
    formattedOriginalPrice: '₹1,29,900',
    discountPercent: 8,
    imageUrl: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    reviewsCount: 1890,
    isPrime: true,
    affiliateUrl: 'https://www.amazon.in/dp/B0CHX1W1XY?tag=mediabird-21&linkCode=ll1&ref_=as_li_ss_tl',
  },
  {
    id: 'aff_prod_04',
    asin: 'B0B1D4V5E6',
    title: 'Sony WH-1000XM5 Wireless Industry Leading Noise Canceling Headphones',
    brand: 'Sony',
    category: 'tech-gadgets',
    categoryLabel: 'Audio & Gadgets',
    price: 26990,
    originalPrice: 34990,
    currency: '₹',
    formattedPrice: '₹26,990',
    formattedOriginalPrice: '₹34,990',
    discountPercent: 23,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    rating: 4.7,
    reviewsCount: 8430,
    isPrime: true,
    affiliateUrl: 'https://www.amazon.in/dp/B0B1D4V5E6?tag=mediabird-21&linkCode=ll1&ref_=as_li_ss_tl',
  },
  {
    id: 'aff_prod_05',
    asin: 'B0TESTASIN01',
    title: 'Aurelia Emerald Tiered Silk Maxi Gown',
    brand: 'Aurelia Atelier',
    category: 'fashion-style',
    categoryLabel: 'Fashion & Couture',
    price: 4299,
    originalPrice: 6999,
    currency: '₹',
    formattedPrice: '₹4,299',
    formattedOriginalPrice: '₹6,999',
    discountPercent: 38,
    imageUrl: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=1000&auto=format&fit=crop&q=85',
    rating: 4.9,
    reviewsCount: 412,
    isPrime: true,
    isDealOfTheDay: true,
    affiliateUrl: 'https://www.amazon.in/dp/B0TESTASIN01?tag=mediabird-21',
  },
  {
    id: 'aff_prod_06',
    asin: 'B0TESTASIN02',
    title: 'Noir Satin Cowl-Neck Slip Party Dress',
    brand: 'Maison Noir',
    category: 'fashion-style',
    categoryLabel: 'Fashion & Couture',
    price: 3499,
    originalPrice: 4999,
    currency: '₹',
    formattedPrice: '₹3,499',
    formattedOriginalPrice: '₹4,999',
    discountPercent: 30,
    imageUrl: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=1000&auto=format&fit=crop&q=85',
    rating: 4.8,
    reviewsCount: 310,
    isPrime: true,
    affiliateUrl: 'https://www.amazon.in/dp/B0TESTASIN02?tag=mediabird-21',
  },
  {
    id: 'aff_prod_09',
    asin: 'B0C1D2E3F4',
    title: 'Marshall Emberton II Portable Bluetooth Speaker (Black and Brass)',
    brand: 'Marshall',
    category: 'home-audio',
    categoryLabel: 'Lifestyle & Audio',
    price: 14999,
    originalPrice: 19999,
    currency: '₹',
    formattedPrice: '₹14,999',
    formattedOriginalPrice: '₹19,999',
    discountPercent: 25,
    imageUrl: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80',
    rating: 4.8,
    reviewsCount: 1540,
    isPrime: true,
    affiliateUrl: 'https://www.amazon.in/dp/B0C1D2E3F4?tag=mediabird-21',
  },
];

type CategoryTab = 'deals' | 'tech' | 'fashion' | 'lifestyle';

export function AmazonAffiliateSidebarWidget() {
  const [activeTab, setActiveTab] = useState<CategoryTab>('deals');
  const [products, setProducts] = useState<AmazonAffiliateProduct[]>(DEFAULT_FALLBACK_PRODUCTS);
  const [dealOfTheDay, setDealOfTheDay] = useState<AmazonAffiliateProduct>(DEFAULT_FALLBACK_PRODUCTS[0]);

  useEffect(() => {
    fetch('/api/v1/affiliate/widgets')
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((json) => {
        if (json?.data?.categories?.all?.length) {
          setProducts(json.data.categories.all);
        }
        if (json?.data?.dealOfTheDay) {
          setDealOfTheDay(json.data.dealOfTheDay);
        }
      })
      .catch(() => {
        // Gracefully use fallback seed data
      });
  }, []);

  const handleTrackClick = (productId: string, asin: string) => {
    try {
      const payload = JSON.stringify({ productId, asin, source: 'sidebar_widget' });
      if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
        navigator.sendBeacon('/api/v1/affiliate/track-click', payload);
      } else {
        fetch('/api/v1/affiliate/track-click', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch (e) {}
  };

  const filteredProducts = products.filter((p) => {
    if (activeTab === 'deals') return p.isDealOfTheDay || (p.discountPercent && p.discountPercent >= 15);
    if (activeTab === 'tech') return p.category === 'tech-gadgets';
    if (activeTab === 'fashion') return p.category === 'fashion-style';
    if (activeTab === 'lifestyle') return p.category === 'home-audio' || p.category === 'lifestyle-wellness';
    return true;
  });

  const secondaryList = (filteredProducts.length > 0 ? filteredProducts : products).slice(0, 4);

  return (
    <div className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs dark:shadow-none transition-colors">
      {/* Section Header with Amazon Associates Branding */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-100 dark:border-slate-800/80">
        <div className="flex items-center space-x-2.5">
          <span className="w-1.5 h-5 bg-amber-500 rounded-full shrink-0" />
          <h3 className="font-sans text-base sm:text-lg font-black tracking-tight text-stone-900 dark:text-white flex items-center gap-1.5">
            <span>Amazon Picks</span>
            <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
              Verified
            </span>
          </h3>
        </div>
        <span className="text-[10px] font-mono text-stone-400 dark:text-slate-400">
          tag: mediabird-21
        </span>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-slate-900 rounded-xl mb-4 text-xs font-semibold">
        {(
          [
            { key: 'deals', label: 'Prime Deals' },
            { key: 'tech', label: 'Tech & AI' },
            { key: 'fashion', label: 'Fashion' },
            { key: 'lifestyle', label: 'Audio' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-1.5 px-2 text-center rounded-lg transition-all text-[11px] font-bold ${
              activeTab === tab.key
                ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                : 'text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Featured Lead Card (Deal of the Day / Highlight) */}
      {dealOfTheDay && (
        <div className="group relative rounded-xl border border-amber-500/20 bg-gradient-to-br from-amber-50/40 via-white to-stone-50 dark:from-amber-950/20 dark:via-slate-900 dark:to-slate-950 p-3.5 mb-4 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500 text-stone-950 text-[10px] font-black uppercase tracking-wider">
              <Sparkles className="w-3 h-3" /> Deal of the Day
            </span>
            {dealOfTheDay.discountPercent && (
              <span className="text-[11px] font-black text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-900">
                {dealOfTheDay.discountPercent}% OFF
              </span>
            )}
          </div>

          <a
            href={dealOfTheDay.affiliateUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            onClick={() => handleTrackClick(dealOfTheDay.id, dealOfTheDay.asin)}
            className="block aspect-video w-full relative rounded-lg overflow-hidden bg-stone-100 dark:bg-slate-800 mb-2.5"
          >
            <img
              src={dealOfTheDay.imageUrl}
              alt={dealOfTheDay.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            {dealOfTheDay.isPrime && (
              <span className="absolute bottom-2 left-2 bg-[#00A8E1] text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow-xs">
                prime
              </span>
            )}
          </a>

          <div>
            <p className="text-[10px] font-bold text-stone-400 dark:text-slate-400 uppercase tracking-wider mb-0.5">
              {dealOfTheDay.brand}
            </p>
            <h4 className="font-bold text-xs text-stone-900 dark:text-white line-clamp-2 leading-snug group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
              {dealOfTheDay.title}
            </h4>

            <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-stone-200/60 dark:border-slate-800">
              <div className="flex items-baseline gap-1.5">
                <span className="font-extrabold text-sm text-stone-900 dark:text-white">
                  {dealOfTheDay.formattedPrice}
                </span>
                {dealOfTheDay.formattedOriginalPrice && (
                  <span className="text-[11px] text-stone-400 line-through">
                    {dealOfTheDay.formattedOriginalPrice}
                  </span>
                )}
              </div>

              <a
                href={dealOfTheDay.affiliateUrl}
                target="_blank"
                rel="sponsored noopener noreferrer"
                onClick={() => handleTrackClick(dealOfTheDay.id, dealOfTheDay.asin)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-[11px] shadow-xs transition-transform active:scale-95"
              >
                <ShoppingBag className="w-3 h-3" />
                <span>Buy on Amazon</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Secondary Product Listing */}
      <div className="space-y-2.5">
        {secondaryList.map((product) => (
          <a
            key={product.id}
            href={product.affiliateUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            onClick={() => handleTrackClick(product.id, product.asin)}
            className="group flex items-center gap-3 p-2 rounded-xl hover:bg-stone-50 dark:hover:bg-slate-900/60 border border-transparent hover:border-stone-200/80 dark:hover:border-slate-800 transition-all cursor-pointer"
          >
            <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-stone-100 dark:bg-slate-800 shrink-0 border border-stone-200/60 dark:border-slate-800">
              <img
                src={product.imageUrl}
                alt={product.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              {product.discountPercent && (
                <span className="absolute top-0.5 right-0.5 bg-rose-600 text-white text-[8px] font-bold px-1 rounded">
                  -{product.discountPercent}%
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[10px] text-stone-400 dark:text-slate-400">
                <span className="font-semibold">{product.brand}</span>
                {product.rating && (
                  <span className="flex items-center gap-0.5 text-amber-500">
                    <Star className="w-2.5 h-2.5 fill-amber-500" />
                    <span>{product.rating}</span>
                  </span>
                )}
              </div>
              <h5 className="font-semibold text-xs text-stone-900 dark:text-white line-clamp-1 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                {product.title}
              </h5>
              <div className="flex items-center justify-between mt-1">
                <span className="font-bold text-xs text-stone-900 dark:text-white">
                  {product.formattedPrice}
                </span>
                <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                  <span>View</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>

      {/* Amazon Associates Compliance Disclosure Footer */}
      <div className="mt-4 pt-3 border-t border-stone-100 dark:border-slate-800/80 text-[10px] text-stone-400 dark:text-slate-400 leading-relaxed flex items-start gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-stone-400 shrink-0 mt-0.5" />
        <p>
          As an Amazon Associate, Media Bird Magazine earns from qualifying purchases. Prices and
          availability are verified and subject to change.
        </p>
      </div>
    </div>
  );
}
