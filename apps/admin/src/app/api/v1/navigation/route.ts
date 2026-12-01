import { prisma } from '@headless/database';
import { resolveSiteContext } from '@/lib/site-context';
import { guard } from '@/lib/security/guard';
import { RATE_LIMITS } from '@/lib/security/rate-limit';
import { NextRequest, NextResponse } from 'next/server';
import { ensureDefaultMediaBirdMenus, MEDIABIRD_DEFAULT_MENUS } from './defaults';

export const dynamic = 'force-dynamic';

function withTimeout<T>(promise: Promise<T>, ms = 5000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('DB Timeout')), ms)),
  ]);
}

export async function GET(req: NextRequest) {
  const sec = await guard(req, { public: true, rate: RATE_LIMITS.api });
  if (!sec.ok) return sec.response;

  try {
    const site = await resolveSiteContext(req).catch(() => null);
    const siteId = site?.id || 'site_default_01';

    await ensureDefaultMediaBirdMenus(siteId, false);

    const menus = await withTimeout(
      prisma.menu.findMany({
        where: { siteId },
        orderBy: { createdAt: 'asc' },
        include: {
          items: {
            orderBy: { order: 'asc' },
          },
        },
      }),
      5000
    );

    return NextResponse.json({ data: menus });
  } catch (err: any) {
    console.error('[NavigationGET] Error:', err?.message || err);
    return NextResponse.json({
      data: MEDIABIRD_DEFAULT_MENUS.map((m, idx) => ({
        id: `default_${m.slug}`,
        siteId: 'site_default_01',
        name: m.name,
        slug: m.slug,
        location: m.location,
        description: m.description,
        items: m.items.map((it, i) => ({
          id: `default_item_${idx}_${i}`,
          title: it.title,
          url: it.url,
          target: it.target || '_self',
          order: i,
          isActive: true,
        })),
      })),
    });
  }
}

export async function POST(req: NextRequest) {
  const sec = await guard(req, { permission: 'navigation.manage' });
  if (!sec.ok) return sec.response;

  try {
    const site = await resolveSiteContext(req).catch(() => null);
    const siteId = site?.id || 'site_default_01';
    const body = await req.json();

    if (body?.action === 'sync_defaults') {
      await ensureDefaultMediaBirdMenus(siteId, Boolean(body.forceReset));
      const menus = await prisma.menu.findMany({
        where: { siteId },
        orderBy: { createdAt: 'asc' },
        include: { items: { orderBy: { order: 'asc' } } },
      });
      return NextResponse.json({ success: true, data: menus });
    }

    const { name, slug, description, location } = body;
    if (!name || !slug) {
      return NextResponse.json({ error: 'Name and slug are required' }, { status: 400 });
    }

    const cleanSlug = String(slug).toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    const menu = await prisma.menu.create({
      data: {
        siteId,
        name: String(name).trim(),
        slug: cleanSlug,
        description: description ? String(description).trim() : null,
        location: location ? String(location).trim() : null,
      },
    });

    return NextResponse.json({ success: true, menu }, { status: 201 });
  } catch (err: any) {
    if (err?.code === 'P2002') {
      return NextResponse.json({ error: 'A menu with this slug already exists.' }, { status: 409 });
    }
    console.error('[NavigationPOST] Error:', err?.message || err);
    return NextResponse.json({ error: 'Failed to create menu' }, { status: 500 });
  }
}
