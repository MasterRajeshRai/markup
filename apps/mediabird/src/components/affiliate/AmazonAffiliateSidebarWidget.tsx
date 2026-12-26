'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  ShoppingBag,
  ExternalLink,
  Star,
  ShieldCheck,
  Globe,
} from 'lucide-react';
import {
  buildAmazonSearchUrl,
  detectRegionFromBrowser,
  getMarketplaceMeta,
  MARKETPLACE_LIST,
} from '@/lib/amazon-geo';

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
  resolvedRegion?: string;
  resolvedDomain?: string;
  resolvedTag?: string;
  linkType?: 'custom_url' | 'direct_dp' | 'regional_search';
  features?: string[];
  clicksCount?: number;
}

interface RegionInfo {
  code: string;
  shortLabel: string;
  flag: string;
  domain: string;
  currency: string;
  partnerTag?: string;
  source?: string;
}

const REGION_STORAGE_KEY = 'mb_amazon_region_override';

const INITIAL_FALLBACK_ITEMS: Array<{
  id: string;
  title: string;
  brand: string;
  category: string;
  categoryLabel: string;
  priceInr: number;
  originalPriceInr?: number;
  discountPercent?: number;
  imageUrl: string;
  rating: number;
  reviewsCount: number;
  isPrime: boolean;
  isDealOfTheDay?: boolean;
  searchQuery: string;
}> = [
  {
    id: 'pick_pixel_9_pro',
    title: 'Google Pixel 9 Pro 5G Smartphone (Super Actua Display, Tensor G4)',
    brand: 'Google',
    category: 'tech-gadgets',
    categoryLabel: 'Tech & AI',
    priceInr: 109999,
    originalPriceInr: 124999,
    discountPercent: 12,
    imageUrl: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80',
    rating: 4.8,
    reviewsCount: 3240,
    isPrime: true,
    isDealOfTheDay: true,
    searchQuery: 'Google Pixel 9 Pro 5G',
  },
  {
    id: 'pick_sony_xm5',
    title: 'Sony WH-1000XM5 Wireless Noise Canceling Headphones',
    brand: 'Sony',
    category: 'home-audio',
    categoryLabel: 'Audio & Gadgets',
    priceInr: 26990,
    originalPriceInr: 34990,
    discountPercent: 23,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    rating: 4.7,
    reviewsCount: 8430,
    isPrime: true,
    searchQuery: 'Sony WH-1000XM5 Wireless Headphones',
  },
  {
    id: 'pick_iphone_16_pro',
    title: 'Apple iPhone 16 Pro (Natural Titanium, A18 Pro Chip)',
    brand: 'Apple',
    category: 'tech-gadgets',
    categoryLabel: 'Tech & AI',
    priceInr: 119900,
    originalPriceInr: 129900,
    discountPercent: 8,
    imageUrl: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    reviewsCount: 1890,
    isPrime: true,
    searchQuery: 'Apple iPhone 16 Pro',
  },
  {
    id: 'pick_marshall_emberton',
    title: 'Marshall Emberton II Portable Bluetooth Speaker (Black & Brass)',
    brand: 'Marshall',
    category: 'home-audio',
    categoryLabel: 'Audio & Lifestyle',
    priceInr: 14999,
    originalPriceInr: 19999,
    discountPercent: 25,
    imageUrl: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80',
    rating: 4.8,
    reviewsCount: 1540,
    isPrime: true,
    searchQuery: 'Marshall Emberton II Portable Bluetooth Speaker',
  },
  {
    id: 'pick_emerald_silk_gown',
    title: 'Emerald Tiered Silk Evening Maxi Dress',
    brand: 'Curated Style',
    category: 'fashion-style',
    categoryLabel: 'Fashion & Style',
    priceInr: 4299,
    originalPriceInr: 6999,
    discountPercent: 38,
    imageUrl: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=1000&auto=format&fit=crop&q=85',
    rating: 4.7,
    reviewsCount: 412,
    isPrime: true,
    isDealOfTheDay: true,
    searchQuery: 'emerald silk maxi evening dress women',
  },
];

function buildClientFallback(regionCode: string): AmazonAffiliateProduct[] {
  const meta = getMarketplaceMeta(regionCode, 'IN');
  const tag = meta.code === 'IN' ? 'mediabird-21' : '';
  return INITIAL_FALLBACK_ITEMS.map((item) => ({
    id: item.id,
    asin: item.id,
    title: item.title,
    brand: item.brand,
    category: item.category,
    categoryLabel: item.categoryLabel,
    price: meta.code === 'IN' ? item.priceInr : 0,
    originalPrice: meta.code === 'IN' ? item.originalPriceInr : undefined,
    currency: meta.symbol,
    formattedPrice:
      meta.code === 'IN'
        ? `₹${item.priceInr.toLocaleString('en-IN')}`
        : `See on ${meta.domain.replace(/^www\./, '')}`,
    formattedOriginalPrice:
      meta.code === 'IN' && item.originalPriceInr
        ? `₹${item.originalPriceInr.toLocaleString('en-IN')}`
        : undefined,
    discountPercent: item.discountPercent,
    imageUrl: item.imageUrl,
    rating: item.rating,
    reviewsCount: item.reviewsCount,
    isPrime: item.isPrime,
    isDealOfTheDay: item.isDealOfTheDay,
    affiliateUrl: buildAmazonSearchUrl(item.searchQuery, meta.code, tag),
    resolvedRegion: meta.code,
    resolvedDomain: meta.domain,
    resolvedTag: tag,
    linkType: 'regional_search',
  }));
}

type CategoryTab = 'deals' | 'tech' | 'fashion' | 'lifestyle';

export function AmazonAffiliateSidebarWidget() {
  const [activeTab, setActiveTab] = useState<CategoryTab>('deals');
  const [region, setRegion] = useState<RegionInfo>({
    code: 'IN',
    shortLabel: 'India',
    flag: '🇮🇳',
    domain: 'www.amazon.in',
    currency: 'INR',
    partnerTag: 'mediabird-21',
  });
  const [products, setProducts] = useState<AmazonAffiliateProduct[]>(() => buildClientFallback('IN'));
  const [dealOfTheDay, setDealOfTheDay] = useState<AmazonAffiliateProduct>(
    () => buildClientFallback('IN')[0]
  );
  const [disclaimer, setDisclaimer] = useState(
    'As an Amazon Associate, Media Bird Magazine earns from qualifying purchases. Prices and availability are subject to change.'
  );

  const loadForRegion = useCallback((explicitRegion?: string | null) => {
    const query = explicitRegion ? `?region=${encodeURIComponent(explicitRegion)}` : '';
    fetch(`/api/v1/affiliate/widgets${query}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('widgets failed'))))
      .then((json) => {
        const data = json?.data;
        if (!data) return;

        // If server had no GeoIP header (source === 'default') and no manual override was passed,
        // refine automatically using the browser's timezone/locale!
        if (!explicitRegion && data.region?.source === 'default') {
          const browserHint = detectRegionFromBrowser();
          if (browserHint && browserHint !== data.region.code) {
            loadForRegion(browserHint);
            return;
          }
        }

        if (data.region) {
          setRegion({
            code: data.region.code,
            shortLabel: data.region.shortLabel,
            flag: data.region.flag,
            domain: data.region.domain,
            currency: data.region.currency,
            partnerTag: data.region.partnerTag || data.config?.partnerTag || '',
            source: data.region.source,
          });
        }
        if (data.config?.disclaimer) {
          setDisclaimer(data.config.disclaimer);
        }
        if (Array.isArray(data.categories?.all) && data.categories.all.length > 0) {
          setProducts(data.categories.all);
        }
        if (data.dealOfTheDay) {
          setDealOfTheDay(data.dealOfTheDay);
        }
      })
      .catch(() => {
        const fallbackCode = explicitRegion || detectRegionFromBrowser() || 'IN';
        const meta = getMarketplaceMeta(fallbackCode);
        const list = buildClientFallback(meta.code);
        setRegion({
          code: meta.code,
          shortLabel: meta.shortLabel,
          flag: meta.flag,
          domain: meta.domain,
          currency: meta.currency,
        });
        setProducts(list);
        setDealOfTheDay(list[0]);
      });
  }, []);

  useEffect(() => {
    let savedOverride: string | null = null;
    try {
      savedOverride = localStorage.getItem(REGION_STORAGE_KEY);
    } catch {
      // ignore
    }
    loadForRegion(savedOverride);
  }, [loadForRegion]);

  const handleRegionChange = (nextCode: string) => {
    try {
      localStorage.setItem(REGION_STORAGE_KEY, nextCode);
    } catch {
      // ignore
    }
    const meta = getMarketplaceMeta(nextCode);
    setRegion((prev) => ({
      ...prev,
      code: meta.code,
      shortLabel: meta.shortLabel,
      flag: meta.flag,
      domain: meta.domain,
      currency: meta.currency,
    }));
    loadForRegion(nextCode);
  };

  const handleTrackClick = (productId: string, asin: string) => {
    try {
      const payload = JSON.stringify({
        productId,
        asin,
        region: region.code,
        source: 'sidebar_widget',
      });
      if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
        const blob = new Blob([payload], { type: 'application/json' });
        navigator.sendBeacon('/api/v1/affiliate/track-click', blob);
      } else {
        fetch('/api/v1/affiliate/track-click', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // Never block outbound navigation
    }
  };

  const filteredProducts = products.filter((p) => {
    if (activeTab === 'deals') return p.isDealOfTheDay || (p.discountPercent && p.discountPercent >= 15);
    if (activeTab === 'tech') return p.category === 'tech-gadgets';
    if (activeTab === 'fashion') return p.category === 'fashion-style';
    if (activeTab === 'lifestyle') return p.category === 'home-audio' || p.category === 'lifestyle-wellness';
    return true;
  });

  const secondaryList = (filteredProducts.length > 0 ? filteredProducts : products).slice(0, 4);
  const storeShort = region.domain.replace(/^www\./, '');

  return (
    <div className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-xs dark:shadow-none transition-colors">
      {/* Section Header with Dynamic Region Selector */}
      <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-stone-100 dark:border-slate-800/80">
        <div className="flex items-center space-x-2 min-w-0">
          <span className="w-1.5 h-5 bg-amber-500 rounded-full shrink-0" />
          <h3 className="font-sans text-base font-black tracking-tight text-stone-900 dark:text-white flex items-center gap-1.5 truncate">
            <span>Amazon Picks</span>
          </h3>
        </div>

        <label
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-stone-100 dark:bg-slate-900 border border-stone-200/80 dark:border-slate-700 text-[10px] font-bold text-stone-700 dark:text-slate-200 shrink-0 cursor-pointer"
          title={`Shopping on ${storeShort}${region.partnerTag ? ` (tag: ${region.partnerTag})` : ''}`}
        >
          <Globe className="w-3 h-3 text-amber-500 shrink-0" />
          <select
            value={region.code}
            onChange={(e) => handleRegionChange(e.target.value)}
            aria-label="Select Amazon country store"
            className="bg-transparent outline-none cursor-pointer text-[10px] font-bold"
          >
            {MARKETPLACE_LIST.map((m) => (
              <option key={m.code} value={m.code} className="bg-white dark:bg-slate-900 text-stone-900 dark:text-white">
                {m.flag} {m.code}
              </option>
            ))}
          </select>
        </label>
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
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-1.5 px-2 text-center rounded-lg transition-all text-[11px] font-bold cursor-pointer ${
              activeTab === tab.key
                ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                : 'text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Featured Lead Card */}
      {dealOfTheDay && (
        <div className="group relative rounded-xl border border-amber-500/20 bg-gradient-to-br from-amber-50/40 via-white to-stone-50 dark:from-amber-950/20 dark:via-slate-900 dark:to-slate-950 p-3.5 mb-4 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500 text-stone-950 text-[10px] font-black uppercase tracking-wider">
              <Sparkles className="w-3 h-3" /> Top Pick
            </span>
            {dealOfTheDay.discountPercent ? (
              <span className="text-[11px] font-black text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-900">
                {dealOfTheDay.discountPercent}% OFF
              </span>
            ) : null}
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
              {dealOfTheDay.brand} • {region.flag} {storeShort}
            </p>
            <a
              href={dealOfTheDay.affiliateUrl}
              target="_blank"
              rel="sponsored noopener noreferrer"
              onClick={() => handleTrackClick(dealOfTheDay.id, dealOfTheDay.asin)}
              className="block"
            >
              <h4 className="font-bold text-xs text-stone-900 dark:text-white line-clamp-2 leading-snug group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                {dealOfTheDay.title}
              </h4>
            </a>

            <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-stone-200/60 dark:border-slate-800">
              <div className="flex items-baseline gap-1.5 min-w-0">
                <span className="font-extrabold text-xs text-stone-900 dark:text-white truncate">
                  {dealOfTheDay.formattedPrice}
                </span>
                {dealOfTheDay.formattedOriginalPrice && (
                  <span className="text-[10px] text-stone-400 line-through">
                    {dealOfTheDay.formattedOriginalPrice}
                  </span>
                )}
              </div>

              <a
                href={dealOfTheDay.affiliateUrl}
                target="_blank"
                rel="sponsored noopener noreferrer"
                onClick={() => handleTrackClick(dealOfTheDay.id, dealOfTheDay.asin)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-[11px] shadow-xs transition-transform active:scale-95 shrink-0"
              >
                <ShoppingBag className="w-3 h-3" />
                <span>Shop {region.shortLabel}</span>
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
              {product.discountPercent ? (
                <span className="absolute top-0.5 right-0.5 bg-rose-600 text-white text-[8px] font-bold px-1 rounded">
                  -{product.discountPercent}%
                </span>
              ) : null}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[10px] text-stone-400 dark:text-slate-400">
                <span className="font-semibold truncate">{product.brand}</span>
                {product.rating ? (
                  <span className="flex items-center gap-0.5 text-amber-500 shrink-0">
                    <Star className="w-2.5 h-2.5 fill-amber-500" />
                    <span>{product.rating}</span>
                  </span>
                ) : null}
              </div>
              <h5 className="font-semibold text-xs text-stone-900 dark:text-white line-clamp-1 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                {product.title}
              </h5>
              <div className="flex items-center justify-between mt-1 gap-2">
                <span className="font-bold text-[11px] text-stone-900 dark:text-white truncate">
                  {product.formattedPrice}
                </span>
                <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-0.5 shrink-0">
                  <span>{storeShort}</span>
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
        <p>{disclaimer}</p>
      </div>
    </div>
  );
}
