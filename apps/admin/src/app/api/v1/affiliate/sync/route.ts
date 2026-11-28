import { NextRequest, NextResponse } from 'next/server';
import { amazonAffiliateStore } from '@/lib/affiliate/store';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    let options = {};
    try {
      options = await req.json();
    } catch {}

    const job = amazonAffiliateStore.runAutomatedSync(options);
    return NextResponse.json({
      success: true,
      message: 'Automated Amazon synchronization completed successfully',
      data: job,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Sync failed' }, { status: 500 });
  }
}
