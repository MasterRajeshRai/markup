import { prisma, EntryStatus, type Prisma } from '@headless/database';
import { canViewAllRevisions } from '@headless/core';
import { resolveSiteContext } from '@/lib/site-context';
import { guard, serverError } from '@/lib/security/guard';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export interface RevisionDto {
  id: string;
  version: number;
  entryTitle: string;
  entryId: string;
  contentType: string;
  authorName: string;
  authorId?: string | null;
  createdAt: string;
  changeSummary?: string;
  status: string;
}

export interface RevampSuggestionDto {
  entryId: string;
  slug: string;
  title: string;
  contentType: string;
  authorName: string;
  updatedAt: string;
  currentVersion: number;
  wordCount: number;
  daysSinceUpdate: number;
  revampScore: number;
  severity: 'critical' | 'warning' | 'info';
  reasons: string[];
  categories: Array<'decay' | 'seo' | 'depth'>;
}

function stripHtmlAndExtractText(entryData: unknown, blocks: unknown): string {
  const parts: string[] = [];

  if (entryData && typeof entryData === 'object') {
    const d = entryData as Record<string, unknown>;
    for (const key of ['content', 'body', 'excerpt', 'summary', 'description', 'markdown']) {
      if (typeof d[key] === 'string' && d[key]) {
        parts.push(d[key] as string);
      }
    }
  }

  if (Array.isArray(blocks)) {
    for (const b of blocks) {
      if (b && typeof b === 'object') {
        const blk = b as Record<string, unknown>;
        if (typeof blk.content === 'string') parts.push(blk.content);
        if (typeof blk.text === 'string') parts.push(blk.text);
        if (blk.data && typeof blk.data === 'object') {
          const bd = blk.data as Record<string, unknown>;
          if (typeof bd.text === 'string') parts.push(bd.text);
          if (typeof bd.html === 'string') parts.push(bd.html);
          if (typeof bd.body === 'string') parts.push(bd.body);
        }
      }
    }
  }

  return parts
    .join(' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasCoverImage(entryData: unknown, seo: unknown): boolean {
  if (entryData && typeof entryData === 'object') {
    const d = entryData as Record<string, unknown>;
    for (const key of ['featuredImage', 'coverImage', 'cover_image', 'heroImage', 'thumbnail', 'image']) {
      const val = d[key];
      if (typeof val === 'string' && val.trim().length > 0) return true;
      if (val && typeof val === 'object' && typeof (val as Record<string, unknown>).url === 'string') {
        return true;
      }
    }
  }
  if (seo && typeof seo === 'object') {
    const s = seo as Record<string, unknown>;
    if (typeof s.ogImage === 'string' && s.ogImage.trim().length > 0) return true;
  }
  return false;
}

function computeRevampSuggestion(entry: {
  id: string;
  slug: string;
  title: string;
  updatedAt: Date;
  currentVersion: number;
  data: unknown;
  blocks: unknown;
  seo: unknown;
  contentType: { slug: string };
  author: { name: string } | null;
}): RevampSuggestionDto | null {
  const now = Date.now();
  const daysSinceUpdate = Math.floor((now - new Date(entry.updatedAt).getTime()) / (1000 * 60 * 60 * 24));
  const plainText = stripHtmlAndExtractText(entry.data, entry.blocks);
  const wordCount = plainText ? plainText.split(/\s+/).filter(Boolean).length : 0;

  let score = 0;
  const reasons: string[] = [];
  const categories = new Set<'decay' | 'seo' | 'depth'>();

  // 1. Content Decay / Staleness
  if (daysSinceUpdate > 365) {
    score += 42;
    reasons.push(`Not updated in ${daysSinceUpdate} days (>1 year — critical freshness decay)`);
    categories.add('decay');
  } else if (daysSinceUpdate > 180) {
    score += 30;
    reasons.push(`Not updated in ${daysSinceUpdate} days (>6 months — refresh recommended)`);
    categories.add('decay');
  } else if (daysSinceUpdate > 90) {
    score += 18;
    reasons.push(`Last updated ${daysSinceUpdate} days ago (>90 days)`);
    categories.add('decay');
  }

  const combinedForYears = `${entry.title} ${plainText.slice(0, 4000)}`;
  const outdatedYearMatch = combinedForYears.match(/\b(2022|2023|2024|2025)\b/g);
  if (outdatedYearMatch && outdatedYearMatch.length > 0) {
    const uniqueYears = Array.from(new Set(outdatedYearMatch)).sort();
    score += 20;
    reasons.push(`Contains outdated year reference(s): ${uniqueYears.join(', ')}`);
    categories.add('decay');
  }

  // 2. SEO Opportunities
  const seo = (entry.seo && typeof entry.seo === 'object' ? entry.seo : {}) as Record<string, unknown>;
  const metaTitle = typeof seo.metaTitle === 'string' ? seo.metaTitle.trim() : typeof seo.title === 'string' ? seo.title.trim() : '';
  const metaDesc =
    typeof seo.metaDescription === 'string'
      ? seo.metaDescription.trim()
      : typeof seo.description === 'string'
      ? seo.description.trim()
      : '';
  const focusKeyword =
    typeof seo.focusKeyword === 'string'
      ? seo.focusKeyword.trim()
      : typeof seo.keyword === 'string'
      ? seo.keyword.trim()
      : '';
  const ogImage = typeof seo.ogImage === 'string' ? seo.ogImage.trim() : '';

  if (!metaTitle) {
    score += 14;
    reasons.push('Missing SEO meta title');
    categories.add('seo');
  } else if (metaTitle.length < 30 || metaTitle.length > 65) {
    score += 8;
    reasons.push(`SEO meta title length is ${metaTitle.length} chars (ideal: 30–65)`);
    categories.add('seo');
  }

  if (!metaDesc) {
    score += 14;
    reasons.push('Missing SEO meta description');
    categories.add('seo');
  } else if (metaDesc.length < 70 || metaDesc.length > 165) {
    score += 8;
    reasons.push(`SEO meta description length is ${metaDesc.length} chars (ideal: 70–165)`);
    categories.add('seo');
  }

  if (!focusKeyword) {
    score += 10;
    reasons.push('No focus keyword configured');
    categories.add('seo');
  }

  if (!ogImage) {
    score += 8;
    reasons.push('Missing Open Graph social share image (ogImage)');
    categories.add('seo');
  }

  // 3. Depth & Media Quality
  if (wordCount < 500) {
    score += 18;
    reasons.push(`Thin content (${wordCount} words — aim for 500+ words for stronger ranking)`);
    categories.add('depth');
  }

  if (!hasCoverImage(entry.data, entry.seo)) {
    score += 12;
    reasons.push('Missing featured/cover image');
    categories.add('depth');
  }

  if (entry.currentVersion <= 1 && daysSinceUpdate > 60) {
    score += 10;
    reasons.push(`Never revised since v1 (${daysSinceUpdate} days old)`);
    categories.add('depth');
  }

  if (reasons.length === 0) return null;

  const revampScore = Math.min(100, score);
  const severity: 'critical' | 'warning' | 'info' =
    revampScore >= 60 ? 'critical' : revampScore >= 30 ? 'warning' : 'info';

  return {
    entryId: entry.id,
    slug: entry.slug,
    title: entry.title,
    contentType: entry.contentType.slug,
    authorName: entry.author?.name || 'Editorial Team',
    updatedAt: entry.updatedAt.toISOString(),
    currentVersion: entry.currentVersion,
    wordCount,
    daysSinceUpdate,
    revampScore,
    severity,
    reasons,
    categories: Array.from(categories),
  };
}

export async function GET(req: NextRequest) {
  const sec = await guard(req, { permission: 'revisions.read' });
  if (!sec.ok) return sec.response;

  try {
    const adminSession = sec.session!;
    const searchParams = req.nextUrl.searchParams;
    const authorParam = searchParams.get('author');
    const search = searchParams.get('q')?.trim() || '';
    const mode = searchParams.get('mode') || 'all';

    const canViewAll = canViewAllRevisions(adminSession.user);
    const userId = adminSession.user.id;
    const restrictToAuthor = !canViewAll || authorParam === 'me';

    const site = await resolveSiteContext(req);
    const siteId = site?.id;

    let revisionDtos: RevisionDto[] = [];
    if (mode !== 'suggestions') {
      const where: Prisma.ContentRevisionWhereInput = {};
      const andClauses: Prisma.ContentRevisionWhereInput[] = [];

      if (siteId) {
        andClauses.push({ entry: { siteId } });
      }
      if (restrictToAuthor) {
        andClauses.push({
          OR: [{ authorId: userId }, { entry: { authorId: userId } }],
        });
      }
      if (search) {
        andClauses.push({
          OR: [
            { entry: { title: { contains: search, mode: 'insensitive' } } },
            { entry: { slug: { contains: search, mode: 'insensitive' } } },
            { changeSummary: { contains: search, mode: 'insensitive' } },
            { author: { name: { contains: search, mode: 'insensitive' } } },
          ],
        });
      }

      if (andClauses.length > 0) {
        where.AND = andClauses;
      }

      const revisions = await prisma.contentRevision.findMany({
        where,
        take: 100,
        orderBy: { createdAt: 'desc' },
        include: {
          author: { select: { id: true, name: true, email: true, avatarUrl: true } },
          entry: {
            select: {
              id: true,
              title: true,
              status: true,
              contentType: { select: { slug: true } },
            },
          },
        },
      });

      revisionDtos = revisions.map((r: any) => ({
        id: r.id,
        version: r.version,
        entryTitle: r.entry.title,
        entryId: r.entry.id,
        contentType: r.entry.contentType.slug,
        authorName: r.author?.name || 'Administrator',
        authorId: r.authorId,
        createdAt: r.createdAt.toISOString(),
        changeSummary: r.changeSummary || 'Updated content fields and blocks',
        status: r.version === 1 ? 'CREATE' : r.entry.status || 'UPDATE',
      }));
    }

    // Smart Revamp & Revision Suggestions (respecting exact same RBAC authorship scoping)
    let suggestions: RevampSuggestionDto[] = [];
    if (mode === 'suggestions' || mode === 'all') {
      const entryWhere: Prisma.ContentEntryWhereInput = {
        status: EntryStatus.PUBLISHED,
        ...(siteId ? { siteId } : {}),
        ...(restrictToAuthor ? { authorId: userId } : {}),
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: 'insensitive' } },
                { slug: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      };

      const publishedEntries = await prisma.contentEntry.findMany({
        where: entryWhere,
        select: {
          id: true,
          slug: true,
          title: true,
          updatedAt: true,
          currentVersion: true,
          data: true,
          blocks: true,
          seo: true,
          contentType: { select: { slug: true } },
          author: { select: { name: true } },
        },
        take: 250,
        orderBy: { updatedAt: 'asc' },
      });

      suggestions = (publishedEntries as any[])
        .map((e: any) => computeRevampSuggestion(e))
        .filter((s: RevampSuggestionDto | null): s is RevampSuggestionDto => s !== null)
        .sort((a: RevampSuggestionDto, b: RevampSuggestionDto) => b.revampScore - a.revampScore);
    }

    return NextResponse.json({
      data: revisionDtos,
      suggestions,
      scoped: !canViewAll,
    });
  } catch (err) {
    return serverError(err, 'revisions.GET');
  }
}
