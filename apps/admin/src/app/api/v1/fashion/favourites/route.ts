import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion/store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const userId = searchParams.get('userId') || undefined;
    const guestSessionId = searchParams.get('guestSessionId') || undefined;

    const favourites = fashionStore.getFavourites(userId, guestSessionId);
    return NextResponse.json({ data: favourites });
  } catch (err: any) {
    console.error('[API Favourites List] Error:', err);
    return NextResponse.json({ error: 'Failed to retrieve favourites' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { productId, userId, guestSessionId } = body;

    if (!productId) {
      return NextResponse.json({ error: 'productId is required' }, { status: 400 });
    }

    const isFavourited = fashionStore.toggleFavourite(productId, userId, guestSessionId);

    return NextResponse.json({
      success: true,
      isFavourited,
    });
  } catch (err: any) {
    console.error('[API Toggle Favourite] Error:', err);
    return NextResponse.json({ error: 'Failed to update favourite' }, { status: 500 });
  }
}
