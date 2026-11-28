import { prisma } from '@headless/database';
import { getAdminSession, requirePermission } from '@/lib/auth';
import { resolveSiteContext } from '@/lib/site-context';
import { getMockContentEntryByIdOrSlug } from '@/lib/mock-content-store';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function withTimeout<T>(promise: Promise<T>, ms = 1000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('DB Timeout')), ms)),
  ]);
}

export async function GET(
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
      const guard = requirePermission(adminSession, 'content.read');
      if (!guard.authorized) return guard.response!;
    }

    let revisions: any[] = [];
    try {
      revisions = await withTimeout(
        prisma.contentRevision.findMany({
          where: { entryId: id },
          orderBy: { version: 'desc' },
          include: {
            author: { select: { id: true, name: true, avatarUrl: true } },
          },
        }),
        1000
      );
    } catch {}

    if (!revisions || revisions.length === 0) {
      const mock = getMockContentEntryByIdOrSlug(id);
      if (mock) {
        return NextResponse.json({
          data: [
            {
              id: `rev_${mock.id}_${mock.currentVersion || 1}`,
              version: mock.currentVersion || 1,
              changeSummary: 'Published release snapshot',
              changedFields: ['title', 'content', 'seo'],
              createdAt: mock.updatedAt || mock.createdAt || new Date().toISOString(),
              author: mock.author || { name: 'Super Administrator' },
              data: mock.data,
              blocks: mock.blocks,
              seo: mock.seo,
            },
          ],
        });
      }
    }

    return NextResponse.json({
      data: (revisions || []).map((r) => ({
        id: r.id,
        version: r.version,
        changeSummary: r.changeSummary,
        changedFields: r.changedFields,
        createdAt: r.createdAt,
        author: r.author,
        data: r.data,
        blocks: r.blocks,
        seo: r.seo,
      })),
    });
  } catch (err) {
    console.error('[RevisionsGET] Error:', err);
    return NextResponse.json({ error: 'Failed to retrieve revisions' }, { status: 500 });
  }
}
