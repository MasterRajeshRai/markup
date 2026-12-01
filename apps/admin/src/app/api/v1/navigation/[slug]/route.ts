import { prisma, MenuItemType } from '@headless/database';
import { resolveSiteContext } from '@/lib/site-context';
import { guard } from '@/lib/security/guard';
import { RATE_LIMITS } from '@/lib/security/rate-limit';
import { NextRequest, NextResponse } from 'next/server';
import { ensureDefaultMediaBirdMenus, MEDIABIRD_DEFAULT_MENUS } from '../defaults';

export const dynamic = 'force-dynamic';

function parseItemWithMetadata(item: any): any {
  let metadata: any = {};
  if (item.entityId && typeof item.entityId === 'string' && item.entityId.startsWith('{')) {
    try {
      metadata = JSON.parse(item.entityId);
    } catch {
      // ignore
    }
  }

  return {
    id: item.id,
    title: item.title || item.label || 'Untitled',
    url: item.url || '/',
    target: item.target || '_self',
    type: item.type || MenuItemType.INTERNAL,
    isActive: item.isActive !== false,
    order: item.order ?? 0,
    parentId: item.parentId || null,
    entityType: item.entityType,
    entityId: item.entityId,
    description: metadata.description || '',
    badge: metadata.badge || '',
    badgeColor: metadata.badgeColor || 'primary',
    icon: metadata.icon || '',
    isMegaMenu: item.entityType === 'mega_menu' || Boolean(metadata.isMegaMenu),
    megaMenuConfig: metadata.megaMenuConfig || {
      columns: 3,
      layout: 'columns',
      featuredCard: null,
    },
    children: Array.isArray(item.children) ? item.children.map(parseItemWithMetadata) : [],
  };
}

function serializeMenuItem(item: any, order: number, menuId: string, parentId: string | null = null) {
  const metadata = {
    description: item.description || '',
    badge: item.badge || '',
    badgeColor: item.badgeColor || 'primary',
    icon: item.icon || '',
    isMegaMenu: Boolean(item.isMegaMenu),
    megaMenuConfig: item.megaMenuConfig || {
      columns: 3,
      layout: 'columns',
      featuredCard: null,
    },
  };

  const url = String(item.url || '/').trim();
  const isExternal = /^https?:\/\//i.test(url) || item.target === '_blank';

  return {
    menuId,
    parentId,
    title: String(item.title || item.label || 'Untitled').trim(),
    url,
    target: item.target || (isExternal ? '_blank' : '_self'),
    type: item.type || ((isExternal ? 'EXTERNAL' : 'INTERNAL') as MenuItemType),
    entityType: item.isMegaMenu ? 'mega_menu' : item.entityType || 'link',
    entityId: JSON.stringify(metadata),
    order,
    isActive: item.isActive ?? true,
  };
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const sec = await guard(req, { public: true, rate: RATE_LIMITS.api });
  if (!sec.ok) return sec.response;

  try {
    const { slug } = await params;
    const site = await resolveSiteContext(req).catch(() => null);
    const siteId = site?.id || 'site_default_01';

    if (MEDIABIRD_DEFAULT_MENUS.some((m) => m.slug === slug || m.location === slug)) {
      await ensureDefaultMediaBirdMenus(siteId, false);
    }

    const menu = await prisma.menu.findFirst({
      where: {
        siteId,
        OR: [{ slug }, { location: slug }, { id: slug }],
      },
      include: {
        items: {
          orderBy: { order: 'asc' },
          include: {
            children: {
              orderBy: { order: 'asc' },
              include: {
                children: {
                  orderBy: { order: 'asc' },
                },
              },
            },
          },
        },
      },
    });

    if (!menu) {
      const def = MEDIABIRD_DEFAULT_MENUS.find((m) => m.slug === slug || m.location === slug);
      if (def) {
        return NextResponse.json({
          data: {
            id: `default_${def.slug}`,
            name: def.name,
            slug: def.slug,
            location: def.location,
            items: def.items.map((it, idx) => ({
              id: `default_${def.slug}_${idx}`,
              title: it.title,
              url: it.url,
              target: it.target || '_self',
              isActive: true,
              order: idx,
              children: [],
            })),
          },
        });
      }
      return NextResponse.json({ error: 'Menu not found' }, { status: 404 });
    }

    const topLevelItems = (menu.items as any[])
      .filter((item: any) => !item.parentId)
      .map(parseItemWithMetadata);

    return NextResponse.json({
      data: {
        id: menu.id,
        name: menu.name,
        slug: menu.slug,
        location: menu.location,
        items: topLevelItems,
      },
    });
  } catch (err: any) {
    console.error('[MenuSlugGET] Error:', err?.message || err);
    return NextResponse.json({ error: 'Failed to retrieve menu' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const sec = await guard(req, { permission: 'navigation.manage' });
  if (!sec.ok) return sec.response;

  try {
    const { slug } = await params;
    const site = await resolveSiteContext(req).catch(() => null);
    const siteId = site?.id || 'site_default_01';

    let menu = await prisma.menu.findFirst({
      where: { siteId, OR: [{ slug }, { id: slug }] },
    });

    if (!menu) {
      const def = MEDIABIRD_DEFAULT_MENUS.find((m) => m.slug === slug);
      if (def) {
        menu = await prisma.menu.create({
          data: {
            siteId,
            slug: def.slug,
            name: def.name,
            location: def.location,
            description: def.description,
          },
        });
      } else {
        return NextResponse.json({ error: 'Menu not found' }, { status: 404 });
      }
    }

    const body = await req.json();
    const { items = [] } = body;

    await prisma.$transaction(async (tx: any) => {
      await tx.menuItem.deleteMany({ where: { menuId: menu!.id } });

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const createdParent = await tx.menuItem.create({
          data: serializeMenuItem(item, i, menu!.id, null),
        });

        if (Array.isArray(item.children) && item.children.length > 0) {
          for (let j = 0; j < item.children.length; j++) {
            const child = item.children[j];
            const createdChild = await tx.menuItem.create({
              data: serializeMenuItem(child, j, menu!.id, createdParent.id),
            });

            if (Array.isArray(child.children) && child.children.length > 0) {
              for (let k = 0; k < child.children.length; k++) {
                const subChild = child.children[k];
                await tx.menuItem.create({
                  data: serializeMenuItem(subChild, k, menu!.id, createdChild.id),
                });
              }
            }
          }
        }
      }
    });

    return NextResponse.json({ success: true, message: 'Menu items updated successfully' });
  } catch (err: any) {
    console.error('[MenuSlugPUT] Error:', err?.message || err);
    return NextResponse.json({ error: 'Failed to update menu' }, { status: 500 });
  }
}
