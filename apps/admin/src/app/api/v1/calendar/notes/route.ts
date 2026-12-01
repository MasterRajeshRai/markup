import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@headless/database';
import { guard, serverError } from '@/lib/security/guard';
import { resolveSiteContext } from '@/lib/site-context';
import { recordAuditLog } from '@/lib/audit';

export const dynamic = 'force-dynamic';

const VALID_CATEGORIES = ['NOTE', 'DEADLINE', 'CAMPAIGN', 'MEETING', 'REMINDER'] as const;
const VALID_PRIORITIES = ['LOW', 'NORMAL', 'HIGH', 'URGENT'] as const;
const VALID_COLORS = ['blue', 'amber', 'emerald', 'rose', 'violet', 'slate'] as const;

export async function GET(req: NextRequest) {
  const g = await guard(req);
  if (!g.ok) return g.response;

  try {
    const site = await resolveSiteContext(req);
    const siteId = site?.id || 'site_default_01';
    const { searchParams } = new URL(req.url);

    const month = searchParams.get('month'); // YYYY-MM
    const from = searchParams.get('from');
    const to = searchParams.get('to');
    const category = searchParams.get('category');
    const priority = searchParams.get('priority');
    const completed = searchParams.get('completed');

    const where: Record<string, unknown> = { siteId };

    if (month && /^\d{4}-\d{2}$/.test(month)) {
      where.date = { startsWith: month };
    } else if (from || to) {
      where.date = {
        ...(from ? { gte: from } : {}),
        ...(to ? { lte: to } : {}),
      };
    }

    if (category && category !== 'ALL') {
      where.category = category.toUpperCase();
    }
    if (priority && priority !== 'ALL') {
      where.priority = priority.toUpperCase();
    }
    if (completed === 'true' || completed === 'false') {
      where.isCompleted = completed === 'true';
    }

    const notes = await prisma.editorialNote.findMany({
      where,
      orderBy: [{ date: 'asc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({
      success: true,
      data: notes,
      total: notes.length,
    });
  } catch (err) {
    return serverError(err, 'calendar.notes.GET');
  }
}

export async function POST(req: NextRequest) {
  const g = await guard(req, {
    anyPermission: ['calendar.manage', 'content.create', 'content.update'],
  });
  if (!g.ok) return g.response;

  try {
    const site = await resolveSiteContext(req);
    const siteId = site?.id || 'site_default_01';
    const body = await req.json();

    const title = String(body.title || '').trim();
    const date = String(body.date || '').trim();

    if (!title) {
      return NextResponse.json({ error: 'Note title is required' }, { status: 400 });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: 'Valid date in YYYY-MM-DD format is required' }, { status: 400 });
    }

    const category = VALID_CATEGORIES.includes(body.category) ? body.category : 'NOTE';
    const priority = VALID_PRIORITIES.includes(body.priority) ? body.priority : 'NORMAL';
    const color = VALID_COLORS.includes(body.color) ? body.color : 'blue';

    const created = await prisma.editorialNote.create({
      data: {
        siteId,
        date,
        title,
        body: body.body ? String(body.body).trim() : null,
        category,
        color,
        priority,
        entryId: body.entryId ? String(body.entryId) : null,
        authorId: g.session?.user.id || null,
        authorName: g.session?.user.name || 'Editorial Team',
        isCompleted: Boolean(body.isCompleted),
      },
    });

    await recordAuditLog({
      siteId,
      actorId: g.session?.user.id,
      action: 'calendar.note.create',
      entityType: 'EditorialNote',
      entityId: created.id,
      metadata: { date: created.date, title: created.title, category: created.category },
      req,
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err) {
    return serverError(err, 'calendar.notes.POST');
  }
}

export async function PATCH(req: NextRequest) {
  const g = await guard(req, {
    anyPermission: ['calendar.manage', 'content.update'],
  });
  if (!g.ok) return g.response;

  try {
    const site = await resolveSiteContext(req);
    const siteId = site?.id || 'site_default_01';
    const body = await req.json();
    const id = String(body.id || '').trim();

    if (!id) {
      return NextResponse.json({ error: 'Note id is required' }, { status: 400 });
    }

    const existing = await prisma.editorialNote.findFirst({
      where: { id, siteId },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Editorial note not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};
    if (body.title !== undefined) {
      const t = String(body.title).trim();
      if (!t) return NextResponse.json({ error: 'Title cannot be empty' }, { status: 400 });
      updateData.title = t;
    }
    if (body.body !== undefined) {
      updateData.body = body.body ? String(body.body).trim() : null;
    }
    if (body.date !== undefined) {
      const d = String(body.date).trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) {
        return NextResponse.json({ error: 'Invalid date format (YYYY-MM-DD)' }, { status: 400 });
      }
      updateData.date = d;
    }
    if (body.category !== undefined && VALID_CATEGORIES.includes(body.category)) {
      updateData.category = body.category;
    }
    if (body.priority !== undefined && VALID_PRIORITIES.includes(body.priority)) {
      updateData.priority = body.priority;
    }
    if (body.color !== undefined && VALID_COLORS.includes(body.color)) {
      updateData.color = body.color;
    }
    if (body.entryId !== undefined) {
      updateData.entryId = body.entryId ? String(body.entryId) : null;
    }
    if (body.isCompleted !== undefined) {
      updateData.isCompleted = Boolean(body.isCompleted);
    }

    const updated = await prisma.editorialNote.update({
      where: { id },
      data: updateData,
    });

    await recordAuditLog({
      siteId,
      actorId: g.session?.user.id,
      action: 'calendar.note.update',
      entityType: 'EditorialNote',
      entityId: updated.id,
      metadata: { date: updated.date, isCompleted: updated.isCompleted },
      req,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    return serverError(err, 'calendar.notes.PATCH');
  }
}

export async function DELETE(req: NextRequest) {
  const g = await guard(req, {
    anyPermission: ['calendar.manage', 'content.delete', 'content.update'],
  });
  if (!g.ok) return g.response;

  try {
    const site = await resolveSiteContext(req);
    const siteId = site?.id || 'site_default_01';
    const { searchParams } = new URL(req.url);
    let id = searchParams.get('id') || '';

    if (!id) {
      try {
        const body = await req.json();
        id = String(body.id || '');
      } catch {
        // no body
      }
    }

    if (!id) {
      return NextResponse.json({ error: 'Note id is required' }, { status: 400 });
    }

    const existing = await prisma.editorialNote.findFirst({
      where: { id, siteId },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Editorial note not found' }, { status: 404 });
    }

    await prisma.editorialNote.delete({ where: { id } });

    await recordAuditLog({
      siteId,
      actorId: g.session?.user.id,
      action: 'calendar.note.delete',
      entityType: 'EditorialNote',
      entityId: id,
      req,
    });

    return NextResponse.json({ success: true, deletedId: id });
  } catch (err) {
    return serverError(err, 'calendar.notes.DELETE');
  }
}
