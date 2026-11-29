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
      path.resolve(repoRoot, 'uploads', 'r2-staging', 'uploads', relPath),
      path.resolve(process.cwd(), 'uploads', 'r2-staging', 'uploads', relPath),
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

    // Attempt streaming from Cloudflare R2 if configured
    const accountId = process.env.R2_ACCOUNT_ID || '4b0ed46149eec6ca1ca6fed6b81f0959';
    const accessKeyId = process.env.R2_ACCESS_KEY_ID || '4a4d5a7eb043135685b8ece1c893c699';
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || '7dfdc9b08a3e7f6283f242ee24afdee6dfd143a0aa390df99087ce68b2a2f8ae';
    const bucketName = process.env.R2_BUCKET_NAME || 'mediabird-media';

    if (accountId && accessKeyId && secretAccessKey) {
      try {
        const { S3Client, GetObjectCommand } = await import('@aws-sdk/client-s3');
        const client = new S3Client({
          region: 'auto',
          endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
          credentials: { accessKeyId, secretAccessKey },
        });

        const candidateKeys = [
          `uploads/${safeSegments.join('/')}`,
          safeSegments.join('/'),
        ];

        for (const key of candidateKeys) {
          try {
            const r2Res = await client.send(new GetObjectCommand({
              Bucket: bucketName,
              Key: key,
            }));

            if (r2Res.Body) {
              const streamToBuffer = async (stream: any): Promise<Buffer> => {
                const chunks: Buffer[] = [];
                for await (const chunk of stream) chunks.push(Buffer.from(chunk));
                return Buffer.concat(chunks);
              };

              const buffer = await streamToBuffer(r2Res.Body);
              const ext = path.extname(safeSegments[safeSegments.length - 1] || '').toLowerCase();
              const contentType = r2Res.ContentType || MIME_MAP[ext] || 'application/octet-stream';

              return new NextResponse(buffer, {
                status: 200,
                headers: {
                  ...CORS_HEADERS,
                  'Content-Type': contentType,
                  'Content-Length': buffer.length.toString(),
                  'Cache-Control': 'public, max-age=31536000, immutable',
                  'X-Content-Type-Options': 'nosniff',
                },
              });
            }
          } catch {}
        }
      } catch {}
    }

    return new NextResponse('Asset Not Found', { status: 404, headers: CORS_HEADERS });
  } catch (err: any) {
    console.error('[UploadsServe] Error:', err);
    return new NextResponse('Internal Error', { status: 500, headers: CORS_HEADERS });
  }
}
