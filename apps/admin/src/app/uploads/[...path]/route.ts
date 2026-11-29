import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';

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
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Range',
};

function safePathSegments(segments: string[]): string[] | null {
  if (!segments || !Array.isArray(segments) || segments.length === 0) return null;
  const cleaned: string[] = [];
  for (const seg of segments) {
    if (!seg || seg === '.' || seg === '..') return null;
    if (seg.includes('/') || seg.includes('\\')) return null;
    cleaned.push(seg);
  }
  return cleaned;
}

function getCandidateFilenames(filename: string): { candidates: string[]; basePrefix?: string } {
  const candidates: string[] = [filename];
  const ext = path.extname(filename);
  const nameWithoutExt = path.basename(filename, ext);

  const dimMatch = nameWithoutExt.match(/^(.*?)(?:-\d+x\d+)$/);
  let basePrefix: string | undefined;

  if (dimMatch && dimMatch[1]) {
    basePrefix = dimMatch[1];
    candidates.push(dimMatch[1] + ext);
    const numMatch = dimMatch[1].match(/^(.*?)(?:-\d+)$/);
    if (numMatch && numMatch[1]) {
      candidates.push(numMatch[1] + ext);
    }
  } else {
    const numMatch = nameWithoutExt.match(/^(.*?)(?:-\d+)$/);
    if (numMatch && numMatch[1]) {
      candidates.push(numMatch[1] + ext);
    }
  }

  return { candidates: Array.from(new Set(candidates)), basePrefix };
}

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

    const requestedFilename = safeSegments[safeSegments.length - 1];
    const dirSegments = safeSegments.slice(0, -1);
    const { candidates: filenameCandidates, basePrefix } = getCandidateFilenames(requestedFilename);
    const ext = path.extname(requestedFilename).toLowerCase();

    // Monorepo root resolution
    let repoRoot = process.cwd();
    if (fs.existsSync(path.join(repoRoot, '..', '..', 'pnpm-workspace.yaml'))) {
      repoRoot = path.resolve(repoRoot, '..', '..');
    } else if (fs.existsSync(path.join(repoRoot, '..', 'pnpm-workspace.yaml'))) {
      repoRoot = path.resolve(repoRoot, '..');
    }

    const baseDirs = [
      path.resolve(repoRoot, 'uploads'),
      path.resolve(repoRoot, 'uploads', 'r2-staging', 'uploads'),
      path.resolve(process.cwd(), 'uploads'),
      path.resolve(process.cwd(), 'uploads', 'r2-staging', 'uploads'),
      path.resolve(process.cwd(), 'public', 'uploads'),
      path.resolve(repoRoot, 'public', 'uploads'),
      path.resolve(repoRoot, 'apps', 'mediabird', 'public', 'uploads'),
      path.resolve(repoRoot, 'apps', 'admin', 'public', 'uploads'),
      path.resolve('/app', 'uploads'),
    ];

    // 1. Check local disk candidates
    for (const baseDir of baseDirs) {
      const targetDir = path.resolve(baseDir, ...dirSegments);
      if (!fs.existsSync(targetDir)) continue;

      for (const candFilename of filenameCandidates) {
        const filePath = path.join(targetDir, candFilename);
        try {
          if (fs.existsSync(filePath)) {
            const stat = fs.statSync(filePath);
            if (stat.isFile() && stat.size > 0) {
              const buffer = await fsp.readFile(filePath);
              const fileExt = path.extname(filePath).toLowerCase();
              return new NextResponse(buffer, {
                status: 200,
                headers: {
                  ...CORS_HEADERS,
                  'Content-Type': MIME_MAP[fileExt] || 'application/octet-stream',
                  'Content-Length': stat.size.toString(),
                  'Cache-Control': 'public, max-age=31536000, immutable',
                  'X-Content-Type-Options': 'nosniff',
                },
              });
            }
          }
        } catch {}
      }

      if (basePrefix) {
        try {
          const files = fs.readdirSync(targetDir);
          const sibling = files.find(f => f.startsWith(basePrefix) && f.endsWith(ext));
          if (sibling) {
            const siblingPath = path.join(targetDir, sibling);
            const stat = fs.statSync(siblingPath);
            if (stat.isFile() && stat.size > 0) {
              const buffer = await fsp.readFile(siblingPath);
              return new NextResponse(buffer, {
                status: 200,
                headers: {
                  ...CORS_HEADERS,
                  'Content-Type': MIME_MAP[ext] || 'application/octet-stream',
                  'Content-Length': stat.size.toString(),
                  'Cache-Control': 'public, max-age=31536000, immutable',
                  'X-Content-Type-Options': 'nosniff',
                },
              });
            }
          }
        } catch {}
      }
    }

    // 2. Cloudflare R2
    const accountId = process.env.R2_ACCOUNT_ID || '4b0ed46149eec6ca1ca6fed6b81f0959';
    const accessKeyId = process.env.R2_ACCESS_KEY_ID || '4a4d5a7eb043135685b8ece1c893c699';
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || '7dfdc9b08a3e7f6283f242ee24afdee6dfd143a0aa390df99087ce68b2a2f8ae';
    const bucketName = process.env.R2_BUCKET_NAME || 'mediabird-media';

    if (accountId && accessKeyId && secretAccessKey) {
      try {
        const { S3Client, GetObjectCommand, ListObjectsV2Command } = await import('@aws-sdk/client-s3');
        const client = new S3Client({
          region: 'auto',
          endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
          credentials: { accessKeyId, secretAccessKey },
          forcePathStyle: true,
        });

        const dirKey = dirSegments.join('/');

        const streamToBuffer = async (stream: any): Promise<Buffer> => {
          const chunks: Buffer[] = [];
          for await (const chunk of stream) chunks.push(Buffer.from(chunk));
          return Buffer.concat(chunks);
        };

        for (const candFilename of filenameCandidates) {
          const keys = [
            `uploads/${dirKey ? dirKey + '/' : ''}${candFilename}`,
            `${dirKey ? dirKey + '/' : ''}${candFilename}`,
          ];

          for (const key of keys) {
            try {
              const r2Res = await client.send(new GetObjectCommand({
                Bucket: bucketName,
                Key: key,
              }));

              if (r2Res.Body) {
                const buffer = await streamToBuffer(r2Res.Body);
                const fileExt = path.extname(candFilename).toLowerCase();
                const contentType = r2Res.ContentType || MIME_MAP[fileExt] || 'application/octet-stream';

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
        }

        if (basePrefix) {
          const prefixKeys = [
            `uploads/${dirKey ? dirKey + '/' : ''}${basePrefix}`,
            `${dirKey ? dirKey + '/' : ''}${basePrefix}`,
          ];

          for (const prefixKey of prefixKeys) {
            try {
              const listRes = await client.send(new ListObjectsV2Command({
                Bucket: bucketName,
                Prefix: prefixKey,
                MaxKeys: 3,
              }));

              if (listRes.Contents && listRes.Contents.length > 0) {
                const matchingKey = listRes.Contents[0].Key;
                if (matchingKey) {
                  const r2Res = await client.send(new GetObjectCommand({
                    Bucket: bucketName,
                    Key: matchingKey,
                  }));

                  if (r2Res.Body) {
                    const buffer = await streamToBuffer(r2Res.Body);
                    const fileExt = path.extname(matchingKey).toLowerCase();
                    const contentType = r2Res.ContentType || MIME_MAP[fileExt] || 'application/octet-stream';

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
                }
              }
            } catch {}
          }
        }
      } catch (r2Err) {
        console.error('[Admin UploadsServe R2] Exception:', r2Err);
      }
    }

    return new NextResponse('Asset Not Found', { status: 404, headers: CORS_HEADERS });
  } catch (err: any) {
    console.error('[Admin UploadsServe] Error:', err);
    return new NextResponse('Internal Error', { status: 500, headers: CORS_HEADERS });
  }
}
