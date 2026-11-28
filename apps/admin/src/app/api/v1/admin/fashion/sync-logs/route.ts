import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion/store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const logs = fashionStore.getSyncLogs(100);
    return NextResponse.json({ data: logs });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to retrieve sync logs' }, { status: 500 });
  }
}
