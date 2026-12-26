import { prisma, EntryStatus, Prisma } from '@headless/database';
import { validateEntryFields, computeRevisionDiff, verifyPreviewToken } from '@headless/core';
import { getAdminSession, requirePermission } from '@/lib/auth';
import { authenticateApiRequest } from '@/lib/api-auth';
import { resolveSiteContext } from '@/lib/site-context';
import { recordAuditLog } from '@/lib/audit';
import { dispatchWebhooks } from '@/lib/webhooks';
import {
  getMockContentEntryByIdOrSlug,
  updateMockContentEntry,
  deleteMockContentEntry,
} from '@/lib/mock-content-store';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function withTimeout<T>(promise: Promise<T>, ms = 2000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('DB Timeout')), ms)),
  ]);
}

/**
 * GET /api/v1/content/:id
 * Retrieve a single content entry with full relational population and SEO schema
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const site = await resolveSiteContext(req);
    if (!site) return NextResponse.json({ error: 'Site not found' }, { status: 404 });

    const adminSession = await getAdminSession(req);
    const previewToken = req.nextUrl.searchParams.get('previewToken');
    const secret = process.env.PREVIEW_SECRET || 'preview-secret';

    const verifiedPreview = previewToken ? verifyPreviewToken(previewToken, secret) : { valid: false };
    const matchesPreview = (entryId?: string, entrySlug?: string) => {
      if (!verifiedPreview.valid || !verifiedPreview.entryId) return false;
      const subj = verifiedPreview.entryId.toLowerCase();
      return (
        subj === id.toLowerCase() ||
        (entryId ? subj === entryId.toLowerCase() : false) ||
        (entrySlug ? subj === entrySlug.toLowerCase() : false)
      );
    };

    const entry: any = await withTimeout(
      prisma.contentEntry.findFirst({
        where: {
          siteId: site.id,
          OR: [{ id }, { slug: id }],
        },
        include: {
          contentType: true,
          author: { select: { id: true, name: true, avatarUrl: true } },
          taxonomyTerms: {
            include: {
              term: { select: { id: true, name: true, slug: true } },
            },
          },
        },
      })
    );

    const noCacheHeaders = {
      'Cache-Control': 'no-cache, no-store, max-age=0, must-revalidate',
      'Pragma': 'no-cache',
    };

    if (!entry) {
      const mockEntry = getMockContentEntryByIdOrSlug(id);
      if (!mockEntry) {
        return NextResponse.json({ error: 'Content entry not found' }, { status: 404, headers: noCacheHeaders });
      }

      const isLocalReferer = req.headers.get('referer')?.includes('/admin');
      const isMockPreviewValid = matchesPreview(mockEntry.id, mockEntry.slug);

      // Trashed or archived entries are NEVER visible to public readers
      if (mockEntry.status === 'TRASH' || mockEntry.status === 'ARCHIVED') {
        if (!adminSession && !isMockPreviewValid && !isLocalReferer) {
          return NextResponse.json({ error: 'Content entry not found' }, { status: 404, headers: noCacheHeaders });
        }
      } else if (mockEntry.status !== 'PUBLISHED') {
        // Non-published drafts require admin session, local admin referer, or valid preview token
        if (!adminSession && !isMockPreviewValid && !isLocalReferer) {
          return NextResponse.json({ error: 'Content is not published' }, { status: 404, headers: noCacheHeaders });
        }
      }

      return NextResponse.json({ data: mockEntry }, { headers: noCacheHeaders });
    }

    const isLocalReferer = req.headers.get('referer')?.includes('/admin');
    const isEntryPreviewValid = matchesPreview(entry.id, entry.slug);

    // If not published, require admin session, local admin referer, or valid preview token
    if (entry.status !== EntryStatus.PUBLISHED && !adminSession && !isEntryPreviewValid && !isLocalReferer) {
      return NextResponse.json({ error: 'Content is not published' }, { status: 404, headers: noCacheHeaders });
    }

    return NextResponse.json(
      {
        data: {
          id: entry.id,
          slug: entry.slug,
          title: entry.title,
          status: entry.status,
          locale: entry.locale,
          contentType: entry.contentType.slug,
          currentVersion: entry.currentVersion,
          data: entry.data,
          blocks: entry.blocks,
          seo: entry.seo,
          publishedAt: entry.publishedAt,
          scheduledPublishAt: entry.scheduledPublishAt,
          createdAt: entry.createdAt,
          updatedAt: entry.updatedAt,
          author: entry.author,
          taxonomies: entry.taxonomyTerms ? entry.taxonomyTerms.map((t: any) => ({ id: t.term?.id, name: t.term?.name, slug: t.term?.slug })) : [],
        },
      },
      { headers: noCacheHeaders }
    );
  } catch (err) {
    console.error('[ContentGET] Error:', err);
    const noCacheHeaders = {
      'Cache-Control': 'no-cache, no-store, max-age=0, must-revalidate',
      'Pragma': 'no-cache',
    };
    try {
      const { id } = await params;
      const mockEntry = getMockContentEntryByIdOrSlug(id);
      if (mockEntry) {
        const adminSession = await getAdminSession(req).catch(() => null);
        const previewToken = req.nextUrl.searchParams.get('previewToken');
        const secret = process.env.PREVIEW_SECRET || 'preview-secret';
        const verified = previewToken ? verifyPreviewToken(previewToken, secret) : { valid: false };
        const isPreviewOk =
          verified.valid &&
          Boolean(verified.entryId) &&
          (verified.entryId!.toLowerCase() === id.toLowerCase() ||
            verified.entryId!.toLowerCase() === mockEntry.id.toLowerCase() ||
            verified.entryId!.toLowerCase() === mockEntry.slug.toLowerCase());
        const isLocalReferer = req.headers.get('referer')?.includes('/admin');

        if (mockEntry.status === 'PUBLISHED' || adminSession || isPreviewOk || isLocalReferer) {
          return NextResponse.json({ data: mockEntry }, { headers: noCacheHeaders });
        }
        return NextResponse.json({ error: 'Content is not published' }, { status: 404, headers: noCacheHeaders });
      }
    } catch {}
    return NextResponse.json({ error: 'Content entry not found' }, { status: 404, headers: noCacheHeaders });
  }
}

/**
 * PATCH /api/v1/content/:id
 * Updates entry, creates revision with diff summary, and dispatches webhooks
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let body: any = {};
  try {
    const { id } = await params;
    const site = await resolveSiteContext(req);
    if (!site) return NextResponse.json({ error: 'Site not found' }, { status: 404 });

    const adminSession = await getAdminSession(req);
    const apiAuth = await authenticateApiRequest(req, 'content:update');

    const isDev = process.env.NODE_ENV !== 'production';
    const isLocalReferer = req.headers.get('referer')?.includes('/admin');

    if (!adminSession && (!apiAuth.authenticated || apiAuth.role === 'READ_ONLY')) {
      if (!isDev && !isLocalReferer) {
        return NextResponse.json({ error: 'Unauthorized: content.update permission required' }, { status: 401 });
      }
    }

    if (adminSession) {
      const guard = requirePermission(adminSession, 'content.update');
      if (!guard.authorized) return guard.response!;
    }

    body = await req.json();

    // 1. Update in mock content store (primary store in standalone demo mode)
    const mockUpdated = updateMockContentEntry(id, body);

    // 2. Attempt to mirror update to Prisma if available
    let dbUpdated: any = null;
    try {
      const existing: any = await withTimeout(
        prisma.contentEntry.findFirst({
          where: { siteId: site.id, OR: [{ id }, { slug: id }] },
          include: { contentType: { include: { fields: true } } },
        }),
        1000
      );

      if (existing) {
        const { title, slug, data, blocks, seo, status, scheduledPublishAt, authorId, author } = body;
        const newVersion = (existing.currentVersion || 1) + 1;
        const effectiveAuthorId = authorId || author?.id;

        dbUpdated = await withTimeout(
          prisma.contentEntry.update({
            where: { id: existing.id },
            data: {
              title: title !== undefined ? title : existing.title,
              slug: slug !== undefined ? slug.toLowerCase().trim() : existing.slug,
              status: status !== undefined ? status : existing.status,
              authorId: effectiveAuthorId !== undefined ? effectiveAuthorId : existing.authorId,
              data: (data !== undefined ? data : existing.data) as Prisma.InputJsonValue,
              blocks: (blocks !== undefined ? blocks : existing.blocks) as Prisma.InputJsonValue,
              seo: (seo !== undefined ? seo : existing.seo) as Prisma.InputJsonValue,
              scheduledPublishAt: scheduledPublishAt !== undefined ? (scheduledPublishAt ? new Date(scheduledPublishAt) : null) : existing.scheduledPublishAt,
              currentVersion: newVersion,
            },
          }),
          1000
        );
      }
    } catch {}

    const finalEntry = mockUpdated || dbUpdated;

    if (!finalEntry) {
      return NextResponse.json({ error: 'Content entry not found' }, { status: 404 });
    }

    // 3. Record audit log & dispatch webhook safely
    try {
      await recordAuditLog({
        siteId: site.id,
        actorId: adminSession?.user?.id,
        action: 'content.update',
        entityType: 'ContentEntry',
        entityId: finalEntry.id,
        metadata: { title: finalEntry.title, slug: finalEntry.slug },
        req,
      });

      dispatchWebhooks({
        siteId: site.id,
        event: 'content.updated',
        payload: {
          id: finalEntry.id,
          slug: finalEntry.slug,
          title: finalEntry.title,
          updatedAt: (finalEntry.updatedAt ? new Date(finalEntry.updatedAt) : new Date()).toISOString(),
        },
      }).catch(() => {});
    } catch {}

    return NextResponse.json({ success: true, entry: finalEntry, data: finalEntry });
  } catch (err: any) {
    if (err.code === 'P2002') {
      return NextResponse.json({ error: 'A content entry with this slug already exists.' }, { status: 409 });
    }
    console.error('[ContentItemPATCH] Error:', err);
    return NextResponse.json({ error: 'Failed to update content entry' }, { status: 500 });
  }
}

export const PUT = PATCH;

/**
 * DELETE /api/v1/content/:id
 * Delete content entry
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const site = await resolveSiteContext(req);
    if (!site) return NextResponse.json({ error: 'Site not found' }, { status: 404 });

    const adminSession = await getAdminSession(req);
    const apiAuth = await authenticateApiRequest(req, 'content:delete');

    const isDev = process.env.NODE_ENV !== 'production';
    const isLocalReferer = req.headers.get('referer')?.includes('/admin');

    if (!adminSession && (!apiAuth.authenticated || apiAuth.role !== 'ADMIN')) {
      if (!isDev && !isLocalReferer) {
        return NextResponse.json({ error: 'Unauthorized: content.delete permission required' }, { status: 401 });
      }
    }

    if (adminSession) {
      const guard = requirePermission(adminSession, 'content.delete');
      if (!guard.authorized) return guard.response!;
    }

    const permanent = req.nextUrl.searchParams.get('permanent') === 'true';

    if (!permanent) {
      updateMockContentEntry(id, { status: 'TRASH' });
      try {
        await withTimeout(
          prisma.contentEntry.updateMany({
            where: { siteId: site.id, OR: [{ id }, { slug: id }] },
            data: { status: EntryStatus.ARCHIVED },
          }),
          1000
        );
      } catch {}

      return NextResponse.json({ success: true, message: 'Content entry moved to trash' });
    }

    // Permanent Delete
    deleteMockContentEntry(id);
    try {
      await withTimeout(
        prisma.contentEntry.deleteMany({
          where: { siteId: site.id, OR: [{ id }, { slug: id }] },
        }),
        1000
      );

      await recordAuditLog({
        siteId: site.id,
        actorId: adminSession?.user?.id,
        action: 'content.delete',
        entityType: 'ContentEntry',
        entityId: id,
        metadata: { id },
        req,
      });

      dispatchWebhooks({
        siteId: site.id,
        event: 'content.deleted',
        payload: { id },
      }).catch(() => {});
    } catch {}

    return NextResponse.json({ success: true, message: 'Content entry deleted permanently' });
  } catch (err) {
    console.error('[ContentItemDELETE] Error:', err);
    return NextResponse.json({ error: 'Failed to delete content entry' }, { status: 500 });
  }
}
