import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion/store';
import { amazonCreatorsApi } from '@/lib/fashion/amazon-creators-api';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = fashionStore.getProductByIdOrSlug(id);

    if (!product || (!product.isPublished && !product.requiresApproval)) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Increment impression count
    fashionStore.recordImpression(product.id);

    // Amazon compliance disclaimer & timestamp
    const compliance = amazonCreatorsApi.getAffiliateComplianceNotice(product.priceUpdatedAt);

    return NextResponse.json({
      data: product,
      compliance,
    });
  } catch (err: any) {
    console.error('[API Fashion Product Detail] Error:', err);
    return NextResponse.json({ error: 'Failed to retrieve product' }, { status: 500 });
  }
}
