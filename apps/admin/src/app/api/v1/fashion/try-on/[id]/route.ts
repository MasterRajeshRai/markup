import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion/store';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const job = fashionStore.getTryOnJobById(id);

    if (!job) {
      return NextResponse.json({ error: 'Try-On job not found' }, { status: 404 });
    }

    return NextResponse.json({ data: job });
  } catch (err: any) {
    console.error('[API Fashion Try-On Status] Error:', err);
    return NextResponse.json({ error: 'Failed to retrieve job status' }, { status: 500 });
  }
}
