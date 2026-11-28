import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion/store';
import { tryOnEngine } from '@/lib/fashion/try-on-engine';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { dataUrl, filename, mimeType, size, userId, guestSessionId, consentConfirmed } = body;

    if (!consentConfirmed) {
      return NextResponse.json(
        { error: 'User consent is required before processing personal photographs.' },
        { status: 400 }
      );
    }

    if (!dataUrl || typeof dataUrl !== 'string') {
      return NextResponse.json({ error: 'Photo data URL is required.' }, { status: 400 });
    }

    const detectedMime = mimeType || dataUrl.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,/)?.[1] || 'image/jpeg';
    const approxSize = size || Math.round((dataUrl.length * 3) / 4);

    const validation = tryOnEngine.validateUpload({
      mimeType: detectedMime,
      size: approxSize,
    });

    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    // Strip EXIF metadata
    const sanitizedDataUrl = tryOnEngine.stripExifMetadata(dataUrl);

    // Save upload
    const upload = fashionStore.createUpload({
      userId,
      guestSessionId,
      storagePath: `uploads/fashion/${Date.now()}_${filename || 'user_photo.jpg'}`,
      dataUrl: sanitizedDataUrl,
      signedUrl: sanitizedDataUrl, // In standalone mode, sanitized dataUrl serves as secure preview
      fileSize: approxSize,
      mimeType: detectedMime,
      width: 1024,
      height: 1536,
    });

    return NextResponse.json({
      success: true,
      data: {
        id: upload.id,
        signedUrl: upload.signedUrl,
        mimeType: upload.mimeType,
        fileSize: upload.fileSize,
        createdAt: upload.createdAt,
      },
    });
  } catch (err: any) {
    console.error('[API Fashion Upload] Error:', err);
    return NextResponse.json({ error: err.message || 'Upload processing failed.' }, { status: 500 });
  }
}
