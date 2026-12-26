export interface AmazonMarketplaceMeta {
  code: string; // ISO-2 canonical key ('IN', 'US', 'UK', 'CA', 'AU', 'DE', 'FR', 'IT', 'ES', 'NL', 'AE', 'SA', 'JP', 'SG')
  isoCode: string; // Standard ISO 3166-1 alpha-2 ('GB' for UK)
  name: string;
  shortLabel: string;
  flag: string;
  domain: string;
  currency: string;
  symbol: string;
  locale: string;
}

export const AMAZON_MARKETPLACES: Record<string, AmazonMarketplaceMeta> = {
  IN: {
    code: 'IN',
    isoCode: 'IN',
    name: 'Amazon India',
    shortLabel: 'India',
    flag: '🇮🇳',
    domain: 'www.amazon.in',
    currency: 'INR',
    symbol: '₹',
    locale: 'en-IN',
  },
  US: {
    code: 'US',
    isoCode: 'US',
    name: 'Amazon United States',
    shortLabel: 'US',
    flag: '🇺🇸',
    domain: 'www.amazon.com',
    currency: 'USD',
    symbol: '$',
    locale: 'en-US',
  },
  UK: {
    code: 'UK',
    isoCode: 'GB',
    name: 'Amazon United Kingdom',
    shortLabel: 'UK',
    flag: '🇬🇧',
    domain: 'www.amazon.co.uk',
    currency: 'GBP',
    symbol: '£',
    locale: 'en-GB',
  },
  CA: {
    code: 'CA',
    isoCode: 'CA',
    name: 'Amazon Canada',
    shortLabel: 'Canada',
    flag: '🇨🇦',
    domain: 'www.amazon.ca',
    currency: 'CAD',
    symbol: 'C$',
    locale: 'en-CA',
  },
  AU: {
    code: 'AU',
    isoCode: 'AU',
    name: 'Amazon Australia',
    shortLabel: 'Australia',
    flag: '🇦🇺',
    domain: 'www.amazon.com.au',
    currency: 'AUD',
    symbol: 'A$',
    locale: 'en-AU',
  },
  DE: {
    code: 'DE',
    isoCode: 'DE',
    name: 'Amazon Germany',
    shortLabel: 'Germany',
    flag: '🇩🇪',
    domain: 'www.amazon.de',
    currency: 'EUR',
    symbol: '€',
    locale: 'de-DE',
  },
  FR: {
    code: 'FR',
    isoCode: 'FR',
    name: 'Amazon France',
    shortLabel: 'France',
    flag: '🇫🇷',
    domain: 'www.amazon.fr',
    currency: 'EUR',
    symbol: '€',
    locale: 'fr-FR',
  },
  IT: {
    code: 'IT',
    isoCode: 'IT',
    name: 'Amazon Italy',
    shortLabel: 'Italy',
    flag: '🇮🇹',
    domain: 'www.amazon.it',
    currency: 'EUR',
    symbol: '€',
    locale: 'it-IT',
  },
  ES: {
    code: 'ES',
    isoCode: 'ES',
    name: 'Amazon Spain',
    shortLabel: 'Spain',
    flag: '🇪🇸',
    domain: 'www.amazon.es',
    currency: 'EUR',
    symbol: '€',
    locale: 'es-ES',
  },
  NL: {
    code: 'NL',
    isoCode: 'NL',
    name: 'Amazon Netherlands',
    shortLabel: 'Netherlands',
    flag: '🇳🇱',
    domain: 'www.amazon.nl',
    currency: 'EUR',
    symbol: '€',
    locale: 'nl-NL',
  },
  AE: {
    code: 'AE',
    isoCode: 'AE',
    name: 'Amazon UAE',
    shortLabel: 'UAE',
    flag: '🇦🇪',
    domain: 'www.amazon.ae',
    currency: 'AED',
    symbol: 'AED ',
    locale: 'en-AE',
  },
  SA: {
    code: 'SA',
    isoCode: 'SA',
    name: 'Amazon Saudi Arabia',
    shortLabel: 'Saudi Arabia',
    flag: '🇸🇦',
    domain: 'www.amazon.sa',
    currency: 'SAR',
    symbol: 'SAR ',
    locale: 'en-SA',
  },
  SG: {
    code: 'SG',
    isoCode: 'SG',
    name: 'Amazon Singapore',
    shortLabel: 'Singapore',
    flag: '🇸🇬',
    domain: 'www.amazon.sg',
    currency: 'SGD',
    symbol: 'S$',
    locale: 'en-SG',
  },
  JP: {
    code: 'JP',
    isoCode: 'JP',
    name: 'Amazon Japan',
    shortLabel: 'Japan',
    flag: '🇯🇵',
    domain: 'www.amazon.co.jp',
    currency: 'JPY',
    symbol: '¥',
    locale: 'ja-JP',
  },
};

export const MARKETPLACE_LIST: AmazonMarketplaceMeta[] = Object.values(AMAZON_MARKETPLACES);

/**
 * Nearby/regional country fallback mapping to the closest Amazon storefront.
 */
const COUNTRY_TO_MARKETPLACE: Record<string, string> = {
  IN: 'IN',
  NP: 'IN',
  LK: 'IN',
  BD: 'IN',
  US: 'US',
  PR: 'US',
  GB: 'UK',
  UK: 'UK',
  IE: 'UK',
  CA: 'CA',
  AU: 'AU',
  NZ: 'AU',
  DE: 'DE',
  AT: 'DE',
  CH: 'DE',
  PL: 'DE',
  FR: 'FR',
  BE: 'FR',
  IT: 'IT',
  ES: 'ES',
  PT: 'ES',
  NL: 'NL',
  AE: 'AE',
  QA: 'AE',
  OM: 'AE',
  KW: 'AE',
  BH: 'AE',
  SA: 'SA',
  SG: 'SG',
  MY: 'SG',
  PH: 'SG',
  JP: 'JP',
};

/**
 * Known placeholder / test / dead ASINs from legacy seed data that return Amazon 404 dog pages.
 */
export const PLACEHOLDER_ASINS = new Set([
  'B0TESTASIN01',
  'B0TESTASIN02',
  'B0D9W8M7K1',
  'B0B1D4V5E6',
  'B0C1D2E3F4',
  'B08XJ8W9Z1',
  'B08927X7M5',
  'B09XS7M9B1',
  'B09V7L7M32',
]);

export function normalizeMarketplaceCode(input?: string | null, fallback = 'IN'): string {
  if (!input) return AMAZON_MARKETPLACES[fallback] ? fallback : 'IN';
  const upper = String(input).trim().toUpperCase();
  if (upper === 'XX' || upper === 'T1' || upper === 'GLOBAL' || upper === 'ALL') {
    return AMAZON_MARKETPLACES[fallback] ? fallback : 'IN';
  }
  return COUNTRY_TO_MARKETPLACE[upper] || (AMAZON_MARKETPLACES[upper] ? upper : fallback);
}

export function getMarketplaceMeta(code?: string | null, fallback = 'IN'): AmazonMarketplaceMeta {
  const key = normalizeMarketplaceCode(code, fallback);
  return AMAZON_MARKETPLACES[key] || AMAZON_MARKETPLACES.IN;
}

export function isValidRealAsin(asin?: string | null): boolean {
  if (!asin) return false;
  const clean = String(asin).trim().toUpperCase();
  if (!/^[A-Z0-9]{10}$/.test(clean)) return false;
  if (clean.startsWith('B0TEST') || clean.startsWith('TEST')) return false;
  if (PLACEHOLDER_ASINS.has(clean)) return false;
  return true;
}

export function extractAsinFromUrl(url?: string | null): string | null {
  if (!url) return null;
  const m = String(url).match(/\/(?:dp|gp\/product|gp\/aw\/d|exec\/obidos\/ASIN)\/([A-Z0-9]{10})(?:[/?#]|$)/i);
  if (m && isValidRealAsin(m[1])) {
    return m[1].toUpperCase();
  }
  return null;
}

export function isAmazonDomainUrl(url?: string | null): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return /(^|\.)amazon\.[a-z.]+$/i.test(parsed.hostname) || /(^|\.)amzn\.(to|in|eu|asia)$/i.test(parsed.hostname);
  } catch {
    return false;
  }
}

export function formatRegionPrice(amount: number, marketplaceCode?: string | null): string {
  const meta = getMarketplaceMeta(marketplaceCode);
  if (!Number.isFinite(amount) || amount <= 0) return '';
  if (meta.currency === 'INR') {
    return `₹${Math.round(amount).toLocaleString('en-IN')}`;
  }
  if (meta.currency === 'JPY') {
    return `¥${Math.round(amount).toLocaleString('ja-JP')}`;
  }
  return `${meta.symbol}${amount.toLocaleString(meta.locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function detectRegionFromHeaders(
  headers: Headers,
  fallbackMarketplace = 'IN'
): { region: string; source: 'geo_header' | 'accept_language' | 'default' } {
  const geoHeaders = [
    'cf-ipcountry',
    'x-vercel-ip-country',
    'x-country-code',
    'x-geo-country',
    'cloudfront-viewer-country',
    'fastly-client-country',
  ];

  for (const h of geoHeaders) {
    const val = headers.get(h);
    if (val) {
      const upper = val.trim().toUpperCase();
      if (upper && upper !== 'XX' && upper !== 'T1' && COUNTRY_TO_MARKETPLACE[upper]) {
        return { region: COUNTRY_TO_MARKETPLACE[upper], source: 'geo_header' };
      }
    }
  }

  const acceptLang = headers.get('accept-language');
  if (acceptLang) {
    const parts = acceptLang.split(',');
    for (const part of parts) {
      const tag = part.split(';')[0]?.trim();
      const match = tag?.match(/^[a-z]{2}-([A-Z]{2})$/i);
      if (match) {
        const cc = match[1].toUpperCase();
        if (COUNTRY_TO_MARKETPLACE[cc]) {
          return { region: COUNTRY_TO_MARKETPLACE[cc], source: 'accept_language' };
        }
      }
    }
  }

  return { region: normalizeMarketplaceCode(fallbackMarketplace, 'IN'), source: 'default' };
}

export function resolvePartnerTagForRegion(
  regionCode: string,
  primaryTag = 'mediabird-21',
  partnerTagsByRegion?: Record<string, string>
): string {
  const norm = normalizeMarketplaceCode(regionCode, 'IN');
  const regional = partnerTagsByRegion?.[norm]?.trim();
  if (regional) return regional;
  // Also accept 'GB' alias when key stored as 'GB' instead of 'UK'
  if (norm === 'UK' && partnerTagsByRegion?.GB?.trim()) {
    return partnerTagsByRegion.GB.trim();
  }
  return (primaryTag || '').trim();
}

export function buildAmazonSearchUrl(
  query: string,
  marketplaceCode = 'IN',
  partnerTag = ''
): string {
  const meta = getMarketplaceMeta(marketplaceCode);
  const cleanQuery = (query || '').trim().slice(0, 120);
  const url = new URL(`https://${meta.domain}/s`);
  url.searchParams.set('k', cleanQuery);
  if (partnerTag) {
    url.searchParams.set('tag', partnerTag);
  }
  url.searchParams.set('linkCode', 'll2');
  url.searchParams.set('ref_', 'as_li_ss_tl');
  return url.toString();
}

export function appendTagToAmazonUrl(rawUrl: string, partnerTag: string): string {
  try {
    const parsed = new URL(rawUrl.trim());
    // Short links (amzn.to / amzn.in) already embed the Associate Tag server-side
    if (/(^|\.)amzn\.(to|in|eu|asia)$/i.test(parsed.hostname)) {
      return parsed.toString();
    }
    if (partnerTag && !parsed.searchParams.has('tag')) {
      parsed.searchParams.set('tag', partnerTag);
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

export interface ProductLinkInput {
  asin?: string;
  title: string;
  brand?: string;
  affiliateUrl?: string;
  primaryRegion?: string;
  targetRegions?: string[];
  regionalLinks?: Record<string, { asin?: string; url?: string; price?: number; formattedPrice?: string }>;
}

export function resolveLocalizedAmazonLink(
  product: ProductLinkInput,
  visitorRegion: string,
  primaryMarketplace = 'IN',
  primaryPartnerTag = 'mediabird-21',
  partnerTagsByRegion?: Record<string, string>
): {
  url: string;
  region: string;
  domain: string;
  partnerTag: string;
  linkType: 'custom_url' | 'direct_dp' | 'regional_search';
  priceOverride?: number;
  formattedPriceOverride?: string;
  matchesNativeRegion: boolean;
} {
  const region = normalizeMarketplaceCode(visitorRegion, primaryMarketplace);
  const meta = getMarketplaceMeta(region, primaryMarketplace);
  const tag = resolvePartnerTagForRegion(region, primaryPartnerTag, partnerTagsByRegion);
  const productHomeRegion = normalizeMarketplaceCode(product.primaryRegion || primaryMarketplace, primaryMarketplace);

  const regionalEntry =
    product.regionalLinks?.[region] || (region === 'UK' ? product.regionalLinks?.GB : undefined);

  // 1. Explicit regional custom URL
  if (regionalEntry?.url && /^https?:\/\//i.test(regionalEntry.url.trim())) {
    const url = isAmazonDomainUrl(regionalEntry.url)
      ? appendTagToAmazonUrl(regionalEntry.url, tag)
      : regionalEntry.url.trim();
    return {
      url,
      region,
      domain: meta.domain,
      partnerTag: tag,
      linkType: 'custom_url',
      priceOverride: regionalEntry.price,
      formattedPriceOverride:
        regionalEntry.formattedPrice ||
        (regionalEntry.price ? formatRegionPrice(regionalEntry.price, region) : undefined),
      matchesNativeRegion: true,
    };
  }

  // 2. Explicit regional ASIN
  if (regionalEntry?.asin && isValidRealAsin(regionalEntry.asin)) {
    const asin = regionalEntry.asin.trim().toUpperCase();
    const qTag = tag ? `?tag=${encodeURIComponent(tag)}&linkCode=ll1&ref_=as_li_ss_tl` : '';
    return {
      url: `https://${meta.domain}/dp/${asin}${qTag}`,
      region,
      domain: meta.domain,
      partnerTag: tag,
      linkType: 'direct_dp',
      priceOverride: regionalEntry.price,
      formattedPriceOverride:
        regionalEntry.formattedPrice ||
        (regionalEntry.price ? formatRegionPrice(regionalEntry.price, region) : undefined),
      matchesNativeRegion: true,
    };
  }

  // 3. Explicit primary affiliate URL when visitor is in product's home region (or it's a short/custom non-placeholder link)
  if (product.affiliateUrl && /^https?:\/\//i.test(product.affiliateUrl.trim())) {
    const rawUrl = product.affiliateUrl.trim();
    const extracted = extractAsinFromUrl(rawUrl);
    const isShortLink = /(^|\.)amzn\.(to|in|eu|asia)$/i.test(
      (() => {
        try {
          return new URL(rawUrl).hostname;
        } catch {
          return '';
        }
      })()
    );
    const urlMatchesRegion =
      rawUrl.toLowerCase().includes(meta.domain.replace(/^www\./, '')) || isShortLink;

    // Never return a dead placeholder ASIN URL
    if (!extracted || isValidRealAsin(extracted)) {
      if (isAmazonDomainUrl(rawUrl)) {
        if (urlMatchesRegion && (!rawUrl.match(/\/dp\/([A-Z0-9]{10})/i) || extracted)) {
          return {
            url: appendTagToAmazonUrl(rawUrl, tag),
            region,
            domain: meta.domain,
            partnerTag: tag,
            linkType: 'custom_url',
            matchesNativeRegion: productHomeRegion === region,
          };
        }
      } else {
        // Non-Amazon merchant URL (e.g. Bookshop.org) — open directly
        return {
          url: rawUrl,
          region,
          domain: meta.domain,
          partnerTag: tag,
          linkType: 'custom_url',
          matchesNativeRegion: true,
        };
      }
    }
  }

  // 4. Primary real ASIN when visitor matches the product's home region
  if (productHomeRegion === region && isValidRealAsin(product.asin)) {
    const cleanAsin = String(product.asin).trim().toUpperCase();
    const qTag = tag ? `?tag=${encodeURIComponent(tag)}&linkCode=ll1&ref_=as_li_ss_tl` : '';
    return {
      url: `https://${meta.domain}/dp/${cleanAsin}${qTag}`,
      region,
      domain: meta.domain,
      partnerTag: tag,
      linkType: 'direct_dp',
      matchesNativeRegion: true,
    };
  }

  // 5. Guaranteed zero-404 localized Amazon storefront search link with visitor's regional tag
  const cleanBrand =
    product.brand && !/featured brand/i.test(product.brand) ? `${product.brand} ` : '';
  const searchQuery = `${cleanBrand}${product.title}`
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    url: buildAmazonSearchUrl(searchQuery || product.title, region, tag),
    region,
    domain: meta.domain,
    partnerTag: tag,
    linkType: 'regional_search',
    matchesNativeRegion: productHomeRegion === region,
  };
}
