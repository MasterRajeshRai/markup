import { NextRequest, NextResponse } from 'next/server';
import { guard } from '@/lib/security/guard';
import { RATE_LIMITS } from '@/lib/security/rate-limit';
import {
  FormSubmission,
  getSubmissionsForForm,
  addSubmission,
  updateSubmissionStatus,
} from '@/lib/forms-store';

export type { FormSubmission };

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const sec = await guard(req, { permission: 'forms.read' });
  if (!sec.ok) return sec.response;
  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const statusFilter = searchParams.get('status') || 'ALL';
  const query = (searchParams.get('q') || '').toLowerCase();

  const list = getSubmissionsForForm(id);

  const filtered = list.filter((sub) => {
    if (statusFilter !== 'ALL' && sub.status !== statusFilter) return false;
    if (query) {
      const serialized = JSON.stringify(sub.data).toLowerCase();
      if (!serialized.includes(query)) return false;
    }
    return true;
  });

  return NextResponse.json({
    success: true,
    submissions: filtered,
    total: list.length,
    unreadCount: list.filter((s) => s.status === 'NEW').length,
  });
}

// Public Submission Endpoint
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const sec = await guard(req, { public: true, rate: RATE_LIMITS.publicWrite });
  if (!sec.ok) return sec.response;
  try {
    const { id } = await params;
    const body = await req.json();

    // Anti-spam Honeypot Check: if invisible honeypot field is filled, silently mark as SPAM
    const isSpam = Boolean(body._honeypot || body.website_url_hp);
    delete body._honeypot;
    delete body.website_url_hp;

    const ticketNumber =
      body.ticketNumber ||
      `MB-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const newSub: FormSubmission = {
      id: `sub_${Date.now()}`,
      formId: id,
      data: {
        ...body,
        ticketNumber,
      },
      status: isSpam ? 'SPAM' : 'NEW',
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
      userAgent: req.headers.get('user-agent') || 'Unknown',
      referrer: req.headers.get('referer') || '',
      createdAt: new Date().toISOString(),
    };

    addSubmission(id, newSub);

    return NextResponse.json({
      success: true,
      message: 'Form submitted successfully.',
      submissionId: newSub.id,
      ticketNumber,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to submit form' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const sec = await guard(req, { permission: 'forms.manage' });
  if (!sec.ok) return sec.response;
  try {
    const { id } = await params;
    const body = await req.json();
    const { submissionId, status } = body;

    const updated = updateSubmissionStatus(id, submissionId, status);
    if (!updated) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, submission: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update submission' }, { status: 500 });
  }
}
