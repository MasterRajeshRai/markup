import { NextRequest, NextResponse } from 'next/server';
import { fetchLiveAdsConfig } from '@/lib/ads-service';

export const dynamic = 'force-dynamic';

function getCmsBaseUrl(): string {
  return (
    process.env.CMS_BASE_URL ||
    process.env.NEXT_PUBLIC_CMS_API_URL ||
    'http://localhost:3000/api/v1'
  ).replace(/\/+$/, '');
}

export async function GET() {
  try {
    const data = await fetchLiveAdsConfig();
    return NextResponse.json(
      {
        success: true,
        placements: data.placements,
        adUnits: data.adUnits,
        settings: data.settings,
        adsTxt: data.adsTxt,
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
          Pragma: 'no-cache',
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: 'Failed to load ads config' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const cmsBase = getCmsBaseUrl();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const upstream = await fetch(`${cmsBase}/ads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    clearTimeout(timer);

    const data = await upstream.json().catch(() => ({ success: upstream.ok }));
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    // Non-fatal telemetry failure
    return NextResponse.json({ success: false }, { status: 200 });
  }
}
