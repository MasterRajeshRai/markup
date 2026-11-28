import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion/store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const categorySlug = searchParams.get('category') || undefined;
    const brand = searchParams.get('brand') || undefined;
    const marketplace = searchParams.get('marketplace') || undefined;
    const search = searchParams.get('q') || undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const sortBy = (searchParams.get('sortBy') as any) || 'newest';
    const isPublished = searchParams.get('isPublished') !== null ? searchParams.get('isPublished') === 'true' : undefined;

    const result = fashionStore.getProducts({
      categorySlug,
      brand,
      marketplace,
      search,
      page,
      limit,
      sortBy,
      isPublished,
    });

    return NextResponse.json(result);
  } catch (err: any) {
    console.error('[API Admin Fashion Products] Error:', err);
    return NextResponse.json({ error: 'Failed to retrieve dress catalog' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.title || !body.asin) {
      return NextResponse.json({ error: 'Title and ASIN are required' }, { status: 400 });
    }

    const saved = fashionStore.saveProduct(body);
    return NextResponse.json({ success: true, data: saved });
  } catch (err: any) {
    console.error('[API Admin Fashion Create Product] Error:', err);
    return NextResponse.json({ error: 'Failed to save product' }, { status: 500 });
  }
}
