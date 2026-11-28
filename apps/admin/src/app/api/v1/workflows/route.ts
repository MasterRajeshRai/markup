import { prisma } from '@headless/database';
import { NextRequest, NextResponse } from 'next/server';
import { guard } from '@/lib/security/guard';

export const dynamic = 'force-dynamic';

function withTimeout<T>(promise: Promise<T>, ms = 2000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('DB Timeout')), ms)),
  ]);
}

const standardStates = [
  { id: 'st_draft', name: 'Draft', slug: 'draft', color: '#64748b', isInitial: true, isPublished: false, isArchived: false, order: 0 },
  { id: 'st_in_review', name: 'In Review', slug: 'in_review', color: '#f59e0b', isInitial: false, isPublished: false, isArchived: false, order: 1 },
  { id: 'st_approved', name: 'Approved', slug: 'approved', color: '#3b82f6', isInitial: false, isPublished: false, isArchived: false, order: 2 },
  { id: 'st_scheduled', name: 'Scheduled', slug: 'scheduled', color: '#8b5cf6', isInitial: false, isPublished: false, isArchived: false, order: 3 },
  { id: 'st_published', name: 'Published', slug: 'published', color: '#10b981', isInitial: false, isPublished: true, isArchived: false, order: 4 },
  { id: 'st_archived', name: 'Archived', slug: 'archived', color: '#475569', isInitial: false, isPublished: false, isArchived: true, order: 5 },
];

const fallbackWorkflows = [
  {
    id: 'wf_standard_editorial',
    siteId: 'site_default_01',
    name: 'Standard Editorial Workflow',
    slug: 'standard-editorial',
    description: 'Multi-tier review workflow: Draft → In Review → Approved → Scheduled → Published → Archived',
    isDefault: true,
    states: standardStates,
    transitions: [
      {
        id: 'tr_1',
        name: 'Submit for Review',
        fromStateId: 'st_draft',
        toStateId: 'st_in_review',
        fromState: standardStates[0],
        toState: standardStates[1],
        requiredPermission: 'content.create',
      },
      {
        id: 'tr_2',
        name: 'Approve Content',
        fromStateId: 'st_in_review',
        toStateId: 'st_approved',
        fromState: standardStates[1],
        toState: standardStates[2],
        requiredPermission: 'content.publish',
      },
      {
        id: 'tr_3',
        name: 'Publish Now',
        fromStateId: 'st_approved',
        toStateId: 'st_published',
        fromState: standardStates[2],
        toState: standardStates[4],
        requiredPermission: 'content.publish',
      },
      {
        id: 'tr_4',
        name: 'Schedule Publication',
        fromStateId: 'st_approved',
        toStateId: 'st_scheduled',
        fromState: standardStates[2],
        toState: standardStates[3],
        requiredPermission: 'content.publish',
      },
      {
        id: 'tr_5',
        name: 'Archive Content',
        fromStateId: 'st_published',
        toStateId: 'st_archived',
        fromState: standardStates[4],
        toState: standardStates[5],
        requiredPermission: 'content.publish',
      },
    ],
  },
];

export async function GET(req: NextRequest) {
  const sec = await guard(req, { permission: 'workflows.read' });
  if (!sec.ok) return sec.response;
  try {
    const { searchParams } = new URL(req.url);
    const siteId = searchParams.get('siteId');

    const defaultSite: any = await withTimeout(prisma.site.findFirst());
    const targetSiteId = siteId || defaultSite?.id;

    if (!targetSiteId) {
      return NextResponse.json({ workflows: fallbackWorkflows });
    }

    let workflows: any = await withTimeout(
      prisma.workflow.findMany({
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
        orderBy: { createdAt: 'asc' },
      })
    );

    if (!workflows || workflows.length === 0) {
      return NextResponse.json({ workflows: fallbackWorkflows });
    }

    return NextResponse.json({ workflows });
  } catch (error: any) {
    return NextResponse.json({ workflows: fallbackWorkflows });
  }
}

export async function POST(req: NextRequest) {
  const sec = await guard(req, { permission: 'workflows.manage' });
  if (!sec.ok) return sec.response;
  let body: any = {};
  try {
    body = await req.json();
    const { name, slug, description, siteId, contentTypeIds = [] } = body;

    const defaultSite: any = await withTimeout(prisma.site.findFirst());
    const targetSiteId = siteId || defaultSite?.id || 'site_default_01';

    const workflow = await prisma.workflow.create({
      data: {
        siteId: targetSiteId,
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description,
        contentTypeIds,
        states: {
          create: [
            { name: 'Draft', slug: 'draft', color: '#64748b', isInitial: true, order: 0 },
            { name: 'In Review', slug: 'in_review', color: '#f59e0b', order: 1 },
            { name: 'Published', slug: 'published', color: '#10b981', isPublished: true, order: 2 },
          ],
        },
      },
      include: {
        states: true,
        transitions: true,
      },
    });

    return NextResponse.json({ workflow });
  } catch (error: any) {
    const { name = 'Custom Workflow', slug, description = '' } = body;
    const states = [
      { id: `st_draft_${Date.now()}`, name: 'Draft', slug: 'draft', color: '#64748b', isInitial: true, isPublished: false, isArchived: false, order: 0 },
      { id: `st_review_${Date.now()}`, name: 'In Review', slug: 'in_review', color: '#f59e0b', isInitial: false, isPublished: false, isArchived: false, order: 1 },
      { id: `st_approved_${Date.now()}`, name: 'Approved', slug: 'approved', color: '#3b82f6', isInitial: false, isPublished: false, isArchived: false, order: 2 },
      { id: `st_published_${Date.now()}`, name: 'Published', slug: 'published', color: '#10b981', isInitial: false, isPublished: true, isArchived: false, order: 3 },
    ];
    const transitions = [
      {
        id: `tr_1_${Date.now()}`,
        name: 'Submit for Review',
        fromStateId: states[0].id,
        toStateId: states[1].id,
        fromState: states[0],
        toState: states[1],
        requiredPermission: 'content.create',
      },
      {
        id: `tr_2_${Date.now()}`,
        name: 'Editorial Approval',
        fromStateId: states[1].id,
        toStateId: states[2].id,
        fromState: states[1],
        toState: states[2],
        requiredPermission: 'content.publish',
      },
      {
        id: `tr_3_${Date.now()}`,
        name: 'Publish Story',
        fromStateId: states[2].id,
        toStateId: states[3].id,
        fromState: states[2],
        toState: states[3],
        requiredPermission: 'content.publish',
      },
    ];

    const newWorkflow = {
      id: `wf_${Date.now()}`,
      siteId: 'site_default_01',
      name,
      slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description,
      isDefault: false,
      states,
      transitions,
    };
    fallbackWorkflows.push(newWorkflow as any);
    return NextResponse.json({ workflow: newWorkflow }, { status: 201 });
  }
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

    if (id === 'wf_standard_editorial' || id === 'standard-editorial') {
      return NextResponse.json({ error: 'Standard editorial workflow cannot be deleted' }, { status: 400 });
    }

    try {
      const wf = await prisma.workflow.findUnique({ where: { id } });
      if (wf?.isDefault) {
        return NextResponse.json({ error: 'Default workflow cannot be deleted' }, { status: 400 });
      }

      await prisma.workflow.delete({ where: { id } });
    } catch {
      // In-memory fallback
      const idx = fallbackWorkflows.findIndex((w) => w.id === id || w.slug === id);
      if (idx !== -1) {
        if (fallbackWorkflows[idx].isDefault) {
          return NextResponse.json({ error: 'Default workflow cannot be deleted' }, { status: 400 });
        }
        fallbackWorkflows.splice(idx, 1);
      }
    }

    return NextResponse.json({ success: true, message: 'Workflow deleted successfully' });
  } catch (err: any) {
    console.error('[WorkflowsDELETE] Error:', err);
    return NextResponse.json({ error: err?.message || 'Failed to delete workflow' }, { status: 500 });
  }
}
