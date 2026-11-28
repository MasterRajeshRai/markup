import { NextRequest, NextResponse } from 'next/server';
import { amazonAffiliateStore } from '@/lib/affiliate/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const config = amazonAffiliateStore.getConfig();
    const metrics = amazonAffiliateStore.getMetrics();
    return NextResponse.json({
      success: true,
      data: {
        config,
        metrics,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const updated = amazonAffiliateStore.updateConfig(body);
    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update settings' }, { status: 500 });
  }
}
