import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { safePathSegments } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

const MIME_MAP: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.avif': 'image/avif',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Range',
};

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: pathSegments } = await params;
    const safeSegments = safePathSegments(pathSegments);
    if (!safeSegments) {
      return new NextResponse('Invalid or forbidden path', { status: 400, headers: CORS_HEADERS });
    }

    const relPath = safeSegments.join(path.sep);

    // Monorepo root resolution
    let repoRoot = process.cwd();
    if (fs.existsSync(path.join(repoRoot, '..', '..', 'pnpm-workspace.yaml'))) {
      repoRoot = path.resolve(repoRoot, '..', '..');
    } else if (fs.existsSync(path.join(repoRoot, '..', 'pnpm-workspace.yaml'))) {
      repoRoot = path.resolve(repoRoot, '..');
    }

    // Candidate locations across Docker mounts and monorepo workspaces
    const candidates = [
      path.resolve(process.cwd(), 'uploads', relPath),
      path.resolve(repoRoot, 'uploads', relPath),
      path.resolve(process.cwd(), 'public', 'uploads', relPath),
      path.resolve(repoRoot, 'apps', 'admin', 'public', 'uploads', relPath),
      path.resolve(repoRoot, 'apps', 'mediabird', 'public', 'uploads', relPath),
      path.resolve(repoRoot, 'public', 'uploads', relPath),
      path.resolve('/app', 'uploads', relPath),
    ];

    for (const candidate of candidates) {
      try {
        if (fs.existsSync(candidate)) {
          const stat = fs.statSync(candidate);
          if (stat.isFile() && stat.size > 0) {
            const buffer = await fsp.readFile(candidate);
            const ext = path.extname(candidate).toLowerCase();
            const contentType = MIME_MAP[ext] || 'application/octet-stream';

            return new NextResponse(buffer, {
              status: 200,
              headers: {
                ...CORS_HEADERS,
                'Content-Type': contentType,
                'Content-Length': stat.size.toString(),
                'Cache-Control': 'public, max-age=31536000, immutable',
                'X-Content-Type-Options': 'nosniff',
              },
            });
          }
        }
      } catch {
        // Continue checking candidates
      }
    }

    // If not on local disk, check if Cloudflare R2 CDN custom domain is active and redirect
    const r2PublicUrl = (process.env.R2_PUBLIC_URL || '').replace(/\/+$/, '');
    if (r2PublicUrl && !r2PublicUrl.includes('localhost')) {
      const r2Target = `${r2PublicUrl}/uploads/${safeSegments.join('/')}`;
      return NextResponse.redirect(r2Target, { status: 307, headers: CORS_HEADERS });
    }

    return new NextResponse('Asset Not Found', { status: 404, headers: CORS_HEADERS });
  } catch (err: any) {
    console.error('[UploadsServe] Error:', err);
    return new NextResponse('Internal Error', { status: 500, headers: CORS_HEADERS });
  }
}
