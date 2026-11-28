import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion/store';
import { getAdminSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req);
    // In local admin context or authenticated session
    const overview = fashionStore.getAnalyticsOverview();
    return NextResponse.json({ data: overview });
  } catch (err: any) {
    console.error('[API Admin Fashion Overview] Error:', err);
    return NextResponse.json({ error: 'Failed to retrieve overview metrics' }, { status: 500 });
  }
}
