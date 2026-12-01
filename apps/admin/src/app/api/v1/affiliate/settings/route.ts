import { NextRequest, NextResponse } from 'next/server';
import { amazonAffiliateStore, maskAffiliateConfig } from '@/lib/affiliate/store';
import { guard } from '@/lib/security/guard';
import { resolveSiteContext } from '@/lib/site-context';
import { recordAuditLog } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const g = await guard(req);
  if (!g.ok) return g.response;

  try {
    const site = await resolveSiteContext(req);
    const siteId = site?.id || 'site_default_01';
    const config = await amazonAffiliateStore.loadConfigFromDb(siteId);
    const metrics = amazonAffiliateStore.getMetrics();
    return NextResponse.json({
      success: true,
      data: {
        config: maskAffiliateConfig(config),
        metrics,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const g = await guard(req, {
    anyPermission: ['affiliate.manage', 'settings.manage'],
  });
  if (!g.ok) return g.response;

  try {
    const body = await req.json();
    const site = await resolveSiteContext(req);
    const siteId = site?.id || 'site_default_01';

    const updated = await amazonAffiliateStore.saveConfigToDb(siteId, body);

    await recordAuditLog({
      siteId,
      actorId: g.session?.user.id,
      action: 'affiliate.settings.update',
      entityType: 'Setting',
      entityId: 'amazon_affiliate_config',
      metadata: {
        partnerTag: updated.partnerTag,
        marketplace: updated.marketplace,
        commissionRate: updated.commissionRate,
      },
      req,
    });

    return NextResponse.json({
      success: true,
      data: maskAffiliateConfig(updated),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update settings' }, { status: 500 });
  }
}
