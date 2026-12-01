import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function getCmsBaseUrl(): string {
  return (process.env.CMS_BASE_URL || 'http://localhost:3000/api/v1').replace(/\/+$/, '');
}

function buildCmsHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-site-slug': process.env.CMS_SITE_SLUG || 'mediabird',
  };
  if (process.env.CMS_API_KEY) {
    headers['X-API-Key'] = process.env.CMS_API_KEY;
  }
  return headers;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action');
  const email = searchParams.get('email');

  if (action === 'unsubscribe' && email) {
    try {
      const res = await fetch(`${getCmsBaseUrl()}/newsletter/unsubscribe`, {
        method: 'POST',
        headers: buildCmsHeaders(),
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      return NextResponse.json({
        success: res.ok && data.success !== false,
        message: data.message || 'You have been unsubscribed successfully.',
      });
    } catch {
      return NextResponse.json({ success: false, error: 'Unable to process unsubscribe request.' }, { status: 502 });
    }
  }

  return NextResponse.json({ success: true, status: 'newsletter_api_ready' });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? body.email.trim() : '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: 'A valid email address is required.' },
        { status: 400 }
      );
    }

    const cmsRes = await fetch(`${getCmsBaseUrl()}/newsletter`, {
      method: 'POST',
      headers: buildCmsHeaders(),
      body: JSON.stringify({
        email,
        name: typeof body.name === 'string' ? body.name.trim() : undefined,
        source: typeof body.source === 'string' ? body.source : 'mediabird_website',
        tags: Array.isArray(body.tags) ? body.tags : ['mediabird-weekly'],
        honeypot: body.honeypot || '',
      }),
    });

    const data = await cmsRes.json().catch(() => ({}));

    if (!cmsRes.ok) {
      const errMsg = data?.error || data?.message || 'Subscription failed. Please try again.';
      if (String(errMsg).toLowerCase().includes('already')) {
        return NextResponse.json({
          success: true,
          alreadySubscribed: true,
          message: "You're already subscribed!",
        });
      }
      return NextResponse.json({ success: false, error: errMsg }, { status: cmsRes.status });
    }

    return NextResponse.json({
      success: true,
      alreadySubscribed: Boolean(data.alreadySubscribed),
      message: data.alreadySubscribed
        ? "You're already subscribed!"
        : data.message || `You're all set! ${email} has been subscribed to MediaBird Weekly.`,
      subscriber: data.subscriber,
    });
  } catch (err: any) {
    console.error('[mediabird/api/newsletter] Error forwarding subscription:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to process subscription request.' },
      { status: 500 }
    );
  }
}
