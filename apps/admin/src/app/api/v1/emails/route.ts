import { NextRequest, NextResponse } from 'next/server';
import {
  getEmailSettings,
  updateEmailSettings,
  getEmailTemplates,
  getEmailDeliveryLogs,
  sendEmail,
  maskApiKey,
} from '@/lib/email-service';
import { resolveSiteContext } from '@/lib/site-context';
import { guard } from '@/lib/security/guard';

export async function GET(request: NextRequest) {
  const sec = await guard(request, { permission: 'email.manage' });
  if (!sec.ok) return sec.response;
  try {
    const site = await resolveSiteContext(request);
    const siteId = site?.id || 'site_default_01';

    const [settings, templates, logs] = await Promise.all([
      getEmailSettings(siteId),
      getEmailTemplates(),
      getEmailDeliveryLogs(siteId, 100),
    ]);

    return NextResponse.json({
      success: true,
      settings: {
        ...settings,
        apiKey: maskApiKey(settings.apiKey),
        hasApiKey: Boolean(settings.apiKey),
      },
      templates,
      logs,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const sec = await guard(request, { permission: 'email.manage' });
  if (!sec.ok) return sec.response;
  try {
    const site = await resolveSiteContext(request);
    const siteId = site?.id || 'site_default_01';
    const body = await request.json();

    const updated = await updateEmailSettings(siteId, body);

    return NextResponse.json({
      success: true,
      settings: {
        ...updated,
        apiKey: maskApiKey(updated.apiKey),
        hasApiKey: Boolean(updated.apiKey),
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const sec = await guard(request, { permission: 'email.manage' });
  if (!sec.ok) return sec.response;
  try {
    const site = await resolveSiteContext(request);
    const siteId = site?.id || 'site_default_01';
    const body = await request.json();

    if (!body.to || !body.subject) {
      return NextResponse.json({ success: false, error: 'Recipient and subject are required.' }, { status: 400 });
    }

    const res = await sendEmail({
      ...body,
      siteId,
    });
    return NextResponse.json(res);
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export const PATCH = PUT;
