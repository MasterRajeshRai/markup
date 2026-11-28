import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion/store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const jobs = fashionStore.getTryOnJobs({ limit: 100 });
    return NextResponse.json({ data: jobs });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to retrieve try-ons' }, { status: 500 });
  }
}
