import { NextResponse } from 'next/server';
import { fetchLiveGtmConfig } from '@/lib/gtm';

export const dynamic = 'force-dynamic';

export async function GET() {
  const config = await fetchLiveGtmConfig();
  return NextResponse.json(
    { success: true, config },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      },
    }
  );
}
