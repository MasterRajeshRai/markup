import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@headless/database';
import { createPreviewToken } from '@headless/core';
import { getAdminSession } from '@/lib/auth';
import { resolveSiteContext } from '@/lib/site-context';
import { normalizePublicSiteUrl } from '@/lib/site-url';
import { getMockContentEntryByIdOrSlug } from '@/lib/mock-content-store';

export const dynamic = 'force-dynamic';

function isLocalRequest(req: NextRequest): boolean {
  const host = (req.headers.get('host') || req.nextUrl.hostname || '').toLowerCase();
  return (
    host.startsWith('localhost') ||
    host.startsWith('127.0.0.1') ||
    host.startsWith('0.0.0.0') ||
    host.startsWith('[::1]')
  );
}

function buildEntryPath(slug: string, typeSlug?: string): string {
  const cleanSlug = (slug || '').trim().replace(/^\/+|\/+$/g, '');
  if (!cleanSlug || cleanSlug === 'home') return '/';

  const cleanType = (typeSlug || '').trim().replace(/^\/+|\/+$/g, '').toLowerCase();
  if (
    cleanType &&
    cleanType !== 'articles' &&
    cleanType !== 'article' &&
    cleanType !== 'pages' &&
    cleanType !== 'page'
  ) {
    return `/${cleanType}/${cleanSlug}`;
  }
  return `/${cleanSlug}`;
}

async function resolveEntryForPreview(
  siteId: string | null,
  idOrSlug: string
): Promise<{ id: string; slug: string; status: string; contentType: string } | null> {
  try {
    if (siteId) {
      const dbEntry = await Promise.race([
        prisma.contentEntry.findFirst({
          where: {
            siteId,
            OR: [{ id: idOrSlug }, { slug: idOrSlug }],
          },
          select: {
            id: true,
            slug: true,
            status: true,
            contentType: { select: { slug: true } },
          },
        }),
        new Promise<null>((_, reject) => setTimeout(() => reject(new Error('DB Timeout')), 1500)),
      ]);
      if (dbEntry) {
        return {
          id: dbEntry.id,
          slug: dbEntry.slug,
          status: String(dbEntry.status),
          contentType: dbEntry.contentType?.slug || 'articles',
        };
      }
    }
  } catch {
    // Fallback to mock store below
  }

  const mock = getMockContentEntryByIdOrSlug(idOrSlug);
  if (mock) {
    return {
      id: mock.id,
      slug: mock.slug,
      status: String(mock.status),
      contentType: mock.contentType || 'articles',
    };
  }

  return null;
}

/**
 * GET /api/v1/preview?id=<id>&slug=<slug>&type=<type>
 * Authenticated admin preview redirector:
 * - Verifies the requester is a logged-in admin.
 * - Mints a short-lived signed HMAC previewToken for unpublished entries (DRAFT, IN_REVIEW, APPROVED, SCHEDULED, etc.).
 * - Redirects seamlessly to the frontend site (localhost:3001 in local dev, configured public domain in production).
 */
export async function GET(req: NextRequest) {
  const adminSession = await getAdminSession(req);
  if (!adminSession) {
    const loginUrl = new URL('/login', req.url);
    return NextResponse.redirect(loginUrl, { status: 307 });
  }

  const { searchParams } = req.nextUrl;
  const rawId = (searchParams.get('id') || '').trim();
  const rawSlug = (searchParams.get('slug') || '').trim();
  const rawType = (searchParams.get('type') || 'articles').trim();
  const lookupKey = rawId || rawSlug;

  if (!lookupKey) {
    return NextResponse.json({ error: 'Missing id or slug parameter' }, { status: 400 });
  }

  const site = await resolveSiteContext(req).catch(() => null);
  const resolved = await resolveEntryForPreview(site?.id || null, lookupKey);

  const finalSlug = resolved?.slug || rawSlug || rawId;
  const finalType = resolved?.contentType || rawType;
  const finalStatus = resolved?.status || 'DRAFT';

  const baseOrigin = isLocalRequest(req)
    ? (process.env.LOCAL_PREVIEW_SITE_URL || 'http://localhost:3001').replace(/\/+$/, '')
    : normalizePublicSiteUrl(site?.domain);

  const entryPath = buildEntryPath(finalSlug, finalType);
  const targetUrl = new URL(entryPath, `${baseOrigin}/`);

  // Attach signed previewToken whenever content is not publicly published
  if (finalStatus !== 'PUBLISHED') {
    const secret = process.env.PREVIEW_SECRET || 'preview-secret';
    const tokenSubject = finalSlug || resolved?.id || lookupKey;
    const token = createPreviewToken(tokenSubject, secret, 120);
    targetUrl.searchParams.set('previewToken', token);
  }

  const response = NextResponse.redirect(targetUrl.toString(), { status: 307 });
  response.headers.set('Cache-Control', 'no-store, max-age=0');
  return response;
}
