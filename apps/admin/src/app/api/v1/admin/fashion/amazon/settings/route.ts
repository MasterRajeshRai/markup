import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion/store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const config = fashionStore.getAmazonConfig();
    const marketplaces = fashionStore.getMarketplaces();
    return NextResponse.json({
      data: {
        ...config,
        // Mask secret for secure display
        clientSecretMasked: config.clientSecretEncrypted ? '••••••••••••' + config.clientSecretEncrypted.slice(-4) : '',
      },
      marketplaces,
    });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to retrieve Amazon configuration' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const updates: any = {};

    if (body.partnerTag) updates.partnerTag = body.partnerTag;
    if (body.clientId) updates.clientId = body.clientId;
    if (body.clientSecret && !body.clientSecret.startsWith('••••')) {
      updates.clientSecretEncrypted = body.clientSecret;
    }
    if (body.marketplace) updates.marketplace = body.marketplace;
    if (body.syncFrequencyMinutes !== undefined) updates.syncFrequencyMinutes = parseInt(String(body.syncFrequencyMinutes), 10);
    if (body.maxProductsPerRun !== undefined) updates.maxProductsPerRun = parseInt(String(body.maxProductsPerRun), 10);
    if (body.autoPublish !== undefined) updates.autoPublish = !!body.autoPublish;
    if (Array.isArray(body.categoriesToSync)) updates.categoriesToSync = body.categoriesToSync;
    if (Array.isArray(body.keywordsToSync)) updates.keywordsToSync = body.keywordsToSync;

    const updated = fashionStore.updateAmazonConfig(updates);
    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update Amazon configuration' }, { status: 500 });
  }
}
