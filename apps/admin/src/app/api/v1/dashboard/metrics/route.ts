import { NextRequest, NextResponse } from 'next/server';
import { prisma, EntryStatus } from '@headless/database';
import { resolveSiteContext } from '@/lib/site-context';
import { getAdUnits } from '@/lib/ads-service';
import { guard } from '@/lib/security/guard';

export const dynamic = 'force-dynamic';

function withTimeout<T>(promise: Promise<T>, ms = 5000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('DB Timeout')), ms)),
  ]);
}

type Timeframe = '7d' | '30d' | '90d' | '1y';

interface TimeBucket {
  period: string;
  startDate: Date;
  endDate: Date;
}

function getTimeBuckets(timeframe: Timeframe): {
  buckets: TimeBucket[];
  rangeStart: Date;
  prevRangeStart: Date;
  prevRangeEnd: Date;
} {
  const now = new Date();
  let buckets: TimeBucket[] = [];

  switch (timeframe) {
    case '7d': {
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      for (let i = 6; i >= 0; i--) {
        const start = new Date(now);
        start.setDate(now.getDate() - i);
        start.setHours(0, 0, 0, 0);

        const end = new Date(start);
        end.setHours(23, 59, 59, 999);

        buckets.push({
          period: dayNames[start.getDay()],
          startDate: start,
          endDate: end,
        });
      }
      break;
    }
    case '90d': {
      for (let i = 5; i >= 0; i--) {
        const start = new Date(now);
        start.setDate(now.getDate() - (i + 1) * 15);
        start.setHours(0, 0, 0, 0);
        const end = new Date(now);
        end.setDate(now.getDate() - i * 15);
        end.setHours(23, 59, 59, 999);

        buckets.push({
          period: `Day ${(5 - i) * 15 + 1}-${(6 - i) * 15}`,
          startDate: start,
          endDate: end,
        });
      }
      break;
    }
    case '1y': {
      const currentYear = now.getFullYear();
      buckets = [
        {
          period: 'Q1',
          startDate: new Date(currentYear, 0, 1, 0, 0, 0, 0),
          endDate: new Date(currentYear, 2, 31, 23, 59, 59, 999),
        },
        {
          period: 'Q2',
          startDate: new Date(currentYear, 3, 1, 0, 0, 0, 0),
          endDate: new Date(currentYear, 5, 30, 23, 59, 59, 999),
        },
        {
          period: 'Q3',
          startDate: new Date(currentYear, 6, 1, 0, 0, 0, 0),
          endDate: new Date(currentYear, 8, 30, 23, 59, 59, 999),
        },
        {
          period: 'Q4',
          startDate: new Date(currentYear, 9, 1, 0, 0, 0, 0),
          endDate: new Date(currentYear, 11, 31, 23, 59, 59, 999),
        },
      ];
      break;
    }
    case '30d':
    default: {
      for (let i = 5; i >= 0; i--) {
        const start = new Date(now);
        start.setDate(now.getDate() - (i + 1) * 5);
        start.setHours(0, 0, 0, 0);
        const end = new Date(now);
        end.setDate(now.getDate() - i * 5);
        end.setHours(23, 59, 59, 999);

        const periodLabel = `Day ${30 - (i + 1) * 5 + 1}-${30 - i * 5}`;
        buckets.push({
          period: periodLabel,
          startDate: start,
          endDate: end,
        });
      }
      break;
    }
  }

  const rangeStart = buckets[0].startDate;
  const rangeEnd = buckets[buckets.length - 1].endDate;
  const spanMs = Math.max(86400000, rangeEnd.getTime() - rangeStart.getTime());
  const prevRangeEnd = new Date(rangeStart.getTime() - 1);
  const prevRangeStart = new Date(prevRangeEnd.getTime() - spanMs);

  return { buckets, rangeStart, prevRangeStart, prevRangeEnd };
}

function calcGrowthDelta(current: number, previous: number): number | null {
  if (previous === 0 && current === 0) return null;
  if (previous === 0) return 100;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

function hasSeoMetadata(seo: unknown): boolean {
  if (!seo || typeof seo !== 'object') return false;
  const s = seo as Record<string, unknown>;
  return Boolean(
    (typeof s.title === 'string' && s.title.trim().length > 0) ||
    (typeof s.description === 'string' && s.description.trim().length > 0) ||
    (typeof s.focusKeyword === 'string' && s.focusKeyword.trim().length > 0)
  );
}

function formatRelativeTime(date: Date): string {
  const diffSecs = Math.max(1, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSecs < 60) return `${diffSecs}s ago`;
  if (diffSecs < 3600) return `${Math.floor(diffSecs / 60)}m ago`;
  if (diffSecs < 86400) return `${Math.floor(diffSecs / 3600)}h ago`;
  return `${Math.floor(diffSecs / 86400)}d ago`;
}

export async function GET(req: NextRequest) {
  const sec = await guard(req, {});
  if (!sec.ok) return sec.response;
  const startTime = performance.now();

  try {
    const site = await resolveSiteContext(req);
    const siteId = site?.id || 'site_default_01';

    const searchParams = req.nextUrl.searchParams;
    const timeframeParam = (searchParams.get('timeframe') || '30d') as Timeframe;
    const timeframe: Timeframe = ['7d', '30d', '90d', '1y'].includes(timeframeParam)
      ? timeframeParam
      : '30d';

    const { buckets, rangeStart, prevRangeStart, prevRangeEnd } = getTimeBuckets(timeframe);

    // Execute all real PostgreSQL queries with a generous 5000ms timeout
    const [
      publishedCount,
      draftCount,
      scheduledCount,
      inReviewCount,
      totalEntriesCount,
      entriesInRange,
      prevEntriesCount,
      mediaCount,
      mediaWithAltCount,
      mediaAggregate,
      mediaVariantCount,
      mediaVariants,
      mediaVariantAggregate,
      mediaInRangeCount,
      prevMediaCount,
      usersCount,
      activeUsersCount,
      rolesCount,
      contentTypes,
      totalLeadsCount,
      repliedLeadsCount,
      leadsInRange,
      prevLeadsCount,
      totalSubscribersCount,
      activeSubscribersCount,
      subscribersInRange,
      prevSubscribersCount,
      sentCampaignsAgg,
      totalCommentsCount,
      approvedCommentsCount,
      commentsInRange,
      adEventsInRange,
      prevAdEventsCount,
      activeApiKeysCount,
      webhookDeliveriesCount,
      webhookSuccessCount,
      webhookLatencyAgg,
      auditLogs,
    ] = await withTimeout(
      Promise.all([
        prisma.contentEntry.count({ where: { status: EntryStatus.PUBLISHED } }),
        prisma.contentEntry.count({ where: { status: EntryStatus.DRAFT } }),
        prisma.contentEntry.count({ where: { status: EntryStatus.SCHEDULED } }),
        prisma.contentEntry.count({ where: { status: EntryStatus.IN_REVIEW } }),
        prisma.contentEntry.count(),
        prisma.contentEntry.findMany({
          where: {
            OR: [
              { createdAt: { gte: rangeStart } },
              { publishedAt: { gte: rangeStart } },
              { scheduledPublishAt: { gte: rangeStart } },
            ],
          },
          select: {
            id: true,
            status: true,
            createdAt: true,
            updatedAt: true,
            publishedAt: true,
            scheduledPublishAt: true,
            seo: true,
          },
        }),
        prisma.contentEntry.count({
          where: { createdAt: { gte: prevRangeStart, lte: prevRangeEnd } },
        }),
        prisma.media.count(),
        prisma.media.count({
          where: {
            altText: { not: null },
            NOT: { altText: '' },
          },
        }),
        prisma.media.aggregate({
          _sum: { size: true, originalSize: true },
        }),
        prisma.mediaVariant.count(),
        prisma.mediaVariant.findMany({
          select: { presetSlug: true, format: true, fileSize: true },
        }),
        prisma.mediaVariant.aggregate({
          _sum: { fileSize: true },
        }),
        prisma.media.count({ where: { createdAt: { gte: rangeStart } } }),
        prisma.media.count({ where: { createdAt: { gte: prevRangeStart, lte: prevRangeEnd } } }),
        prisma.user.count(),
        prisma.user.count({ where: { isActive: true } }),
        prisma.role.count(),
        prisma.contentType.findMany({
          include: { _count: { select: { entries: true } } },
          orderBy: { name: 'asc' },
        }),
        prisma.cmsFormSubmission.count(),
        prisma.cmsFormSubmission.count({
          where: { status: { in: ['READ', 'REPLIED'] } },
        }),
        prisma.cmsFormSubmission.findMany({
          where: { createdAt: { gte: rangeStart } },
          select: { id: true, createdAt: true, status: true },
        }),
        prisma.cmsFormSubmission.count({
          where: { createdAt: { gte: prevRangeStart, lte: prevRangeEnd } },
        }),
        prisma.newsletterSubscriber.count(),
        prisma.newsletterSubscriber.count({ where: { status: 'SUBSCRIBED' } }),
        prisma.newsletterSubscriber.findMany({
          where: { createdAt: { gte: rangeStart } },
          select: { id: true, createdAt: true, status: true },
        }),
        prisma.newsletterSubscriber.count({
          where: { createdAt: { gte: prevRangeStart, lte: prevRangeEnd } },
        }),
        prisma.newsletterCampaign.aggregate({
          where: { status: 'SENT' },
          _sum: { recipientCount: true, openCount: true, clickCount: true },
        }),
        prisma.comment.count(),
        prisma.comment.count({ where: { status: 'APPROVED' } }),
        prisma.comment.findMany({
          where: { createdAt: { gte: rangeStart } },
          select: { id: true, createdAt: true },
        }),
        prisma.adImpressionEvent.findMany({
          where: { createdAt: { gte: rangeStart } },
          select: { id: true, eventType: true, createdAt: true },
        }),
        prisma.adImpressionEvent.count({
          where: { createdAt: { gte: prevRangeStart, lte: prevRangeEnd } },
        }),
        prisma.apiKey.count({ where: { revokedAt: null } }),
        prisma.webhookDelivery.count(),
        prisma.webhookDelivery.count({ where: { success: true } }),
        prisma.webhookDelivery.aggregate({ _avg: { durationMs: true } }),
        prisma.auditLog.findMany({
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: { actor: { select: { name: true, email: true } } },
        }),
      ]),
      5000
    );

    const counts = {
      totalEntries: totalEntriesCount,
      publishedCount,
      draftCount,
      scheduledCount,
      inReviewCount,
      mediaCount,
      mediaVariantCount,
      usersCount,
      contentTypesCount: contentTypes.length,
    };

    // 1. Real Content Velocity grouped by date buckets (0 is real, no synthetic backfill)
    const contentVelocity = buckets.map((bucket) => {
      const published = entriesInRange.filter((e: any) => {
        if (e.status !== EntryStatus.PUBLISHED) return false;
        const d = e.publishedAt ? new Date(e.publishedAt) : new Date(e.createdAt);
        return d >= bucket.startDate && d <= bucket.endDate;
      }).length;

      const drafts = entriesInRange.filter((e: any) => {
        if (e.status !== EntryStatus.DRAFT && e.status !== EntryStatus.IN_REVIEW) return false;
        const d = new Date(e.createdAt);
        return d >= bucket.startDate && d <= bucket.endDate;
      }).length;

      const scheduled = entriesInRange.filter((e: any) => {
        if (e.status !== EntryStatus.SCHEDULED) return false;
        const d = e.scheduledPublishAt ? new Date(e.scheduledPublishAt) : new Date(e.updatedAt);
        return d >= bucket.startDate && d <= bucket.endDate;
      }).length;

      return {
        period: bucket.period,
        published,
        drafts,
        scheduled,
      };
    });

    const peakVelocity = contentVelocity.reduce(
      (max, b) => Math.max(max, b.published + b.drafts + b.scheduled),
      0
    );

    // 2. Real Audience & Community Growth grouped by date buckets
    const audienceGrowth = buckets.map((bucket) => {
      const subscribers = subscribersInRange.filter((s: any) => {
        const d = new Date(s.createdAt);
        return d >= bucket.startDate && d <= bucket.endDate;
      }).length;

      const leads = leadsInRange.filter((l: any) => {
        const d = new Date(l.createdAt);
        return d >= bucket.startDate && d <= bucket.endDate;
      }).length;

      const comments = commentsInRange.filter((c: any) => {
        const d = new Date(c.createdAt);
        return d >= bucket.startDate && d <= bucket.endDate;
      }).length;

      return {
        period: bucket.period,
        subscribers,
        leads,
        comments,
      };
    });

    // 3. Real Cloudflare R2 DAM Media Variant Distribution
    const variantCounts: Record<string, number> = {
      Hero: 0,
      Medium: 0,
      Card: 0,
      Thumbnail: 0,
      Custom: 0,
    };

    let webpVariantsCount = 0;
    for (const v of mediaVariants) {
      if ((v.format || '').toLowerCase() === 'webp') webpVariantsCount++;
      const slug = (v.presetSlug || '').toLowerCase();
      if (slug.includes('hero')) variantCounts.Hero++;
      else if (slug.includes('medium')) variantCounts.Medium++;
      else if (slug.includes('card')) variantCounts.Card++;
      else if (slug.includes('thumb')) variantCounts.Thumbnail++;
      else variantCounts.Custom++;
    }

    const mediaStorage = [
      { name: 'Hero', value: variantCounts.Hero, fill: '#3b82f6' },
      { name: 'Medium', value: variantCounts.Medium, fill: '#10b981' },
      { name: 'Card', value: variantCounts.Card, fill: '#f59e0b' },
      { name: 'Thumbnail', value: variantCounts.Thumbnail, fill: '#8b5cf6' },
      { name: 'Custom', value: variantCounts.Custom, fill: '#06b6d4' },
    ];

    const totalMediaBytes = (mediaAggregate._sum.size || 0) + (mediaVariantAggregate._sum.fileSize || 0);
    const totalOriginalBytes = mediaAggregate._sum.originalSize || mediaAggregate._sum.size || 0;
    const savedBytes = Math.max(0, totalOriginalBytes - (mediaVariantAggregate._sum.fileSize || 0));

    // 4. Real Ad Monetization Telemetry (Impressions & Clicks from AdImpressionEvent)
    let activeAdUnitsCount = 0;
    try {
      const adUnits = getAdUnits();
      activeAdUnitsCount = adUnits.filter((u) => u.isActive).length;
    } catch {
      activeAdUnitsCount = 0;
    }

    const monetization = buckets.map((bucket) => {
      let impressions = 0;
      let clicks = 0;
      for (const evt of adEventsInRange) {
        const d = new Date(evt.createdAt);
        if (d >= bucket.startDate && d <= bucket.endDate) {
          if (evt.eventType === 'click') clicks++;
          else impressions++;
        }
      }
      const ctr = impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0;
      return {
        period: bucket.period,
        impressions,
        clicks,
        ctr,
      };
    });

    const totalImpressionsInRange = monetization.reduce((sum, b) => sum + b.impressions, 0);
    const totalClicksInRange = monetization.reduce((sum, b) => sum + b.clicks, 0);
    const overallCtrPct =
      totalImpressionsInRange > 0
        ? Number(((totalClicksInRange / totalImpressionsInRange) * 100).toFixed(2))
        : 0;

    // 5. Real Platform Health Radar computed from actual DB ratios
    const publishedEntriesInSample = entriesInRange.filter((e: any) => e.status === EntryStatus.PUBLISHED);
    const seoCoveredCount = publishedEntriesInSample.filter((e: any) => hasSeoMetadata(e.seo)).length;
    const seoHealthPct =
      publishedEntriesInSample.length > 0
        ? Math.round((seoCoveredCount / publishedEntriesInSample.length) * 100)
        : 0;

    const publishRatioPct =
      totalEntriesCount > 0 ? Math.round((publishedCount / totalEntriesCount) * 100) : 0;

    const altTextCoveragePct =
      mediaCount > 0 ? Math.round((mediaWithAltCount / mediaCount) * 100) : 0;

    const rbacHealthPct =
      usersCount > 0 ? Math.round((activeUsersCount / usersCount) * 100) : 0;

    const subscriberActivePct =
      totalSubscribersCount > 0
        ? Math.round((activeSubscribersCount / totalSubscribersCount) * 100)
        : 0;

    const webhookSuccessRatePct =
      webhookDeliveriesCount > 0
        ? Number(((webhookSuccessCount / webhookDeliveriesCount) * 100).toFixed(1))
        : null;

    const apiReliabilityScore =
      webhookSuccessRatePct !== null ? Math.round(webhookSuccessRatePct) : activeApiKeysCount > 0 ? 100 : 0;

    const healthRadar = [
      { metric: 'SEO Metadata', score: seoHealthPct, benchmark: 85 },
      { metric: 'Publish Ratio', score: publishRatioPct, benchmark: 75 },
      { metric: 'Media Alt-Text', score: altTextCoveragePct, benchmark: 85 },
      { metric: 'Active RBAC', score: rbacHealthPct, benchmark: 90 },
      { metric: 'Subscriber Health', score: subscriberActivePct, benchmark: 80 },
      { metric: 'Webhook Delivery', score: apiReliabilityScore, benchmark: 95 },
    ];

    // 6. Real Workflows / Editorial Ratios
    const leadsHandledPct =
      totalLeadsCount > 0 ? Math.round((repliedLeadsCount / totalLeadsCount) * 100) : 0;
    const commentsApprovedPct =
      totalCommentsCount > 0 ? Math.round((approvedCommentsCount / totalCommentsCount) * 100) : 0;

    const workflows = [
      { name: 'Published Ratio', value: publishRatioPct, fill: '#8b5cf6' },
      { name: 'SEO Coverage', value: seoHealthPct, fill: '#f59e0b' },
      { name: 'Media Alt-Text', value: altTextCoveragePct, fill: '#10b981' },
      { name: 'Comments Approved', value: commentsApprovedPct, fill: '#3b82f6' },
    ];

    // 7. Real Content Type Distribution (actual entry counts per model)
    const paletteColors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4', '#f43f5e'];
    const contentTypeDistribution = contentTypes.map((ct: any, idx: number) => ({
      model: ct.name,
      entries: ct._count?.entries || 0,
      fill: paletteColors[idx % paletteColors.length],
    }));

    // 8. Real Audit Log Events (return [] if empty — never fake events)
    const recentEvents = auditLogs.map((log: any, i: number) => {
      const action = log.action || 'system.event';
      let badgeText = 'SYS';
      let badgeColor = 'bg-blue-500/10 text-blue-500';

      if (action.includes('content')) {
        badgeText = 'CONTENT';
        badgeColor = 'bg-emerald-500/10 text-emerald-500';
      } else if (action.includes('media')) {
        badgeText = 'DAM';
        badgeColor = 'bg-amber-500/10 text-amber-500';
      } else if (action.includes('auth')) {
        badgeText = 'AUTH';
        badgeColor = 'bg-cyan-500/10 text-cyan-500';
      } else if (action.includes('setting') || action.includes('branding')) {
        badgeText = 'CONFIG';
        badgeColor = 'bg-purple-500/10 text-purple-500';
      } else if (action.includes('taxonomy')) {
        badgeText = 'TAX';
        badgeColor = 'bg-violet-500/10 text-violet-500';
      }

      return {
        id: log.id || `evt_${i}`,
        badgeText,
        badgeColor,
        title: `${action.replace(/\./g, ' ').toUpperCase()} by ${log.actor?.name || 'System'}`,
        description:
          log.metadata && typeof log.metadata === 'object' && Object.keys(log.metadata as object).length > 0
            ? JSON.stringify(log.metadata)
            : `Action performed on ${log.entityType}`,
        time: formatRelativeTime(new Date(log.createdAt)),
      };
    });

    // 9. Period-over-period deltas & KPI summary
    const sentRecipients = sentCampaignsAgg._sum.recipientCount || 0;
    const sentOpens = sentCampaignsAgg._sum.openCount || 0;
    const avgOpenRatePct =
      sentRecipients > 0 ? Number(((sentOpens / sentRecipients) * 100).toFixed(1)) : null;

    const kpis = {
      content: {
        total: totalEntriesCount,
        published: publishedCount,
        draft: draftCount,
        scheduled: scheduledCount,
        inReview: inReviewCount,
        publishRatePct: publishRatioPct,
        deltaPct: calcGrowthDelta(entriesInRange.length, prevEntriesCount),
        peakVelocity,
      },
      media: {
        totalMedia: mediaCount,
        totalVariants: mediaVariantCount,
        webpVariants: webpVariantsCount,
        totalBytes: totalMediaBytes,
        savedBytes,
        altTextCoveragePct,
        deltaPct: calcGrowthDelta(mediaInRangeCount, prevMediaCount),
      },
      leads: {
        total: totalLeadsCount,
        inRange: leadsInRange.length,
        handledPct: leadsHandledPct,
        deltaPct: calcGrowthDelta(leadsInRange.length, prevLeadsCount),
      },
      subscribers: {
        total: totalSubscribersCount,
        active: activeSubscribersCount,
        inRange: subscribersInRange.length,
        avgOpenRatePct,
        deltaPct: calcGrowthDelta(subscribersInRange.length, prevSubscribersCount),
      },
      comments: {
        total: totalCommentsCount,
        approved: approvedCommentsCount,
        inRange: commentsInRange.length,
      },
      ads: {
        impressions: totalImpressionsInRange,
        clicks: totalClicksInRange,
        ctrPct: overallCtrPct,
        activeUnits: activeAdUnitsCount,
        deltaPct: calcGrowthDelta(adEventsInRange.length, prevAdEventsCount),
      },
      api: {
        activeApiKeys: activeApiKeysCount,
        webhookDeliveries: webhookDeliveriesCount,
        webhookSuccessRatePct,
        avgWebhookLatencyMs:
          webhookLatencyAgg._avg.durationMs != null
            ? Math.round(webhookLatencyAgg._avg.durationMs)
            : null,
        rolesCount,
        activeUsersCount,
      },
    };

    const durationMs = Math.round(performance.now() - startTime);

    return NextResponse.json({
      success: true,
      timeframe,
      counts,
      kpis,
      contentVelocity,
      audienceGrowth,
      mediaStorage,
      monetization,
      healthRadar,
      workflows,
      contentTypeDistribution,
      recentEvents,
      metadata: {
        siteId,
        generatedAt: new Date().toISOString(),
        latencyMs: durationMs,
        isProduction: process.env.NODE_ENV === 'production',
        databaseEngine: 'PostgreSQL',
      },
    });
  } catch (err: any) {
    console.error('[DashboardMetricsGET] Error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to aggregate dashboard metrics' },
      { status: 500 }
    );
  }
}
