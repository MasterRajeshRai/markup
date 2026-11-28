import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion/store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const categorySlug = searchParams.get('category') || undefined;
    const brand = searchParams.get('brand') || undefined;
    const marketplace = searchParams.get('marketplace') || undefined;
    const minPrice = searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined;
    const maxPrice = searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined;
    const size = searchParams.get('size') || undefined;
    const colour = searchParams.get('colour') || undefined;
    const occasion = searchParams.get('occasion') || undefined;
    const search = searchParams.get('q') || undefined;
    const isFeatured = searchParams.get('featured') === 'true' ? true : undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const sortBy = (searchParams.get('sortBy') as any) || 'newest';

    const result = fashionStore.getProducts({
      categorySlug,
      brand,
      marketplace,
      minPrice,
      maxPrice,
      size,
      colour,
      occasion,
      search,
      isFeatured,
      isPublished: true,
      page,
      limit,
      sortBy,
    });

    return NextResponse.json(result, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
      },
    });
  } catch (err: any) {
    console.error('[API Fashion Products] Error:', err);
    return NextResponse.json({ error: 'Failed to retrieve products' }, { status: 500 });
  }
}
