import { NextRequest, NextResponse } from 'next/server';
import { loadAdsConfigBundle } from '@/lib/ads-service';

export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest) {
  try {
    const bundle = await loadAdsConfigBundle();
    const adsTxt = bundle.adsTxt || 'google.com, pub-5273119900162802, DIRECT, f08c47fec0942fa0\n';

    return new NextResponse(adsTxt, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=300, s-maxage=3600',
      },
    });
  } catch {
    return new NextResponse('google.com, pub-5273119900162802, DIRECT, f08c47fec0942fa0\n', {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}
