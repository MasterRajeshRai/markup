import { prisma } from '@headless/database';
import { resolveSiteContext } from '@/lib/site-context';
import {
  sendEmail,
  sendWelcomeSubscriberEmail,
  maskApiKey,
  isMaskedApiKey,
} from './email-service';

export const BEEHIIV_CONFIG_KEY = 'newsletter_beehiiv_config';
const DEFAULT_SITE_ID = 'site_default_01';

export type SubscriberStatus = 'SUBSCRIBED' | 'UNSUBSCRIBED' | 'PENDING_CONFIRMATION' | 'BOUNCED';

export interface Subscriber {
  id: string;
  siteId: string;
  email: string;
  name?: string | null;
  status: SubscriberStatus;
  tags: string[];
  source: string;
  beehiivId?: string | null;
  beehiivStatus?: string | null;
  metadata?: Record<string, any> | null;
  subscribedAt: string;
  unsubscribedAt?: string | null;
}

export interface NewsletterCampaign {
  id: string;
  siteId: string;
  title: string;
  subject: string;
  subjectLine: string;
  previewText?: string | null;
  contentHtml: string;
  htmlContent: string;
  status: 'DRAFT' | 'SCHEDULED' | 'SENT' | 'FAILED';
  provider: string;
  beehiivPostId?: string | null;
  targetTags: string[];
  recipientCount: number;
  recipientsCount: number;
  openCount: number;
  clickCount: number;
  scheduledAt?: string | null;
  sentAt?: string | null;
  openRate?: number;
  clickRate?: number;
  createdAt: string;
}

export interface BeehiivConfig {
  beehiivApiKey: string;
  beehiivPublicationId: string;
  beehiivAutoSync: boolean;
  beehiivSendWelcome: boolean;
  beehiivUtmSource: string;
  doubleOptIn: boolean;
  welcomeEmailEnabled: boolean;
  defaultTags: string[];
}

function getDefaultBeehiivConfig(): BeehiivConfig {
  return {
    beehiivApiKey: process.env.BEEHIIV_API_KEY || '',
    beehiivPublicationId: process.env.BEEHIIV_PUBLICATION_ID || '',
    beehiivAutoSync: Boolean(process.env.BEEHIIV_API_KEY && process.env.BEEHIIV_PUBLICATION_ID),
    beehiivSendWelcome: false,
    beehiivUtmSource: 'mediabird_website',
    doubleOptIn: false,
    welcomeEmailEnabled: true,
    defaultTags: ['general-newsletter'],
  };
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

function toStringArray(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val.map((v) => String(v).trim()).filter(Boolean);
  }
  return [];
}

function mapSubscriber(row: any): Subscriber {
  return {
    id: row.id,
    siteId: row.siteId,
    email: row.email,
    name: row.name,
    status: (row.status || 'SUBSCRIBED') as SubscriberStatus,
    tags: toStringArray(row.tags),
    source: row.source || 'Website',
    beehiivId: row.beehiivId || null,
    beehiivStatus: row.beehiivStatus || null,
    metadata: (row.metadata as Record<string, any>) || null,
    subscribedAt: row.subscribedAt instanceof Date ? row.subscribedAt.toISOString() : String(row.subscribedAt),
    unsubscribedAt: row.unsubscribedAt
      ? row.unsubscribedAt instanceof Date
        ? row.unsubscribedAt.toISOString()
        : String(row.unsubscribedAt)
      : null,
  };
}

function mapCampaign(row: any): NewsletterCampaign {
  const recipientCount = Number(row.recipientCount || 0);
  const openCount = Number(row.openCount || 0);
  const clickCount = Number(row.clickCount || 0);
  return {
    id: row.id,
    siteId: row.siteId,
    title: row.subject,
    subject: row.subject,
    subjectLine: row.subject,
    previewText: row.previewText,
    contentHtml: row.contentHtml,
    htmlContent: row.contentHtml,
    status: (row.status || 'DRAFT') as NewsletterCampaign['status'],
    provider: row.provider || 'RESEND',
    beehiivPostId: row.beehiivPostId || null,
    targetTags: [],
    recipientCount,
    recipientsCount: recipientCount,
    openCount,
    clickCount,
    scheduledAt: row.scheduledAt ? new Date(row.scheduledAt).toISOString() : null,
    sentAt: row.sentAt ? new Date(row.sentAt).toISOString() : null,
    openRate: recipientCount > 0 ? Math.round((openCount / recipientCount) * 1000) / 10 : 0,
    clickRate: recipientCount > 0 ? Math.round((clickCount / recipientCount) * 1000) / 10 : 0,
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// BEEHIIV CONFIGURATION (PostgreSQL Setting)
// ---------------------------------------------------------------------------

export async function getBeehiivConfig(siteId?: string): Promise<BeehiivConfig> {
  const resolvedSiteId = await resolveActiveSiteId(siteId);
  const defaults = getDefaultBeehiivConfig();
  try {
    const setting = await prisma.setting.findFirst({
      where: { siteId: resolvedSiteId, key: BEEHIIV_CONFIG_KEY },
    });
    if (setting && setting.value && typeof setting.value === 'object') {
      const stored = setting.value as Partial<BeehiivConfig>;
      return {
        ...defaults,
        ...stored,
        beehiivApiKey: stored.beehiivApiKey || defaults.beehiivApiKey,
        beehiivPublicationId: stored.beehiivPublicationId || defaults.beehiivPublicationId,
        defaultTags: Array.isArray(stored.defaultTags) ? stored.defaultTags : defaults.defaultTags,
      };
    }
  } catch (err) {
    console.error('[newsletter-service] Failed to load Beehiiv config:', err);
  }
  return defaults;
}

export async function getMaskedBeehiivConfig(siteId?: string) {
  const cfg = await getBeehiivConfig(siteId);
  return {
    ...cfg,
    beehiivApiKey: maskApiKey(cfg.beehiivApiKey),
    hasApiKey: Boolean(cfg.beehiivApiKey),
    isConfigured: Boolean(cfg.beehiivApiKey && cfg.beehiivPublicationId),
  };
}

export async function updateBeehiivConfig(
  siteId: string | undefined,
  incoming: Partial<BeehiivConfig>
): Promise<BeehiivConfig> {
  const resolvedSiteId = await resolveActiveSiteId(siteId);
  const existing = await getBeehiivConfig(resolvedSiteId);

  const nextApiKey =
    incoming.beehiivApiKey === undefined
      ? existing.beehiivApiKey
      : isMaskedApiKey(incoming.beehiivApiKey)
      ? existing.beehiivApiKey
      : incoming.beehiivApiKey.trim();

  const merged: BeehiivConfig = {
    beehiivApiKey: nextApiKey,
    beehiivPublicationId:
      incoming.beehiivPublicationId !== undefined
        ? incoming.beehiivPublicationId.trim()
        : existing.beehiivPublicationId,
    beehiivAutoSync:
      typeof incoming.beehiivAutoSync === 'boolean' ? incoming.beehiivAutoSync : existing.beehiivAutoSync,
    beehiivSendWelcome:
      typeof incoming.beehiivSendWelcome === 'boolean'
        ? incoming.beehiivSendWelcome
        : existing.beehiivSendWelcome,
    beehiivUtmSource:
      incoming.beehiivUtmSource !== undefined
        ? incoming.beehiivUtmSource.trim() || 'mediabird_website'
        : existing.beehiivUtmSource,
    doubleOptIn: typeof incoming.doubleOptIn === 'boolean' ? incoming.doubleOptIn : existing.doubleOptIn,
    welcomeEmailEnabled:
      typeof incoming.welcomeEmailEnabled === 'boolean'
        ? incoming.welcomeEmailEnabled
        : existing.welcomeEmailEnabled,
    defaultTags: Array.isArray(incoming.defaultTags) ? incoming.defaultTags : existing.defaultTags,
  };

  await prisma.setting.upsert({
    where: { siteId_key: { siteId: resolvedSiteId, key: BEEHIIV_CONFIG_KEY } },
    create: {
      siteId: resolvedSiteId,
      key: BEEHIIV_CONFIG_KEY,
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

// ---------------------------------------------------------------------------
// BEEHIIV API v2 INTEGRATION
// ---------------------------------------------------------------------------

export async function testBeehiivConnection(
  apiKey?: string,
  pubId?: string,
  siteId?: string
): Promise<{
  success: boolean;
  publicationId?: string;
  publicationName?: string;
  activeSubscribers?: number;
  status?: string;
  error?: string;
}> {
  const cfg = await getBeehiivConfig(siteId);
  const effectiveKey = apiKey && !isMaskedApiKey(apiKey) ? apiKey.trim() : cfg.beehiivApiKey;
  const effectivePubId = (pubId || cfg.beehiivPublicationId || '').trim();

  if (!effectiveKey || !effectivePubId) {
    return {
      success: false,
      error: 'Both Beehiiv API Key and Publication ID (pub_...) are required.',
    };
  }

  try {
    const res = await fetch(
      `https://api.beehiiv.com/v2/publications/${encodeURIComponent(effectivePubId)}?expand[]=stats`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${effectiveKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        success: false,
        error: json?.message || json?.errors?.[0]?.message || `Beehiiv HTTP ${res.status}`,
      };
    }

    const pub = json?.data || {};
    return {
      success: true,
      publicationId: pub.id || effectivePubId,
      publicationName: pub.name || 'Connected Publication',
      activeSubscribers: pub.stats?.active_subscriptions ?? pub.active_subscriptions ?? 0,
      status: 'CONNECTED',
    };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'Failed to connect to Beehiiv API v2.',
    };
  }
}

export async function syncSubscriberToBeehiiv(
  subscriber: Subscriber | { id: string; email: string; name?: string | null; source?: string; siteId?: string },
  siteId?: string
): Promise<{ success: boolean; beehiivId?: string; beehiivStatus?: string; error?: string }> {
  const resolvedSiteId = await resolveActiveSiteId(siteId || subscriber.siteId);
  const cfg = await getBeehiivConfig(resolvedSiteId);

  if (!cfg.beehiivApiKey || !cfg.beehiivPublicationId) {
    return { success: false, error: 'Beehiiv API credentials are not configured.' };
  }

  try {
    const body: Record<string, any> = {
      email: subscriber.email,
      reactivate_existing: true,
      send_welcome_email: cfg.beehiivSendWelcome,
      utm_source: cfg.beehiivUtmSource || 'mediabird_website',
      utm_medium: subscriber.source || 'website',
    };

    if (subscriber.name && subscriber.name.trim()) {
      body.custom_fields = [{ name: 'Name', value: subscriber.name.trim() }];
    }

    const res = await fetch(
      `https://api.beehiiv.com/v2/publications/${encodeURIComponent(cfg.beehiivPublicationId)}/subscriptions`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg.beehiivApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      }
    );

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        success: false,
        error: json?.message || json?.errors?.[0]?.message || `Beehiiv HTTP ${res.status}`,
      };
    }

    const data = json?.data || {};
    const beehiivId = data.id || null;
    const beehiivStatus = data.status || 'active';

    if (subscriber.id) {
      await prisma.newsletterSubscriber.update({
        where: { id: subscriber.id },
        data: {
          beehiivId,
          beehiivStatus,
        },
      });
    }

    return { success: true, beehiivId: beehiivId || undefined, beehiivStatus };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Network error syncing to Beehiiv.' };
  }
}

export async function importSubscribersFromBeehiiv(
  siteId?: string
): Promise<{ success: boolean; imported: number; updated: number; total: number; error?: string }> {
  const resolvedSiteId = await resolveActiveSiteId(siteId);
  const cfg = await getBeehiivConfig(resolvedSiteId);

  if (!cfg.beehiivApiKey || !cfg.beehiivPublicationId) {
    return {
      success: false,
      imported: 0,
      updated: 0,
      total: 0,
      error: 'Beehiiv API Key and Publication ID are required.',
    };
  }

  try {
    const res = await fetch(
      `https://api.beehiiv.com/v2/publications/${encodeURIComponent(cfg.beehiivPublicationId)}/subscriptions?limit=100`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${cfg.beehiivApiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        success: false,
        imported: 0,
        updated: 0,
        total: 0,
        error: json?.message || json?.errors?.[0]?.message || `Beehiiv HTTP ${res.status}`,
      };
    }

    const list: any[] = Array.isArray(json?.data) ? json.data : [];
    let imported = 0;
    let updated = 0;

    for (const item of list) {
      const email = String(item.email || '').toLowerCase().trim();
      if (!email || !email.includes('@')) continue;

      const beehiivStatus = String(item.status || 'active');
      const mappedStatus: SubscriberStatus =
        beehiivStatus === 'active'
          ? 'SUBSCRIBED'
          : beehiivStatus === 'validating' || beehiivStatus === 'pending'
          ? 'PENDING_CONFIRMATION'
          : 'UNSUBSCRIBED';

      const existing = await prisma.newsletterSubscriber.findUnique({
        where: { siteId_email: { siteId: resolvedSiteId, email } },
      });

      if (existing) {
        await prisma.newsletterSubscriber.update({
          where: { id: existing.id },
          data: {
            beehiivId: item.id || existing.beehiivId,
            beehiivStatus,
            status: mappedStatus,
          },
        });
        updated++;
      } else {
        await prisma.newsletterSubscriber.create({
          data: {
            siteId: resolvedSiteId,
            email,
            status: mappedStatus,
            source: item.utm_source ? `beehiiv:${item.utm_source}` : 'beehiiv_import',
            tags: ['beehiiv'] as any,
            beehiivId: item.id || null,
            beehiivStatus,
            subscribedAt: item.created ? new Date(item.created * 1000) : new Date(),
          },
        });
        imported++;
      }
    }

    return { success: true, imported, updated, total: list.length };
  } catch (err: any) {
    return {
      success: false,
      imported: 0,
      updated: 0,
      total: 0,
      error: err?.message || 'Failed to pull subscribers from Beehiiv.',
    };
  }
}

export async function pushLocalSubscribersToBeehiiv(
  siteId?: string
): Promise<{ success: boolean; synced: number; failed: number; total: number; error?: string }> {
  const resolvedSiteId = await resolveActiveSiteId(siteId);
  const cfg = await getBeehiivConfig(resolvedSiteId);

  if (!cfg.beehiivApiKey || !cfg.beehiivPublicationId) {
    return {
      success: false,
      synced: 0,
      failed: 0,
      total: 0,
      error: 'Beehiiv API Key and Publication ID are required.',
    };
  }

  const locals = await prisma.newsletterSubscriber.findMany({
    where: { siteId: resolvedSiteId, status: 'SUBSCRIBED' },
    take: 200,
  });

  let synced = 0;
  let failed = 0;

  for (const row of locals) {
    const result = await syncSubscriberToBeehiiv(mapSubscriber(row), resolvedSiteId);
    if (result.success) synced++;
    else failed++;
  }

  return { success: true, synced, failed, total: locals.length };
}

// ---------------------------------------------------------------------------
// SUBSCRIBERS (PostgreSQL)
// ---------------------------------------------------------------------------

export async function getSubscribers(options?: {
  status?: string;
  tag?: string;
  search?: string;
  siteId?: string;
}): Promise<Subscriber[]> {
  const resolvedSiteId = await resolveActiveSiteId(options?.siteId);
  const where: any = { siteId: resolvedSiteId };

  if (options?.status && options.status !== 'ALL') {
    where.status = options.status;
  }

  const rows = await prisma.newsletterSubscriber.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 500,
  });

  let list: Subscriber[] = rows.map(mapSubscriber);

  if (options?.tag && options.tag !== 'ALL') {
    list = list.filter((s: Subscriber) => s.tags.includes(options.tag!));
  }

  if (options?.search && options.search.trim()) {
    const q = options.search.toLowerCase().trim();
    list = list.filter(
      (s: Subscriber) =>
        s.email.toLowerCase().includes(q) ||
        (s.name && s.name.toLowerCase().includes(q)) ||
        s.source.toLowerCase().includes(q) ||
        s.tags.some((t: string) => t.toLowerCase().includes(q))
    );
  }

  return list;
}

export async function subscribePublic(data: {
  email: string;
  name?: string;
  tags?: string[];
  source?: string;
  honeypot?: string;
  siteId?: string;
}): Promise<{
  success: boolean;
  alreadySubscribed?: boolean;
  message: string;
  subscriber?: Subscriber;
  beehiivSynced?: boolean;
}> {
  if (data.honeypot && data.honeypot.trim().length > 0) {
    return { success: true, message: 'Subscription request accepted.' };
  }

  const cleanEmail = data.email?.toLowerCase().trim();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please provide a valid email address.');
  }

  const resolvedSiteId = await resolveActiveSiteId(data.siteId);
  const cfg = await getBeehiivConfig(resolvedSiteId);

  const existing = await prisma.newsletterSubscriber.findUnique({
    where: { siteId_email: { siteId: resolvedSiteId, email: cleanEmail } },
  });

  const incomingTags = Array.isArray(data.tags) && data.tags.length > 0 ? data.tags : cfg.defaultTags;

  if (existing && existing.status === 'SUBSCRIBED') {
    const mergedTags = Array.from(new Set([...toStringArray(existing.tags), ...incomingTags]));
    const updated = await prisma.newsletterSubscriber.update({
      where: { id: existing.id },
      data: {
        name: data.name?.trim() || existing.name,
        tags: mergedTags as any,
      },
    });
    return {
      success: true,
      alreadySubscribed: true,
      message: "You're already subscribed!",
      subscriber: mapSubscriber(updated),
      beehiivSynced: Boolean(updated.beehiivId),
    };
  }

  const nextStatus: SubscriberStatus = cfg.doubleOptIn ? 'PENDING_CONFIRMATION' : 'SUBSCRIBED';

  const savedRow = existing
    ? await prisma.newsletterSubscriber.update({
        where: { id: existing.id },
        data: {
          name: data.name?.trim() || existing.name,
          status: nextStatus,
          tags: Array.from(new Set([...toStringArray(existing.tags), ...incomingTags])) as any,
          source: data.source || existing.source || 'Website',
          unsubscribedAt: null,
          subscribedAt: new Date(),
        },
      })
    : await prisma.newsletterSubscriber.create({
        data: {
          siteId: resolvedSiteId,
          email: cleanEmail,
          name: data.name?.trim() || null,
          status: nextStatus,
          tags: incomingTags as any,
          source: data.source || 'Website',
        },
      });

  let subscriber = mapSubscriber(savedRow);
  let beehiivSynced = false;

  // Auto-sync to Beehiiv if enabled & configured
  if (cfg.beehiivAutoSync && cfg.beehiivApiKey && cfg.beehiivPublicationId) {
    const syncRes = await syncSubscriberToBeehiiv(subscriber, resolvedSiteId);
    if (syncRes.success) {
      beehiivSynced = true;
      subscriber = {
        ...subscriber,
        beehiivId: syncRes.beehiivId || subscriber.beehiivId,
        beehiivStatus: syncRes.beehiivStatus || subscriber.beehiivStatus,
      };
    }
  }

  // Send welcome email via Resend
  if (cfg.welcomeEmailEnabled && subscriber.status === 'SUBSCRIBED') {
    try {
      await sendWelcomeSubscriberEmail({
        siteId: resolvedSiteId,
        email: cleanEmail,
        name: subscriber.name,
        subscriberId: subscriber.id,
      });
    } catch (err) {
      console.warn('[newsletter-service] Welcome email failed:', err);
    }
  }

  return {
    success: true,
    alreadySubscribed: false,
    message: cfg.doubleOptIn
      ? 'Please check your email to confirm your subscription.'
      : `You're all set! ${cleanEmail} has been subscribed to MediaBird Weekly.`,
    subscriber,
    beehiivSynced,
  };
}

export async function unsubscribePublic(email: string, siteId?: string): Promise<boolean> {
  const cleanEmail = email?.toLowerCase().trim();
  if (!cleanEmail) return false;
  const resolvedSiteId = await resolveActiveSiteId(siteId);

  const result = await prisma.newsletterSubscriber.updateMany({
    where: { siteId: resolvedSiteId, email: cleanEmail },
    data: {
      status: 'UNSUBSCRIBED',
      unsubscribedAt: new Date(),
    },
  });

  return result.count > 0;
}

export async function saveSubscriber(
  subscriber: Partial<Subscriber>,
  siteId?: string
): Promise<Subscriber> {
  if (!subscriber.email) throw new Error('Email is required.');
  const cleanEmail = subscriber.email.toLowerCase().trim();
  const resolvedSiteId = await resolveActiveSiteId(siteId || subscriber.siteId);

  const existing = await prisma.newsletterSubscriber.findUnique({
    where: { siteId_email: { siteId: resolvedSiteId, email: cleanEmail } },
  });

  const row = existing
    ? await prisma.newsletterSubscriber.update({
        where: { id: existing.id },
        data: {
          name: subscriber.name !== undefined ? subscriber.name : existing.name,
          status: subscriber.status || existing.status,
          tags: (subscriber.tags ?? toStringArray(existing.tags)) as any,
          source: subscriber.source || existing.source,
        },
      })
    : await prisma.newsletterSubscriber.create({
        data: {
          siteId: resolvedSiteId,
          email: cleanEmail,
          name: subscriber.name?.trim() || null,
          status: subscriber.status || 'SUBSCRIBED',
          tags: (subscriber.tags || ['general-newsletter']) as any,
          source: subscriber.source || 'admin_manual',
        },
      });

  const mapped = mapSubscriber(row);

  // Auto-sync new manual subscriber to Beehiiv if enabled
  const cfg = await getBeehiivConfig(resolvedSiteId);
  if (cfg.beehiivAutoSync && cfg.beehiivApiKey && cfg.beehiivPublicationId && !mapped.beehiivId) {
    await syncSubscriberToBeehiiv(mapped, resolvedSiteId).catch(() => {});
  }

  return mapped;
}

export async function deleteSubscriber(id: string): Promise<boolean> {
  try {
    await prisma.newsletterSubscriber.delete({ where: { id } });
    return true;
  } catch {
    return false;
  }
}

export async function importSubscribers(
  rawText: string,
  defaultTags: string[] = [],
  siteId?: string
): Promise<{ imported: number; skipped: number }> {
  const resolvedSiteId = await resolveActiveSiteId(siteId);
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let imported = 0;
  let skipped = 0;

  for (const line of lines) {
    const parts = line.split(',').map((p) => p.trim());
    const email = parts[0]?.toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      skipped++;
      continue;
    }

    const name = parts[1] || undefined;
    const extraTags = parts.slice(2).filter(Boolean);
    const tags = Array.from(new Set([...defaultTags, ...extraTags]));

    const existing = await prisma.newsletterSubscriber.findUnique({
      where: { siteId_email: { siteId: resolvedSiteId, email } },
    });

    if (existing) {
      const mergedTags = Array.from(new Set([...toStringArray(existing.tags), ...tags]));
      await prisma.newsletterSubscriber.update({
        where: { id: existing.id },
        data: {
          name: existing.name || name || null,
          tags: mergedTags as any,
        },
      });
    } else {
      await prisma.newsletterSubscriber.create({
        data: {
          siteId: resolvedSiteId,
          email,
          name: name || null,
          status: 'SUBSCRIBED',
          tags: (tags.length > 0 ? tags : ['imported']) as any,
          source: 'csv_import',
        },
      });
    }
    imported++;
  }

  return { imported, skipped };
}

export async function exportSubscribersCsv(siteId?: string): Promise<string> {
  const subscribers = await getSubscribers({ siteId });
  const headers = [
    'id',
    'email',
    'name',
    'status',
    'tags',
    'source',
    'beehiivId',
    'beehiivStatus',
    'subscribedAt',
    'unsubscribedAt',
  ];
  const rows = subscribers.map((s) => [
    s.id,
    `"${s.email.replace(/"/g, '""')}"`,
    `"${(s.name || '').replace(/"/g, '""')}"`,
    s.status,
    `"${s.tags.join(';')}"`,
    `"${s.source.replace(/"/g, '""')}"`,
    s.beehiivId || '',
    s.beehiivStatus || '',
    s.subscribedAt,
    s.unsubscribedAt || '',
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

// ---------------------------------------------------------------------------
// CAMPAIGNS (PostgreSQL)
// ---------------------------------------------------------------------------

export async function getCampaigns(siteId?: string): Promise<NewsletterCampaign[]> {
  const resolvedSiteId = await resolveActiveSiteId(siteId);
  const rows = await prisma.newsletterCampaign.findMany({
    where: { siteId: resolvedSiteId },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  return rows.map(mapCampaign);
}

export async function saveCampaign(
  campaign: Partial<NewsletterCampaign>,
  siteId?: string
): Promise<NewsletterCampaign> {
  const resolvedSiteId = await resolveActiveSiteId(siteId || campaign.siteId);
  const subject = (campaign.subject || campaign.subjectLine || campaign.title || 'Newsletter Update').trim();
  const contentHtml = campaign.contentHtml || campaign.htmlContent || '<p>Newsletter contents</p>';

  if (campaign.id) {
    const existing = await prisma.newsletterCampaign.findUnique({ where: { id: campaign.id } });
    if (existing) {
      const updated = await prisma.newsletterCampaign.update({
        where: { id: campaign.id },
        data: {
          subject,
          previewText: campaign.previewText ?? existing.previewText,
          contentHtml,
          status: campaign.status || existing.status,
          provider: campaign.provider || existing.provider,
        },
      });
      return mapCampaign(updated);
    }
  }

  const created = await prisma.newsletterCampaign.create({
    data: {
      siteId: resolvedSiteId,
      subject,
      previewText: campaign.previewText || null,
      contentHtml,
      status: campaign.status || 'DRAFT',
      provider: campaign.provider || 'RESEND',
    },
  });

  return mapCampaign(created);
}

export async function deleteCampaign(id: string): Promise<boolean> {
  try {
    await prisma.newsletterCampaign.delete({ where: { id } });
    return true;
  } catch {
    return false;
  }
}

export async function sendCampaignBroadcast(
  campaignId: string,
  siteId?: string
): Promise<{ success: boolean; recipientsCount: number; failedCount?: number; error?: string }> {
  const camp = await prisma.newsletterCampaign.findUnique({ where: { id: campaignId } });
  if (!camp) throw new Error('Campaign not found.');

  const resolvedSiteId = await resolveActiveSiteId(siteId || camp.siteId);
  const recipients = await prisma.newsletterSubscriber.findMany({
    where: { siteId: resolvedSiteId, status: 'SUBSCRIBED' },
  });

  if (recipients.length === 0) {
    throw new Error('No active subscribed recipients found.');
  }

  let sentCount = 0;
  let failedCount = 0;
  let lastError: string | undefined;

  for (const recipient of recipients) {
    const res = await sendEmail({
      siteId: resolvedSiteId,
      to: recipient.email,
      subject: camp.subject,
      html: camp.contentHtml,
      metadata: {
        type: 'newsletter_campaign',
        campaignId: camp.id,
        subscriberId: recipient.id,
      },
    });
    if (res.success) sentCount++;
    else {
      failedCount++;
      lastError = res.error;
    }
  }

  if (sentCount === 0) {
    await prisma.newsletterCampaign.update({
      where: { id: camp.id },
      data: { status: 'FAILED' },
    });
    return { success: false, recipientsCount: 0, failedCount, error: lastError || 'All deliveries failed.' };
  }

  await prisma.newsletterCampaign.update({
    where: { id: camp.id },
    data: {
      status: 'SENT',
      sentAt: new Date(),
      recipientCount: sentCount,
    },
  });

  return { success: true, recipientsCount: sentCount, failedCount };
}

export async function getNewsletterStats(siteId?: string) {
  const resolvedSiteId = await resolveActiveSiteId(siteId);
  const [subscribers, campaigns] = await Promise.all([
    prisma.newsletterSubscriber.findMany({ where: { siteId: resolvedSiteId } }),
    prisma.newsletterCampaign.findMany({ where: { siteId: resolvedSiteId } }),
  ]);

  const activeSubscribers = subscribers.filter((s: any) => s.status === 'SUBSCRIBED').length;
  const pendingSubscribers = subscribers.filter((s: any) => s.status === 'PENDING_CONFIRMATION').length;
  const unsubscribed = subscribers.filter((s: any) => s.status === 'UNSUBSCRIBED').length;
  const beehiivSyncedCount = subscribers.filter((s: any) => Boolean(s.beehiivId)).length;
  const totalSubscribers = subscribers.length;
  const sentCampaigns = campaigns.filter((c: any) => c.status === 'SENT').length;

  const thirtyDaysAgo = Date.now() - 1000 * 60 * 60 * 24 * 30;
  const recentSignups = subscribers.filter((s: any) => s.subscribedAt.getTime() >= thirtyDaysAgo).length;
  const priorSubscribers = Math.max(totalSubscribers - recentSignups, 1);
  const thirtyDayGrowthPct =
    totalSubscribers === 0 ? 0 : Math.round((recentSignups / priorSubscribers) * 1000) / 10;

  const allTags = Array.from(new Set(subscribers.flatMap((s: any) => toStringArray(s.tags))));
  const totalRecipientsSent = campaigns.reduce((acc: number, c: any) => acc + (c.recipientCount || 0), 0);
  const totalOpens = campaigns.reduce((acc: number, c: any) => acc + (c.openCount || 0), 0);
  const avgOpenRate =
    totalRecipientsSent > 0 ? Math.round((totalOpens / totalRecipientsSent) * 1000) / 10 : 0;

  return {
    totalSubscribers,
    activeSubscribers,
    pendingSubscribers,
    unsubscribed,
    beehiivSyncedCount,
    sentCampaigns,
    availableTags: allTags,
    thirtyDayGrowthPct,
    avgOpenRate,
  };
}
