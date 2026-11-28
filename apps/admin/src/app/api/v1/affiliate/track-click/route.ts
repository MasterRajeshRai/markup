import { NextRequest, NextResponse } from 'next/server';
import { amazonAffiliateStore } from '@/lib/affiliate/store';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { asin, referrer } = body;

    if (!asin) {
      return NextResponse.json({ error: 'ASIN is required' }, { status: 400 });
    }

    const userAgent = req.headers.get('user-agent') || undefined;
    const ref = referrer || req.headers.get('referer') || undefined;

    const res = amazonAffiliateStore.recordClick(asin, ref, userAgent);
    return NextResponse.json({
      success: true,
      targetUrl: res.targetUrl,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Click tracking failed' }, { status: 500 });
  }
}
