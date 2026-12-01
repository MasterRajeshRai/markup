import { prisma, EntryStatus, type Prisma } from '@headless/database';
import { NextRequest, NextResponse } from 'next/server';
import { guard, serverError } from '@/lib/security/guard';
import { resolveSiteContext } from '@/lib/site-context';
import { recordAuditLog } from '@/lib/audit';

export const dynamic = 'force-dynamic';

function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || `item_${Date.now()}`;
}

async function seedDefaultWorkflow(siteId: string) {
  const wf = await prisma.workflow.create({
    data: {
      siteId,
      name: 'Standard Editorial Workflow',
      slug: 'standard-editorial',
      description: 'Multi-tier editorial sign-off: Draft → In Review → Approved → Published',
      isDefault: true,
      states: {
        create: [
          { name: 'Draft', slug: 'draft', color: '#64748b', isInitial: true, isPublished: false, isArchived: false, order: 0 },
          { name: 'In Review', slug: 'in_review', color: '#f59e0b', isInitial: false, isPublished: false, isArchived: false, order: 1 },
          { name: 'Approved', slug: 'approved', color: '#3b82f6', isInitial: false, isPublished: false, isArchived: false, order: 2 },
          { name: 'Published', slug: 'published', color: '#10b981', isInitial: false, isPublished: true, isArchived: false, order: 3 },
        ],
      },
    },
    include: { states: { orderBy: { order: 'asc' } } },
  });

  const bySlug = new Map<string, string>(wf.states.map((s: any) => [s.slug, s.id]));
  const draftId = bySlug.get('draft');
  const reviewId = bySlug.get('in_review');
  const approvedId = bySlug.get('approved');
  const publishedId = bySlug.get('published');

  if (draftId && reviewId && approvedId && publishedId) {
    await prisma.workflowTransition.createMany({
      data: [
        {
          workflowId: wf.id,
          name: 'Submit for Review',
          fromStateId: draftId,
          toStateId: reviewId,
          requiredPermission: 'content.create',
          notifyRoles: ['editor', 'reviewer'],
        },
        {
          workflowId: wf.id,
          name: 'Approve Content',
          fromStateId: reviewId,
          toStateId: approvedId,
          requiredPermission: 'workflows.manage',
          notifyRoles: ['editor', 'admin'],
        },
        {
          workflowId: wf.id,
          name: 'Request Revision',
          fromStateId: reviewId,
          toStateId: draftId,
          requiredPermission: 'workflows.manage',
          notifyRoles: ['author'],
        },
        {
          workflowId: wf.id,
          name: 'Publish Story',
          fromStateId: approvedId,
          toStateId: publishedId,
          requiredPermission: 'content.publish',
          notifyRoles: ['editor', 'author'],
        },
      ],
    });
  }

  return prisma.workflow.findUnique({
    where: { id: wf.id },
    include: {
      states: { orderBy: { order: 'asc' } },
      transitions: { include: { fromState: true, toState: true } },
    },
  });
}

export async function GET(req: NextRequest) {
  const sec = await guard(req, { permission: 'workflows.read' });
  if (!sec.ok) return sec.response;

  try {
    const site = await resolveSiteContext(req);
    const { searchParams } = new URL(req.url);
    const targetSiteId = searchParams.get('siteId') || site?.id || 'site_default_01';
    const includeApprovals = searchParams.get('includeApprovals') === 'true';

    let workflows = await prisma.workflow.findMany({
      where: { siteId: targetSiteId },
      include: {
        states: { orderBy: { order: 'asc' } },
        transitions: {
          include: {
            fromState: true,
            toState: true,
          },
        },
      },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
    });

    if (workflows.length === 0) {
      const seeded = await seedDefaultWorkflow(targetSiteId);
      if (seeded) {
        workflows = [seeded];
      }
    }

    let pendingApprovals: any[] = [];
    if (includeApprovals) {
      pendingApprovals = await prisma.contentEntry.findMany({
        where: {
          siteId: targetSiteId,
          status: EntryStatus.IN_REVIEW,
        },
        include: {
          contentType: { select: { name: true, slug: true } },
          author: { select: { id: true, name: true, email: true } },
        },
        orderBy: { updatedAt: 'desc' },
      });
    }

    return NextResponse.json({
      workflows,
      ...(includeApprovals ? { pendingApprovals } : {}),
    });
  } catch (error) {
    return serverError(error, 'workflows.GET');
  }
}

export async function POST(req: NextRequest) {
  const sec = await guard(req, { permission: 'workflows.manage' });
  if (!sec.ok) return sec.response;

  try {
    const site = await resolveSiteContext(req);
    const body = await req.json();
    const { name, slug, description, siteId, contentTypeIds = [], isDefault = false } = body;

    if (!name || !String(name).trim()) {
      return NextResponse.json({ error: 'Workflow name is required' }, { status: 400 });
    }

    const targetSiteId = siteId || site?.id || 'site_default_01';
    const baseSlug = (slug || String(name)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const uniqueSlug = `${baseSlug || 'workflow'}-${Date.now().toString(36).slice(-4)}`;

    if (isDefault) {
      await prisma.workflow.updateMany({
        where: { siteId: targetSiteId },
        data: { isDefault: false },
      });
    }

    const created = await prisma.workflow.create({
      data: {
        siteId: targetSiteId,
        name: String(name).trim(),
        slug: uniqueSlug,
        description: description ? String(description).trim() : null,
        contentTypeIds: contentTypeIds as Prisma.InputJsonValue,
        isDefault: Boolean(isDefault),
        states: {
          create: [
            { name: 'Draft', slug: 'draft', color: '#64748b', isInitial: true, isPublished: false, isArchived: false, order: 0 },
            { name: 'In Review', slug: 'in_review', color: '#f59e0b', isInitial: false, isPublished: false, isArchived: false, order: 1 },
            { name: 'Approved', slug: 'approved', color: '#3b82f6', isInitial: false, isPublished: false, isArchived: false, order: 2 },
            { name: 'Published', slug: 'published', color: '#10b981', isInitial: false, isPublished: true, isArchived: false, order: 3 },
          ],
        },
      },
      include: { states: { orderBy: { order: 'asc' } } },
    });

    const bySlug = new Map<string, string>(created.states.map((s: any) => [s.slug, s.id]));
    await prisma.workflowTransition.createMany({
      data: [
        {
          workflowId: created.id,
          name: 'Submit for Review',
          fromStateId: bySlug.get('draft')!,
          toStateId: bySlug.get('in_review')!,
          requiredPermission: 'content.create',
          notifyRoles: ['editor', 'reviewer'],
        },
        {
          workflowId: created.id,
          name: 'Editorial Approval',
          fromStateId: bySlug.get('in_review')!,
          toStateId: bySlug.get('approved')!,
          requiredPermission: 'workflows.manage',
          notifyRoles: ['editor'],
        },
        {
          workflowId: created.id,
          name: 'Publish Story',
          fromStateId: bySlug.get('approved')!,
          toStateId: bySlug.get('published')!,
          requiredPermission: 'content.publish',
          notifyRoles: ['author', 'editor'],
        },
      ],
    });

    const workflow = await prisma.workflow.findUnique({
      where: { id: created.id },
      include: {
        states: { orderBy: { order: 'asc' } },
        transitions: { include: { fromState: true, toState: true } },
      },
    });

    await recordAuditLog({
      siteId: targetSiteId,
      actorId: sec.session?.user.id,
      action: 'workflow.create',
      entityType: 'Workflow',
      entityId: created.id,
      metadata: { name: created.name },
      req,
    });

    return NextResponse.json({ workflow }, { status: 201 });
  } catch (error) {
    return serverError(error, 'workflows.POST');
  }
}

async function handleUpdateWorkflow(req: NextRequest) {
  const sec = await guard(req, { permission: 'workflows.manage' });
  if (!sec.ok) return sec.response;

  try {
    const site = await resolveSiteContext(req);
    const body = await req.json();
    const { id, name, description, isDefault, states, transitions } = body;

    if (!id) {
      return NextResponse.json({ error: 'Workflow id is required' }, { status: 400 });
    }

    const existing = await prisma.workflow.findUnique({
      where: { id },
      include: { states: true, transitions: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
    }

    if (isDefault === true) {
      await prisma.workflow.updateMany({
        where: { siteId: existing.siteId, id: { not: id } },
        data: { isDefault: false },
      });
    }

    await prisma.workflow.update({
      where: { id },
      data: {
        ...(name !== undefined ? { name: String(name).trim() } : {}),
        ...(description !== undefined ? { description: description ? String(description).trim() : null } : {}),
        ...(isDefault !== undefined ? { isDefault: Boolean(isDefault) } : {}),
      },
    });

    // Replace states & transitions cleanly in a transaction if supplied
    if (Array.isArray(states)) {
      const slugToId = new Map<string, string>();
      const oldIdToSlug = new Map<string, string>();
      for (const s of existing.states) {
        oldIdToSlug.set(s.id, s.slug);
      }

      // Delete transitions first (FK references states), then states
      await prisma.workflowTransition.deleteMany({ where: { workflowId: id } });
      await prisma.workflowState.deleteMany({ where: { workflowId: id } });

      const seenSlugs = new Set<string>();
      for (let i = 0; i < states.length; i++) {
        const st = states[i];
        let stSlug = slugify(st.slug || st.name || `state_${i}`);
        if (seenSlugs.has(stSlug)) stSlug = `${stSlug}_${i}`;
        seenSlugs.add(stSlug);

        const createdState = await prisma.workflowState.create({
          data: {
            workflowId: id,
            name: String(st.name || `State ${i + 1}`).trim(),
            slug: stSlug,
            color: String(st.color || '#64748b'),
            isInitial: Boolean(st.isInitial),
            isPublished: Boolean(st.isPublished),
            isArchived: Boolean(st.isArchived),
            order: i,
          },
        });
        slugToId.set(stSlug, createdState.id);
        if (st.id) slugToId.set(st.id, createdState.id);
      }

      if (Array.isArray(transitions)) {
        for (const tr of transitions) {
          const fromKey = tr.fromStateSlug || oldIdToSlug.get(tr.fromStateId) || tr.fromStateId;
          const toKey = tr.toStateSlug || oldIdToSlug.get(tr.toStateId) || tr.toStateId;
          const fromId = slugToId.get(fromKey);
          const toId = slugToId.get(toKey);
          if (!fromId || !toId || fromId === toId) continue;

          await prisma.workflowTransition.create({
            data: {
              workflowId: id,
              name: String(tr.name || 'Transition').trim(),
              fromStateId: fromId,
              toStateId: toId,
              requiredPermission: tr.requiredPermission ? String(tr.requiredPermission).trim() : null,
              notifyRoles: Array.isArray(tr.notifyRoles) ? tr.notifyRoles : [],
            },
          });
        }
      }
    } else if (Array.isArray(transitions)) {
      await prisma.workflowTransition.deleteMany({ where: { workflowId: id } });
      for (const tr of transitions) {
        if (!tr.fromStateId || !tr.toStateId || tr.fromStateId === tr.toStateId) continue;
        await prisma.workflowTransition.create({
          data: {
            workflowId: id,
            name: String(tr.name || 'Transition').trim(),
            fromStateId: tr.fromStateId,
            toStateId: tr.toStateId,
            requiredPermission: tr.requiredPermission ? String(tr.requiredPermission).trim() : null,
            notifyRoles: Array.isArray(tr.notifyRoles) ? tr.notifyRoles : [],
          },
        });
      }
    }

    const updated = await prisma.workflow.findUnique({
      where: { id },
      include: {
        states: { orderBy: { order: 'asc' } },
        transitions: { include: { fromState: true, toState: true } },
      },
    });

    await recordAuditLog({
      siteId: site?.id || existing.siteId,
      actorId: sec.session?.user.id,
      action: 'workflow.update',
      entityType: 'Workflow',
      entityId: id,
      metadata: { name: updated?.name, isDefault: updated?.isDefault },
      req,
    });

    return NextResponse.json({ workflow: updated });
  } catch (error) {
    return serverError(error, 'workflows.UPDATE');
  }
}

export async function PUT(req: NextRequest) {
  return handleUpdateWorkflow(req);
}

export async function PATCH(req: NextRequest) {
  return handleUpdateWorkflow(req);
}

export async function DELETE(req: NextRequest) {
  const sec = await guard(req, { permission: 'workflows.manage' });
  if (!sec.ok) return sec.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Workflow id is required' }, { status: 400 });
    }

    const wf = await prisma.workflow.findUnique({ where: { id } });
    if (!wf) {
      return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
    }
    if (wf.isDefault) {
      return NextResponse.json({ error: 'Default workflow cannot be deleted' }, { status: 400 });
    }

    await prisma.workflow.delete({ where: { id } });

    await recordAuditLog({
      siteId: wf.siteId,
      actorId: sec.session?.user.id,
      action: 'workflow.delete',
      entityType: 'Workflow',
      entityId: id,
      metadata: { name: wf.name },
      req,
    });

    return NextResponse.json({ success: true, message: 'Workflow deleted successfully' });
  } catch (error) {
    return serverError(error, 'workflows.DELETE');
  }
}
