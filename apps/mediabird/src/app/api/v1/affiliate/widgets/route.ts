import { NextRequest, NextResponse } from 'next/server';
import {
  buildAmazonSearchUrl,
  detectRegionFromHeaders,
  getMarketplaceMeta,
  localizeExternalMerchantUrl,
  MARKETPLACE_LIST,
  normalizeMarketplaceCode,
} from '@/lib/amazon-geo';

export const dynamic = 'force-dynamic';

function getCmsBaseUrl(): string {
  return (
    process.env.CMS_BASE_URL ||
    process.env.NEXT_PUBLIC_CMS_API_URL ||
    'http://localhost:3000/api/v1'
  ).replace(/\/+$/, '');
}

interface FallbackSeed {
  id: string;
  asin: string;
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
}

const SAFE_GLOBAL_PICKS: FallbackSeed[] = [
  {
    id: 'pick_pixel_9_pro',
    asin: '',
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
    asin: '',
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
    asin: '',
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
    asin: '',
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
    asin: '',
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
  {
    id: 'pick_satin_slip_dress',
    asin: '',
    title: 'Noir Satin Cowl-Neck Slip Party Dress',
    brand: 'Curated Style',
    category: 'fashion-style',
    categoryLabel: 'Fashion & Style',
    priceInr: 3499,
    originalPriceInr: 4999,
    discountPercent: 30,
    imageUrl: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=1000&auto=format&fit=crop&q=85',
    rating: 4.6,
    reviewsCount: 310,
    isPrime: true,
    searchQuery: 'black satin cowl neck slip dress women',
  },
];

function buildFallbackPayload(regionCode: string, source: string) {
  const meta = getMarketplaceMeta(regionCode, 'IN');
  const tag = meta.code === 'IN' ? 'mediabird-21' : '';
  const localized = SAFE_GLOBAL_PICKS.map((item) => ({
    id: item.id,
    asin: item.asin || item.id,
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
        : `Check on ${meta.domain.replace(/^www\./, '')}`,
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
    linkType: 'regional_search' as const,
  }));

  return {
    success: true,
    data: {
      config: {
        partnerTag: tag,
        marketplace: meta.code,
        autoGeoRedirect: true,
        disclaimer:
          'As an Amazon Associate, Media Bird Magazine earns from qualifying purchases. Prices and availability are subject to change on Amazon.',
      },
      region: {
        code: meta.code,
        isoCode: meta.isoCode,
        name: meta.name,
        shortLabel: meta.shortLabel,
        flag: meta.flag,
        domain: meta.domain,
        currency: meta.currency,
        symbol: meta.symbol,
        partnerTag: tag,
        source,
      },
      availableRegions: MARKETPLACE_LIST.map((m) => ({
        code: m.code,
        shortLabel: m.shortLabel,
        flag: m.flag,
        domain: m.domain,
        currency: m.currency,
      })),
      dealOfTheDay: localized[0],
      categories: {
        all: localized,
        tech: localized.filter((p) => p.category === 'tech-gadgets'),
        fashion: localized.filter((p) => p.category === 'fashion-style'),
        lifestyle: localized.filter((p) => p.category === 'home-audio' || p.category === 'lifestyle-wellness'),
      },
    },
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const requestedRegion = searchParams.get('region');
  const detected = requestedRegion
    ? { region: normalizeMarketplaceCode(requestedRegion, 'IN'), source: 'override' }
    : detectRegionFromHeaders(req.headers, 'IN');

  const cmsBase = getCmsBaseUrl();
  const forwardHeaders: Record<string, string> = {};
  const cfCountry = req.headers.get('cf-ipcountry');
  const acceptLang = req.headers.get('accept-language');
  if (cfCountry) forwardHeaders['cf-ipcountry'] = cfCountry;
  if (acceptLang) forwardHeaders['accept-language'] = acceptLang;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const url = `${cmsBase}/affiliate/widgets?region=${encodeURIComponent(detected.region)}`;
    const upstream = await fetch(url, {
      cache: 'no-store',
      headers: forwardHeaders,
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (upstream.ok) {
      const json = await upstream.json();
      const allProducts = json?.data?.categories?.all;
      if (Array.isArray(allProducts) && allProducts.length > 0) {
        const meta = getMarketplaceMeta(detected.region, 'IN');
        const activeTag = json?.data?.region?.partnerTag || json?.data?.config?.partnerTag || '';
        const sanitize = (p: any) => {
          if (!p) return p;
          const fixed = localizeExternalMerchantUrl(
            p.affiliateUrl || '',
            `${p.brand || ''} ${p.title || ''}`.trim(),
            meta.code,
            activeTag
          );
          return {
            ...p,
            affiliateUrl: fixed.url,
            resolvedRegion: meta.code,
            resolvedDomain: meta.domain,
            resolvedTag: activeTag,
          };
        };

        return NextResponse.json(
          {
            success: true,
            data: {
              ...json.data,
              region: {
                ...(json.data.region || {}),
                code: meta.code,
                isoCode: meta.isoCode,
                name: meta.name,
                shortLabel: meta.shortLabel,
                flag: meta.flag,
                domain: meta.domain,
                currency: meta.currency,
                symbol: meta.symbol,
                partnerTag: activeTag,
                source: json.data.region?.source || detected.source,
              },
              dealOfTheDay: sanitize(json.data.dealOfTheDay),
              categories: {
                all: (json.data.categories.all || []).map(sanitize),
                tech: (json.data.categories.tech || []).map(sanitize),
                fashion: (json.data.categories.fashion || []).map(sanitize),
                lifestyle: (json.data.categories.lifestyle || []).map(sanitize),
              },
            },
          },
          {
            headers: {
              'Cache-Control': 'no-store, private, max-age=0',
              Vary: 'CF-IPCountry, Accept-Language',
            },
          }
        );
      }
    }
  } catch {
    // Gracefully fall back to safe geo-localized picks (zero HTTP 500s!)
  }

  return NextResponse.json(buildFallbackPayload(detected.region, detected.source), {
    headers: {
      'Cache-Control': 'no-store, private, max-age=0',
      Vary: 'CF-IPCountry, Accept-Language',
    },
  });
}
