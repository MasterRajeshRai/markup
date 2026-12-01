import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function getCmsBaseUrl(): string {
  return (
    process.env.CMS_BASE_URL ||
    process.env.NEXT_PUBLIC_CMS_API_URL ||
    'http://localhost:3000/api/v1'
  ).replace(/\/+$/, '');
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const cmsBase = getCmsBaseUrl();

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(`${cmsBase}/navigation/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      return NextResponse.json(data);
    }

    return NextResponse.json({ data: null }, { status: res.status });
  } catch {
    return NextResponse.json({ data: null }, { status: 200 });
  }
}
