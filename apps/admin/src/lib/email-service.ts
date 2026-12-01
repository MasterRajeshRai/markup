import { prisma } from '@headless/database';
import { resolveSiteContext } from '@/lib/site-context';

export const EMAIL_CONFIG_KEY = 'email_resend_config';
const LEGACY_EMAIL_CONFIG_KEY = 'resend_email_settings';
const DEFAULT_SITE_ID = 'site_default_01';

export interface EmailSettings {
  apiKey: string;
  fromEmail: string;
  fromName: string;
  replyTo?: string;
  notificationEmail?: string;
  sandboxMode: boolean;
  webhookSecret?: string;
}

export interface EmailTemplate {
  id: string;
  name: string;
  slug: string;
  subject: string;
  previewText: string;
  category: 'newsletter' | 'auth' | 'editorial' | 'system' | 'lead';
  htmlBody: string;
  textBody?: string;
  variables: string[];
}

export interface EmailDeliveryLog {
  id: string;
  siteId?: string;
  to: string;
  from: string;
  subject: string;
  status: 'SENT' | 'DELIVERED' | 'FAILED' | 'SIMULATED' | 'QUEUED';
  templateSlug?: string | null;
  provider?: string;
  providerId?: string | null;
  resendId?: string | null;
  error?: string | null;
  sentAt: string;
  createdAt?: string;
  metadata?: Record<string, any> | null;
}

function getDefaultEmailSettings(): EmailSettings {
  const envKey = process.env.RESEND_API_KEY || '';
  return {
    apiKey: envKey,
    fromEmail: process.env.RESEND_FROM_EMAIL || 'editorial@mediabird.com',
    fromName: process.env.RESEND_FROM_NAME || 'MediaBird Magazine',
    replyTo: process.env.RESEND_REPLY_TO || 'editorial@mediabird.com',
    notificationEmail: process.env.ADMIN_NOTIFICATION_EMAIL || 'mediabirdmag@gmail.com',
    sandboxMode: !envKey,
    webhookSecret: '',
  };
}

const SYSTEM_TEMPLATES: EmailTemplate[] = [
  {
    id: 'tpl_welcome_newsletter',
    name: 'Newsletter Welcome & Confirmation',
    slug: 'newsletter-welcome',
    subject: 'Welcome to the {{siteName}} Newsletter!',
    previewText: 'Thank you for joining our community. Here is what to expect.',
    category: 'newsletter',
    variables: ['subscriberName', 'siteName', 'unsubscribeUrl', 'currentYear'],
    htmlBody: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b; }
    .container { max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; }
    .header { background: #0f172a; padding: 32px 24px; text-align: center; }
    .header h1 { color: #ffffff; margin: 0; font-size: 22px; font-weight: 700; letter-spacing: -0.5px; }
    .body { padding: 32px 28px; line-height: 1.6; font-size: 15px; }
    .button-wrap { text-align: center; margin: 28px 0; }
    .button { background: #2563eb; color: #ffffff !important; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px; display: inline-block; }
    .footer { padding: 20px 28px; background: #f1f5f9; text-align: center; font-size: 12px; color: #64748b; }
    .footer a { color: #64748b; text-decoration: underline; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>{{siteName}}</h1>
    </div>
    <div class="body">
      <h2>Welcome aboard, {{subscriberName}}!</h2>
      <p>Thank you for subscribing to our official newsletter. You are now first in line to receive our latest stories, deep-dive reports, and editorial dispatches.</p>
      <div class="button-wrap">
        <a href="{{siteUrl}}" class="button">Explore Recent Articles</a>
      </div>
      <p>If you have any questions or feedback, simply reply directly to this email.</p>
      <p>Cheers,<br><strong>The {{siteName}} Editorial Team</strong></p>
    </div>
    <div class="footer">
      <p>&copy; {{currentYear}} {{siteName}}. All rights reserved.</p>
      <p>You received this email because you subscribed on our website. <a href="{{unsubscribeUrl}}">Unsubscribe anytime</a>.</p>
    </div>
  </div>
</body>
</html>`,
  },
  {
    id: 'tpl_content_published',
    name: 'New Article Published Alert',
    slug: 'content-published',
    subject: 'New Post: {{articleTitle}}',
    previewText: '{{articleSummary}}',
    category: 'editorial',
    variables: ['articleTitle', 'articleSummary', 'articleUrl', 'authorName', 'siteName', 'unsubscribeUrl'],
    htmlBody: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f8fafc; padding: 24px; color: #0f172a; }
    .card { max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; padding: 32px; }
    .tag { display: inline-block; background: #eff6ff; color: #2563eb; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 4px 10px; border-radius: 9999px; }
    h1 { font-size: 24px; margin: 16px 0 8px; line-height: 1.3; }
    .meta { font-size: 13px; color: #64748b; margin-bottom: 20px; }
    .summary { font-size: 15px; color: #334155; line-height: 1.6; }
    .btn { display: inline-block; background: #0f172a; color: #ffffff !important; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; margin-top: 24px; }
  </style>
</head>
<body>
  <div class="card">
    <span class="tag">New Publication</span>
    <h1>{{articleTitle}}</h1>
    <div class="meta">By {{authorName}} &bull; Published on {{siteName}}</div>
    <p class="summary">{{articleSummary}}</p>
    <a href="{{articleUrl}}" class="btn">Read Full Article &rarr;</a>
  </div>
</body>
</html>`,
  },
  {
    id: 'tpl_inbound_lead',
    name: 'Inbound Form Submission Notification',
    slug: 'form-lead-notification',
    subject: 'New Lead Submission: {{formName}} ({{senderName}})',
    previewText: 'A new submission was received on {{formName}}.',
    category: 'lead',
    variables: ['formName', 'senderName', 'senderEmail', 'submittedFields', 'adminInboxUrl'],
    htmlBody: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f8fafc; padding: 24px; color: #0f172a; }
    .card { max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; padding: 32px; }
    .badge { background: #ecfdf5; color: #059669; font-size: 11px; font-weight: 700; padding: 4px 8px; border-radius: 6px; }
    h2 { font-size: 20px; margin: 12px 0; }
    .info { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 20px 0; font-family: monospace; font-size: 13px; line-height: 1.7; }
    .btn { display: inline-block; background: #2563eb; color: #ffffff !important; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-weight: 600; font-size: 13px; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">Inbound Form Lead</span>
    <h2>New Lead Captured on {{formName}}</h2>
    <p>A new visitor submission has been received and stored in PostgreSQL:</p>
    <div class="info">
      <div><strong>Sender:</strong> {{senderName}} &lt;{{senderEmail}}&gt;</div>
      <div style="margin-top: 8px;"><strong>Submitted Data:</strong><br>{{submittedFields}}</div>
    </div>
    <a href="{{adminInboxUrl}}" class="btn">View in Submissions Inbox &rarr;</a>
  </div>
</body>
</html>`,
  },
  {
    id: 'tpl_comment_notification',
    name: 'New Article Comment Alert',
    slug: 'comment-notification',
    subject: 'New Comment on "{{articleTitle}}" by {{authorName}}',
    previewText: '{{authorName}} commented on {{articleTitle}}.',
    category: 'editorial',
    variables: ['articleTitle', 'articleSlug', 'authorName', 'authorEmail', 'commentContent', 'moderationUrl'],
    htmlBody: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f8fafc; padding: 24px; color: #0f172a; }
    .card { max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; padding: 32px; }
    .badge { background: #eff6ff; color: #2563eb; font-size: 11px; font-weight: 700; padding: 4px 8px; border-radius: 6px; }
    h2 { font-size: 20px; margin: 12px 0; }
    .quote { background: #f8fafc; border-left: 3px solid #2563eb; padding: 14px 16px; margin: 16px 0; font-size: 14px; line-height: 1.6; color: #334155; }
    .btn { display: inline-block; background: #0f172a; color: #ffffff !important; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-weight: 600; font-size: 13px; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">New Discussion Comment</span>
    <h2>{{authorName}} commented on {{articleTitle}}</h2>
    <p style="font-size:13px;color:#64748b;">Author: {{authorName}} ({{authorEmail}}) &bull; Slug: {{articleSlug}}</p>
    <div class="quote">{{commentContent}}</div>
    <a href="{{moderationUrl}}" class="btn">Moderate Comments &rarr;</a>
  </div>
</body>
</html>`,
  },
  {
    id: 'tpl_test_ping',
    name: 'Resend Connection & Domain Test',
    slug: 'system-test-ping',
    subject: 'Resend Email Gateway Verification Ping',
    previewText: 'Your Headless CMS email infrastructure is fully operational.',
    category: 'system',
    variables: ['timestamp', 'senderDomain', 'resendEnvironment'],
    htmlBody: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: sans-serif; background: #f8fafc; padding: 30px; color: #1e293b;">
  <div style="max-width: 500px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 24px; text-align: center;">
    <div style="width: 48px; height: 48px; border-radius: 50%; background: #dcfce7; color: #16a34a; font-size: 24px; line-height: 48px; margin: 0 auto 16px;">&#10003;</div>
    <h2 style="margin: 0 0 8px;">Email Gateway Verified</h2>
    <p style="font-size: 14px; color: #64748b; line-height: 1.5;">This message confirms that your Resend API integration and sender domain credentials are authenticated and active.</p>
    <div style="background: #f1f5f9; border-radius: 6px; padding: 12px; font-family: monospace; font-size: 12px; color: #334155; margin-top: 20px; text-align: left;">
      <div><strong>Dispatched:</strong> {{timestamp}}</div>
      <div><strong>Domain:</strong> {{senderDomain}}</div>
      <div><strong>Mode:</strong> {{resendEnvironment}}</div>
    </div>
  </div>
</body>
</html>`,
  },
];

export function maskApiKey(key?: string): string {
  if (!key) return '';
  if (key.length <= 10) return '••••••••';
  return `${key.substring(0, 6)}...${key.slice(-4)}`;
}

export function isMaskedApiKey(key?: string): boolean {
  if (!key) return false;
  return key.includes('...') || key.includes('••••');
}

async function resolveActiveSiteId(siteId?: string): Promise<string> {
  if (siteId && siteId.trim()) return siteId.trim();
  try {
    const site = await resolveSiteContext();
    if (site?.id) return site.id;
  } catch {
    // fallback
  }
  return DEFAULT_SITE_ID;
}

function escapeHtml(input: string): string {
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Retrieves the current Resend email configuration from PostgreSQL.
 */
export async function getEmailSettings(siteId?: string): Promise<EmailSettings> {
  const resolvedSiteId = await resolveActiveSiteId(siteId);
  const defaults = getDefaultEmailSettings();

  try {
    let setting = await prisma.setting.findFirst({
      where: { siteId: resolvedSiteId, key: EMAIL_CONFIG_KEY },
    });

    // Fallback to legacy key if not yet migrated
    if (!setting) {
      setting = await prisma.setting.findFirst({
        where: { siteId: resolvedSiteId, key: LEGACY_EMAIL_CONFIG_KEY },
      });
    }

    if (setting && setting.value && typeof setting.value === 'object') {
      const stored = setting.value as Partial<EmailSettings>;
      return {
        ...defaults,
        ...stored,
        apiKey: stored.apiKey || defaults.apiKey,
        fromEmail: stored.fromEmail || defaults.fromEmail,
        fromName: stored.fromName || defaults.fromName,
        replyTo: stored.replyTo ?? defaults.replyTo,
        notificationEmail: stored.notificationEmail ?? defaults.notificationEmail,
        sandboxMode: typeof stored.sandboxMode === 'boolean' ? stored.sandboxMode : defaults.sandboxMode,
      };
    }
  } catch (err) {
    console.error('[email-service] Failed to load email settings from DB:', err);
  }

  return defaults;
}

/**
 * Updates the Resend email configuration in PostgreSQL.
 * Preserves existing stored apiKey if incoming value is masked ("..." or "••••").
 */
export async function updateEmailSettings(
  siteIdOrSettings: string | Partial<EmailSettings>,
  maybeSettings?: Partial<EmailSettings>
): Promise<EmailSettings> {
  let siteId: string | undefined;
  let incoming: Partial<EmailSettings>;

  if (typeof siteIdOrSettings === 'string') {
    siteId = siteIdOrSettings;
    incoming = maybeSettings || {};
  } else {
    incoming = siteIdOrSettings || {};
    siteId = undefined;
  }

  const resolvedSiteId = await resolveActiveSiteId(siteId);
  const existing = await getEmailSettings(resolvedSiteId);

  const nextApiKey =
    incoming.apiKey === undefined
      ? existing.apiKey
      : isMaskedApiKey(incoming.apiKey)
      ? existing.apiKey
      : incoming.apiKey.trim();

  const merged: EmailSettings = {
    apiKey: nextApiKey,
    fromEmail: incoming.fromEmail !== undefined ? incoming.fromEmail.trim() : existing.fromEmail,
    fromName: incoming.fromName !== undefined ? incoming.fromName.trim() : existing.fromName,
    replyTo: incoming.replyTo !== undefined ? incoming.replyTo.trim() : existing.replyTo,
    notificationEmail:
      incoming.notificationEmail !== undefined
        ? incoming.notificationEmail.trim()
        : existing.notificationEmail,
    sandboxMode: typeof incoming.sandboxMode === 'boolean' ? incoming.sandboxMode : existing.sandboxMode,
    webhookSecret:
      incoming.webhookSecret !== undefined ? incoming.webhookSecret.trim() : existing.webhookSecret,
  };

  await prisma.setting.upsert({
    where: { siteId_key: { siteId: resolvedSiteId, key: EMAIL_CONFIG_KEY } },
    create: {
      siteId: resolvedSiteId,
      key: EMAIL_CONFIG_KEY,
      value: merged as any,
      category: 'EMAIL',
      isPublic: false,
    },
    update: {
      value: merged as any,
      category: 'EMAIL',
    },
  });

  return merged;
}

/**
 * Returns all configured system email templates.
 */
export async function getEmailTemplates(): Promise<EmailTemplate[]> {
  return [...SYSTEM_TEMPLATES];
}

/**
 * Returns real outbound email delivery logs from PostgreSQL.
 */
export async function getEmailDeliveryLogs(siteId?: string, limit = 100): Promise<EmailDeliveryLog[]> {
  const resolvedSiteId = siteId ? siteId.trim() : undefined;
  try {
    const rows = await prisma.emailLog.findMany({
      where: resolvedSiteId ? { siteId: resolvedSiteId } : undefined,
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return rows.map((row: any) => ({
      id: row.id,
      siteId: row.siteId,
      to: row.to,
      from: row.from,
      subject: row.subject,
      status: row.status as EmailDeliveryLog['status'],
      templateSlug: row.templateSlug,
      provider: row.provider,
      providerId: row.providerId,
      resendId: row.providerId,
      error: row.error,
      sentAt: row.createdAt.toISOString(),
      createdAt: row.createdAt.toISOString(),
      metadata: (row.metadata as Record<string, any>) || null,
    }));
  } catch (err) {
    console.error('[email-service] Failed to load email logs from DB:', err);
    return [];
  }
}

async function recordEmailLog(params: {
  siteId: string;
  to: string;
  from: string;
  subject: string;
  templateSlug?: string;
  provider?: string;
  providerId?: string;
  status: 'SENT' | 'FAILED' | 'SIMULATED' | 'QUEUED';
  error?: string;
  metadata?: Record<string, any>;
}) {
  try {
    await prisma.emailLog.create({
      data: {
        siteId: params.siteId,
        to: params.to,
        from: params.from,
        subject: params.subject,
        templateSlug: params.templateSlug || null,
        provider: params.provider || 'RESEND',
        providerId: params.providerId || null,
        status: params.status,
        error: params.error || null,
        metadata: (params.metadata || {}) as any,
      },
    });
  } catch (err) {
    console.error('[email-service] Failed to persist EmailLog row:', err);
  }
}

/**
 * Dispatches an email via Resend API (or records SIMULATED delivery if sandboxMode or no API key).
 * Every attempt is persisted into `prisma.emailLog`.
 */
export async function sendEmail(options: {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  from?: string;
  replyTo?: string;
  templateSlug?: string;
  variables?: Record<string, string>;
  siteId?: string;
  metadata?: Record<string, any>;
}): Promise<{ success: boolean; id?: string; simulated: boolean; error?: string }> {
  const resolvedSiteId = await resolveActiveSiteId(options.siteId);
  const settings = await getEmailSettings(resolvedSiteId);
  const effectiveApiKey = (settings.apiKey || process.env.RESEND_API_KEY || '').trim();

  const toList = (Array.isArray(options.to) ? options.to : [options.to])
    .map((e) => e.trim())
    .filter(Boolean);

  if (toList.length === 0) {
    return { success: false, simulated: false, error: 'No valid recipient email provided.' };
  }

  const toRecipient = toList.join(', ');

  let finalHtml = options.html || '';
  let finalSubject = options.subject;

  if (options.templateSlug) {
    const tpl = SYSTEM_TEMPLATES.find((t) => t.slug === options.templateSlug);
    if (tpl) {
      finalHtml = tpl.htmlBody;
      finalSubject = options.subject || tpl.subject;
    }
  }

  if (options.variables) {
    for (const [key, val] of Object.entries(options.variables)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      finalHtml = finalHtml.replace(regex, val ?? '');
      finalSubject = finalSubject.replace(regex, val ?? '');
    }
  }

  if (!finalHtml && options.text) {
    finalHtml = `<div style="font-family:sans-serif;line-height:1.6;white-space:pre-wrap;">${escapeHtml(options.text)}</div>`;
  } else if (!finalHtml) {
    finalHtml = `<p>${escapeHtml(finalSubject)}</p>`;
  }

  const sender = options.from || `${settings.fromName} <${settings.fromEmail}>`;
  const replyTo = options.replyTo || settings.replyTo || undefined;

  if (!effectiveApiKey || settings.sandboxMode) {
    const simId = `sim_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    await recordEmailLog({
      siteId: resolvedSiteId,
      to: toRecipient,
      from: sender,
      subject: finalSubject,
      templateSlug: options.templateSlug,
      provider: 'RESEND',
      providerId: simId,
      status: 'SIMULATED',
      metadata: {
        ...(options.metadata || {}),
        reason: !effectiveApiKey ? 'NO_API_KEY' : 'SANDBOX_MODE',
      },
    });

    return {
      success: true,
      id: simId,
      simulated: true,
    };
  }

  try {
    const payload: Record<string, any> = {
      from: sender,
      to: toList,
      subject: finalSubject,
      html: finalHtml,
    };
    if (options.text) payload.text = options.text;
    if (replyTo) payload.reply_to = replyTo;

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${effectiveApiKey}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMsg = data?.message || data?.error?.message || `Resend HTTP ${response.status}`;
      await recordEmailLog({
        siteId: resolvedSiteId,
        to: toRecipient,
        from: sender,
        subject: finalSubject,
        templateSlug: options.templateSlug,
        provider: 'RESEND',
        status: 'FAILED',
        error: errorMsg,
        metadata: { ...(options.metadata || {}), httpStatus: response.status },
      });

      return { success: false, simulated: false, error: errorMsg };
    }

    const resendId = data?.id || `resend_${Date.now()}`;
    await recordEmailLog({
      siteId: resolvedSiteId,
      to: toRecipient,
      from: sender,
      subject: finalSubject,
      templateSlug: options.templateSlug,
      provider: 'RESEND',
      providerId: resendId,
      status: 'SENT',
      metadata: options.metadata,
    });

    return {
      success: true,
      id: resendId,
      simulated: false,
    };
  } catch (err: any) {
    const errorMsg = err?.message || 'Network error communicating with Resend';
    await recordEmailLog({
      siteId: resolvedSiteId,
      to: toRecipient,
      from: sender,
      subject: finalSubject,
      templateSlug: options.templateSlug,
      provider: 'RESEND',
      status: 'FAILED',
      error: errorMsg,
      metadata: options.metadata,
    });

    return { success: false, simulated: false, error: errorMsg };
  }
}

/**
 * Sends a notification email to the site admin / form recipient when a form submission arrives.
 */
export async function sendFormNotificationEmail(params: {
  siteId?: string;
  formName: string;
  formSlug?: string;
  recipientEmail?: string | null;
  senderName?: string;
  senderEmail?: string;
  data: Record<string, any>;
  submissionId?: string;
}): Promise<{ success: boolean; id?: string; simulated: boolean; error?: string }> {
  const resolvedSiteId = await resolveActiveSiteId(params.siteId);
  const settings = await getEmailSettings(resolvedSiteId);
  const targetEmail = (params.recipientEmail || settings.notificationEmail || settings.replyTo || settings.fromEmail || '').trim();

  if (!targetEmail) {
    return { success: false, simulated: false, error: 'No notification recipient configured.' };
  }

  const submittedLines = Object.entries(params.data || {})
    .filter(([k]) => !k.startsWith('_'))
    .map(([key, val]) => {
      const displayVal = typeof val === 'object' ? JSON.stringify(val) : String(val ?? '');
      return `<strong>${escapeHtml(key)}:</strong> ${escapeHtml(displayVal)}`;
    })
    .join('<br>');

  const adminBaseUrl = process.env.NEXT_PUBLIC_ADMIN_URL || process.env.ADMIN_URL || 'http://localhost:3000';

  return sendEmail({
    siteId: resolvedSiteId,
    to: targetEmail,
    replyTo: params.senderEmail || undefined,
    subject: `New ${params.formName} Submission${params.senderName ? ` (${params.senderName})` : ''}`,
    templateSlug: 'form-lead-notification',
    variables: {
      formName: escapeHtml(params.formName),
      senderName: escapeHtml(params.senderName || 'Website Visitor'),
      senderEmail: escapeHtml(params.senderEmail || 'Not provided'),
      submittedFields: submittedLines || 'No fields provided',
      adminInboxUrl: `${adminBaseUrl}/admin/forms`,
    },
    metadata: {
      type: 'form_notification',
      formSlug: params.formSlug,
      submissionId: params.submissionId,
    },
  });
}

/**
 * Sends a welcome email to a newly subscribed newsletter reader.
 */
export async function sendWelcomeSubscriberEmail(params: {
  siteId?: string;
  email: string;
  name?: string | null;
  siteName?: string;
  subscriberId?: string;
}): Promise<{ success: boolean; id?: string; simulated: boolean; error?: string }> {
  const resolvedSiteId = await resolveActiveSiteId(params.siteId);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001';
  const siteName = params.siteName || 'MediaBird Magazine';
  const unsubscribeUrl = `${siteUrl}/api/newsletter?action=unsubscribe&email=${encodeURIComponent(params.email)}`;

  return sendEmail({
    siteId: resolvedSiteId,
    to: params.email,
    subject: `Welcome to the ${siteName} Newsletter!`,
    templateSlug: 'newsletter-welcome',
    variables: {
      subscriberName: escapeHtml(params.name?.trim() || 'Reader'),
      siteName: escapeHtml(siteName),
      siteUrl,
      unsubscribeUrl,
      currentYear: String(new Date().getFullYear()),
    },
    metadata: {
      type: 'newsletter_welcome',
      subscriberId: params.subscriberId,
    },
  });
}

/**
 * Sends a notification email to the admin when a new comment is submitted on an article.
 */
export async function sendCommentNotificationEmail(params: {
  siteId?: string;
  articleSlug: string;
  articleTitle?: string | null;
  authorName: string;
  authorEmail?: string | null;
  content: string;
  commentId?: string;
}): Promise<{ success: boolean; id?: string; simulated: boolean; error?: string }> {
  const resolvedSiteId = await resolveActiveSiteId(params.siteId);
  const settings = await getEmailSettings(resolvedSiteId);
  const targetEmail = (settings.notificationEmail || settings.replyTo || settings.fromEmail || '').trim();

  if (!targetEmail) {
    return { success: false, simulated: false, error: 'No admin notification email configured.' };
  }

  const adminBaseUrl = process.env.NEXT_PUBLIC_ADMIN_URL || process.env.ADMIN_URL || 'http://localhost:3000';
  const articleTitle = params.articleTitle || params.articleSlug;

  return sendEmail({
    siteId: resolvedSiteId,
    to: targetEmail,
    replyTo: params.authorEmail || undefined,
    subject: `New Comment on "${articleTitle}" by ${params.authorName}`,
    templateSlug: 'comment-notification',
    variables: {
      articleTitle: escapeHtml(articleTitle),
      articleSlug: escapeHtml(params.articleSlug),
      authorName: escapeHtml(params.authorName),
      authorEmail: escapeHtml(params.authorEmail || 'Anonymous'),
      commentContent: escapeHtml(params.content),
      moderationUrl: `${adminBaseUrl}/admin/comments`,
    },
    metadata: {
      type: 'comment_notification',
      articleSlug: params.articleSlug,
      commentId: params.commentId,
    },
  });
}
