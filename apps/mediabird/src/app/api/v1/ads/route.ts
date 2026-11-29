import { NextResponse } from 'next/server';
import { loadAdsConfigData } from '@/lib/ads-service';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = loadAdsConfigData();
    return NextResponse.json({
      success: true,
      placements: data.placements || [],
      settings: data.settings || null,
    });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to load ads config' }, { status: 500 });
  }
}
