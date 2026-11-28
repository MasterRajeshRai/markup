import { NextRequest, NextResponse } from 'next/server';
import { amazonCreatorsApi } from '@/lib/fashion/amazon-creators-api';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { categorySlug, keyword, maxProducts, autoPublish } = body;

    const job = await amazonCreatorsApi.executeSync({
      categorySlug,
      keyword,
      maxProducts: maxProducts ? parseInt(String(maxProducts), 10) : undefined,
      autoPublish,
    });

    return NextResponse.json({ success: true, data: job });
  } catch (err: any) {
    console.error('[API Admin Fashion Sync] Error:', err);
    return NextResponse.json({ error: err.message || 'Synchronization failed' }, { status: 500 });
  }
}
