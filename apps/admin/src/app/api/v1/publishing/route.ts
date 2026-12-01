import { prisma, EntryStatus } from '@headless/database';
import { NextRequest, NextResponse } from 'next/server';
import { runScheduledTasks } from '@/lib/scheduler';
import { dispatchWebhooks } from '@/lib/webhooks';
import { recordAuditLog } from '@/lib/audit';
import { resolveSiteContext } from '@/lib/site-context';
import { guard, serverError } from '@/lib/security/guard';

export const dynamic = 'force-dynamic';

function withTimeout<T>(promise: Promise<T>, ms = 5000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('Database query timed out')), ms)),
  ]);
}

export async function GET(req: NextRequest) {
  const sec = await guard(req, { permission: 'publishing.read' });
  if (!sec.ok) return sec.response;

  try {
    const site = await resolveSiteContext(req);
    const { searchParams } = new URL(req.url);
    const siteId = searchParams.get('siteId') || site?.id;
    const siteWhere = siteId ? { siteId } : {};

    const [scheduled, pendingReview, expiring, archived] = await withTimeout(
      Promise.all([
        prisma.contentEntry.findMany({
          where: {
            ...siteWhere,
            status: EntryStatus.SCHEDULED,
          },
          include: {
            contentType: { select: { name: true, slug: true } },
            author: { select: { name: true, email: true } },
          },
          orderBy: { scheduledPublishAt: 'asc' },
        }),
        prisma.contentEntry.findMany({
          where: {
            ...siteWhere,
            status: EntryStatus.IN_REVIEW,
          },
          include: {
            contentType: { select: { name: true, slug: true } },
            author: { select: { name: true, email: true } },
          },
          orderBy: { updatedAt: 'desc' },
        }),
        prisma.contentEntry.findMany({
          where: {
            ...siteWhere,
            status: EntryStatus.PUBLISHED,
            OR: [{ scheduledUnpublishAt: { not: null } }, { expiresAt: { not: null } }],
          },
          include: {
            contentType: { select: { name: true, slug: true } },
            author: { select: { name: true, email: true } },
          },
          orderBy: { scheduledUnpublishAt: 'asc' },
        }),
        prisma.contentEntry.findMany({
          where: {
            ...siteWhere,
            status: EntryStatus.ARCHIVED,
          },
          include: {
            contentType: { select: { name: true, slug: true } },
            author: { select: { name: true, email: true } },
          },
          take: 50,
          orderBy: { updatedAt: 'desc' },
        }),
      ]),
      5000
    );

    return NextResponse.json({
      scheduled,
      pendingReview,
      expiring,
      archived,
      counts: {
        scheduled: scheduled.length,
        pendingReview: pendingReview.length,
        expiring: expiring.length,
        archived: archived.length,
      },
    });
  } catch (error) {
    return serverError(error, 'publishing.GET');
  }
}

export async function POST(req: NextRequest) {
  const sec = await guard(req, { permission: 'publishing.manage' });
  if (!sec.ok) return sec.response;

  try {
    const site = await resolveSiteContext(req);
    const siteId = site?.id;
    const body = await req.json();
    const {
      action,
      entryIds = [],
      scheduledPublishAt,
      scheduledUnpublishAt,
      feedback,
    } = body;

    if (action === 'trigger_scheduler') {
      const result = await withTimeout(runScheduledTasks(), 5000);
      await recordAuditLog({
        siteId,
        actorId: sec.session?.user.id,
        action: 'publishing.scheduler.trigger',
        entityType: 'ScheduledJob',
        metadata: result,
        req,
      });
      return NextResponse.json({
        success: true,
        message: 'Scheduler worker executed successfully',
        result,
        ranAt: new Date().toISOString(),
      });
    }

    if (!Array.isArray(entryIds) || entryIds.length === 0) {
      return NextResponse.json({ error: 'entryIds array is required' }, { status: 400 });
    }

    const now = new Date();
    const targetWhere = {
      id: { in: entryIds as string[] },
      ...(siteId ? { siteId } : {}),
    };

    const affectedEntries: Array<{
      id: string;
      slug: string;
      title: string;
      siteId: string;
      contentTypeId: string;
    }> = await withTimeout(
      prisma.contentEntry.findMany({
        where: targetWhere,
        select: { id: true, slug: true, title: true, siteId: true, contentTypeId: true },
      }),
      5000
    );

    if (affectedEntries.length === 0) {
      return NextResponse.json({ error: 'No matching entries found' }, { status: 404 });
    }

    const validIds = affectedEntries.map((e) => e.id);

    switch (action) {
      case 'batch_publish': {
        await withTimeout(
          prisma.contentEntry.updateMany({
            where: { id: { in: validIds } },
            data: {
              status: EntryStatus.PUBLISHED,
              publishedAt: now,
              scheduledPublishAt: null,
            },
          }),
          5000
        );

        for (const entry of affectedEntries) {
          dispatchWebhooks({
            siteId: entry.siteId,
            event: 'content.published',
            payload: {
              id: entry.id,
              slug: entry.slug,
              title: entry.title,
              contentTypeId: entry.contentTypeId,
              publishedAt: now.toISOString(),
            },
          }).catch(() => {});

          await recordAuditLog({
            siteId: entry.siteId,
            actorId: sec.session?.user.id,
            action: 'content.publish',
            entityType: 'ContentEntry',
            entityId: entry.id,
            metadata: { title: entry.title, source: 'publishing_queue' },
            req,
          });
        }

        return NextResponse.json({ success: true, count: validIds.length });
      }

      case 'batch_unpublish':
      case 'batch_restore_draft': {
        await withTimeout(
          prisma.contentEntry.updateMany({
            where: { id: { in: validIds } },
            data: {
              status: EntryStatus.DRAFT,
              scheduledPublishAt: null,
              scheduledUnpublishAt: null,
            },
          }),
          5000
        );

        for (const entry of affectedEntries) {
          dispatchWebhooks({
            siteId: entry.siteId,
            event: 'content.unpublished',
            payload: {
              id: entry.id,
              slug: entry.slug,
              title: entry.title,
              contentTypeId: entry.contentTypeId,
            },
          }).catch(() => {});

          await recordAuditLog({
            siteId: entry.siteId,
            actorId: sec.session?.user.id,
            action: action === 'batch_restore_draft' ? 'content.restore_draft' : 'content.unpublish',
            entityType: 'ContentEntry',
            entityId: entry.id,
            metadata: { title: entry.title, source: 'publishing_queue' },
            req,
          });
        }

        return NextResponse.json({ success: true, count: validIds.length });
      }

      case 'reject_to_draft': {
        const note = typeof feedback === 'string' ? feedback.trim() : '';
        await withTimeout(
          prisma.contentEntry.updateMany({
            where: { id: { in: validIds } },
            data: {
              status: EntryStatus.DRAFT,
              scheduledPublishAt: null,
            },
          }),
          5000
        );

        for (const entry of affectedEntries) {
          await recordAuditLog({
            siteId: entry.siteId,
            actorId: sec.session?.user.id,
            action: 'content.reject_to_draft',
            entityType: 'ContentEntry',
            entityId: entry.id,
            metadata: {
              title: entry.title,
              feedback: note || 'Revision requested by editorial reviewer',
              reviewerName: sec.session?.user.name,
            },
            req,
          });
        }

        return NextResponse.json({ success: true, count: validIds.length });
      }

      case 'batch_archive': {
        await withTimeout(
          prisma.contentEntry.updateMany({
            where: { id: { in: validIds } },
            data: {
              status: EntryStatus.ARCHIVED,
              scheduledPublishAt: null,
            },
          }),
          5000
        );

        for (const entry of affectedEntries) {
          dispatchWebhooks({
            siteId: entry.siteId,
            event: 'content.unpublished',
            payload: {
              id: entry.id,
              slug: entry.slug,
              title: entry.title,
              archivedAt: now.toISOString(),
            },
          }).catch(() => {});

          await recordAuditLog({
            siteId: entry.siteId,
            actorId: sec.session?.user.id,
            action: 'content.archive',
            entityType: 'ContentEntry',
            entityId: entry.id,
            metadata: { title: entry.title, source: 'publishing_queue' },
            req,
          });
        }

        return NextResponse.json({ success: true, count: validIds.length });
      }

      case 'schedule':
      case 'reschedule': {
        if (!scheduledPublishAt) {
          return NextResponse.json({ error: 'scheduledPublishAt is required' }, { status: 400 });
        }
        const pubDate = new Date(scheduledPublishAt);
        if (Number.isNaN(pubDate.getTime())) {
          return NextResponse.json({ error: 'Invalid scheduledPublishAt date' }, { status: 400 });
        }
        const unpubDate = scheduledUnpublishAt ? new Date(scheduledUnpublishAt) : null;

        await withTimeout(
          prisma.contentEntry.updateMany({
            where: { id: { in: validIds } },
            data: {
              status: EntryStatus.SCHEDULED,
              scheduledPublishAt: pubDate,
              ...(scheduledUnpublishAt !== undefined ? { scheduledUnpublishAt: unpubDate } : {}),
            },
          }),
          5000
        );

        for (const entry of affectedEntries) {
          dispatchWebhooks({
            siteId: entry.siteId,
            event: 'content.scheduled',
            payload: {
              id: entry.id,
              slug: entry.slug,
              scheduledPublishAt: pubDate.toISOString(),
            },
          }).catch(() => {});

          await recordAuditLog({
            siteId: entry.siteId,
            actorId: sec.session?.user.id,
            action: action === 'reschedule' ? 'content.reschedule' : 'content.schedule',
            entityType: 'ContentEntry',
            entityId: entry.id,
            metadata: { title: entry.title, scheduledPublishAt: pubDate.toISOString() },
            req,
          });
        }

        return NextResponse.json({ success: true, count: validIds.length });
      }

      case 'cancel_schedule': {
        await withTimeout(
          prisma.contentEntry.updateMany({
            where: { id: { in: validIds } },
            data: {
              status: EntryStatus.DRAFT,
              scheduledPublishAt: null,
            },
          }),
          5000
        );

        for (const entry of affectedEntries) {
          await recordAuditLog({
            siteId: entry.siteId,
            actorId: sec.session?.user.id,
            action: 'content.cancel_schedule',
            entityType: 'ContentEntry',
            entityId: entry.id,
            metadata: { title: entry.title },
            req,
          });
        }

        return NextResponse.json({ success: true, count: validIds.length });
      }

      default:
        return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 });
    }
  } catch (error) {
    return serverError(error, 'publishing.POST');
  }
}
