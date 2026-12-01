import { prisma } from '@headless/database';
import { NextRequest, NextResponse } from 'next/server';
import { guard } from '@/lib/security/guard';
import { RATE_LIMITS } from '@/lib/security/rate-limit';

export const dynamic = 'force-dynamic';

function withTimeout<T>(promise: Promise<T>, ms = 5000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('DB Timeout')), ms)),
  ]);
}

const DEFAULT_SEO_SETTINGS = {
  metaTitleTemplate: '%s | MediaBird Magazine',
  defaultMetaTitle: 'MediaBird Magazine — Independent Culture, Leisure & Journalism',
  defaultMetaDescription:
    'MediaBird Magazine is an independent digital publication covering culture, leisure, technology, travel odysseys, and thoughtful essays.',
  canonicalDomain: 'https://www.mediabirdmag.com',
  defaultOgImage: '',
  twitterCardType: 'summary_large_image',
  robotsIndexing: 'index, follow',
  googleSiteVerification: '',
  bingSiteVerification: '',
};

let fallbackSeoSettings = { ...DEFAULT_SEO_SETTINGS };

function stripHtml(html: string): string {
  if (!html) return '';
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractBodyText(data: Record<string, any>): string {
  const candidates = [
    data?.content,
    data?.body,
    data?.articleBody,
    data?.markdown,
    data?.html,
    data?.text,
  ];
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim().length > 0) {
      return stripHtml(c);
    }
  }
  return stripHtml(String(data?.excerpt || data?.summary || ''));
}

function extractCoverImage(data: Record<string, any>, seo: Record<string, any>): string {
  const candidates = [
    seo?.ogImage,
    data?.coverImage,
    data?.featuredImage,
    data?.heroImage,
    data?.image,
    data?.thumbnail,
  ];
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim().length > 0) return c.trim();
    if (c && typeof c === 'object' && typeof c.url === 'string' && c.url.trim().length > 0) {
      return c.url.trim();
    }
  }
  return '';
}

function computeAuditItem(entry: any) {
  const data = (entry.data && typeof entry.data === 'object' ? entry.data : {}) as Record<string, any>;
  const seo = (entry.seo && typeof entry.seo === 'object' ? entry.seo : {}) as Record<string, any>;

  const metaTitle = String(seo.metaTitle || seo.title || entry.title || '').trim();
  const metaDescription = String(seo.metaDescription || seo.description || data.excerpt || data.summary || '').trim();
  const focusKeyword = String(seo.focusKeyword || (Array.isArray(seo.keywords) ? seo.keywords[0] : '') || '').trim();
  const keywords: string[] = Array.isArray(seo.keywords)
    ? seo.keywords.filter((k: any) => typeof k === 'string' && k.trim().length > 0)
    : focusKeyword
    ? [focusKeyword]
    : [];
  const canonicalUrl = String(seo.canonicalUrl || '').trim();
  const robots = String(seo.robots || 'index, follow').trim();
  const ogImage = String(seo.ogImage || '').trim();
  const coverImage = extractCoverImage(data, seo);

  const bodyText = extractBodyText(data);
  const wordCount = bodyText ? bodyText.split(/\s+/).filter(Boolean).length : 0;

  let score = 0;
  const missingFields: string[] = [];

  // 1. Meta Title (20 pts)
  if (metaTitle.length >= 30 && metaTitle.length <= 65) {
    score += 20;
  } else if (metaTitle.length >= 15 && metaTitle.length <= 75) {
    score += 14;
  } else if (metaTitle.length > 0) {
    score += 8;
    missingFields.push(metaTitle.length < 15 ? 'Short Title' : 'Long Title');
  } else {
    missingFields.push('Meta Title');
  }

  // 2. Meta Description (20 pts)
  if (metaDescription.length >= 110 && metaDescription.length <= 165) {
    score += 20;
  } else if (metaDescription.length >= 60 && metaDescription.length <= 185) {
    score += 13;
  } else if (metaDescription.length > 0) {
    score += 6;
    missingFields.push(metaDescription.length < 60 ? 'Short Meta Desc' : 'Long Meta Desc');
  } else {
    missingFields.push('Meta Description');
  }

  // 3. Focus Keyword (20 pts)
  if (focusKeyword) {
    const kwLower = focusKeyword.toLowerCase();
    score += 8;
    if (metaTitle.toLowerCase().includes(kwLower)) score += 4;
    if (metaDescription.toLowerCase().includes(kwLower) || String(entry.slug || '').toLowerCase().includes(kwLower.replace(/\s+/g, '-'))) {
      score += 4;
    }
    if (bodyText.toLowerCase().includes(kwLower)) score += 4;
  } else {
    missingFields.push('Focus Keyword');
  }

  // 4. Word Count (15 pts)
  if (wordCount >= 600) {
    score += 15;
  } else if (wordCount >= 300) {
    score += 10;
  } else if (wordCount >= 100) {
    score += 5;
    missingFields.push('Thin Content');
  } else {
    missingFields.push('Low Word Count');
  }

  // 5. Cover / OG Image (15 pts)
  if (coverImage) {
    score += 15;
  } else {
    missingFields.push('OG / Cover Image');
  }

  // 6. Slug Cleanliness (10 pts)
  const slug = String(entry.slug || '');
  const isCleanSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length > 0 && slug.length <= 80;
  if (isCleanSlug) {
    score += 10;
  } else {
    score += 4;
    missingFields.push('Slug Format');
  }

  return {
    id: entry.id,
    title: entry.title,
    slug: entry.slug,
    status: entry.status,
    contentType: entry.contentType?.name || entry.contentType?.slug || 'Article',
    contentTypeSlug: entry.contentType?.slug || 'article',
    authorName: entry.author?.name || 'MediaBird Editorial',
    publishedAt: entry.publishedAt,
    updatedAt: entry.updatedAt,
    wordCount,
    score: Math.min(100, score),
    missingFields,
    coverImage,
    bodyText: bodyText.slice(0, 8000),
    seo: {
      metaTitle,
      metaDescription,
      focusKeyword,
      keywords,
      canonicalUrl,
      robots,
      ogImage: ogImage || coverImage,
    },
  };
}

export async function GET(req: NextRequest) {
  const sec = await guard(req, { public: true, rate: RATE_LIMITS.api });
  if (!sec.ok) return sec.response;

  const includeAudit = req.nextUrl.searchParams.get('includeAudit') === 'true';

  try {
    const site: any = await withTimeout(prisma.site.findFirst(), 5000);
    const settings = (site?.settings as Record<string, any>) || {};
    const seo = {
      ...DEFAULT_SEO_SETTINGS,
      ...(settings.seo || {}),
    };

    let audit: any[] | undefined;
    let auditSummary: any | undefined;

    if (includeAudit) {
      const entries: any[] = await withTimeout(
        prisma.contentEntry.findMany({
          where: {
            status: { in: ['PUBLISHED', 'SCHEDULED', 'DRAFT'] },
          },
          orderBy: [{ publishedAt: 'desc' }, { updatedAt: 'desc' }],
          take: 100,
          select: {
            id: true,
            title: true,
            slug: true,
            status: true,
            publishedAt: true,
            updatedAt: true,
            data: true,
            seo: true,
            contentType: { select: { slug: true, name: true } },
            author: { select: { name: true } },
          },
        }),
        5000
      );

      const computed = entries.map(computeAuditItem);
      audit = computed;
      const totalArticles = computed.length;
      const avgScore =
        totalArticles > 0
          ? Math.round(computed.reduce((acc, item) => acc + item.score, 0) / totalArticles)
          : 0;
      const optimizedCount = computed.filter((item) => item.score >= 80).length;
      const needsAttentionCount = computed.filter((item) => item.score < 70).length;

      auditSummary = {
        totalArticles,
        avgScore,
        optimizedCount,
        needsAttentionCount,
      };
    }

    return NextResponse.json({
      siteId: site?.id || 'site_default_01',
      siteName: site?.name || 'MediaBird Magazine',
      domain: site?.domain || 'https://www.mediabirdmag.com',
      seo,
      ...(includeAudit ? { audit, auditSummary } : {}),
    });
  } catch (error: any) {
    console.error('[SEO GET] Error:', error?.message || error);
    return NextResponse.json({
      siteId: 'site_default_01',
      siteName: 'MediaBird Magazine',
      domain: 'https://www.mediabirdmag.com',
      seo: fallbackSeoSettings,
      ...(includeAudit
        ? {
            audit: [],
            auditSummary: { totalArticles: 0, avgScore: 0, optimizedCount: 0, needsAttentionCount: 0 },
          }
        : {}),
    });
  }
}

export async function PATCH(req: NextRequest) {
  const sec = await guard(req, { permission: 'seo.manage' });
  if (!sec.ok) return sec.response;

  let body: any = {};
  try {
    body = await req.json();

    // Per-article SEO update
    if (body.entryId && typeof body.entryId === 'string') {
      const existing: any = await withTimeout(
        prisma.contentEntry.findUnique({ where: { id: body.entryId } }),
        5000
      );
      if (!existing) {
        return NextResponse.json({ error: 'Content entry not found' }, { status: 404 });
      }

      const prevSeo = (existing.seo && typeof existing.seo === 'object' ? existing.seo : {}) as Record<string, any>;
      const incoming = (body.seo && typeof body.seo === 'object' ? body.seo : {}) as Record<string, any>;

      const nextSeo = {
        ...prevSeo,
        ...(incoming.metaTitle !== undefined ? { metaTitle: String(incoming.metaTitle).trim() } : {}),
        ...(incoming.metaDescription !== undefined ? { metaDescription: String(incoming.metaDescription).trim() } : {}),
        ...(incoming.focusKeyword !== undefined ? { focusKeyword: String(incoming.focusKeyword).trim() } : {}),
        ...(Array.isArray(incoming.keywords) ? { keywords: incoming.keywords } : {}),
        ...(incoming.canonicalUrl !== undefined ? { canonicalUrl: String(incoming.canonicalUrl).trim() } : {}),
        ...(incoming.robots !== undefined ? { robots: String(incoming.robots).trim() } : {}),
        ...(incoming.ogImage !== undefined ? { ogImage: String(incoming.ogImage).trim() } : {}),
      };

      const updatedEntry: any = await withTimeout(
        prisma.contentEntry.update({
          where: { id: body.entryId },
          data: {
            seo: nextSeo,
          },
        }),
        5000
      );

      return NextResponse.json({
        success: true,
        entryId: updatedEntry.id,
        seo: updatedEntry.seo,
      });
    }

    // Global Site SEO settings update
    const site: any = await withTimeout(prisma.site.findFirst(), 5000);
    if (!site) {
      if (body.seo) fallbackSeoSettings = { ...fallbackSeoSettings, ...body.seo };
      return NextResponse.json({
        success: true,
        seo: fallbackSeoSettings,
        site: {
          id: 'site_default_01',
          name: 'MediaBird Magazine',
          settings: { seo: fallbackSeoSettings },
        },
      });
    }

    const currentSettings = (site.settings as Record<string, any>) || {};
    const mergedSeo = {
      ...DEFAULT_SEO_SETTINGS,
      ...(currentSettings.seo || {}),
      ...(body.seo || {}),
    };
    const updatedSettings = {
      ...currentSettings,
      seo: mergedSeo,
    };

    const updatedSite = await withTimeout(
      prisma.site.update({
        where: { id: site.id },
        data: {
          settings: updatedSettings,
        },
      }),
      5000
    );

    return NextResponse.json({ success: true, seo: mergedSeo, site: updatedSite });
  } catch (error: any) {
    console.error('[SEO PATCH] Error:', error?.message || error);
    return NextResponse.json(
      { error: error?.message || 'Failed to save SEO settings' },
      { status: 500 }
    );
  }
}

export const PUT = PATCH;
