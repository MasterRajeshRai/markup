import { NextRequest, NextResponse } from 'next/server';
import { sendEmail, getEmailSettings } from '@/lib/email-service';
import { resolveSiteContext } from '@/lib/site-context';
import { guard } from '@/lib/security/guard';
import { RATE_LIMITS } from '@/lib/security/rate-limit';

export async function POST(request: NextRequest) {
  const sec = await guard(request, { permission: 'email.manage', rate: RATE_LIMITS.email });
  if (!sec.ok) return sec.response;
  try {
    const site = await resolveSiteContext(request);
    const siteId = site?.id || 'site_default_01';
    const body = await request.json();
    const settings = await getEmailSettings(siteId);
    const toEmail = (body.to || settings.notificationEmail || 'test@example.com').trim();

    const res = await sendEmail({
      siteId,
      to: toEmail,
      subject: 'Resend Email Gateway Verification Ping',
      templateSlug: 'system-test-ping',
      variables: {
        timestamp: new Date().toLocaleString(),
        senderDomain: settings.fromEmail.split('@')[1] || 'mediabird.com',
        resendEnvironment:
          !settings.apiKey || settings.sandboxMode ? 'Sandbox / Simulator Mode' : 'Live Production API',
      },
      metadata: { type: 'test_ping' },
    });

    return NextResponse.json(res);
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
