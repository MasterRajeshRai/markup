const FALLBACK_SITE_URL = 'https://www.mediabirdmag.com';

function isLocalHostname(input: string): boolean {
  const lower = input.toLowerCase();
  return (
    lower.includes('localhost') ||
    lower.includes('127.0.0.1') ||
    lower.includes('0.0.0.0') ||
    lower.includes('[::1]')
  );
}

function stripTrailingSlashes(url: string): string {
  return url.replace(/\/+$/, '');
}

/**
 * Normalizes a configured site domain or URL into a clean public website origin.
 * Never returns localhost / 127.0.0.1; falls back to NEXT_PUBLIC_SITE_URL or https://www.mediabirdmag.com.
 */
export function normalizePublicSiteUrl(domain?: string | null): string {
  const envUrl =
    typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_SITE_URL
      ? process.env.NEXT_PUBLIC_SITE_URL.trim()
      : '';

  const fallbackRaw = envUrl && !isLocalHostname(envUrl) ? envUrl : FALLBACK_SITE_URL;
  const fallback = stripTrailingSlashes(
    /^https?:\/\//i.test(fallbackRaw) ? fallbackRaw : `https://${fallbackRaw}`
  );

  const raw = (domain || '').trim();
  if (!raw || isLocalHostname(raw)) {
    return fallback;
  }

  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(withProtocol);
    if (isLocalHostname(parsed.hostname)) {
      return fallback;
    }
    return stripTrailingSlashes(parsed.origin + (parsed.pathname === '/' ? '' : parsed.pathname));
  } catch {
    return stripTrailingSlashes(withProtocol);
  }
}

/**
 * Builds the canonical public URL for a content entry (article, page, or custom type).
 */
export function buildPublicEntryUrl(baseUrl: string, slug: string, typeSlug?: string): string {
  const cleanBase = normalizePublicSiteUrl(baseUrl);
  const cleanSlug = (slug || '').trim().replace(/^\/+|\/+$/g, '');
  if (!cleanSlug || cleanSlug === 'home') {
    return cleanBase;
  }

  const cleanType = (typeSlug || '').trim().replace(/^\/+|\/+$/g, '').toLowerCase();
  if (
    cleanType &&
    cleanType !== 'articles' &&
    cleanType !== 'article' &&
    cleanType !== 'pages' &&
    cleanType !== 'page'
  ) {
    return `${cleanBase}/${cleanType}/${cleanSlug}`;
  }

  return `${cleanBase}/${cleanSlug}`;
}
