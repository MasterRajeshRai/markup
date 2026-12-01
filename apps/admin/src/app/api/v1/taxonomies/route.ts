import { prisma, Prisma } from '@headless/database';
import { getAdminSession, requirePermission } from '@/lib/auth';
import { resolveSiteContext } from '@/lib/site-context';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const DEFAULT_EDITORIAL_CATEGORIES = [
  { name: 'Culture', slug: 'culture', description: 'Arts, heritage, cinema, and cultural commentary.' },
  { name: 'Leisure', slug: 'leisure', description: 'Lifestyle, dining, wellness, and weekend escapes.' },
  { name: 'Newscast', slug: 'newscast', description: 'Current affairs, breaking reports, and briefings.' },
  { name: 'Technology', slug: 'technology', description: 'Innovation, AI, digital culture, and science.' },
  { name: 'Odyssey', slug: 'odyssey', description: 'Travel dispatches, destinations, and global explorations.' },
  { name: 'Rendezvous', slug: 'rendezvous', description: 'Conversations, interviews, and profiles.' },
];

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function requireTaxonomyAuth(req: NextRequest) {
  const adminSession = await getAdminSession(req);
  if (!adminSession) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: 'Authentication required' }, { status: 401 }),
    };
  }
  const guard = requirePermission(adminSession, 'taxonomy.manage');
  if (!guard.authorized) {
    return {
      ok: false as const,
      response: guard.response!,
    };
  }
  return { ok: true as const, session: adminSession };
}

async function resolveValidSiteId(req: NextRequest): Promise<string> {
  const site = await resolveSiteContext(req);
  if (site?.id) {
    const exists = await prisma.site.findUnique({ where: { id: site.id }, select: { id: true } });
    if (exists) return exists.id;
  }
  const firstSite = await prisma.site.findFirst({ select: { id: true }, orderBy: { createdAt: 'asc' } });
  if (firstSite) return firstSite.id;

  const created = await prisma.site.create({
    data: {
      id: 'site_default_01',
      name: 'MediaBird Magazine',
      slug: 'mediabird',
      domain: 'www.mediabirdmag.com',
      isDefault: true,
    },
    select: { id: true },
  });
  return created.id;
}

async function fetchTaxonomiesForSite(siteId: string) {
  return prisma.taxonomy.findMany({
    where: { siteId },
    orderBy: { name: 'asc' },
    include: {
      terms: {
        orderBy: [{ order: 'asc' }, { name: 'asc' }],
        include: {
          parent: { select: { id: true, name: true, slug: true } },
          _count: { select: { entries: true } },
        },
      },
    },
  });
}

async function seedDefaultTaxonomies(siteId: string) {
  await prisma.taxonomy.create({
    data: {
      siteId,
      name: 'Categories',
      slug: 'categories',
      description: 'Primary MediaBird editorial categories',
      isHierarchical: true,
      appliesTo: ['articles'] as Prisma.InputJsonValue,
      terms: {
        create: DEFAULT_EDITORIAL_CATEGORIES.map((cat, idx) => ({
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          order: idx,
        })),
      },
    },
  });

  await prisma.taxonomy.create({
    data: {
      siteId,
      name: 'Tags',
      slug: 'tags',
      description: 'Flat editorial tags for cross-cutting topics',
      isHierarchical: false,
      appliesTo: ['articles'] as Prisma.InputJsonValue,
    },
  });
}

export async function GET(req: NextRequest) {
  try {
    const siteId = await resolveValidSiteId(req);
    let taxonomies = await fetchTaxonomiesForSite(siteId);

    if (taxonomies.length === 0) {
      await seedDefaultTaxonomies(siteId);
      taxonomies = await fetchTaxonomiesForSite(siteId);
    }

    return NextResponse.json({ data: taxonomies });
  } catch (err: any) {
    console.error('[TaxonomiesGET] Error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to load taxonomies from database' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireTaxonomyAuth(req);
    if (!auth.ok) return auth.response;

    const siteId = await resolveValidSiteId(req);
    const body = await req.json();
    const {
      type,
      taxonomyId,
      name,
      slug,
      description,
      hierarchical,
      isHierarchical,
      appliesTo = [],
      parentId,
      order,
    } = body || {};

    // Creating a term under a taxonomy
    if (type === 'term' || (taxonomyId && type !== 'taxonomy')) {
      if (!taxonomyId || !name || !String(name).trim()) {
        return NextResponse.json(
          { error: 'taxonomyId and name are required to create a term' },
          { status: 400 }
        );
      }

      const cleanSlug = slugify(slug || name);
      if (!cleanSlug) {
        return NextResponse.json({ error: 'A valid term slug is required' }, { status: 400 });
      }

      const parentTax = await prisma.taxonomy.findUnique({
        where: { id: taxonomyId },
        select: { id: true, isHierarchical: true },
      });
      if (!parentTax) {
        return NextResponse.json({ error: 'Parent taxonomy not found' }, { status: 404 });
      }

      const resolvedParentId =
        parentTax.isHierarchical && parentId && String(parentId).trim() ? String(parentId).trim() : null;

      if (resolvedParentId) {
        const parentTerm = await prisma.taxonomyTerm.findFirst({
          where: { id: resolvedParentId, taxonomyId },
          select: { id: true },
        });
        if (!parentTerm) {
          return NextResponse.json(
            { error: 'Selected parent term does not belong to this taxonomy' },
            { status: 400 }
          );
        }
      }

      const term = await prisma.taxonomyTerm.create({
        data: {
          taxonomyId,
          name: String(name).trim(),
          slug: cleanSlug,
          description: description ? String(description).trim() : null,
          parentId: resolvedParentId,
          order: typeof order === 'number' ? order : 0,
        },
        include: {
          parent: { select: { id: true, name: true, slug: true } },
          _count: { select: { entries: true } },
        },
      });

      return NextResponse.json({ success: true, term }, { status: 201 });
    }

    // Creating a taxonomy
    if (!name || !String(name).trim()) {
      return NextResponse.json({ error: 'Taxonomy name is required' }, { status: 400 });
    }

    const cleanSlug = slugify(slug || name);
    if (!cleanSlug) {
      return NextResponse.json({ error: 'A valid taxonomy slug is required' }, { status: 400 });
    }

    const resolvedHierarchical =
      typeof hierarchical === 'boolean'
        ? hierarchical
        : typeof isHierarchical === 'boolean'
        ? isHierarchical
        : false;

    const taxonomy = await prisma.taxonomy.create({
      data: {
        siteId,
        name: String(name).trim(),
        slug: cleanSlug,
        description: description ? String(description).trim() : null,
        isHierarchical: resolvedHierarchical,
        appliesTo: (Array.isArray(appliesTo) ? appliesTo : []) as Prisma.InputJsonValue,
      },
      include: {
        terms: {
          include: {
            parent: { select: { id: true, name: true, slug: true } },
            _count: { select: { entries: true } },
          },
        },
      },
    });

    return NextResponse.json({ success: true, taxonomy }, { status: 201 });
  } catch (err: any) {
    if (err?.code === 'P2002') {
      return NextResponse.json(
        { error: 'A taxonomy or term with this slug already exists' },
        { status: 409 }
      );
    }
    console.error('[TaxonomiesPOST] Error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to create taxonomy resource' },
      { status: 500 }
    );
  }
}

async function handleUpdate(req: NextRequest) {
  try {
    const auth = await requireTaxonomyAuth(req);
    if (!auth.ok) return auth.response;

    const body = await req.json();
    const {
      type,
      id,
      taxonomyId,
      termId,
      name,
      slug,
      description,
      hierarchical,
      isHierarchical,
      appliesTo,
      parentId,
      order,
    } = body || {};

    // Updating a term
    const targetTermId = termId || (type === 'term' ? id : null);
    if (targetTermId) {
      const existing = await prisma.taxonomyTerm.findUnique({
        where: { id: targetTermId },
        include: { taxonomy: { select: { id: true, isHierarchical: true } } },
      });
      if (!existing) {
        return NextResponse.json({ error: 'Term not found' }, { status: 404 });
      }

      if (parentId === targetTermId) {
        return NextResponse.json({ error: 'A term cannot be its own parent' }, { status: 400 });
      }

      const updateData: Prisma.TaxonomyTermUncheckedUpdateInput = {};
      if (name !== undefined) {
        const trimmed = String(name).trim();
        if (!trimmed) return NextResponse.json({ error: 'Term name cannot be empty' }, { status: 400 });
        updateData.name = trimmed;
      }
      if (slug !== undefined) {
        const cleanSlug = slugify(String(slug));
        if (!cleanSlug) return NextResponse.json({ error: 'Invalid term slug' }, { status: 400 });
        updateData.slug = cleanSlug;
      }
      if (description !== undefined) {
        updateData.description = description ? String(description).trim() : null;
      }
      if (order !== undefined && typeof order === 'number') {
        updateData.order = order;
      }
      if (parentId !== undefined) {
        if (!existing.taxonomy.isHierarchical || !parentId) {
          updateData.parentId = null;
        } else {
          const parentTerm = await prisma.taxonomyTerm.findFirst({
            where: { id: String(parentId), taxonomyId: existing.taxonomyId },
            select: { id: true },
          });
          if (!parentTerm) {
            return NextResponse.json(
              { error: 'Selected parent term does not belong to this taxonomy' },
              { status: 400 }
            );
          }
          updateData.parentId = parentTerm.id;
        }
      }

      const term = await prisma.taxonomyTerm.update({
        where: { id: targetTermId },
        data: updateData,
        include: {
          parent: { select: { id: true, name: true, slug: true } },
          _count: { select: { entries: true } },
        },
      });

      return NextResponse.json({ success: true, term });
    }

    // Updating a taxonomy
    const targetTaxId = taxonomyId || id;
    if (!targetTaxId) {
      return NextResponse.json(
        { error: 'taxonomyId (or termId) is required for update' },
        { status: 400 }
      );
    }

    const updateTaxData: Prisma.TaxonomyUpdateInput = {};
    if (name !== undefined) {
      const trimmed = String(name).trim();
      if (!trimmed) return NextResponse.json({ error: 'Taxonomy name cannot be empty' }, { status: 400 });
      updateTaxData.name = trimmed;
    }
    if (slug !== undefined) {
      const cleanSlug = slugify(String(slug));
      if (!cleanSlug) return NextResponse.json({ error: 'Invalid taxonomy slug' }, { status: 400 });
      updateTaxData.slug = cleanSlug;
    }
    if (description !== undefined) {
      updateTaxData.description = description ? String(description).trim() : null;
    }
    const resolvedHierarchical =
      typeof hierarchical === 'boolean'
        ? hierarchical
        : typeof isHierarchical === 'boolean'
        ? isHierarchical
        : undefined;
    if (resolvedHierarchical !== undefined) {
      updateTaxData.isHierarchical = resolvedHierarchical;
      if (!resolvedHierarchical) {
        // Flatten parent references if switching to non-hierarchical
        await prisma.taxonomyTerm.updateMany({
          where: { taxonomyId: targetTaxId, parentId: { not: null } },
          data: { parentId: null },
        });
      }
    }
    if (appliesTo !== undefined && Array.isArray(appliesTo)) {
      updateTaxData.appliesTo = appliesTo as Prisma.InputJsonValue;
    }

    const taxonomy = await prisma.taxonomy.update({
      where: { id: targetTaxId },
      data: updateTaxData,
      include: {
        terms: {
          orderBy: [{ order: 'asc' }, { name: 'asc' }],
          include: {
            parent: { select: { id: true, name: true, slug: true } },
            _count: { select: { entries: true } },
          },
        },
      },
    });

    return NextResponse.json({ success: true, taxonomy });
  } catch (err: any) {
    if (err?.code === 'P2002') {
      return NextResponse.json(
        { error: 'Another taxonomy or term already uses this slug' },
        { status: 409 }
      );
    }
    if (err?.code === 'P2025') {
      return NextResponse.json({ error: 'Taxonomy or term not found' }, { status: 404 });
    }
    console.error('[TaxonomiesPATCH] Error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to update taxonomy resource' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  return handleUpdate(req);
}

export async function PUT(req: NextRequest) {
  return handleUpdate(req);
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireTaxonomyAuth(req);
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(req.url);
    const termId = searchParams.get('termId');
    const taxonomyId = searchParams.get('taxonomyId') || searchParams.get('id');
    const type = searchParams.get('type') || (termId ? 'term' : 'taxonomy');

    if (type === 'term' || termId) {
      const targetTermId = termId || searchParams.get('id');
      if (!targetTermId) {
        return NextResponse.json({ error: 'Term id is required' }, { status: 400 });
      }

      await prisma.taxonomyTerm.delete({
        where: { id: targetTermId },
      });

      return NextResponse.json({ success: true, message: 'Term deleted successfully' });
    }

    if (!taxonomyId) {
      return NextResponse.json({ error: 'Taxonomy id is required' }, { status: 400 });
    }

    await prisma.taxonomy.delete({
      where: { id: taxonomyId },
    });

    return NextResponse.json({ success: true, message: 'Taxonomy deleted successfully' });
  } catch (err: any) {
    if (err?.code === 'P2025') {
      return NextResponse.json({ error: 'Taxonomy or term not found' }, { status: 404 });
    }
    console.error('[TaxonomiesDELETE] Error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to delete taxonomy resource' },
      { status: 500 }
    );
  }
}
