import { prisma } from '@headless/database';
import { recordAuditLog } from '@/lib/audit';
import { guard } from '@/lib/security/guard';
import { RATE_LIMITS } from '@/lib/security/rate-limit';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const VALID_MATCH_TYPES = new Set(['EXACT', 'PREFIX', 'REGEX']);
const VALID_STATUS_CODES = new Set([301, 302, 307, 308]);

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const sec = await guard(req, { public: true, rate: RATE_LIMITS.api });
  if (!sec.ok) return sec.response;

  try {
    const { id } = await params;
    const redirect = await prisma.redirect.findUnique({ where: { id } });
    if (!redirect) {
      return NextResponse.json({ error: 'Redirect rule not found' }, { status: 404 });
    }
    return NextResponse.json({ data: redirect });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch redirect' }, { status: 500 });
  }
}

/**
 * Public hit-counter endpoint invoked asynchronously by frontend middleware.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const sec = await guard(req, { public: true, rate: RATE_LIMITS.api });
  if (!sec.ok) return sec.response;

  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    if (body?.action && body.action !== 'hit') {
      return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
    }

    await prisma.redirect.update({
      where: { id },
      data: {
        hitCount: { increment: 1 },
        lastUsedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 200 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    // Allow public hit increment via PATCH { action: 'hit' } as well
    if (body?.action === 'hit') {
      const pubSec = await guard(req, { public: true, rate: RATE_LIMITS.api });
      if (!pubSec.ok) return pubSec.response;

      await prisma.redirect.update({
        where: { id },
        data: {
          hitCount: { increment: 1 },
          lastUsedAt: new Date(),
        },
      });
      return NextResponse.json({ success: true });
    }

    const sec = await guard(req, { permission: 'redirects.manage' });
    if (!sec.ok) return sec.response;

    const existing = await prisma.redirect.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Redirect not found' }, { status: 404 });
    }

    const nextSource = body.sourceUrl !== undefined ? String(body.sourceUrl).trim() : existing.sourceUrl;
    const nextDest =
      body.destinationUrl !== undefined ? String(body.destinationUrl).trim() : existing.destinationUrl;

    if (nextSource.toLowerCase() === nextDest.toLowerCase()) {
      return NextResponse.json(
        { error: 'Loop detected: Source URL cannot be identical to Destination URL.' },
        { status: 400 }
      );
    }

    const nextMatchType =
      body.matchType !== undefined && VALID_MATCH_TYPES.has(String(body.matchType).toUpperCase())
        ? String(body.matchType).toUpperCase()
        : existing.matchType;

    if (nextMatchType === 'REGEX') {
      try {
        new RegExp(nextSource);
      } catch {
        return NextResponse.json({ error: 'Invalid Regular Expression in sourceUrl.' }, { status: 400 });
      }
    }

    const parsedCode =
      body.statusCode !== undefined ? parseInt(String(body.statusCode), 10) : existing.statusCode;
    const nextStatusCode = VALID_STATUS_CODES.has(parsedCode) ? parsedCode : existing.statusCode;

    const updated = await prisma.redirect.update({
      where: { id },
      data: {
        sourceUrl: nextSource,
        destinationUrl: nextDest,
        statusCode: nextStatusCode,
        matchType: nextMatchType,
        preserveQuery:
          body.preserveQuery !== undefined ? Boolean(body.preserveQuery) : existing.preserveQuery,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : existing.isActive,
        notes: body.notes !== undefined ? (body.notes ? String(body.notes).trim() : null) : existing.notes,
      },
    });

    await recordAuditLog({
      actorId: sec.session?.user?.id,
      action: 'redirect.update',
      entityType: 'Redirect',
      entityId: id,
      metadata: {
        sourceUrl: updated.sourceUrl,
        destinationUrl: updated.destinationUrl,
        statusCode: updated.statusCode,
        matchType: updated.matchType,
        isActive: updated.isActive,
      },
      req,
    }).catch(() => {});

    return NextResponse.json({ success: true, redirect: updated });
  } catch (err: any) {
    if (err?.code === 'P2002') {
      return NextResponse.json(
        { error: 'Another redirect rule already uses this source URL.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: err.message || 'Failed to update redirect' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const sec = await guard(req, { permission: 'redirects.manage' });
  if (!sec.ok) return sec.response;

  try {
    const { id } = await params;
    await prisma.redirect.delete({ where: { id } });

    await recordAuditLog({
      actorId: sec.session?.user?.id,
      action: 'redirect.delete',
      entityType: 'Redirect',
      entityId: id,
      req,
    }).catch(() => {});

    return NextResponse.json({ success: true, message: 'Redirect rule deleted' });
  } catch (err: any) {
    if (err?.code === 'P2025') {
      return NextResponse.json({ error: 'Redirect rule not found' }, { status: 404 });
    }
    return NextResponse.json({ error: err.message || 'Failed to delete redirect' }, { status: 500 });
  }
}
