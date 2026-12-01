import { NextRequest, NextResponse } from 'next/server';
import {
  getCampaigns,
  saveCampaign,
  sendCampaignBroadcast,
  deleteCampaign,
} from '@/lib/newsletter-service';
import { resolveSiteContext } from '@/lib/site-context';
import { guard } from '@/lib/security/guard';

export async function GET(request: NextRequest) {
  const sec = await guard(request, { permission: 'newsletter.manage' });
  if (!sec.ok) return sec.response;
  try {
    const site = await resolveSiteContext(request);
    const siteId = site?.id || 'site_default_01';
    const campaigns = await getCampaigns(siteId);
    return NextResponse.json({ success: true, data: campaigns });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const sec = await guard(request, { permission: 'newsletter.manage' });
  if (!sec.ok) return sec.response;
  try {
    const site = await resolveSiteContext(request);
    const siteId = site?.id || 'site_default_01';
    const body = await request.json();

    if (body.action === 'send' && body.campaignId) {
      const result = await sendCampaignBroadcast(body.campaignId, siteId);
      return NextResponse.json(result);
    }

    const campaign = await saveCampaign(body, siteId);
    return NextResponse.json({ success: true, data: campaign });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const sec = await guard(request, { permission: 'newsletter.manage' });
  if (!sec.ok) return sec.response;
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ success: false, error: 'Campaign ID is required.' }, { status: 400 });

    const deleted = await deleteCampaign(id);
    return NextResponse.json({ success: deleted });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
