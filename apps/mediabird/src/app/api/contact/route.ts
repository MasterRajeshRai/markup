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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawFormType = String(body.formSlug || body.formId || body.type || 'contact').trim().toLowerCase();
    const formSlug =
      rawFormType === 'guest-post' || rawFormType === 'guest_post' || rawFormType === 'form_guest_submission'
        ? 'guest-post'
        : rawFormType === 'advertising' || rawFormType === 'form_advertising'
        ? 'advertising'
        : 'contact';

    const name = String(body.name || body.fullName || '').trim();
    const email = String(body.email || body.workEmail || '').trim();

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
    }

    if (formSlug === 'guest-post') {
      const headline = String(body.headline || body.topic || '').trim();
      if (!headline) {
        return NextResponse.json({ error: 'Working title / headline is required' }, { status: 400 });
      }
    } else {
      const message = String(body.message || '').trim();
      if (message.length < 10) {
        return NextResponse.json({ error: 'Message must be at least 10 characters' }, { status: 400 });
      }
    }

    const ticketNumber = `MB-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const submissionPayload =
      formSlug === 'guest-post'
        ? {
            name,
            email,
            vertical: body.vertical || 'Culture',
            headline: String(body.headline || body.topic || '').trim(),
            draftUrl: String(body.draftUrl || '').trim(),
            synopsis: String(body.synopsis || body.notes || '').trim(),
            bio: String(body.bio || '').trim(),
            ticketNumber,
            source: 'MediaBird Guest Post Pitch Desk (/guest-post)',
          }
        : {
            fullName: name,
            workEmail: email,
            department: body.department || 'Editorial & Story Tip / Lead',
            company: String(body.company || '').trim(),
            phone: String(body.phone || '').trim(),
            message: String(body.message || '').trim(),
            ticketNumber,
            source:
              formSlug === 'advertising'
                ? 'MediaBird Advertising Desk'
                : 'MediaBird Web Contact Desk (/contact)',
          };

    const cmsRes = await fetch(`${getCmsBaseUrl()}/forms/${encodeURIComponent(formSlug)}/submissions`, {
      method: 'POST',
      headers: buildCmsHeaders(),
      body: JSON.stringify(submissionPayload),
      signal: AbortSignal.timeout(8000),
    });

    const data = await cmsRes.json().catch(() => ({}));
    if (!cmsRes.ok) {
      return NextResponse.json(
        { error: data?.error || 'Failed to record submission in CMS.' },
        { status: cmsRes.status }
      );
    }

    return NextResponse.json({
      success: true,
      ticket: data.ticketNumber || ticketNumber,
      submissionId: data.submissionId,
      emailSent: Boolean(data.emailSent),
      message:
        formSlug === 'guest-post'
          ? 'Your guest post pitch has been logged to our editorial review queue.'
          : 'Inquiry received and logged to newsroom queue.',
    });
  } catch (err: any) {
    console.error('[mediabird/api/contact] Submission error:', err);
    return NextResponse.json(
      { error: err.message || 'Internal server error while processing submission' },
      { status: 500 }
    );
  }
}
