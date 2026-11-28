import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion/store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const categories = fashionStore.getCategories();
    return NextResponse.json({ data: categories });
  } catch (err: any) {
    console.error('[API Fashion Categories] Error:', err);
    return NextResponse.json({ error: 'Failed to retrieve categories' }, { status: 500 });
  }
}
