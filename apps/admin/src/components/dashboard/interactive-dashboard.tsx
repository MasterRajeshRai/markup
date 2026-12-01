'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  RadialBarChart,
  RadialBar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { cn } from '@/lib/utils';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  DollarSign,
  FileSpreadsheet,
  FileText,
  Flame,
  GitBranch,
  Image as ImageIcon,
  Key,
  Layers,
  Mail,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';

export interface DashboardMetricsProps {
  publishedCount: number;
  draftCount: number;
  scheduledCount: number;
  mediaCount: number;
  usersCount: number;
  contentTypesCount: number;
}

type Timeframe = '7d' | '30d' | '90d' | '1y';
type ModuleFilter = 'all' | 'content' | 'audience' | 'media' | 'revenue' | 'system';

const PALETTE = {
  blue: '#3b82f6',
  emerald: '#10b981',
  amber: '#f59e0b',
  purple: '#8b5cf6',
  cyan: '#06b6d4',
  rose: '#f43f5e',
  indigo: '#6366f1',
};

const contentVelocityConfig: ChartConfig = {
  published: { label: 'Published', color: PALETTE.blue },
  drafts: { label: 'Drafts & Review', color: PALETTE.emerald },
  scheduled: { label: 'Scheduled', color: PALETTE.amber },
};

const audienceGrowthConfig: ChartConfig = {
  subscribers: { label: 'Newsletter Subscriptions', color: PALETTE.blue },
  leads: { label: 'Form Submissions', color: PALETTE.emerald },
  comments: { label: 'Comments', color: PALETTE.purple },
};

const mediaStorageConfig: ChartConfig = {
  Hero: { label: 'Hero', color: PALETTE.blue },
  Medium: { label: 'Medium', color: PALETTE.emerald },
  Card: { label: 'Card', color: PALETTE.amber },
  Thumbnail: { label: 'Thumbnail', color: PALETTE.purple },
  Custom: { label: 'Custom', color: PALETTE.cyan },
};

const monetizationConfig: ChartConfig = {
  impressions: { label: 'Ad Impressions', color: PALETTE.emerald },
  clicks: { label: 'Ad Clicks', color: PALETTE.amber },
};

const healthRadarConfig: ChartConfig = {
  score: { label: 'Actual Score (%)', color: PALETTE.blue },
  benchmark: { label: 'Target (%)', color: PALETTE.emerald },
};

const workflowsConfig: ChartConfig = {
  value: { label: 'Coverage (%)', color: PALETTE.blue },
};

const contentTypeConfig: ChartConfig = {
  entries: { label: 'Entries', color: PALETTE.cyan },
};

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  return `${val >= 10 || idx === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[idx]}`;
}

function DeltaBadge({ delta }: { delta: number | null | undefined }) {
  if (delta === null || delta === undefined) {
    return <span className="text-[11px] text-muted-foreground">No prior data</span>;
  }
  const isPositive = delta >= 0;
  return (
    <span
      className={cn(
        'inline-flex items-center text-xs font-medium',
        isPositive ? 'text-emerald-500' : 'text-rose-500'
      )}
    >
      {isPositive ? (
        <TrendingUp className="h-3 w-3 mr-0.5" />
      ) : (
        <TrendingDown className="h-3 w-3 mr-0.5" />
      )}
      {isPositive ? `+${delta}%` : `${delta}%`}
    </span>
  );
}

export function InteractiveDashboard({
  publishedCount,
  draftCount,
  scheduledCount,
  mediaCount,
  usersCount,
  contentTypesCount,
}: DashboardMetricsProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('30d');
  const [activeModule, setActiveModule] = useState<ModuleFilter>('all');
  const [barLayout, setBarLayout] = useState<'grouped' | 'stacked'>('grouped');
  const [eventTickerIndex, setEventTickerIndex] = useState<number>(0);

  const [liveMetrics, setLiveMetrics] = useState<any>(null);
  const [isLive, setIsLive] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [liveCounts, setLiveCounts] = useState<DashboardMetricsProps>({
    publishedCount,
    draftCount,
    scheduledCount,
    mediaCount,
    usersCount,
    contentTypesCount,
  });

  const fetchLiveMetrics = useCallback(
    async (tf: Timeframe = timeframe, manual = false) => {
      if (manual) setIsRefreshing(true);
      try {
        const res = await fetch(`/api/v1/dashboard/metrics?timeframe=${tf}`, { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json.success) {
            setLiveMetrics(json);
            setLastUpdated(new Date());
            if (json.counts) {
              setLiveCounts({
                publishedCount: json.counts.publishedCount ?? 0,
                draftCount: json.counts.draftCount ?? 0,
                scheduledCount: json.counts.scheduledCount ?? 0,
                mediaCount: json.counts.mediaCount ?? 0,
                usersCount: json.counts.usersCount ?? 0,
                contentTypesCount: json.counts.contentTypesCount ?? 0,
              });
            }
          }
        }
      } catch (e) {
        console.warn('[InteractiveDashboard] Failed to fetch live metrics', e);
      } finally {
        if (manual) setIsRefreshing(false);
      }
    },
    [timeframe]
  );

  useEffect(() => {
    fetchLiveMetrics(timeframe);
  }, [timeframe, fetchLiveMetrics]);

  useEffect(() => {
    if (!isLive) return;
    const interval = setInterval(() => {
      fetchLiveMetrics(timeframe);
    }, 15000);
    return () => clearInterval(interval);
  }, [isLive, timeframe, fetchLiveMetrics]);

  const activeEvents = useMemo(() => {
    if (Array.isArray(liveMetrics?.recentEvents)) {
      return liveMetrics.recentEvents;
    }
    return [];
  }, [liveMetrics]);

  useEffect(() => {
    if (activeEvents.length === 0) return;
    const interval = setInterval(() => {
      setEventTickerIndex((prev) => (prev + 1) % activeEvents.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [activeEvents]);

  const kpis = liveMetrics?.kpis;
  const contentVelocityData = useMemo(
    () => (Array.isArray(liveMetrics?.contentVelocity) ? liveMetrics.contentVelocity : []),
    [liveMetrics]
  );
  const audienceGrowthData = useMemo(
    () => (Array.isArray(liveMetrics?.audienceGrowth) ? liveMetrics.audienceGrowth : []),
    [liveMetrics]
  );
  const mediaStorageData = useMemo(
    () => (Array.isArray(liveMetrics?.mediaStorage) ? liveMetrics.mediaStorage : []),
    [liveMetrics]
  );
  const hasMediaVariants = useMemo(
    () => mediaStorageData.some((d: any) => (d.value || 0) > 0),
    [mediaStorageData]
  );
  const monetizationData = useMemo(
    () => (Array.isArray(liveMetrics?.monetization) ? liveMetrics.monetization : []),
    [liveMetrics]
  );
  const healthRadarData = useMemo(
    () => (Array.isArray(liveMetrics?.healthRadar) ? liveMetrics.healthRadar : []),
    [liveMetrics]
  );
  const workflowsData = useMemo(
    () => (Array.isArray(liveMetrics?.workflows) ? liveMetrics.workflows : []),
    [liveMetrics]
  );
  const contentTypeData = useMemo(
    () =>
      Array.isArray(liveMetrics?.contentTypeDistribution)
        ? liveMetrics.contentTypeDistribution
        : [],
    [liveMetrics]
  );

  const totalEntriesCount =
    kpis?.content?.total ??
    liveCounts.publishedCount + liveCounts.draftCount + liveCounts.scheduledCount;
  const totalMediaCount = kpis?.media?.totalMedia ?? liveCounts.mediaCount;
  const totalVariantsCount = kpis?.media?.totalVariants ?? 0;
  const totalLeads = kpis?.leads?.total ?? 0;
  const totalSubscribers = kpis?.subscribers?.total ?? 0;
  const totalAdImpressions = kpis?.ads?.impressions ?? 0;
  const totalAdClicks = kpis?.ads?.clicks ?? 0;

  const avgHealthScore = useMemo(() => {
    if (!healthRadarData.length) return '0.0';
    const sum = healthRadarData.reduce((acc: number, curr: any) => acc + (curr.score || 0), 0);
    return (sum / healthRadarData.length).toFixed(1);
  }, [healthRadarData]);

  return (
    <div className="space-y-6">
      {/* TOP COMMAND HEADER */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-2 border-b border-border/60">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5 flex-wrap">
              Platform Intelligence
              <button
                type="button"
                onClick={() => setIsLive(!isLive)}
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border transition-all cursor-pointer',
                  isLive
                    ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20'
                    : 'bg-muted/60 text-muted-foreground border-border hover:bg-muted'
                )}
                title={
                  isLive
                    ? 'Real-time sync active (every 15s). Click to pause.'
                    : 'Real-time sync paused. Click to resume.'
                }
              >
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    isLive ? 'bg-emerald-500 animate-pulse' : 'bg-muted-foreground'
                  )}
                />
                <span>{isLive ? 'Live Stream (Online)' : 'Stream Paused'}</span>
              </button>
              {lastUpdated && (
                <span className="text-[11px] font-mono text-muted-foreground/80 hidden sm:inline-block">
                  Synced {lastUpdated.toLocaleTimeString()}
                </span>
              )}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Live PostgreSQL metrics across content, audience capture, Cloudflare R2 media, ads telemetry, and API delivery.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          <Button
            variant="outline"
            size="sm"
            disabled={isRefreshing}
            onClick={() => fetchLiveMetrics(timeframe, true)}
            className="h-9 px-3 text-xs gap-1.5 border-border/80 bg-card hover:bg-accent hover:text-foreground shadow-2xs cursor-pointer"
            title="Fetch live database metrics immediately"
          >
            <RefreshCw className={cn('h-3.5 w-3.5 text-primary', isRefreshing && 'animate-spin')} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync Now'}</span>
          </Button>

          <div className="inline-flex items-center rounded-lg border border-border/80 bg-muted/30 p-1 text-xs font-medium shadow-2xs">
            {(['7d', '30d', '90d', '1y'] as Timeframe[]).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={cn(
                  'px-3 py-1.5 rounded-md transition-all cursor-pointer font-medium',
                  timeframe === tf
                    ? 'bg-primary text-primary-foreground shadow-xs font-semibold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                )}
              >
                {tf.toUpperCase()}
              </button>
            ))}
          </div>

          <Link href="/admin/content/articles/new">
            <Button
              variant="outline"
              size="sm"
              className="h-9 px-3 text-xs gap-1.5 border-border/80 bg-card hover:bg-accent hover:text-foreground shadow-2xs cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5 text-blue-500" />
              <span>New Article</span>
            </Button>
          </Link>

          <Link href="/admin/media">
            <Button
              variant="outline"
              size="sm"
              className="h-9 px-3 text-xs gap-1.5 border-border/80 bg-card hover:bg-accent hover:text-foreground shadow-2xs cursor-pointer"
            >
              <ImageIcon className="h-3.5 w-3.5 text-amber-500" />
              <span>Upload Media</span>
            </Button>
          </Link>

          <Link href="/admin/content">
            <Button
              size="sm"
              className="h-9 px-3.5 text-xs gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-xs cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Entry</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* MODULE FILTER TABS */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'all', label: 'All Modules', icon: Sparkles, badge: 'Full Matrix' },
          { id: 'content', label: 'Content & Editorial', icon: FileText, badge: `${liveCounts.publishedCount} Published` },
          { id: 'audience', label: 'Audience & Leads', icon: Users, badge: `${totalSubscribers} Subs` },
          { id: 'media', label: 'Media & R2 DAM', icon: ImageIcon, badge: `${totalMediaCount} Assets` },
          { id: 'revenue', label: 'Ads & Monetization', icon: DollarSign, badge: `${totalAdImpressions} Impr.` },
          { id: 'system', label: 'System & RBAC', icon: ShieldCheck, badge: `${liveCounts.usersCount} Users` },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeModule === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveModule(tab.id as ModuleFilter)}
              className={cn(
                'flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer border',
                isActive
                  ? 'bg-primary/10 text-primary border-primary/30 shadow-xs'
                  : 'bg-card text-muted-foreground border-border/70 hover:bg-accent hover:text-foreground'
              )}
            >
              <Icon className={cn('h-3.5 w-3.5', isActive ? 'text-primary' : 'text-muted-foreground')} />
              <span>{tab.label}</span>
              <span
                className={cn(
                  'text-[10px] px-1.5 py-0.5 rounded-full font-mono',
                  isActive ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                )}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* ROW 1: TOP 6 REAL KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {/* Metric 1: Content Velocity */}
        <Card className="p-4 flex flex-col justify-between rounded-xl bg-card border-border/80 shadow-2xs hover:border-primary/40 transition-colors">
          <div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium uppercase tracking-wider">Content Entries</span>
              <FileText className="h-4 w-4 text-blue-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2 flex-wrap">
              <span className="text-2xl font-bold tracking-tight text-foreground font-mono">
                {totalEntriesCount.toLocaleString()}
              </span>
              <DeltaBadge delta={kpis?.content?.deltaPct} />
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {liveCounts.publishedCount} published • {liveCounts.draftCount} drafts
            </p>
          </div>
          <div className="mt-3 pt-2.5 border-t border-border/40 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Published ratio</span>
            <span className="font-semibold text-foreground">
              {kpis ? `${kpis.content.publishRatePct}%` : '—'}
            </span>
          </div>
        </Card>

        {/* Metric 2: Media DAM Assets */}
        <Card className="p-4 flex flex-col justify-between rounded-xl bg-card border-border/80 shadow-2xs hover:border-primary/40 transition-colors">
          <div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium uppercase tracking-wider">Cloudflare R2 DAM</span>
              <ImageIcon className="h-4 w-4 text-amber-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2 flex-wrap">
              <span className="text-2xl font-bold tracking-tight text-foreground font-mono">
                {totalMediaCount.toLocaleString()}
              </span>
              <DeltaBadge delta={kpis?.media?.deltaPct} />
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {totalVariantsCount.toLocaleString()} variants • {kpis?.media?.webpVariants ?? 0} WebP
            </p>
          </div>
          <div className="mt-3 pt-2.5 border-t border-border/40 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Total storage</span>
            <span className="font-semibold text-foreground">
              {kpis ? formatBytes(kpis.media.totalBytes) : '—'}
            </span>
          </div>
        </Card>

        {/* Metric 3: Inbound Leads */}
        <Card className="p-4 flex flex-col justify-between rounded-xl bg-card border-border/80 shadow-2xs hover:border-primary/40 transition-colors">
          <div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium uppercase tracking-wider">Forms & Leads</span>
              <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2 flex-wrap">
              <span className="text-2xl font-bold tracking-tight text-foreground font-mono">
                {totalLeads.toLocaleString()}
              </span>
              <DeltaBadge delta={kpis?.leads?.deltaPct} />
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {kpis?.leads?.inRange ?? 0} in last {timeframe}
            </p>
          </div>
          <div className="mt-3 pt-2.5 border-t border-border/40 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Reviewed / replied</span>
            <span className="font-semibold text-foreground">
              {kpis && totalLeads > 0 ? `${kpis.leads.handledPct}%` : 'No data yet'}
            </span>
          </div>
        </Card>

        {/* Metric 4: Newsletter Subscribers */}
        <Card className="p-4 flex flex-col justify-between rounded-xl bg-card border-border/80 shadow-2xs hover:border-primary/40 transition-colors">
          <div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium uppercase tracking-wider">Subscribers</span>
              <Mail className="h-4 w-4 text-indigo-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2 flex-wrap">
              <span className="text-2xl font-bold tracking-tight text-foreground font-mono">
                {totalSubscribers.toLocaleString()}
              </span>
              <DeltaBadge delta={kpis?.subscribers?.deltaPct} />
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {kpis?.subscribers?.active ?? 0} active • {kpis?.subscribers?.inRange ?? 0} in {timeframe}
            </p>
          </div>
          <div className="mt-3 pt-2.5 border-t border-border/40 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Avg Open Rate</span>
            <span className="font-semibold text-foreground">
              {kpis?.subscribers?.avgOpenRatePct != null
                ? `${kpis.subscribers.avgOpenRatePct}%`
                : 'No campaigns'}
            </span>
          </div>
        </Card>

        {/* Metric 5: Ad Monetization */}
        <Card className="p-4 flex flex-col justify-between rounded-xl bg-card border-border/80 shadow-2xs hover:border-primary/40 transition-colors">
          <div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium uppercase tracking-wider">Ad Monetization</span>
              <DollarSign className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2 flex-wrap">
              <span className="text-2xl font-bold tracking-tight text-foreground font-mono">
                {totalAdImpressions.toLocaleString()}
              </span>
              <DeltaBadge delta={kpis?.ads?.deltaPct} />
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {totalAdClicks.toLocaleString()} clicks • {kpis?.ads?.ctrPct ?? 0}% CTR
            </p>
          </div>
          <div className="mt-3 pt-2.5 border-t border-border/40 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Active Ad Units</span>
            <span className="font-semibold text-foreground">{kpis?.ads?.activeUnits ?? 0}</span>
          </div>
        </Card>

        {/* Metric 6: Edge API Delivery */}
        <Card className="p-4 flex flex-col justify-between rounded-xl bg-card border-border/80 shadow-2xs hover:border-primary/40 transition-colors">
          <div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium uppercase tracking-wider">Edge API Delivery</span>
              <Zap className="h-4 w-4 text-cyan-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2 flex-wrap">
              <span className="text-2xl font-bold tracking-tight text-foreground font-mono">
                {kpis?.api?.webhookSuccessRatePct != null
                  ? `${kpis.api.webhookSuccessRatePct}%`
                  : `${kpis?.api?.activeApiKeys ?? 0} Keys`}
              </span>
              {kpis?.api?.webhookSuccessRatePct != null && (
                <span className="inline-flex items-center text-xs font-medium text-emerald-500">
                  <CheckCircle2 className="h-3 w-3 mr-0.5" />
                  Webhooks
                </span>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {kpis?.api?.avgWebhookLatencyMs != null
                ? `${kpis.api.avgWebhookLatencyMs}ms avg delivery`
                : `Query latency: ${liveMetrics?.metadata?.latencyMs ?? '—'}ms`}
            </p>
          </div>
          <div className="mt-3 pt-2.5 border-t border-border/40 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Webhook events</span>
            <span className="font-semibold text-foreground">
              {(kpis?.api?.webhookDeliveries ?? 0).toLocaleString()}
            </span>
          </div>
        </Card>
      </div>

      {/* SECTION 2: PRIMARY INTERACTIVE CHARTS */}
      {(activeModule === 'all' || activeModule === 'content' || activeModule === 'audience') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* CHART 1: CONTENT PUBLISHING VELOCITY */}
          <Card className="rounded-xl bg-card border-border/80 shadow-2xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <div>
                <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  Content Publishing Velocity & Output
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Published entries, drafts, and scheduled items over {timeframe.toUpperCase()}.
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs font-mono bg-primary/10 text-primary border-primary/20">
                Real DB Data
              </Badge>
            </CardHeader>
            <CardContent className="pt-2">
              {contentVelocityData.length === 0 ? (
                <div className="h-[280px] flex items-center justify-center text-xs text-muted-foreground">
                  Loading content metrics...
                </div>
              ) : (
                <ChartContainer config={contentVelocityConfig} className="h-[280px] w-full">
                  <AreaChart data={contentVelocityData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="fillPublished" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={PALETTE.blue} stopOpacity={0.7} />
                        <stop offset="95%" stopColor={PALETTE.blue} stopOpacity={0.05} />
                      </linearGradient>
                      <linearGradient id="fillDrafts" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={PALETTE.emerald} stopOpacity={0.7} />
                        <stop offset="95%" stopColor={PALETTE.emerald} stopOpacity={0.05} />
                      </linearGradient>
                      <linearGradient id="fillScheduled" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={PALETTE.amber} stopOpacity={0.7} />
                        <stop offset="95%" stopColor={PALETTE.amber} stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                    <XAxis dataKey="period" tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} tickMargin={8} />
                    <ChartTooltip cursor={true} content={<ChartTooltipContent indicator="dot" />} />
                    <Area
                      type="monotone"
                      dataKey="published"
                      stroke={PALETTE.blue}
                      fill="url(#fillPublished)"
                      strokeWidth={2}
                      stackId="a"
                      isAnimationActive={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="drafts"
                      stroke={PALETTE.emerald}
                      fill="url(#fillDrafts)"
                      strokeWidth={2}
                      stackId="a"
                      isAnimationActive={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="scheduled"
                      stroke={PALETTE.amber}
                      fill="url(#fillScheduled)"
                      strokeWidth={2}
                      stackId="a"
                      isAnimationActive={false}
                    />
                    <ChartLegend content={<ChartLegendContent />} />
                  </AreaChart>
                </ChartContainer>
              )}
            </CardContent>
            <CardFooter className="pt-0 text-xs text-muted-foreground flex items-center justify-between border-t border-border/40 mt-3 py-2.5">
              <span className="flex items-center gap-1.5 font-medium">
                <Flame className="h-3.5 w-3.5 text-orange-500" />
                Peak Bucket: {kpis?.content?.peakVelocity ?? 0} entries
              </span>
              <Link href="/admin/content" className="text-primary hover:underline font-semibold flex items-center gap-1">
                View Content Table <ArrowUpRight className="h-3 w-3" />
              </Link>
            </CardFooter>
          </Card>

          {/* CHART 2: AUDIENCE GROWTH & INBOUND LEADS */}
          <Card className="rounded-xl bg-card border-border/80 shadow-2xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <div>
                <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                  <Users className="h-4 w-4 text-emerald-500" />
                  Audience Growth & Inbound Leads
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Newsletter subscribers, form submissions, and comments over {timeframe.toUpperCase()}.
                </CardDescription>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setBarLayout(barLayout === 'grouped' ? 'stacked' : 'grouped')}
                  className="px-2.5 py-1 text-[11px] rounded-md border border-border/80 bg-accent/40 hover:bg-accent text-foreground font-medium transition-colors cursor-pointer"
                >
                  {barLayout === 'grouped' ? 'Stack Bars' : 'Group Bars'}
                </button>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              {audienceGrowthData.length === 0 ? (
                <div className="h-[280px] flex items-center justify-center text-xs text-muted-foreground">
                  Loading audience metrics...
                </div>
              ) : (
                <ChartContainer config={audienceGrowthConfig} className="h-[280px] w-full">
                  <BarChart data={audienceGrowthData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                    <XAxis dataKey="period" tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} tickMargin={8} />
                    <ChartTooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} content={<ChartTooltipContent indicator="dashed" />} />
                    <Bar
                      dataKey="subscribers"
                      fill={PALETTE.blue}
                      radius={barLayout === 'stacked' ? [0, 0, 0, 0] : [4, 4, 0, 0]}
                      stackId={barLayout === 'stacked' ? 'a' : undefined}
                      isAnimationActive={false}
                    />
                    <Bar
                      dataKey="leads"
                      fill={PALETTE.emerald}
                      radius={barLayout === 'stacked' ? [0, 0, 0, 0] : [4, 4, 0, 0]}
                      stackId={barLayout === 'stacked' ? 'a' : undefined}
                      isAnimationActive={false}
                    />
                    <Bar
                      dataKey="comments"
                      fill={PALETTE.purple}
                      radius={[4, 4, 0, 0]}
                      stackId={barLayout === 'stacked' ? 'a' : undefined}
                      isAnimationActive={false}
                    />
                    <ChartLegend content={<ChartLegendContent />} />
                  </BarChart>
                </ChartContainer>
              )}
            </CardContent>
            <CardFooter className="pt-0 text-xs text-muted-foreground flex items-center justify-between border-t border-border/40 mt-3 py-2.5">
              <span className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                {kpis?.comments?.total ?? 0} total comments • {totalLeads} total leads
              </span>
              <Link href="/admin/forms" className="text-primary hover:underline font-semibold flex items-center gap-1">
                Submissions Inbox <ArrowUpRight className="h-3 w-3" />
              </Link>
            </CardFooter>
          </Card>
        </div>
      )}

      {/* SECTION 3: TRI-PANEL ADVANCED CHARTS */}
      {(activeModule === 'all' || activeModule === 'media' || activeModule === 'revenue' || activeModule === 'system') && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {/* CHART 3: R2 DAM VARIANTS DONUT */}
          <Card className="rounded-xl bg-card border-border/80 shadow-2xs flex flex-col justify-between">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-amber-500" />
                  R2 DAM Image Variants
                </CardTitle>
                <Badge variant="outline" className="text-xs bg-amber-500/10 text-amber-500 border-amber-500/20">
                  Donut
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Real MediaVariant records grouped by crop preset.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              {!hasMediaVariants ? (
                <div className="h-[220px] flex flex-col items-center justify-center text-xs text-muted-foreground text-center px-4">
                  <ImageIcon className="h-8 w-8 text-muted-foreground/30 mb-2" />
                  <span>No media variants generated yet.</span>
                </div>
              ) : (
                <ChartContainer config={mediaStorageConfig} className="h-[220px] w-full">
                  <PieChart>
                    <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                    <Pie
                      data={mediaStorageData.filter((d: any) => d.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={3}
                      isAnimationActive={false}
                    >
                      {mediaStorageData
                        .filter((d: any) => d.value > 0)
                        .map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} stroke="transparent" />
                        ))}
                    </Pie>
                    <ChartLegend content={<ChartLegendContent />} />
                  </PieChart>
                </ChartContainer>
              )}
              <div className="text-center pt-1">
                <div className="text-xl font-bold font-mono tracking-tight text-foreground">
                  {totalMediaCount.toLocaleString()} Assets / {totalVariantsCount.toLocaleString()} Variants
                </div>
                <div className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">
                  Alt-Text Coverage: {kpis?.media?.altTextCoveragePct ?? 0}%
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-0 text-xs text-muted-foreground flex items-center justify-between border-t border-border/40 py-2.5">
              <span>{kpis ? formatBytes(kpis.media.totalBytes) : '0 B'} stored</span>
              <Link href="/admin/media" className="text-primary hover:underline font-semibold flex items-center gap-1">
                Media DAM <ArrowUpRight className="h-3 w-3" />
              </Link>
            </CardFooter>
          </Card>

          {/* CHART 4: AD TELEMETRY (IMPRESSIONS & CLICKS) */}
          <Card className="rounded-xl bg-card border-border/80 shadow-2xs flex flex-col justify-between">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-emerald-500" />
                  Ad Impressions & Clicks
                </CardTitle>
                <Badge variant="outline" className="text-xs bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                  Telemetry
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Recorded AdImpressionEvent volume over {timeframe.toUpperCase()}.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              {monetizationData.length === 0 ? (
                <div className="h-[220px] flex items-center justify-center text-xs text-muted-foreground">
                  No ad telemetry yet.
                </div>
              ) : (
                <ChartContainer config={monetizationConfig} className="h-[220px] w-full">
                  <LineChart data={monetizationData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                    <XAxis dataKey="period" tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis yAxisId="left" allowDecimals={false} tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis yAxisId="right" orientation="right" allowDecimals={false} tickLine={false} axisLine={false} tickMargin={8} />
                    <ChartTooltip cursor={true} content={<ChartTooltipContent indicator="line" />} />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="impressions"
                      stroke={PALETTE.emerald}
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: PALETTE.emerald }}
                      isAnimationActive={false}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="clicks"
                      stroke={PALETTE.amber}
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      dot={{ r: 3, fill: PALETTE.amber }}
                      isAnimationActive={false}
                    />
                    <ChartLegend content={<ChartLegendContent />} />
                  </LineChart>
                </ChartContainer>
              )}
              <div className="text-center pt-1">
                <div className="text-xl font-bold font-mono tracking-tight text-foreground">
                  {totalAdImpressions.toLocaleString()} Impressions
                </div>
                <div className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">
                  {totalAdClicks.toLocaleString()} Clicks • CTR {kpis?.ads?.ctrPct ?? 0}%
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-0 text-xs text-muted-foreground flex items-center justify-between border-t border-border/40 py-2.5">
              <span>{kpis?.ads?.activeUnits ?? 0} active ad units</span>
              <Link href="/admin/ads" className="text-primary hover:underline font-semibold flex items-center gap-1">
                AdSense Settings <ArrowUpRight className="h-3 w-3" />
              </Link>
            </CardFooter>
          </Card>

          {/* CHART 5: PLATFORM HEALTH RADAR */}
          <Card className="rounded-xl bg-card border-border/80 shadow-2xs flex flex-col justify-between">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  Platform Health Radar
                </CardTitle>
                <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                  Live Ratios
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Computed directly from database quality &amp; delivery ratios.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              {healthRadarData.length === 0 ? (
                <div className="h-[220px] flex items-center justify-center text-xs text-muted-foreground">
                  Loading health scores...
                </div>
              ) : (
                <ChartContainer config={healthRadarConfig} className="h-[220px] w-full">
                  <RadarChart data={healthRadarData} outerRadius="65%">
                    <PolarGrid stroke="rgba(255,255,255,0.15)" />
                    <PolarAngleAxis dataKey="metric" tick={{ fontSize: 9.5, fill: 'var(--muted-foreground)' }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Radar
                      name="score"
                      dataKey="score"
                      stroke={PALETTE.blue}
                      fill={PALETTE.blue}
                      fillOpacity={0.35}
                      isAnimationActive={false}
                    />
                    <Radar
                      name="benchmark"
                      dataKey="benchmark"
                      stroke={PALETTE.emerald}
                      fill={PALETTE.emerald}
                      fillOpacity={0.15}
                      isAnimationActive={false}
                    />
                    <ChartLegend content={<ChartLegendContent />} />
                  </RadarChart>
                </ChartContainer>
              )}
              <div className="text-center pt-1">
                <div className="text-xl font-bold font-mono tracking-tight text-foreground">
                  {avgHealthScore} / 100 Avg
                </div>
                <div className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">
                  Live Database Quality Composite
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-0 text-xs text-muted-foreground flex items-center justify-between border-t border-border/40 py-2.5">
              <span>{kpis?.api?.activeUsersCount ?? 0} active users</span>
              <span className="font-semibold text-foreground">{kpis?.api?.rolesCount ?? 0} RBAC roles</span>
            </CardFooter>
          </Card>
        </div>
      )}

      {/* SECTION 4: WORKFLOW RADIAL BAR & CONTENT TYPES HORIZONTAL */}
      {(activeModule === 'all' || activeModule === 'content' || activeModule === 'system') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* CHART 6: EDITORIAL QUALITY & WORKFLOW RINGS */}
          <Card className="rounded-xl bg-card border-border/80 shadow-2xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                  <GitBranch className="h-4 w-4 text-violet-500" />
                  Editorial Coverage & Quality Rings
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Real percentages from published entries, SEO metadata, media alt-text, and comments.
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs font-mono bg-violet-500/10 text-violet-400 border-violet-500/20">
                Radial Bar
              </Badge>
            </CardHeader>
            <CardContent className="pt-2">
              {workflowsData.length === 0 ? (
                <div className="h-[250px] flex items-center justify-center text-xs text-muted-foreground">
                  Loading editorial ratios...
                </div>
              ) : (
                <>
                  <ChartContainer config={workflowsConfig} className="h-[250px] w-full">
                    <RadialBarChart
                      data={workflowsData}
                      innerRadius="30%"
                      outerRadius="100%"
                      barSize={12}
                      startAngle={180}
                      endAngle={0}
                    >
                      <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel nameKey="name" />} />
                      <RadialBar background dataKey="value" cornerRadius={6} isAnimationActive={false} />
                      <ChartLegend content={<ChartLegendContent />} />
                    </RadialBarChart>
                  </ChartContainer>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-border/40 text-center">
                    {workflowsData.map((wf: any, idx: number) => (
                      <div key={idx} className="p-2 rounded-lg bg-muted/20">
                        <div className="text-xs text-muted-foreground">{wf.name}</div>
                        <div className="text-base font-bold text-foreground font-mono">{wf.value}%</div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
            <CardFooter className="pt-0 text-xs text-muted-foreground flex items-center justify-between border-t border-border/40 mt-3 py-2.5">
              <span>{kpis?.content?.inReview ?? 0} entries in review</span>
              <Link href="/admin/workflows" className="text-primary hover:underline font-semibold flex items-center gap-1">
                Workflow Rules <ArrowUpRight className="h-3 w-3" />
              </Link>
            </CardFooter>
          </Card>

          {/* CHART 7: CONTENT MODELS BY ENTRY COUNT */}
          <Card className="rounded-xl bg-card border-border/80 shadow-2xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                  <Layers className="h-4 w-4 text-cyan-500" />
                  Content Models by Entry Count
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Actual stored entries per ContentType in PostgreSQL.
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs font-mono bg-cyan-500/10 text-cyan-400 border-cyan-500/20">
                Horizontal Bar
              </Badge>
            </CardHeader>
            <CardContent className="pt-2">
              {contentTypeData.length === 0 ? (
                <div className="h-[250px] flex items-center justify-center text-xs text-muted-foreground">
                  No content types configured yet.
                </div>
              ) : (
                <ChartContainer config={contentTypeConfig} className="h-[250px] w-full">
                  <BarChart
                    data={contentTypeData}
                    layout="vertical"
                    margin={{ top: 10, right: 20, left: 30, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} opacity={0.3} />
                    <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis
                      dataKey="model"
                      type="category"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      width={110}
                      tick={{ fontSize: 11 }}
                    />
                    <ChartTooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} content={<ChartTooltipContent />} />
                    <Bar dataKey="entries" radius={[0, 4, 4, 0]} isAnimationActive={false}>
                      {contentTypeData.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ChartContainer>
              )}
              <div className="flex items-center justify-between pt-2 border-t border-border/40 text-xs text-muted-foreground px-2">
                <span>
                  Total entries: <strong>{totalEntriesCount.toLocaleString()}</strong>
                </span>
                <span>
                  API latency: <strong>{liveMetrics?.metadata?.latencyMs ?? '—'}ms</strong>
                </span>
              </div>
            </CardContent>
            <CardFooter className="pt-0 text-xs text-muted-foreground flex items-center justify-between border-t border-border/40 mt-3 py-2.5">
              <span>{liveCounts.contentTypesCount} active content types</span>
              <Link href="/admin/content-types" className="text-primary hover:underline font-semibold flex items-center gap-1">
                Schema Builder <ArrowUpRight className="h-3 w-3" />
              </Link>
            </CardFooter>
          </Card>
        </div>
      )}

      {/* SECTION 5: LIVE AUDIT EVENTS & QUICK MODULE SHORTCUTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 rounded-xl bg-card border-border/80 shadow-2xs">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <CardTitle className="text-sm font-bold text-foreground">
                Recent Audit Log Events
              </CardTitle>
            </div>
            <span className="text-[11px] font-mono text-muted-foreground">
              {activeEvents.length} recent record{activeEvents.length === 1 ? '' : 's'}
            </span>
          </CardHeader>
          <CardContent className="space-y-2.5 pt-0">
            {activeEvents.length === 0 ? (
              <div className="py-12 text-center text-xs text-muted-foreground border border-dashed rounded-lg">
                No recent audit events recorded yet. Actions in the CMS will appear here automatically.
              </div>
            ) : (
              activeEvents.map((evt: any, idx: number) => {
                const isCurrent = idx === eventTickerIndex;
                return (
                  <div
                    key={evt.id}
                    className={cn(
                      'flex items-center justify-between p-2.5 rounded-lg border transition-all text-xs',
                      isCurrent
                        ? 'bg-primary/5 border-primary/30 shadow-2xs'
                        : 'bg-muted/10 border-border/40 hover:bg-muted/20'
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={cn(
                          'h-7 px-1.5 rounded-md flex items-center justify-center font-bold text-[10px] shrink-0',
                          evt.badgeColor
                        )}
                      >
                        {evt.badgeText}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-foreground truncate">{evt.title}</div>
                        <div className="text-muted-foreground text-[11px] mt-0.5 truncate">
                          {evt.description}
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-muted-foreground whitespace-nowrap ml-4">
                      {evt.time}
                    </span>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card className="rounded-xl bg-card border-border/80 shadow-2xs flex flex-col justify-between">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-foreground flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber-500" />
              Rapid Module Shortcuts
            </CardTitle>
            <CardDescription className="text-xs">
              One-click access to administrative modules and configuration suites.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 pt-0">
            {[
              { label: 'Cloudflare R2 Media Auto-Crop', href: '/admin/media', icon: ImageIcon, color: 'text-amber-500' },
              { label: 'Editorial Calendar & Schedules', href: '/admin/calendar', icon: Calendar, color: 'text-blue-500' },
              { label: 'Newsletter Campaign Dispatch', href: '/admin/newsletter', icon: Mail, color: 'text-indigo-500' },
              { label: 'Inbound Forms & Lead Inbox', href: '/admin/forms', icon: FileSpreadsheet, color: 'text-emerald-500' },
              { label: 'Google AdSense & ads.txt', href: '/admin/ads', icon: DollarSign, color: 'text-emerald-400' },
              { label: 'API Keys & Developer Webhooks', href: '/admin/api-keys', icon: Key, color: 'text-cyan-500' },
            ].map((shortcut, sIdx) => {
              const Icon = shortcut.icon;
              return (
                <Link
                  key={sIdx}
                  href={shortcut.href}
                  className="flex items-center justify-between p-2 rounded-lg border border-border/50 bg-background/50 hover:bg-accent/60 hover:border-border transition-all text-xs group"
                >
                  <span className="flex items-center gap-2 font-medium text-foreground">
                    <Icon className={cn('h-3.5 w-3.5', shortcut.color)} />
                    {shortcut.label}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>
              );
            })}
          </CardContent>
          <CardFooter className="pt-0 text-[11px] text-muted-foreground border-t border-border/40 py-2.5">
            <span>MediaBird CMS • {liveMetrics?.metadata?.databaseEngine || 'PostgreSQL'}</span>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
