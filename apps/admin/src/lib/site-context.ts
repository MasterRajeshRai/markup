import { prisma, type Site } from '@headless/database';
import { NextRequest } from 'next/server';
import { getMockSiteState } from '@/lib/settings-store';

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

/**
 * Resolves the active Site context based on:
 * 1. X-Site-Slug or X-Site-Id header
 * 2. Host header / domain mapping
 * 3. Default site fallback (prioritizes CMS_SITE_SLUG e.g. mediabird)
 * 4. In-memory / site-settings.json fallback if database server is offline or unreachable
 */
export async function resolveSiteContext(req?: NextRequest | Request): Promise<Site | null> {
  const mockState = getMockSiteState();
  const currentDefaultSite: Site = {
    ...DEFAULT_SITE,
    name: mockState.name || 'MediaBird Magazine',
    branding: (mockState.branding || {}) as any,
    settings: (mockState.settings || {}) as any,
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

      if (defaultSite) {
        // Upgrade stale placeholder name if still present in database
        if (defaultSite.name === 'Headless CMS Default Site' && mockState.name) {
          try {
            defaultSite = await prisma.site.update({
              where: { id: defaultSite.id },
              data: { name: mockState.name },
            });
          } catch {}
        }
        return defaultSite;
      }

      if (!defaultSite) {
        try {
          defaultSite = await prisma.site.create({
            data: currentDefaultSite,
          });
          await prisma.contentType.upsert({
            where: { id: 'ct_articles' },
            update: {},
            create: {
              id: 'ct_articles',
              siteId: defaultSite.id,
              name: 'Articles',
              slug: 'articles',
              description: 'News, blog posts, and technical articles',
            },
          });
        } catch {}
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
