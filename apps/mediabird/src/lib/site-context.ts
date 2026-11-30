import { prisma, type Site } from '@headless/database';
import { NextRequest } from 'next/server';
import fs from 'fs';
import path from 'path';

export const DEFAULT_SITE: Site = {
  id: 'site_default_01',
  name: 'MediaBird Magazine',
  slug: 'mediabird',
  domain: 'localhost',
  defaultLocale: 'en-US',
  isDefault: true,
  branding: {},
  settings: {},
  createdAt: new Date('2025-01-01'),
  updatedAt: new Date('2025-01-01'),
};

function getPersistedSiteName(): string {
  const candidatePaths = [
    path.join(process.cwd(), 'data', 'site-settings.json'),
    path.join(process.cwd(), '..', '..', 'data', 'site-settings.json'),
    path.join(process.cwd(), 'apps', 'admin', 'src', 'data', 'site-settings.json'),
  ];
  for (const p of candidatePaths) {
    try {
      if (fs.existsSync(p)) {
        const raw = fs.readFileSync(p, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed.name) return parsed.name;
        if (parsed.settings?.site_title) return parsed.settings.site_title;
      }
    } catch {}
  }
  return 'MediaBird Magazine';
}

/**
 * Resolves the active Site context based on:
 * 1. X-Site-Slug or X-Site-Id header
 * 2. Host header / domain mapping
 * 3. Default site fallback (prioritizes CMS_SITE_SLUG e.g. mediabird)
 * 4. In-memory / site-settings.json fallback if database server is offline or unreachable
 */
export async function resolveSiteContext(req?: NextRequest | Request): Promise<Site | null> {
  const persistedName = getPersistedSiteName();
  const currentDefaultSite: Site = {
    ...DEFAULT_SITE,
    name: persistedName,
  };

  let siteSlug: string | null = null;
  let host: string | null = null;

  if (req) {
    if (req.headers instanceof Headers) {
      siteSlug = req.headers.get('x-site-slug') || req.headers.get('x-site-id');
      host = req.headers.get('host');
    }
  }

  try {
    const resolvePromise = async () => {
      // 1. By slug or ID
      if (siteSlug) {
        const site = await prisma.site.findFirst({
          where: {
            OR: [{ slug: siteSlug }, { id: siteSlug }],
          },
        });
        if (site) return site;
      }

      // 2. By domain
      if (host) {
        const cleanHost = host.split(':')[0]; // strip port
        const site = await prisma.site.findFirst({
          where: {
            OR: [{ domain: host }, { domain: cleanHost }],
          },
        });
        if (site) return site;
      }

      // 3. Fallback to preferred or default site
      const preferredSlug = process.env.CMS_SITE_SLUG || process.env.NEXT_PUBLIC_SITE_SLUG || 'mediabird';
      let defaultSite = await prisma.site.findFirst({
        where: {
          OR: [
            { slug: preferredSlug },
            { id: preferredSlug },
            { isDefault: true },
          ],
        },
        orderBy: { isDefault: 'desc' },
      });

      if (!defaultSite) {
        defaultSite = await prisma.site.findFirst({
          orderBy: { createdAt: 'asc' },
        });
      }

      return defaultSite || currentDefaultSite;
    };

    const timeoutPromise = new Promise<Site>((_, reject) =>
      setTimeout(() => reject(new Error('Site Context DB Timeout')), 4000)
    );

    return await Promise.race([resolvePromise(), timeoutPromise]);
  } catch (err: any) {
    // Graceful offline fallback: allows local execution without requiring a live Postgres daemon
    return currentDefaultSite;
  }
}
