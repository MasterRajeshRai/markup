import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion/store';
import { amazonCreatorsApi } from '@/lib/fashion/amazon-creators-api';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { productId, source, campaign, sessionId, userId } = body;

    if (!productId) {
      return NextResponse.json({ error: 'productId is required' }, { status: 400 });
    }

    const clickRecord = fashionStore.recordAffiliateClick({
      productId,
      source: source || 'direct_click',
      campaign,
      sessionId,
      userId,
    });

    const product = fashionStore.getProductByIdOrSlug(productId);
    const config = fashionStore.getAmazonConfig();
    const resolvedUrl = product?.affiliateUrl || (product ? amazonCreatorsApi.buildAffiliateUrl(product.asin, product.marketplace, config.partnerTag) : 'https://www.amazon.in');

    return NextResponse.json({
      success: true,
      data: {
        clickId: clickRecord.id,
        affiliateUrl: resolvedUrl,
      },
    });
  } catch (err: any) {
    console.error('[API Affiliate Click] Error:', err);
    return NextResponse.json({ error: 'Failed to record click' }, { status: 500 });
  }
}
