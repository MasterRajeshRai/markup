'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Code2,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ShieldCheck,
  Zap,
  Activity,
  Server,
  Plus,
  Trash2,
  Bug,
  Terminal,
  RefreshCw,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { GtmConfig, GtmEnhancedEventsConfig } from '@/lib/gtm-service';

const EVENT_DEFINITIONS: Array<{
  key: keyof GtmEnhancedEventsConfig;
  label: string;
  eventName: string;
  description: string;
}> = [
  {
    key: 'spaPageViews',
    label: 'SPA Virtual Page Views',
    eventName: 'virtual_page_view',
    description: 'Fires on every Next.js App Router navigation and auto-loaded next article with page_path & page_title.',
  },
  {
    key: 'scrollDepth',
    label: 'Scroll Depth Milestones',
    eventName: 'scroll_depth',
    description: 'Tracks reader engagement at 25%, 50%, 75%, and 90% scroll thresholds (once per page view).',
  },
  {
    key: 'articleReadTime',
    label: 'Article Read Engagement',
    eventName: 'article_read_milestone',
    description: 'Pushes engaged read-time events at 30s, 60s, and 120s spent actively on an article.',
  },
  {
    key: 'outboundLinks',
    label: 'Outbound & Affiliate Clicks',
    eventName: 'outbound_click / affiliate_click',
    description: 'Captures external links and Amazon affiliate clicks with link_url, link_domain, and link_text.',
  },
  {
    key: 'adInteractions',
    label: 'Ad Slot Interactions',
    eventName: 'ad_interaction',
    description: 'Pushes ad slot clicks with placement key directly into the dataLayer for revenue attribution.',
  },
  {
    key: 'searchQueries',
    label: 'Site Search Queries',
    eventName: 'site_search',
    description: 'Tracks reader search terms whenever someone visits /search?q=...',
  },
  {
    key: 'newsletterSubscribes',
    label: 'Newsletter Signups',
    eventName: 'newsletter_signup',
    description: 'Emits conversion event hooks when readers subscribe to the Media Bird newsletter.',
  },
  {
    key: 'formSubmissions',
    label: 'Form & Lead Submissions',
    eventName: 'form_submit',
    description: 'Fires lead conversion events for contact forms and custom lead builders.',
  },
];

const DEFAULT_STATE: GtmConfig = {
  gtmEnabled: true,
  gtmContainerId: '',
  serverSideUrl: '',
  dataLayerName: 'dataLayer',
  ga4MeasurementId: 'G-SBLJQNLZVE',
  googleAdsId: 'AW-16609865870',
  keepDirectGtagFallback: true,
  debugMode: false,
  excludePaths: ['/admin', '/api'],
  gtmAuth: '',
  gtmPreview: '',
  consentModeV2: {
    enabled: true,
    defaultAnalyticsStorage: 'granted',
    defaultAdStorage: 'granted',
    defaultAdUserData: 'granted',
    defaultAdPersonalization: 'granted',
    waitForUpdateMs: 500,
  },
  enhancedEvents: {
    spaPageViews: true,
    scrollDepth: true,
    articleReadTime: true,
    outboundLinks: true,
    adInteractions: true,
    searchQueries: true,
    newsletterSubscribes: true,
    formSubmissions: true,
  },
  customDataLayerVars: [
    { key: 'site_name', value: 'Media Bird Magazine' },
    { key: 'platform', value: 'nextjs_headless' },
  ],
  customHeadHtml: '',
  customBodyNoScriptHtml: '',
};

export default function GoogleTagManagerPage() {
  const [activeTab, setActiveTab] = useState<'containers' | 'events' | 'consent' | 'pixels' | 'diagnostics'>('containers');
  const [config, setConfig] = useState<GtmConfig>(DEFAULT_STATE);
  const [snippets, setSnippets] = useState({ headScript: '', bodyNoScript: '', consentDefaultScript: '' });
  const [excludeText, setExcludeText] = useState('/admin, /api');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const notify = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const loadConfig = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/gtm', { cache: 'no-store' });
      const data = await res.json();
      if (data.success && data.config) {
        setConfig(data.config);
        setExcludeText((data.config.excludePaths || []).join(', '));
        if (data.snippets) setSnippets(data.snippets);
      }
    } catch {
      notify('error', 'Failed to load Google Tag Manager settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload: GtmConfig = {
        ...config,
        excludePaths: excludeText
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean),
      };
      const res = await fetch('/api/v1/gtm', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save configuration');
      }
      setConfig(data.config);
      if (data.snippets) setSnippets(data.snippets);
      notify('success', 'Google Tag Manager configuration saved to PostgreSQL.');
    } catch (err: any) {
      notify('error', err?.message || 'Failed to save GTM configuration.');
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = (key: string, text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    });
  };

  const hasValidGtm = /^GTM-[A-Z0-9]{4,12}$/i.test(config.gtmContainerId.trim());
  const hasValidGa4 = /^G-[A-Z0-9]{6,14}$/i.test(config.ga4MeasurementId.trim());
  const hasValidAds = /^AW-\d{6,14}$/i.test(config.googleAdsId.trim());
  const doubleCountRisk = config.gtmEnabled && hasValidGtm && config.keepDirectGtagFallback && (hasValidGa4 || hasValidAds);
  const enabledEventsCount = useMemo(
    () => Object.values(config.enhancedEvents).filter(Boolean).length,
    [config.enhancedEvents]
  );

  return (
    <div className="w-full space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-sky-500/15 border border-sky-500/25 flex items-center justify-center text-sky-500">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight">Google Tag Manager &amp; Tracking</h1>
                <Badge
                  variant={hasValidGtm && config.gtmEnabled ? 'default' : 'outline'}
                  className={cn(
                    'text-[10px]',
                    hasValidGtm && config.gtmEnabled && 'bg-emerald-600 hover:bg-emerald-600 text-white'
                  )}
                >
                  {hasValidGtm && config.gtmEnabled ? `Live: ${config.gtmContainerId}` : 'Direct GA4/Ads Mode'}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Manage GTM containers, server-side tagging, Consent Mode v2, enhanced SPA DataLayer events, and tracking pixels.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadConfig} disabled={loading} className="h-8 text-xs cursor-pointer">
            <RefreshCw className={cn('h-3.5 w-3.5 mr-1.5', loading && 'animate-spin')} />
            Refresh
          </Button>
          <Button size="sm" onClick={handleSave} disabled={saving} className="h-8 text-xs bg-sky-600 hover:bg-sky-700 text-white cursor-pointer">
            {saving ? <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <Save className="h-3.5 w-3.5 mr-1.5" />}
            Save Changes
          </Button>
        </div>
      </div>

      {/* Toast / Notice */}
      {notice && (
        <div
          className={cn(
            'flex items-center gap-2 px-4 py-3 rounded-xl border text-xs font-medium',
            notice.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
          )}
        >
          {notice.type === 'success' ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Double-Counting Warning */}
      {doubleCountRisk && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs">
          <div className="flex items-start sm:items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              Both <strong>GTM ({config.gtmContainerId})</strong> and direct <strong>gtag.js ({config.ga4MeasurementId})</strong> are enabled. If GA4/Google Ads tags are already configured inside your GTM container, disable <strong>Direct gtag.js Fallback</strong> below to prevent double-counted pageviews.
            </span>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setConfig((prev) => ({ ...prev, keepDirectGtagFallback: false }))}
            className="h-7 px-2.5 text-[11px] border-amber-500/40 cursor-pointer shrink-0"
          >
            Disable Direct Fallback
          </Button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>GTM Container</span>
              <Code2 className="h-4 w-4 text-sky-500" />
            </div>
            <div className="text-lg font-bold mt-1.5 font-mono">
              {hasValidGtm ? config.gtmContainerId : 'Not Set'}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {config.serverSideUrl ? 'Server-Side First-Party' : 'Standard Web Container'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Enhanced Events</span>
              <Zap className="h-4 w-4 text-amber-500" />
            </div>
            <div className="text-lg font-bold mt-1.5">
              {enabledEventsCount} <span className="text-xs font-normal text-muted-foreground">/ 8 active</span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">Pushed to window.{config.dataLayerName}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Consent Mode v2</span>
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="text-lg font-bold mt-1.5">
              {config.consentModeV2.enabled ? 'Enabled' : 'Disabled'}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Analytics: {config.consentModeV2.defaultAnalyticsStorage} • Ads: {config.consentModeV2.defaultAdStorage}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Direct GA4 / Ads</span>
              <Activity className="h-4 w-4 text-purple-500" />
            </div>
            <div className="text-lg font-bold mt-1.5">
              {config.keepDirectGtagFallback ? 'Active' : 'Managed in GTM'}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1 font-mono truncate">
              {config.ga4MeasurementId || 'No GA4 ID'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tab Bar */}
      <div className="flex items-center gap-1.5 border-b pb-px overflow-x-auto text-xs font-medium">
        {[
          { id: 'containers', label: 'Containers & IDs', icon: Server },
          { id: 'events', label: `Events & DataLayer (${enabledEventsCount})`, icon: Zap },
          { id: 'consent', label: 'Consent Mode v2', icon: ShieldCheck },
          { id: 'pixels', label: 'Custom Pixels & Rules', icon: Code2 },
          { id: 'diagnostics', label: 'Snippets & Diagnostics', icon: Terminal },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                'flex items-center gap-2 px-4 py-2.5 border-b-2 transition-colors whitespace-nowrap cursor-pointer',
                activeTab === tab.id
                  ? 'border-sky-500 text-sky-600 dark:text-sky-400 font-semibold'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Containers & IDs */}
      {activeTab === 'containers' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-bold">Google Tag Manager Container</CardTitle>
              <CardDescription className="text-xs">
                Connect your web or server-side GTM container to deploy tags without redeploying code.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <label className="flex items-center justify-between p-3 rounded-xl bg-muted/40 border cursor-pointer">
                <div>
                  <div className="font-semibold text-foreground">Enable Google Tag Manager</div>
                  <div className="text-[11px] text-muted-foreground">Loads GTM script in &lt;head&gt; and &lt;noscript&gt; iframe in &lt;body&gt;.</div>
                </div>
                <input
                  type="checkbox"
                  checked={config.gtmEnabled}
                  onChange={(e) => setConfig({ ...config, gtmEnabled: e.target.checked })}
                  className="h-4 w-4 accent-sky-600"
                />
              </label>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">GTM Container ID</Label>
                <div className="flex items-center gap-2">
                  <Input
                    value={config.gtmContainerId}
                    onChange={(e) => setConfig({ ...config, gtmContainerId: e.target.value.toUpperCase() })}
                    placeholder="GTM-XXXXXXX"
                    className="h-9 text-xs font-mono"
                  />
                  {config.gtmContainerId && (
                    <Badge variant={hasValidGtm ? 'default' : 'destructive'} className={cn('shrink-0 text-[10px]', hasValidGtm && 'bg-emerald-600 text-white')}>
                      {hasValidGtm ? 'Valid' : 'Invalid'}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">DataLayer Variable Name</Label>
                  <Input
                    value={config.dataLayerName}
                    onChange={(e) => setConfig({ ...config, dataLayerName: e.target.value })}
                    placeholder="dataLayer"
                    className="h-9 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Server-Side GTM URL (Optional)</Label>
                  <Input
                    value={config.serverSideUrl}
                    onChange={(e) => setConfig({ ...config, serverSideUrl: e.target.value })}
                    placeholder="https://metrics.mediabirdmag.com"
                    className="h-9 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">GTM Environment Auth (Optional)</Label>
                  <Input
                    value={config.gtmAuth}
                    onChange={(e) => setConfig({ ...config, gtmAuth: e.target.value })}
                    placeholder="gtm_auth token"
                    className="h-8 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">GTM Preview ID (Optional)</Label>
                  <Input
                    value={config.gtmPreview}
                    onChange={(e) => setConfig({ ...config, gtmPreview: e.target.value })}
                    placeholder="env-2"
                    className="h-8 text-xs font-mono"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-bold">Direct GA4 &amp; Google Ads Fallback</CardTitle>
              <CardDescription className="text-xs">
                Preserves your existing Analytics and Google Ads tags until you migrate them inside GTM.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <label className="flex items-center justify-between p-3 rounded-xl bg-muted/40 border cursor-pointer">
                <div>
                  <div className="font-semibold text-foreground">Keep Direct gtag.js Fallback</div>
                  <div className="text-[11px] text-muted-foreground">Disable once GA4 &amp; Ads tags are firing inside your GTM container.</div>
                </div>
                <input
                  type="checkbox"
                  checked={config.keepDirectGtagFallback}
                  onChange={(e) => setConfig({ ...config, keepDirectGtagFallback: e.target.checked })}
                  className="h-4 w-4 accent-sky-600"
                />
              </label>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">GA4 Measurement ID</Label>
                <div className="flex items-center gap-2">
                  <Input
                    value={config.ga4MeasurementId}
                    onChange={(e) => setConfig({ ...config, ga4MeasurementId: e.target.value.toUpperCase() })}
                    placeholder="G-SBLJQNLZVE"
                    className="h-9 text-xs font-mono"
                  />
                  {config.ga4MeasurementId && (
                    <Badge variant={hasValidGa4 ? 'default' : 'destructive'} className={cn('shrink-0 text-[10px]', hasValidGa4 && 'bg-emerald-600 text-white')}>
                      {hasValidGa4 ? 'Valid' : 'Invalid'}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Google Ads Conversion ID</Label>
                <div className="flex items-center gap-2">
                  <Input
                    value={config.googleAdsId}
                    onChange={(e) => setConfig({ ...config, googleAdsId: e.target.value.toUpperCase() })}
                    placeholder="AW-16609865870"
                    className="h-9 text-xs font-mono"
                  />
                  {config.googleAdsId && (
                    <Badge variant={hasValidAds ? 'default' : 'destructive'} className={cn('shrink-0 text-[10px]', hasValidAds && 'bg-emerald-600 text-white')}>
                      {hasValidAds ? 'Valid' : 'Invalid'}
                    </Badge>
                  )}
                </div>
              </div>

              <label className="flex items-center justify-between p-3 rounded-xl bg-muted/40 border cursor-pointer">
                <div className="flex items-center gap-2">
                  <Bug className="h-4 w-4 text-amber-500" />
                  <div>
                    <div className="font-semibold text-foreground">DataLayer Console Debug Mode</div>
                    <div className="text-[11px] text-muted-foreground">Logs every tracked event payload to the browser console.</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={config.debugMode}
                  onChange={(e) => setConfig({ ...config, debugMode: e.target.checked })}
                  className="h-4 w-4 accent-amber-500"
                />
              </label>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 2: Events & DataLayer */}
      {activeTab === 'events' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-bold">Automatic Enhanced DataLayer Events</CardTitle>
              <CardDescription className="text-xs">
                Toggle which structured events MediaBird automatically pushes into <code>window.{config.dataLayerName}</code>.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {EVENT_DEFINITIONS.map((ev) => (
                <label
                  key={ev.key}
                  className={cn(
                    'flex items-start justify-between gap-3 p-3.5 rounded-xl border transition-colors cursor-pointer',
                    config.enhancedEvents[ev.key]
                      ? 'bg-sky-500/5 border-sky-500/30'
                      : 'bg-muted/20 border-border'
                  )}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="font-semibold text-foreground">{ev.label}</div>
                    <code className="text-[10px] font-mono text-sky-600 dark:text-sky-400 block truncate">
                      {ev.eventName}
                    </code>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">{ev.description}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.enhancedEvents[ev.key]}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        enhancedEvents: { ...prev.enhancedEvents, [ev.key]: e.target.checked },
                      }))
                    }
                    className="h-4 w-4 mt-0.5 accent-sky-600 shrink-0"
                  />
                </label>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-bold">Global DataLayer Variables</CardTitle>
                  <CardDescription className="text-xs">Pushed once on every page load.</CardDescription>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setConfig((prev) => ({
                      ...prev,
                      customDataLayerVars: [...prev.customDataLayerVars, { key: '', value: '' }],
                    }))
                  }
                  className="h-7 px-2 text-[11px] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              {config.customDataLayerVars.map((v, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <Input
                    value={v.key}
                    onChange={(e) => {
                      const next = [...config.customDataLayerVars];
                      next[idx] = { ...next[idx], key: e.target.value };
                      setConfig({ ...config, customDataLayerVars: next });
                    }}
                    placeholder="key"
                    className="h-8 text-xs font-mono"
                  />
                  <Input
                    value={v.value}
                    onChange={(e) => {
                      const next = [...config.customDataLayerVars];
                      next[idx] = { ...next[idx], value: e.target.value };
                      setConfig({ ...config, customDataLayerVars: next });
                    }}
                    placeholder="value"
                    className="h-8 text-xs"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      setConfig((prev) => ({
                        ...prev,
                        customDataLayerVars: prev.customDataLayerVars.filter((_, i) => i !== idx),
                      }))
                    }
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-rose-500 cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
              {config.customDataLayerVars.length === 0 && (
                <p className="text-[11px] text-muted-foreground italic py-4 text-center">
                  No custom variables added yet.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 3: Consent Mode v2 */}
      {activeTab === 'consent' && (
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-sm font-bold">Google Consent Mode v2 Defaults</CardTitle>
            <CardDescription className="text-xs">
              Emits default consent signals BEFORE GTM and gtag.js load so Google Ads, GA4, and Funding Choices respect EEA/UK privacy requirements.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <label className="flex items-center justify-between p-3 rounded-xl bg-muted/40 border cursor-pointer max-w-xl">
              <div>
                <div className="font-semibold text-foreground">Enable Consent Mode v2 Default Signal</div>
                <div className="text-[11px] text-muted-foreground">Recommended for AdSense &amp; Google Ads compliance.</div>
              </div>
              <input
                type="checkbox"
                checked={config.consentModeV2.enabled}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    consentModeV2: { ...prev.consentModeV2, enabled: e.target.checked },
                  }))
                }
                className="h-4 w-4 accent-emerald-600"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(
                [
                  ['defaultAnalyticsStorage', 'analytics_storage'],
                  ['defaultAdStorage', 'ad_storage'],
                  ['defaultAdUserData', 'ad_user_data'],
                  ['defaultAdPersonalization', 'ad_personalization'],
                ] as const
              ).map(([field, label]) => (
                <div key={field} className="space-y-1.5">
                  <Label className="text-xs font-mono font-semibold">{label}</Label>
                  <select
                    value={config.consentModeV2[field]}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        consentModeV2: {
                          ...prev.consentModeV2,
                          [field]: e.target.value as 'granted' | 'denied',
                        },
                      }))
                    }
                    className="w-full h-9 px-3 rounded-md border bg-background text-xs"
                  >
                    <option value="granted">granted</option>
                    <option value="denied">denied</option>
                  </select>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 max-w-xs">
              <Label className="text-xs font-semibold">wait_for_update (ms)</Label>
              <Input
                type="number"
                min={0}
                max={5000}
                step={100}
                value={config.consentModeV2.waitForUpdateMs}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    consentModeV2: {
                      ...prev.consentModeV2,
                      waitForUpdateMs: parseInt(e.target.value, 10) || 500,
                    },
                  }))
                }
                className="h-9 text-xs font-mono"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab 4: Custom Pixels & Rules */}
      {activeTab === 'pixels' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-bold">Custom &lt;head&gt; Tracking Scripts</CardTitle>
              <CardDescription className="text-xs">
                Optional extra pixels or verification tags (e.g., Meta Pixel, Microsoft Clarity, LinkedIn Insight).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                rows={8}
                value={config.customHeadHtml}
                onChange={(e) => setConfig({ ...config, customHeadHtml: e.target.value })}
                placeholder="<!-- Paste custom <script> or <meta> tags here -->"
                className="font-mono text-xs"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-bold">Custom &lt;body&gt; &lt;noscript&gt; &amp; Path Exclusions</CardTitle>
              <CardDescription className="text-xs">
                Fallback noscript HTML and URL prefixes excluded from enhanced tracking.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                rows={5}
                value={config.customBodyNoScriptHtml}
                onChange={(e) => setConfig({ ...config, customBodyNoScriptHtml: e.target.value })}
                placeholder="<!-- Optional <noscript> fallback markup -->"
                className="font-mono text-xs"
              />
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Excluded Path Prefixes (comma-separated)</Label>
                <Input
                  value={excludeText}
                  onChange={(e) => setExcludeText(e.target.value)}
                  placeholder="/admin, /api"
                  className="h-9 text-xs font-mono"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 5: Snippets & Diagnostics */}
      {activeTab === 'diagnostics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[
            { key: 'head', title: 'Generated GTM <head> Snippet', code: snippets.headScript || '// Enter a valid GTM-XXXXXXX Container ID to generate snippet.' },
            { key: 'body', title: 'Generated <body> <noscript> Snippet', code: snippets.bodyNoScript || '<!-- Enter a valid GTM-XXXXXXX Container ID -->' },
            { key: 'consent', title: 'Consent Mode v2 Default Script', code: snippets.consentDefaultScript || '// Consent Mode v2 is currently disabled.' },
            {
              key: 'sample',
              title: 'Sample Custom Event Trigger',
              code: `window.${config.dataLayerName} = window.${config.dataLayerName} || [];\nwindow.${config.dataLayerName}.push({\n  event: 'article_share',\n  platform: 'whatsapp',\n  page_path: window.location.pathname\n});`,
            },
          ].map((item) => (
            <Card key={item.key}>
              <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-xs font-bold">{item.title}</CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleCopy(item.key, item.code)}
                  className="h-7 px-2 text-[10px] cursor-pointer"
                >
                  {copiedKey === item.key ? <Check className="h-3 w-3 mr-1 text-emerald-500" /> : <Copy className="h-3 w-3 mr-1" />}
                  {copiedKey === item.key ? 'Copied' : 'Copy'}
                </Button>
              </CardHeader>
              <CardContent>
                <pre className="p-3 rounded-lg bg-muted/60 border text-[11px] font-mono overflow-x-auto whitespace-pre-wrap break-all">
                  {item.code}
                </pre>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
