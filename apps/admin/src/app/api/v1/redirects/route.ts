import { prisma } from '@headless/database';
import { validateRedirect } from '@headless/core';
import { resolveSiteContext } from '@/lib/site-context';
import { recordAuditLog } from '@/lib/audit';
import { guard } from '@/lib/security/guard';
import { RATE_LIMITS } from '@/lib/security/rate-limit';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const VALID_MATCH_TYPES = new Set(['EXACT', 'PREFIX', 'REGEX']);
const VALID_STATUS_CODES = new Set([301, 302, 307, 308]);

function withTimeout<T>(promise: Promise<T>, ms = 5000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('DB Timeout')), ms)),
  ]);
}

function normalizeMatchType(val: any): 'EXACT' | 'PREFIX' | 'REGEX' {
  const upper = String(val || 'EXACT').toUpperCase();
  return VALID_MATCH_TYPES.has(upper) ? (upper as 'EXACT' | 'PREFIX' | 'REGEX') : 'EXACT';
}

function normalizeStatusCode(val: any): number {
  const num = parseInt(String(val ?? 301), 10);
  return VALID_STATUS_CODES.has(num) ? num : 301;
}

export async function GET(req: NextRequest) {
  const sec = await guard(req, { public: true, rate: RATE_LIMITS.api });
  if (!sec.ok) return sec.response;

  try {
    const site = await resolveSiteContext(req).catch(() => null);
    const activeOnly = req.nextUrl.searchParams.get('activeOnly') === 'true';

    const where: Record<string, any> = {};
    if (site?.id) where.siteId = site.id;
    if (activeOnly) where.isActive = true;

    const redirects = await withTimeout(
      prisma.redirect.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: {
          creator: { select: { id: true, name: true, email: true } },
        },
      }),
      5000
    );

    return NextResponse.json({ data: redirects });
  } catch (err: any) {
    console.error('[RedirectsGET] Error:', err?.message || err);
    return NextResponse.json({ data: [] });
  }
}

export async function POST(req: NextRequest) {
  const sec = await guard(req, { permission: 'redirects.manage' });
  if (!sec.ok) return sec.response;

  try {
    const site = await resolveSiteContext(req).catch(() => null);
    const siteId = site?.id || 'site_default_01';
    const actorId = sec.session?.user?.id;
    const body = await req.json();

    // Fetch existing redirects for loop & chain detection
    const existing: any[] = await withTimeout(
      prisma.redirect.findMany({
        where: { siteId },
        select: { sourceUrl: true, destinationUrl: true, isActive: true },
      }),
      5000
    );

    // Bulk CSV import
    if (Array.isArray(body.bulk)) {
      let importedCount = 0;
      let skippedCount = 0;
      const errors: string[] = [];
      const warnings: string[] = [];

      const existingSources = new Set(existing.map((e) => e.sourceUrl.toLowerCase()));

      for (let i = 0; i < body.bulk.length; i++) {
        const row = body.bulk[i];
        const sourceUrl = String(row?.sourceUrl || '').trim();
        const destinationUrl = String(row?.destinationUrl || '').trim();
        const statusCode = normalizeStatusCode(row?.statusCode);
        const matchType = normalizeMatchType(row?.matchType);
        const preserveQuery = row?.preserveQuery !== undefined ? Boolean(row.preserveQuery) : true;
        const isActive = row?.isActive !== undefined ? Boolean(row.isActive) : true;
        const notes = row?.notes ? String(row.notes).trim() : null;

        if (!sourceUrl || !destinationUrl) {
          skippedCount++;
          errors.push(`Row ${i + 1}: Missing sourceUrl or destinationUrl`);
          continue;
        }

        if (sourceUrl.toLowerCase() === destinationUrl.toLowerCase()) {
          skippedCount++;
          errors.push(`Row ${i + 1}: Self-loop detected (${sourceUrl} -> ${destinationUrl})`);
          continue;
        }

        if (matchType === 'REGEX') {
          try {
            new RegExp(sourceUrl);
          } catch {
            skippedCount++;
            errors.push(`Row ${i + 1}: Invalid RegExp "${sourceUrl}"`);
            continue;
          }
        }

        if (existingSources.has(destinationUrl.toLowerCase())) {
          warnings.push(`Row ${i + 1}: Destination "${destinationUrl}" is also a redirect source (potential chain).`);
        }

        try {
          await prisma.redirect.upsert({
            where: {
              siteId_sourceUrl: { siteId, sourceUrl },
            },
            create: {
              siteId,
              sourceUrl,
              destinationUrl,
              statusCode,
              matchType,
              preserveQuery,
              isActive,
              notes,
              createdById: actorId,
            },
            update: {
              destinationUrl,
              statusCode,
              matchType,
              preserveQuery,
              isActive,
              notes,
            },
          });
          existingSources.add(sourceUrl.toLowerCase());
          importedCount++;
        } catch (rowErr: any) {
          skippedCount++;
          errors.push(`Row ${i + 1} (${sourceUrl}): ${rowErr?.message || 'DB error'}`);
        }
      }

      return NextResponse.json(
        { success: true, importedCount, skippedCount, warnings, errors },
        { status: 201 }
      );
    }

    // Single redirect creation
    const sourceUrl = String(body.sourceUrl || '').trim();
    const destinationUrl = String(body.destinationUrl || '').trim();
    const statusCode = normalizeStatusCode(body.statusCode);
    const matchType = normalizeMatchType(body.matchType);
    const preserveQuery = body.preserveQuery !== undefined ? Boolean(body.preserveQuery) : true;
    const isActive = body.isActive !== undefined ? Boolean(body.isActive) : true;
    const notes = body.notes ? String(body.notes).trim() : null;

    if (!sourceUrl || !destinationUrl) {
      return NextResponse.json({ error: 'sourceUrl and destinationUrl are required' }, { status: 400 });
    }

    if (sourceUrl.toLowerCase() === destinationUrl.toLowerCase()) {
      return NextResponse.json(
        { error: 'Loop detected: Source URL cannot be identical to Destination URL.' },
        { status: 400 }
      );
    }

    if (matchType === 'REGEX') {
      try {
        new RegExp(sourceUrl);
      } catch {
        return NextResponse.json({ error: 'Invalid Regular Expression in sourceUrl.' }, { status: 400 });
      }
    }

    const activeExisting = existing.filter((e) => e.isActive);
    if (matchType === 'EXACT') {
      const validation = validateRedirect(sourceUrl, destinationUrl, activeExisting);
      if (!validation.valid) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }
    }

    const chainTarget = activeExisting.find(
      (e) => e.sourceUrl.toLowerCase() === destinationUrl.toLowerCase()
    );
    const warning = chainTarget
      ? `Redirect chain detected: "${destinationUrl}" already redirects to "${chainTarget.destinationUrl}".`
      : undefined;

    const redirect: any = await withTimeout(
      prisma.redirect.create({
        data: {
          siteId,
          sourceUrl,
          destinationUrl,
          statusCode,
          matchType,
          preserveQuery,
          isActive,
          notes,
          createdById: actorId,
        },
      }),
      5000
    );

    await recordAuditLog({
      actorId,
      action: 'redirect.create',
      entityType: 'Redirect',
      entityId: redirect.id,
      metadata: { sourceUrl, destinationUrl, statusCode, matchType, preserveQuery, isActive },
      req,
    }).catch(() => {});

    return NextResponse.json({ success: true, redirect, warning }, { status: 201 });
  } catch (err: any) {
    if (err?.code === 'P2002') {
      return NextResponse.json(
        { error: 'A redirect rule for this source URL already exists.' },
        { status: 409 }
      );
    }
    console.error('[RedirectsPOST] Error:', err?.message || err);
    return NextResponse.json({ error: err?.message || 'Failed to create redirect' }, { status: 500 });
  }
}
