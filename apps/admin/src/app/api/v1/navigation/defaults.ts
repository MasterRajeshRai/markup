import { prisma, MenuItemType } from '@headless/database';

export interface DefaultMenuSeed {
  slug: string;
  name: string;
  location: string;
  description: string;
  items: Array<{
    title: string;
    url: string;
    target?: string;
    type?: MenuItemType;
  }>;
}

export const MEDIABIRD_DEFAULT_MENUS: DefaultMenuSeed[] = [
  {
    slug: 'header-main',
    name: 'Header Navigation',
    location: 'header',
    description: 'Primary navigation bar links displayed in the MediaBird Magazine header.',
    items: [
      { title: 'Culture', url: '/category/culture' },
      { title: 'Leisure', url: '/category/leisure' },
      { title: 'Newscast', url: '/category/newscast' },
      { title: 'Technology', url: '/category/technology' },
      { title: 'Odyssey', url: '/category/odyssey' },
      { title: 'Rendezvous', url: '/category/rendezvous' },
    ],
  },
  {
    slug: 'footer-publication',
    name: 'Footer - Publication',
    location: 'footer',
    description: 'Editorial & publication links displayed in the MediaBird Magazine footer.',
    items: [
      { title: 'All Articles', url: '/articles' },
      { title: 'About Us', url: '/about' },
      { title: 'Write for Us', url: '/guest-post' },
      { title: 'Contact', url: '/contact' },
    ],
  },
  {
    slug: 'footer-legal',
    name: 'Footer - Policies & Legal',
    location: 'footer-legal',
    description: 'Governance, privacy, and legal policy links in the MediaBird Magazine footer.',
    items: [
      { title: 'Privacy Policy', url: '/privacy-policy' },
      { title: 'Terms of Use', url: '/terms-of-use' },
      { title: 'Disclaimer', url: '/disclaimer' },
      { title: 'Comment Policy', url: '/comment-policy' },
    ],
  },
];

export async function ensureDefaultMediaBirdMenus(siteId: string, forceReset = false): Promise<void> {
  try {
    for (const def of MEDIABIRD_DEFAULT_MENUS) {
      const existing = await prisma.menu.findUnique({
        where: { siteId_slug: { siteId, slug: def.slug } },
        include: { items: { select: { id: true } } },
      });

      if (!existing) {
        const created = await prisma.menu.create({
          data: {
            siteId,
            slug: def.slug,
            name: def.name,
            location: def.location,
            description: def.description,
          },
        });
        await prisma.menuItem.createMany({
          data: def.items.map((item, idx) => ({
            menuId: created.id,
            title: item.title,
            url: item.url,
            target: item.target || '_self',
            type: item.type || MenuItemType.INTERNAL,
            entityType: 'link',
            order: idx,
            isActive: true,
          })),
        });
      } else if (forceReset || existing.items.length === 0) {
        await prisma.$transaction(async (tx: any) => {
          await tx.menuItem.deleteMany({ where: { menuId: existing.id } });
          await tx.menuItem.createMany({
            data: def.items.map((item, idx) => ({
              menuId: existing.id,
              title: item.title,
              url: item.url,
              target: item.target || '_self',
              type: item.type || MenuItemType.INTERNAL,
              entityType: 'link',
              order: idx,
              isActive: true,
            })),
          });
        });
      }
    }
  } catch (err) {
    console.warn('[navigation/defaults] Failed to ensure default menus:', (err as any)?.message || err);
  }
}
