import { NextRequest, NextResponse } from 'next/server';
import {
  getNewsletterStats,
  getCampaigns,
  subscribePublic,
  getMaskedBeehiivConfig,
} from '@/lib/newsletter-service';
import { resolveSiteContext } from '@/lib/site-context';
import { guard } from '@/lib/security/guard';
import { RATE_LIMITS } from '@/lib/security/rate-limit';

export async function GET(request: NextRequest) {
  const sec = await guard(request, { permission: 'newsletter.read' });
  if (!sec.ok) return sec.response;
  try {
    const site = await resolveSiteContext(request);
    const siteId = site?.id || 'site_default_01';

    const [stats, campaigns, beehiivConfig] = await Promise.all([
      getNewsletterStats(siteId),
      getCampaigns(siteId),
      getMaskedBeehiivConfig(siteId),
    ]);

    return NextResponse.json({
      success: true,
      stats,
      campaigns,
      beehiivConfig,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const sec = await guard(request, { public: true, rate: RATE_LIMITS.publicWrite });
  if (!sec.ok) return sec.response;
  try {
    const site = await resolveSiteContext(request);
    const siteId = site?.id || 'site_default_01';
    const body = await request.json();

    const result = await subscribePublic({
      ...body,
      siteId,
    });
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
