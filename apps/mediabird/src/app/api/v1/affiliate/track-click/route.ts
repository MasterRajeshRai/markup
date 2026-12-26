import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function getCmsBaseUrl(): string {
  return (
    process.env.CMS_BASE_URL ||
    process.env.NEXT_PUBLIC_CMS_API_URL ||
    'http://localhost:3000/api/v1'
  ).replace(/\/+$/, '');
}

export async function POST(req: NextRequest) {
  try {
    const rawText = await req.text();
    const cmsBase = getCmsBaseUrl();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const upstream = await fetch(`${cmsBase}/affiliate/track-click`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(req.headers.get('cf-ipcountry')
          ? { 'cf-ipcountry': req.headers.get('cf-ipcountry')! }
          : {}),
      },
      body: rawText || '{}',
      signal: controller.signal,
    });
    clearTimeout(timer);

    const data = await upstream.json().catch(() => ({ success: upstream.ok }));
    return NextResponse.json(data, { status: 200 });
  } catch {
    // Never break outbound link navigation on tracking failures
    return NextResponse.json({ success: false }, { status: 200 });
  }
}
