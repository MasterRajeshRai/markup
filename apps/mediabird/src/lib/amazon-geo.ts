export interface AmazonMarketplaceMeta {
  code: string;
  isoCode: string;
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

const PLACEHOLDER_ASINS = new Set([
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
  return AMAZON_MARKETPLACES[normalizeMarketplaceCode(code, fallback)] || AMAZON_MARKETPLACES.IN;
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
  if (m && isValidRealAsin(m[1])) return m[1].toUpperCase();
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

export function detectRegionFromHeaders(
  headers: Headers,
  fallback = 'IN'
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
    for (const part of acceptLang.split(',')) {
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

  return { region: normalizeMarketplaceCode(fallback, 'IN'), source: 'default' };
}

/**
 * Browser-side timezone & locale hint when server geo headers aren't present (e.g. localhost or direct IP).
 */
export function detectRegionFromBrowser(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (/Kolkata|Calcutta|Asia\/Delhi|Asia\/Mumbai/i.test(tz)) return 'IN';
    if (/Europe\/London|Europe\/Dublin/i.test(tz)) return 'UK';
    if (/Asia\/Dubai|Asia\/Muscat|Asia\/Qatar|Asia\/Bahrain|Asia\/Kuwait/i.test(tz)) return 'AE';
    if (/Asia\/Riyadh/i.test(tz)) return 'SA';
    if (/Asia\/Singapore|Asia\/Kuala_Lumpur|Asia\/Manila/i.test(tz)) return 'SG';
    if (/Asia\/Tokyo/i.test(tz)) return 'JP';
    if (/Australia\/|Pacific\/Auckland/i.test(tz)) return 'AU';
    if (/America\/Toronto|America\/Vancouver|America\/Montreal|America\/Edmonton|America\/Winnipeg/i.test(tz)) return 'CA';
    if (/America\//i.test(tz)) return 'US';
    if (/Europe\/Berlin|Europe\/Vienna|Europe\/Zurich|Europe\/Warsaw/i.test(tz)) return 'DE';
    if (/Europe\/Paris|Europe\/Brussels/i.test(tz)) return 'FR';
    if (/Europe\/Rome/i.test(tz)) return 'IT';
    if (/Europe\/Madrid|Europe\/Lisbon/i.test(tz)) return 'ES';
    if (/Europe\/Amsterdam/i.test(tz)) return 'NL';

    const lang = navigator.language || '';
    const match = lang.match(/^[a-z]{2}-([A-Z]{2})$/i);
    if (match && COUNTRY_TO_MARKETPLACE[match[1].toUpperCase()]) {
      return COUNTRY_TO_MARKETPLACE[match[1].toUpperCase()];
    }
  } catch {
    // ignore
  }
  return null;
}

export function buildAmazonSearchUrl(query: string, marketplaceCode = 'IN', partnerTag = ''): string {
  const meta = getMarketplaceMeta(marketplaceCode);
  const cleanQuery = (query || '').trim().slice(0, 120);
  const url = new URL(`https://${meta.domain}/s`);
  url.searchParams.set('k', cleanQuery);
  if (partnerTag) url.searchParams.set('tag', partnerTag);
  url.searchParams.set('linkCode', 'll2');
  url.searchParams.set('ref_', 'as_li_ss_tl');
  return url.toString();
}

/**
 * Converts any Amazon URL (including broken placeholder ASIN URLs) into a working
 * region-appropriate Amazon link carrying the proper Associate tag.
 */
export function localizeExternalMerchantUrl(
  rawUrl: string,
  fallbackTitle: string,
  visitorRegion = 'IN',
  partnerTag = ''
): { url: string; isAmazon: boolean; meta: AmazonMarketplaceMeta } {
  const meta = getMarketplaceMeta(visitorRegion);
  const isAmzn = isAmazonDomainUrl(rawUrl);

  if (!isAmzn) {
    return { url: rawUrl, isAmazon: false, meta };
  }

  try {
    const parsed = new URL(rawUrl.trim());
    // Short links already encode the target country and tag
    if (/(^|\.)amzn\.(to|in|eu|asia)$/i.test(parsed.hostname)) {
      return { url: parsed.toString(), isAmazon: true, meta };
    }

    const asinMatch = parsed.pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/i);
    const asin = asinMatch?.[1]?.toUpperCase();
    const isSameStore = parsed.hostname.toLowerCase().endsWith(meta.domain.replace(/^www\./, ''));

    // Real ASIN on the visitor's own store -> keep direct product URL
    if (asin && isValidRealAsin(asin) && isSameStore) {
      const qTag = partnerTag ? `?tag=${encodeURIComponent(partnerTag)}&linkCode=ll1&ref_=as_li_ss_tl` : '';
      return { url: `https://${meta.domain}/dp/${asin}${qTag}`, isAmazon: true, meta };
    }

    // Search URL -> retarget to visitor's store domain + tag
    if (parsed.pathname.startsWith('/s') && parsed.searchParams.get('k')) {
      return {
        url: buildAmazonSearchUrl(parsed.searchParams.get('k') || fallbackTitle, meta.code, partnerTag),
        isAmazon: true,
        meta,
      };
    }

    // Placeholder / cross-region ASIN -> zero-404 search on visitor's local Amazon store
    return {
      url: buildAmazonSearchUrl(fallbackTitle, meta.code, partnerTag),
      isAmazon: true,
      meta,
    };
  } catch {
    return {
      url: buildAmazonSearchUrl(fallbackTitle, meta.code, partnerTag),
      isAmazon: true,
      meta,
    };
  }
}
