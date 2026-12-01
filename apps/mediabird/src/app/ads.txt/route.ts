import { NextResponse } from 'next/server';
import { fetchLiveAdsConfig } from '@/lib/ads-service';
import { ADSENSE_CONFIG } from '@/lib/monetization';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await fetchLiveAdsConfig();
    const content =
      data.adsTxt ||
      `google.com, ${ADSENSE_CONFIG.publisherId.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`;

    return new NextResponse(content, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=300, s-maxage=3600',
      },
    });
  } catch {
    return new NextResponse(
      `google.com, ${ADSENSE_CONFIG.publisherId.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`,
      {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      }
    );
  }
}
