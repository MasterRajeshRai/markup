import { NextRequest, NextResponse } from 'next/server';
import { guard } from '@/lib/security/guard';
import { RATE_LIMITS } from '@/lib/security/rate-limit';
import { resolveSiteContext } from '@/lib/site-context';
import {
  type FormSubmission,
  type SubmissionStatus,
  getSubmissionsForForm,
  createSubmission,
  markSubmissionEmailSent,
  updateSubmission,
  deleteSubmission,
} from '@/lib/forms-store';
import { sendEmail, sendFormNotificationEmail } from '@/lib/email-service';

export type { FormSubmission, SubmissionStatus };

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const sec = await guard(req, { permission: 'forms.read' });
  if (!sec.ok) return sec.response;
  try {
    const { id } = await params;
    const site = await resolveSiteContext(req);
    const siteId = site?.id || 'site_default_01';
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get('status') || 'ALL';
    const query = searchParams.get('q') || '';

    const result = await getSubmissionsForForm(id, siteId, {
      status: statusFilter,
      q: query,
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch submissions' }, { status: 500 });
  }
}

// Public Submission Endpoint (matches form by ID or slug e.g. contact, guest-post, advertising)
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const sec = await guard(req, { public: true, rate: RATE_LIMITS.publicWrite });
  if (!sec.ok) return sec.response;
  try {
    const { id } = await params;
    const site = await resolveSiteContext(req);
    const siteId = site?.id || 'site_default_01';
    const body = await req.json();

    const isSpam = Boolean(body._honeypot || body.website_url_hp);
    delete body._honeypot;
    delete body.website_url_hp;

    const ticketNumber =
      body.ticketNumber ||
      `MB-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const payloadData = {
      ...body,
      ticketNumber,
    };

    const created = await createSubmission(id, siteId, {
      data: payloadData,
      status: isSpam ? 'SPAM' : 'NEW',
      ipAddress: req.headers.get('x-forwarded-for') || sec.ip || '127.0.0.1',
      userAgent: req.headers.get('user-agent') || 'Unknown',
      sourceUrl: body.sourceUrl || req.headers.get('referer') || '',
    });

    if (!created) {
      return NextResponse.json({ error: `Form "${id}" not found.` }, { status: 404 });
    }

    const { form, submission } = created;
    let emailSent = false;

    if (!isSpam) {
      const senderName = String(
        body.fullName || body.name || body.authorName || 'Website Visitor'
      ).trim();
      const senderEmail = String(
        body.workEmail || body.email || body.senderEmail || ''
      ).trim();

      // 1. Notify admin / form recipient via Resend
      const notifyRes = await sendFormNotificationEmail({
        siteId: form.siteId,
        formName: form.name,
        formSlug: form.slug,
        recipientEmail: form.recipientEmail,
        senderName,
        senderEmail: senderEmail || undefined,
        data: payloadData,
        submissionId: submission.id,
      }).catch(() => ({ success: false }));

      if (notifyRes.success) {
        emailSent = true;
      }

      // 2. Send auto-reply to submitter if enabled and valid email provided
      if (form.autoReplyEnabled && senderEmail && senderEmail.includes('@')) {
        const autoReplySubject =
          form.autoReplySubject || `We received your ${form.name} submission (${ticketNumber})`;
        const autoReplyBody =
          form.autoReplyBody ||
          `Hi ${senderName},\n\nThank you for contacting MediaBird Magazine. Your reference ticket is ${ticketNumber}. Our team will respond shortly.`;

        const autoRes = await sendEmail({
          siteId: form.siteId,
          to: senderEmail,
          subject: autoReplySubject,
          text: `${autoReplyBody}\n\nReference Ticket: ${ticketNumber}`,
          metadata: {
            type: 'form_auto_reply',
            formSlug: form.slug,
            submissionId: submission.id,
          },
        }).catch(() => ({ success: false }));

        if (autoRes.success) {
          emailSent = true;
        }
      }

      if (emailSent) {
        await markSubmissionEmailSent(submission.id).catch(() => {});
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Form submitted successfully.',
      submissionId: submission.id,
      ticketNumber,
      emailSent,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to submit form' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const sec = await guard(req, { permission: 'forms.manage' });
  if (!sec.ok) return sec.response;
  try {
    const body = await req.json();
    const { submissionId, status, notes } = body;

    if (!submissionId) {
      return NextResponse.json({ error: 'submissionId is required' }, { status: 400 });
    }

    const updated = await updateSubmission(submissionId, { status, notes });
    if (!updated) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, submission: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update submission' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const sec = await guard(req, { permission: 'forms.manage' });
  if (!sec.ok) return sec.response;
  try {
    const { searchParams } = new URL(req.url);
    let submissionId = searchParams.get('submissionId') || searchParams.get('id');
    if (!submissionId) {
      const body = await req.json().catch(() => ({}));
      submissionId = body.submissionId || body.id;
    }

    if (!submissionId) {
      return NextResponse.json({ error: 'submissionId is required' }, { status: 400 });
    }

    const deleted = await deleteSubmission(submissionId);
    if (!deleted) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to delete submission' }, { status: 500 });
  }
}
