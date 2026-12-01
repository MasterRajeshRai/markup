import { NextRequest, NextResponse } from 'next/server';

interface RedirectRule {
  id: string;
  sourceUrl: string;
  destinationUrl: string;
  statusCode: number;
  matchType: 'EXACT' | 'PREFIX' | 'REGEX' | string;
  preserveQuery: boolean;
  isActive: boolean;
}

const CACHE_TTL_MS = 30_000;
let cachedRules: RedirectRule[] = [];
let cacheTimestamp = 0;

function getCmsBaseUrl(): string {
  return (
    process.env.CMS_BASE_URL ||
    process.env.NEXT_PUBLIC_CMS_API_URL ||
    'http://localhost:3000/api/v1'
  ).replace(/\/+$/, '');
}

async function getActiveRedirects(): Promise<RedirectRule[]> {
  const now = Date.now();
  if (now - cacheTimestamp < CACHE_TTL_MS) {
    return cachedRules;
  }

  const cmsBase = getCmsBaseUrl();
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`${cmsBase}/redirects?activeOnly=true`, {
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json?.data)) {
        cachedRules = json.data.filter((r: any) => r && r.isActive !== false);
        cacheTimestamp = now;
      }
    }
  } catch {
    // Keep last known cache on transient network errors, but retry after 5s
    cacheTimestamp = now - (CACHE_TTL_MS - 5000);
  }

  return cachedRules;
}

function matchRedirectRule(
  pathname: string,
  rules: RedirectRule[]
): { rule: RedirectRule; destination: string } | null {
  // Prioritize EXACT, then PREFIX, then REGEX
  const exactRules = rules.filter((r) => (r.matchType || 'EXACT').toUpperCase() === 'EXACT');
  const prefixRules = rules.filter((r) => (r.matchType || '').toUpperCase() === 'PREFIX');
  const regexRules = rules.filter((r) => (r.matchType || '').toUpperCase() === 'REGEX');

  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;

  for (const rule of exactRules) {
    const src = rule.sourceUrl.length > 1 ? rule.sourceUrl.replace(/\/+$/, '') : rule.sourceUrl;
    if (normalizedPath === src) {
      return { rule, destination: rule.destinationUrl };
    }
  }

  for (const rule of prefixRules) {
    const src = rule.sourceUrl.length > 1 ? rule.sourceUrl.replace(/\/+$/, '') : rule.sourceUrl;
    if (normalizedPath === src || normalizedPath.startsWith(src + '/')) {
      const remainder = normalizedPath.slice(src.length);
      const destBase = rule.destinationUrl.replace(/\/+$/, '');
      return { rule, destination: `${destBase}${remainder}` || '/' };
    }
  }

  for (const rule of regexRules) {
    try {
      const rx = new RegExp(rule.sourceUrl);
      if (rx.test(pathname)) {
        const dest = pathname.replace(rx, rule.destinationUrl);
        return { rule, destination: dest };
      }
    } catch {
      // Skip invalid regex rules safely
    }
  }

  return null;
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const rules = await getActiveRedirects();
  if (rules.length === 0) {
    return NextResponse.next();
  }

  const matched = matchRedirectRule(pathname, rules);
  if (!matched) {
    return NextResponse.next();
  }

  const { rule, destination } = matched;

  // Build final URL (internal or external)
  let targetUrl: URL;
  try {
    if (/^https?:\/\//i.test(destination)) {
      targetUrl = new URL(destination);
    } else {
      const cleanPath = destination.startsWith('/') ? destination : `/${destination}`;
      targetUrl = new URL(cleanPath, request.url);
    }
  } catch {
    return NextResponse.next();
  }

  // Append original query parameters if preserveQuery is enabled
  if (rule.preserveQuery && search) {
    const incomingParams = new URLSearchParams(search);
    incomingParams.forEach((value, key) => {
      if (!targetUrl.searchParams.has(key)) {
        targetUrl.searchParams.append(key, value);
      }
    });
  }

  // Prevent self-redirect loops
  if (targetUrl.origin === request.nextUrl.origin && targetUrl.pathname === pathname) {
    return NextResponse.next();
  }

  // Non-blocking hit counter increment
  const cmsBase = getCmsBaseUrl();
  fetch(`${cmsBase}/redirects/${encodeURIComponent(rule.id)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'hit' }),
  }).catch(() => {});

  const statusCode = [301, 302, 307, 308].includes(rule.statusCode) ? rule.statusCode : 301;
  return NextResponse.redirect(targetUrl, statusCode);
}

export const config = {
  matcher: [
    /*
     * Match all page routes except:
     * - /api/*
     * - /_next/*
     * - /uploads/*
     * - static files with extensions (e.g. .png, .jpg, .svg, .css, .js, .ico, .txt, .xml)
     */
    '/((?!api/|_next/|uploads/|.*\\..*).*)',
  ],
};
