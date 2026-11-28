import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const userId = searchParams.get('userId') || undefined;
    const guestSessionId = searchParams.get('guestSessionId') || undefined;
    const isPublicOnly = searchParams.get('publicOnly') === 'true';

    const looks = fashionStore.getSavedLooks({ userId, guestSessionId, isPublicOnly });
    return NextResponse.json({ data: looks });
  } catch (err: any) {
    console.error('[Web API Saved Looks List] Error:', err);
    return NextResponse.json({ error: 'Failed to retrieve saved looks' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tryOnJobId, productId, title, notes, isPublic, userId, guestSessionId } = body;

    if (!tryOnJobId || !productId) {
      return NextResponse.json({ error: 'tryOnJobId and productId are required' }, { status: 400 });
    }

    const saved = fashionStore.saveLook({
      tryOnJobId,
      productId,
      title,
      notes,
      isPublic: !!isPublic,
      userId,
      guestSessionId,
    });

    return NextResponse.json({ success: true, data: saved });
  } catch (err: any) {
    console.error('[Web API Save Look] Error:', err);
    return NextResponse.json({ error: 'Failed to save look' }, { status: 500 });
  }
}
