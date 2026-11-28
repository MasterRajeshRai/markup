import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion/store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const collections = fashionStore.getCollections();
    return NextResponse.json({ data: collections });
  } catch (err: any) {
    console.error('[API Fashion Collections] Error:', err);
    return NextResponse.json({ error: 'Failed to retrieve collections' }, { status: 500 });
  }
}
