import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion/store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const uploads = fashionStore.getUploads(50);
    return NextResponse.json({ data: uploads });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to retrieve uploads' }, { status: 500 });
  }
}
