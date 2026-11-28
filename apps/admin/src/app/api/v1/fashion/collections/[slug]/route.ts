import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion/store';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const collection = fashionStore.getCollectionBySlug(slug);

    if (!collection) {
      return NextResponse.json({ error: 'Collection not found' }, { status: 404 });
    }

    return NextResponse.json({ data: collection });
  } catch (err: any) {
    console.error('[API Fashion Collection Detail] Error:', err);
    return NextResponse.json({ error: 'Failed to retrieve collection' }, { status: 500 });
  }
}
