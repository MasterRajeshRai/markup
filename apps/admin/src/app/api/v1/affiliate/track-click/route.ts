import { NextRequest, NextResponse } from 'next/server';
import { amazonAffiliateStore } from '@/lib/affiliate/store';
import { detectRegionFromHeaders } from '@/lib/affiliate/geo';
import { guard } from '@/lib/security/guard';
import { resolveSiteContext } from '@/lib/site-context';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const g = await guard(req, { public: true });
  if (!g.ok) return g.response;

  try {
    // Support both application/json and sendBeacon text/plain JSON bodies
    const rawText = await req.text();
    const body = rawText ? JSON.parse(rawText) : {};
    const { asin, referrer, region } = body;

    if (!asin) {
      return NextResponse.json({ error: 'ASIN is required' }, { status: 400 });
    }

    const site = await resolveSiteContext(req);
    const config = await amazonAffiliateStore.loadConfigFromDb(site?.id || 'site_default_01');
    const resolvedRegion = region || detectRegionFromHeaders(req.headers, config.marketplace).region;

    const userAgent = req.headers.get('user-agent') || undefined;
    const ref = referrer || req.headers.get('referer') || undefined;

    const res = amazonAffiliateStore.recordClick(asin, ref, userAgent, resolvedRegion);
    return NextResponse.json({
      success: true,
      targetUrl: res.targetUrl,
      region: res.region,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Click tracking failed' }, { status: 500 });
  }
}
