import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion/store';
import { tryOnEngine } from '@/lib/fashion/try-on-engine';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { uploadId, productId, provider, userId, guestSessionId, consentConfirmed, photoPreview, dataUrl, resultImageUrl } = body;

    if (!productId) {
      return NextResponse.json(
        { error: 'productId is required to initiate Virtual Try-On.' },
        { status: 400 }
      );
    }

    const job = await tryOnEngine.queueTryOn({
      uploadId: uploadId || 'temp_user_photo',
      productId,
      provider: provider || 'mock',
      userId,
      guestSessionId,
      consentConfirmed: consentConfirmed !== false,
      photoPreview,
      dataUrl,
      resultImageUrl,
      waitForCompletion: !provider || provider === 'mock',
    });

    return NextResponse.json({
      success: true,
      data: job,
    });
  } catch (err: any) {
    console.error('[API Fashion Try-On] Error:', err);
    return NextResponse.json({ error: err.message || 'Try-On processing error' }, { status: 400 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const userId = searchParams.get('userId') || undefined;
    const guestSessionId = searchParams.get('guestSessionId') || undefined;
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    const jobs = fashionStore.getTryOnJobs({ userId, guestSessionId, limit });
    return NextResponse.json({ data: jobs });
  } catch (err: any) {
    console.error('[API Fashion Try-On List] Error:', err);
    return NextResponse.json({ error: 'Failed to retrieve try-on history' }, { status: 500 });
  }
}
