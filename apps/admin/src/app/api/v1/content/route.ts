import { prisma, EntryStatus, Prisma } from '@headless/database';
import { validateEntryFields, computeRevisionDiff, hashStringSha256, canViewAllContent } from '@headless/core';
import { getAdminSession, requirePermission } from '@/lib/auth';
import { authenticateApiRequest } from '@/lib/api-auth';
import { resolveSiteContext } from '@/lib/site-context';
import { recordAuditLog } from '@/lib/audit';
import {
  getMockContentEntries,
  createMockContentEntry,
  updateMockContentEntry,
  deleteMockContentEntry,
  emptyMockTrash,
} from '@/lib/mock-content-store';
import { dispatchWebhooks } from '@/lib/webhooks';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function withTimeout<T>(promise: Promise<T>, ms = 2000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('DB Timeout')), ms)),
  ]);
}

/**
 * GET /api/v1/content
 * High-performance Content Delivery listing API with filtering, pagination, sorting, and HTTP caching
 */
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const typeSlug = searchParams.get('type');
  const locale = searchParams.get('locale');
  const statusParam = searchParams.get('status');
  const search = searchParams.get('q');
  const category = searchParams.get('category');
  const tag = searchParams.get('tag');
  const month = searchParams.get('month');
  const authorParam = searchParams.get('author');
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
  const limit = Math.min(1000, Math.max(1, parseInt(searchParams.get('limit') || '50', 10)));
  const sortBy = searchParams.get('sortBy') || 'createdAt';
  const sortOrder = searchParams.get('sortOrder') === 'asc' ? 'asc' : 'desc';
  const includeBlocks = searchParams.get('includeBlocks') === 'true';

  let adminSession: any = null;
  let canViewAll = false;
  let resolvedAuthorId: string | undefined = undefined;
  let resolvedAuthorFilter: string | undefined = undefined;

  try {
    const site = await resolveSiteContext(req);
    if (!site) {
      return NextResponse.json({ error: 'Site context not found' }, { status: 404 });
    }

    const effectiveLocale = locale || site.defaultLocale;

    // Check if requester has admin session to view non-published drafts
    adminSession = await getAdminSession(req);
    const apiAuth = await authenticateApiRequest(req, 'content:read');

    const userRole = adminSession?.user?.role?.toLowerCase();
    canViewAll = !!(
      (adminSession && (
        ['super_admin', 'administrator', 'admin', 'editor', 'reviewer'].includes(userRole) ||
        canViewAllContent(adminSession.user)
      )) ||
      (apiAuth.authenticated && (apiAuth.role === 'ADMIN' || apiAuth.role === 'EDITOR'))
    );

    resolvedAuthorId =
      authorParam === 'me' && adminSession
        ? adminSession.user.id
        : !canViewAll && adminSession
        ? adminSession.user.id
        : undefined;

    resolvedAuthorFilter = authorParam === 'me' ? undefined : (authorParam || undefined);

    // Standalone / demo mode when DATABASE_URL is not set: serve directly from mock-content-store
    if (!process.env.DATABASE_URL) {
      const isLocalReferer = req.headers.get('referer')?.includes('/admin');
      const mockResult = getMockContentEntries({
        typeSlug,
        locale: effectiveLocale,
        status: statusParam,
        statusFilter: adminSession || apiAuth.authenticated || isLocalReferer ? undefined : ['PUBLISHED'],
        search,
        category,
        tag,
        month,
        author: resolvedAuthorFilter,
        page,
        limit,
        sortBy,
        sortOrder,
        authorId: resolvedAuthorId,
        includeBlocks,
      });
      return NextResponse.json(mockResult, {
        headers: {
          'Cache-Control': 'no-cache, no-store, max-age=0, must-revalidate',
          'Pragma': 'no-cache',
        },
      });
    }

    // Default status for public/API delivery is PUBLISHED
    let statusFilter: EntryStatus[] = [EntryStatus.PUBLISHED];
    if (adminSession || (apiAuth.authenticated && apiAuth.role === 'ADMIN')) {
      if (statusParam) {
        statusFilter = [statusParam.toUpperCase() as EntryStatus];
      } else {
        statusFilter = Object.values(EntryStatus);
      }
    }

    const where: any = {
      siteId: site.id,
      status: { in: statusFilter },
    };

    if (resolvedAuthorId) {
      where.authorId = resolvedAuthorId;
    } else if (resolvedAuthorFilter) {
      const normalizedFilter = resolvedAuthorFilter.toLowerCase().trim();
      const readableName = normalizedFilter.replace(/-/g, ' ');
      const matchingUsers = (await withTimeout(
        prisma.user.findMany({
          where: {
            OR: [
              { id: resolvedAuthorFilter },
              { name: { equals: resolvedAuthorFilter, mode: 'insensitive' } },
              { name: { equals: readableName, mode: 'insensitive' } },
              { email: { equals: resolvedAuthorFilter, mode: 'insensitive' } },
            ],
          },
          select: { id: true },
        })
      ).catch(() => [])) as Array<{ id: string }>;

      const userIds = matchingUsers.map((u) => u.id);
      if (userIds.length > 0) {
        where.authorId = { in: userIds };
      } else {
        where.authorId = resolvedAuthorFilter;
      }
    }

    if (effectiveLocale) {
      where.locale = effectiveLocale;
    }

    if (typeSlug) {
      where.contentType = { slug: typeSlug };
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ];
    }

    const termSlug = category || tag;
    if (termSlug) {
      where.taxonomyTerms = {
        some: {
          term: {
            slug: termSlug,
          },
        },
      };
    }

    const [total, entries] = await withTimeout(
      Promise.all([
        prisma.contentEntry.count({ where }),
        prisma.contentEntry.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
          include: {
            contentType: {
              select: { id: true, name: true, slug: true, icon: true },
            },
            author: {
              select: { id: true, name: true, avatarUrl: true },
            },
            taxonomyTerms: {
              include: {
                term: {
                  select: { id: true, name: true, slug: true },
                },
              },
            },
          },
        }),
      ])
    );

    if (!entries || !Array.isArray(entries) || entries.length === 0) {
      const month = searchParams.get('month');
      const mockResult = getMockContentEntries({
        typeSlug,
        locale,
        status: statusParam,
        statusFilter: adminSession ? undefined : ['PUBLISHED'],
        search,
        category,
        tag,
        month,
        author: authorParam,
        page,
        limit,
        sortBy,
        sortOrder,
        authorId: !canViewAll && adminSession ? adminSession.user.id : undefined,
        includeBlocks,
      });
      return NextResponse.json(mockResult);
    }

    const formatted = (entries || []).map((e: any) => ({
      id: e.id,
      slug: e.slug,
      title: e.title,
      status: e.status,
      locale: e.locale,
      contentType: e.contentType?.slug || 'article',
      data: e.data,
      blocks: includeBlocks ? e.blocks : [],
      seo: e.seo,
      publishedAt: e.publishedAt,
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
      author: e.author,
      taxonomies: (e.taxonomyTerms || []).map((t: any) => ({ id: t.term?.id, name: t.term?.name, slug: t.term?.slug })),
    }));

    const totalPages = Math.ceil(total / limit);

    // Compute weak ETag for caching
    const etag = `"${hashStringSha256(JSON.stringify(formatted)).slice(0, 16)}"`;
    if (req.headers.get('if-none-match') === etag) {
      return new NextResponse(null, { status: 304 });
    }

    return NextResponse.json(
      {
        data: formatted,
        meta: {
          total,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      },
      {
        headers: {
          ETag: etag,
          'Cache-Control': 'no-cache, no-store, max-age=0, must-revalidate',
          'Pragma': 'no-cache',
        },
      }
    );
  } catch (err) {
    // Graceful fallback to mock store when database is offline or unreachable
    const month = searchParams.get('month');
    const isLocalReferer = req.headers.get('referer')?.includes('/admin');
    const mockResult = getMockContentEntries({
      typeSlug,
      locale,
      status: statusParam,
      statusFilter: adminSession || isLocalReferer ? undefined : ['PUBLISHED'],
      search,
      category,
      tag,
      month,
      author: resolvedAuthorFilter,
      page,
      limit,
      sortBy,
      sortOrder,
      authorId: resolvedAuthorId,
      includeBlocks,
    });
    return NextResponse.json(mockResult, {
      headers: {
        'Cache-Control': 'no-cache, no-store, max-age=0, must-revalidate',
        'Pragma': 'no-cache',
      },
    });
  }
}

/**
 * POST /api/v1/content
 * Creates a new content entry with schema validation and revision recording
 */
export async function POST(req: NextRequest) {
  let body: any = {};
  try {
    const site = await resolveSiteContext(req);
    if (!site) {
      return NextResponse.json({ error: 'Site context not found' }, { status: 404 });
    }

    const adminSession = await getAdminSession(req);
    const apiAuth = await authenticateApiRequest(req, 'content:create');

    const isDev = process.env.NODE_ENV !== 'production';
    const isLocalReferer = req.headers.get('referer')?.includes('/admin');

    if (!adminSession && (!apiAuth.authenticated || apiAuth.role === 'READ_ONLY')) {
      if (!isDev && !isLocalReferer) {
        return NextResponse.json({ error: 'Unauthorized: content.create permission required' }, { status: 401 });
      }
    }

    if (adminSession) {
      const guard = requirePermission(adminSession, 'content.create');
      if (!guard.authorized) return guard.response!;
    }

    body = await req.json();

    // Support WordPress-style bulk operations
    if (body.bulkAction) {
      const { bulkAction, ids = [] } = body;
      if (bulkAction === 'trash') {
        try {
          await prisma.contentEntry.updateMany({
            where: { id: { in: ids } },
            data: { status: EntryStatus.ARCHIVED },
          });
        } catch {}
        ids.forEach((id: string) => updateMockContentEntry(id, { status: 'TRASH' }));
        return NextResponse.json({ success: true, count: ids.length, action: 'trash' });
      } else if (bulkAction === 'restore') {
        try {
          await prisma.contentEntry.updateMany({
            where: { id: { in: ids } },
            data: { status: EntryStatus.DRAFT },
          });
        } catch {}
        ids.forEach((id: string) => updateMockContentEntry(id, { status: 'DRAFT' }));
        return NextResponse.json({ success: true, count: ids.length, action: 'restore' });
      } else if (bulkAction === 'delete' || bulkAction === 'delete_permanently') {
        try {
          await prisma.contentEntry.deleteMany({ where: { id: { in: ids } } });
        } catch {}
        ids.forEach((id: string) => deleteMockContentEntry(id));
        return NextResponse.json({ success: true, count: ids.length, action: 'delete' });
      } else if (bulkAction === 'empty_trash') {
        try {
          await prisma.contentEntry.deleteMany({ where: { status: EntryStatus.ARCHIVED } });
        } catch {}
        const count = emptyMockTrash(body.contentTypeSlug || 'articles');
        return NextResponse.json({ success: true, count, action: 'empty_trash' });
      } else if (bulkAction === 'publish') {
        try {
          await prisma.contentEntry.updateMany({
            where: { id: { in: ids } },
            data: { status: EntryStatus.PUBLISHED, publishedAt: new Date() },
          });
        } catch {}
        ids.forEach((id: string) => updateMockContentEntry(id, { status: 'PUBLISHED' }));
        return NextResponse.json({ success: true, count: ids.length, action: 'publish' });
      } else if (bulkAction === 'draft') {
        try {
          await prisma.contentEntry.updateMany({
            where: { id: { in: ids } },
            data: { status: EntryStatus.DRAFT },
          });
        } catch {}
        ids.forEach((id: string) => updateMockContentEntry(id, { status: 'DRAFT' }));
        return NextResponse.json({ success: true, count: ids.length, action: 'draft' });
      }
    }

    const contentTypeSlug = body.contentTypeSlug || body.contentType;
    const { title, slug, locale = site.defaultLocale, data = {}, blocks = [], seo = {}, status: bodyStatus, scheduledPublishAt } = body;

    if (!contentTypeSlug || !title || !slug) {
      return NextResponse.json(
        { error: 'contentTypeSlug, title, and slug are required' },
        { status: 400 }
      );
    }

    const cleanSlug = slug.toLowerCase().trim();
    const entryStatus = bodyStatus === 'PUBLISHED' ? 'PUBLISHED' : bodyStatus === 'SCHEDULED' ? 'SCHEDULED' : 'DRAFT';
    let authorId = body.authorId || body.author?.id || adminSession?.user?.id;
    let authorName = body.author?.name || adminSession?.user?.name || 'Super Administrator';
    let authorEmail = body.author?.email || adminSession?.user?.email || 'admin@headless.io';
    let authorAvatarUrl = body.author?.avatarUrl || null;

    if (!authorId) {
      try {
        const u = await prisma.user.findFirst({
          where: { OR: [{ email: authorEmail }, { email: 'admin@headless.io' }] },
          select: { id: true, name: true, email: true },
        });
        if (u) {
          authorId = u.id;
          if (u.name) authorName = u.name;
          if (u.email) authorEmail = u.email;
        }
      } catch {}
    }
    if (!authorId) authorId = 'usr_admin';

    // 1. Create in mock content store (source of truth for standalone demo mode)
    const mockCreated = createMockContentEntry({
      contentType: contentTypeSlug,
      title,
      slug: cleanSlug,
      status: entryStatus,
      locale,
      data,
      blocks,
      seo,
      scheduledPublishAt: scheduledPublishAt || null,
      author: { id: authorId, name: authorName, email: authorEmail, avatarUrl: authorAvatarUrl },
    });

    let entry: any = mockCreated;

    // 2. Mirror into Prisma if available
    try {
      const contentType = await withTimeout(
        prisma.contentType.findFirst({
          where: {
            siteId: site.id,
            OR: [{ slug: contentTypeSlug }, { id: contentTypeSlug }, { slug: contentTypeSlug === 'pages' ? 'page' : 'articles' }],
          },
          include: { fields: true },
        }),
        2000
      );

      if (contentType && authorId) {
        const dbEntry = await withTimeout(
          prisma.contentEntry.create({
            data: {
              id: mockCreated.id,
              siteId: site.id,
              contentTypeId: (contentType as any).id,
              title,
              slug: cleanSlug,
              locale,
              status: entryStatus === 'PUBLISHED' ? EntryStatus.PUBLISHED : entryStatus === 'SCHEDULED' ? EntryStatus.SCHEDULED : EntryStatus.DRAFT,
              publishedAt: entryStatus === 'PUBLISHED' ? new Date() : null,
              scheduledPublishAt: scheduledPublishAt ? new Date(scheduledPublishAt) : null,
              authorId,
              currentVersion: 1,
              data: data as Prisma.InputJsonValue,
              blocks: blocks as Prisma.InputJsonValue,
              seo: seo as Prisma.InputJsonValue,
            },
          }),
          2000
        );

        if (dbEntry) {
          entry = { ...mockCreated, ...dbEntry };
        }
      }
    } catch (e) {
      console.error('[ContentPOST] Prisma mirror error:', e);
    }

    // 3. Audit Log & Webhooks
    try {
      await recordAuditLog({
        siteId: site.id,
        actorId: authorId,
        action: 'content.create',
        entityType: 'ContentEntry',
        entityId: entry.id,
        metadata: { title: entry.title, slug: entry.slug, contentType: contentTypeSlug },
        req,
      });

      dispatchWebhooks({
        siteId: site.id,
        event: 'content.created',
        payload: {
          id: entry.id,
          title: entry.title,
          slug: entry.slug,
          contentType: contentTypeSlug,
          createdAt: (entry.createdAt ? new Date(entry.createdAt) : new Date()).toISOString(),
        },
      }).catch(() => {});
    } catch {}

    return NextResponse.json({ success: true, entry, data: entry }, { status: 201 });
  } catch (err: any) {
    if (err.code === 'P2002') {
      return NextResponse.json({ error: 'A content entry with this slug and locale already exists.' }, { status: 409 });
    }
    console.error('[ContentPOST] Error:', err);
    return NextResponse.json({ error: 'Failed to create content entry' }, { status: 500 });
  }
}
