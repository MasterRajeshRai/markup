import { NextRequest, NextResponse } from 'next/server';
import { amazonAffiliateStore } from '@/lib/affiliate/store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || undefined;
    const search = searchParams.get('q') || undefined;
    const dealsOnly = searchParams.get('dealsOnly') === 'true';
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!, 10) : undefined;

    const products = amazonAffiliateStore.getProducts({ category, search, dealsOnly, limit });
    return NextResponse.json({
      success: true,
      data: products,
      total: products.length,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.title || !body.asin) {
      return NextResponse.json({ error: 'Title and ASIN are required' }, { status: 400 });
    }

    const saved = amazonAffiliateStore.saveProduct(body);
    return NextResponse.json({ success: true, data: saved });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to save product' }, { status: 500 });
  }
}
