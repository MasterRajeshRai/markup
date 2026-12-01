import { NextRequest, NextResponse } from 'next/server';
import { amazonAffiliateStore } from '@/lib/affiliate/store';
import { guard } from '@/lib/security/guard';
import { resolveSiteContext } from '@/lib/site-context';
import { recordAuditLog } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const g = await guard(req, {
    anyPermission: ['affiliate.manage', 'settings.manage', 'content.update'],
  });
  if (!g.ok) return g.response;

  try {
    let options = {};
    try {
      options = await req.json();
    } catch {}

    const site = await resolveSiteContext(req);
    const siteId = site?.id || 'site_default_01';
    await amazonAffiliateStore.loadConfigFromDb(siteId);

    const job = amazonAffiliateStore.runAutomatedSync(options);

    await recordAuditLog({
      siteId,
      actorId: g.session?.user.id,
      action: 'affiliate.sync.run',
      entityType: 'AffiliateSyncJob',
      entityId: job.id,
      metadata: { productsUpdated: job.productsUpdated, marketplace: job.marketplace },
      req,
    });

    return NextResponse.json({
      success: true,
      message: `Synchronized ${job.productsUpdated} products with tag ${job.partnerTag}`,
      data: job,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Sync failed' }, { status: 500 });
  }
}
