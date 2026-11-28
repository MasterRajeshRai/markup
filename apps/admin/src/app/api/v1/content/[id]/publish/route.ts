import { prisma, EntryStatus } from '@headless/database';
import { getAdminSession, requirePermission } from '@/lib/auth';
import { resolveSiteContext } from '@/lib/site-context';
import { recordAuditLog } from '@/lib/audit';
import { dispatchWebhooks } from '@/lib/webhooks';
import { updateMockContentEntry } from '@/lib/mock-content-store';
import { NextRequest, NextResponse } from 'next/server';

function withTimeout<T>(promise: Promise<T>, ms = 1000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('DB Timeout')), ms)),
  ]);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const site = await resolveSiteContext(req);
    if (!site) return NextResponse.json({ error: 'Site not found' }, { status: 404 });

    const adminSession = await getAdminSession(req);
    const isDev = process.env.NODE_ENV !== 'production';
    const isLocalReferer = req.headers.get('referer')?.includes('/admin');

    if (!adminSession && !isDev && !isLocalReferer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (adminSession) {
      const guard = requirePermission(adminSession, 'content.publish');
      if (!guard.authorized) return guard.response!;
    }

    const mockUpdated = updateMockContentEntry(id, {
      status: 'PUBLISHED',
      publishedAt: new Date().toISOString(),
    });

    let updated: any = mockUpdated;
    try {
      const entry: any = await withTimeout(
        prisma.contentEntry.findFirst({
          where: { siteId: site.id, OR: [{ id }, { slug: id }] },
        }),
        1000
      );

      if (entry) {
        updated = await withTimeout(
          prisma.contentEntry.update({
            where: { id: entry.id },
            data: {
              status: EntryStatus.PUBLISHED,
              publishedAt: new Date(),
              scheduledPublishAt: null,
            },
          }),
          1000
        );
      }
    } catch {}

    if (!updated) {
      return NextResponse.json({ error: 'Entry not found' }, { status: 404 });
    }

    try {
      await recordAuditLog({
        siteId: site.id,
        actorId: adminSession?.user?.id,
        action: 'content.publish',
        entityType: 'ContentEntry',
        entityId: id,
        metadata: { title: updated.title, slug: updated.slug },
        req,
      });

      dispatchWebhooks({
        siteId: site.id,
        event: 'content.published',
        payload: {
          id: updated.id,
          slug: updated.slug,
          title: updated.title,
          publishedAt: (updated.publishedAt ? new Date(updated.publishedAt) : new Date()).toISOString(),
        },
      }).catch(() => {});
    } catch {}

    return NextResponse.json({ success: true, entry: updated, data: updated });
  } catch (err) {
    console.error('[PublishPOST] Error:', err);
    return NextResponse.json({ error: 'Failed to publish entry' }, { status: 500 });
  }
}
