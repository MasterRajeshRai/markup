'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams, useParams } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  Save,
  Sparkles,
  Zap,
  Code2,
  Copy,
  Layers,
  Settings,
  Eye,
  Monitor,
  Smartphone,
  Tablet,
  Sliders,
  DollarSign,
  ShieldCheck,
  HelpCircle,
  AlertCircle,
  FileText,
  RotateCcw,
  ExternalLink,
  ChevronRight,
  Info,
  Power,
  CheckCircle2,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import {
  parseAdCodeSnippet,
  ParsedAdCodeResult,
  AD_PLACEMENT_OPTIONS,
  AD_FORMAT_OPTIONS,
} from '@/lib/ad-code-parser';
import type { AdUnitItem, AdPlacementLocation, AdFormatType, AdDeviceTargeting } from '@/lib/ads-service';

// Sample snippets for one-click testing / prototyping
const SAMPLE_SNIPPETS = [
  {
    label: 'AdSense Responsive Fluid',
    code: `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5273119900162802" crossorigin="anonymous"></script>
<!-- Responsive Article Fluid Unit -->
<ins class="adsbygoogle"
     style="display:block"
     data-ad-client="ca-pub-5273119900162802"
     data-ad-slot="4920194820"
     data-ad-format="auto"
     data-full-width-responsive="true"></ins>
<script>
     (adsbygoogle = window.adsbygoogle || []).push({});
</script>`,
  },
  {
    label: 'Header Leaderboard (728×90)',
    code: `<!-- Top Header Leaderboard Banner -->
<ins class="adsbygoogle"
     style="display:inline-block;width:728px;height:90px"
     data-ad-client="ca-pub-5273119900162802"
     data-ad-slot="1092837461"></ins>
<script>
     (adsbygoogle = window.adsbygoogle || []).push({});
</script>`,
  },
  {
    label: 'Sidebar Sticky Half-Page (300×600)',
    code: `<!-- Sidebar Sticky High-Impact Half-Page -->
<ins class="adsbygoogle"
     style="display:inline-block;width:300px;height:600px"
     data-ad-client="ca-pub-5273119900162802"
     data-ad-slot="6192840192"></ins>
<script>
     (adsbygoogle = window.adsbygoogle || []).push({});
</script>`,
  },
  {
    label: 'Mobile Sticky Anchor (320×50)',
    code: `<!-- Mobile Bottom Sticky Anchor Banner -->
<ins class="adsbygoogle"
     style="display:inline-block;width:320px;height:50px"
     data-ad-client="ca-pub-5273119900162802"
     data-ad-slot="3829104928"></ins>
<script>
     (adsbygoogle = window.adsbygoogle || []).push({});
</script>`,
  },
  {
    label: 'Direct Sponsor HTML Banner',
    code: `<a href="https://cloudscale.net?ref=mediabird" target="_blank" rel="noopener sponsored" style="display:inline-block;max-width:100%;">
  <img src="/ads/cloudscale-728.png" alt="CloudScale High Performance Cloud" width="728" height="90" style="width:100%;height:auto;border-radius:4px;" />
</a>`,
  },
];

function CreateOrEditAdUnitContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const routeParams = useParams();
  const routeId = routeParams?.id && routeParams.id !== 'new' ? (routeParams.id as string) : undefined;
  const editUnitId = searchParams.get('id') || routeId;

  const [loadingInitial, setLoadingInitial] = useState(Boolean(editUnitId));
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [slotId, setSlotId] = useState('');
  const [publisherId, setPublisherId] = useState('ca-pub-5273119900162802');
  const [provider, setProvider] = useState<string>('adsense');
  const [placement, setPlacement] = useState<string>('in_article');
  const [format, setFormat] = useState<string>('responsive');
  const [deviceTargeting, setDeviceTargeting] = useState<string>('all');
  const [isActive, setIsActive] = useState<boolean>(true);
  const [assignToPlacement, setAssignToPlacement] = useState<boolean>(!editUnitId);
  const [priority, setPriority] = useState<number>(1);
  const [adCodeSnippet, setAdCodeSnippet] = useState<string>('');
  const [customFallbackHtml, setCustomFallbackHtml] = useState<string>('');
  const [targetUrl, setTargetUrl] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  // Extended Controls
  const [lazyLoadEnabled, setLazyLoadEnabled] = useState<boolean>(true);
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState<boolean>(false);
  const [refreshIntervalSeconds, setRefreshIntervalSeconds] = useState<number>(30);
  const [showAdBadge, setShowAdBadge] = useState<boolean>(true);
  const [badgeText, setBadgeText] = useState<string>('Advertisement');
  const [cardStyle, setCardStyle] = useState<boolean>(false);
  const [cpmFloor, setCpmFloor] = useState<string>('');

  // Live Preview viewport simulator
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  // Load global publisherId & existing unit if editing
  useEffect(() => {
    async function loadUnit() {
      try {
        if (editUnitId) setLoadingInitial(true);
        const res = await fetch('/api/v1/ads', { cache: 'no-store' });
        const data = await res.json();
        if (data.success) {
          if (!editUnitId && data.settings?.publisherId) {
            setPublisherId(data.settings.publisherId);
          }
          if (editUnitId && Array.isArray(data.adUnits)) {
            const target = data.adUnits.find((u: AdUnitItem) => u.id === editUnitId);
            if (target) {
              setName(target.name || '');
              setSlotId(target.slotId || '');
              setPublisherId(target.publisherId || data.settings?.publisherId || 'ca-pub-5273119900162802');
              setProvider(target.provider || 'adsense');
              setPlacement(target.placement || 'in_article');
              setFormat(target.format || 'responsive');
              setDeviceTargeting(target.deviceTargeting || 'all');
              setIsActive(target.isActive !== undefined ? target.isActive : true);
              setPriority(target.priority || 1);
              setAdCodeSnippet(target.adCodeSnippet || '');
              setCustomFallbackHtml(target.customFallbackHtml || '');
              setTargetUrl(target.targetUrl || '');
              setNotes(target.notes || '');
              setLazyLoadEnabled(target.lazyLoadEnabled !== undefined ? target.lazyLoadEnabled : true);
              setAutoRefreshEnabled(Boolean(target.autoRefreshEnabled));
              setRefreshIntervalSeconds(target.refreshIntervalSeconds || 30);
              setShowAdBadge(target.showAdBadge !== undefined ? target.showAdBadge : true);
              setBadgeText(target.badgeText || 'Advertisement');
              setCardStyle(Boolean(target.cardStyle));
              setCpmFloor(target.cpmFloor !== undefined ? String(target.cpmFloor) : '');
            }
          }
        }
      } catch (err) {
        console.error('Failed to load ad unit for editing:', err);
      } finally {
        setLoadingInitial(false);
      }
    }

    loadUnit();
  }, [editUnitId]);

  // Real-time Parser result
  const parsedResult = useMemo<ParsedAdCodeResult | null>(() => {
    if (!adCodeSnippet.trim()) return null;
    return parseAdCodeSnippet(adCodeSnippet);
  }, [adCodeSnippet]);

  // Auto-apply parsed code to form fields
  const applyDetectedSettings = (detected: ParsedAdCodeResult) => {
    if (detected.slotId) setSlotId(detected.slotId);
    if (detected.publisherId) setPublisherId(detected.publisherId);
    if (detected.provider) setProvider(detected.provider);
    if (detected.format) setFormat(detected.format);
    if (detected.placement) setPlacement(detected.placement);
    if (detected.deviceTargeting) setDeviceTargeting(detected.deviceTargeting);
    if (detected.suggestedName && (!name.trim() || name === 'New Ad Unit')) {
      setName(detected.suggestedName);
    }
    if (detected.targetUrl && !targetUrl) {
      setTargetUrl(detected.targetUrl);
    }
  };

  // Automatically auto-fill when code is newly pasted if fields are clean
  const handleCodeChange = (newCode: string) => {
    setAdCodeSnippet(newCode);
    const result = parseAdCodeSnippet(newCode);
    if (result && result.detected) {
      if (!slotId && result.slotId) setSlotId(result.slotId);
      if (result.publisherId) setPublisherId(result.publisherId);
      if (!name || name === 'New Ad Unit') setName(result.suggestedName);
      if (format === 'responsive' && result.format !== 'responsive') setFormat(result.format);
      if (placement === 'in_article' && result.placement !== 'in_article') setPlacement(result.placement);
      if (deviceTargeting === 'all' && result.deviceTargeting !== 'all') setDeviceTargeting(result.deviceTargeting);
      if (result.provider) setProvider(result.provider);
      if (result.targetUrl && !targetUrl) setTargetUrl(result.targetUrl);
    }
  };

  // Submit Handler
  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage('Please provide an Ad Unit Name.');
      return;
    }
    const effectiveSlotId =
      slotId.trim() ||
      (adCodeSnippet.trim() || customFallbackHtml.trim() ? `custom_${Date.now()}` : '');
    if (!effectiveSlotId) {
      setErrorMessage('Please specify an Ad Slot ID or paste an ad code / custom HTML snippet.');
      return;
    }

    setSaving(true);
    try {
      const payload: Partial<AdUnitItem> & { assignToPlacement?: boolean } = {
        id: editUnitId || `ad_${Date.now()}`,
        name: name.trim(),
        slotId: effectiveSlotId,
        publisherId: publisherId.trim() || undefined,
        provider: provider as any,
        placement: placement as any,
        format: format as any,
        deviceTargeting: deviceTargeting as any,
        isActive,
        priority: Number(priority) || 1,
        adCodeSnippet: adCodeSnippet.trim() || undefined,
        customFallbackHtml: customFallbackHtml.trim() || undefined,
        targetUrl: targetUrl.trim() || undefined,
        notes: notes.trim() || undefined,
        lazyLoadEnabled,
        autoRefreshEnabled,
        refreshIntervalSeconds: Number(refreshIntervalSeconds) || 30,
        showAdBadge,
        badgeText: badgeText.trim() || 'Advertisement',
        cardStyle,
        cpmFloor: cpmFloor ? Number(cpmFloor) : undefined,
        assignToPlacement,
      };

      const res = await fetch('/api/v1/ads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to deploy ad unit.');
      }

      setSaveSuccess(true);
      setTimeout(() => {
        router.push('/admin/ads?tab=units');
      }, 1000);
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred while saving.');
    } finally {
      setSaving(false);
    }
  };

  // Find metadata for current selections
  const currentPlacementInfo = useMemo(() => {
    return AD_PLACEMENT_OPTIONS.find((p) => p.key === placement) || AD_PLACEMENT_OPTIONS[0];
  }, [placement]);

  const currentFormatInfo = useMemo(() => {
    return AD_FORMAT_OPTIONS.find((f) => f.key === format) || AD_FORMAT_OPTIONS[0];
  }, [format]);

  if (loadingInitial) {
    return (
      <div className="p-8 max-w-6xl mx-auto flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
        <p className="text-xs text-muted-foreground">Loading ad unit configuration...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-16">
      {/* ── Top Header & Breadcrumb ────────────────────────────────────────── */}
      <div className="border-b bg-card sticky top-0 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/admin/ads?tab=units"
              className="p-1.5 rounded-lg border hover:bg-muted text-muted-foreground hover:text-foreground transition-colors shrink-0"
              title="Return to Ad Inventory"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Link href="/admin/ads" className="hover:underline">Monetization</Link>
                <ChevronRight className="h-3 w-3" />
                <Link href="/admin/ads?tab=units" className="hover:underline">Ad Inventory</Link>
                <ChevronRight className="h-3 w-3" />
                <span className="font-semibold text-foreground">
                  {editUnitId ? 'Edit Ad Unit' : 'New Ad Unit'}
                </span>
              </div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-foreground flex items-center gap-2">
                {name || (editUnitId ? 'Edit Ad Unit' : 'Create New Ad Unit')}
                <Badge
                  variant="outline"
                  className={cn(
                    'text-[10px] uppercase font-semibold px-2 py-0.5',
                    isActive
                      ? 'border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                      : 'border-slate-500/30 text-slate-500 bg-muted'
                  )}
                >
                  {isActive ? 'Active' : 'Paused'}
                </Badge>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            <Link href="/admin/ads?tab=units">
              <Button variant="outline" size="sm" className="h-9 text-xs">
                Discard
              </Button>
            </Link>
            <Button
              onClick={() => handleSave()}
              disabled={saving}
              className="h-9 gap-1.5 bg-amber-600 hover:bg-amber-700 text-white font-medium text-xs shadow-2xs cursor-pointer min-w-[130px]"
            >
              {saving ? (
                <>
                  <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Saving...</span>
                </>
              ) : saveSuccess ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Deployed!</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>{editUnitId ? 'Update Ad Unit' : 'Deploy Ad Unit'}</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* ── Main Container: 2-Column Responsive Enterprise Grid ────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {errorMessage && (
          <div className="mb-6 p-3 rounded-lg border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400 text-xs flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ── Left Column: Configuration Forms (8 Cols) ──────────────────── */}
          <div className="lg:col-span-8 space-y-6">
            {/* 1. SMART AD CODE IMPORTER & AUTO-DETECTOR */}
            <Card className="border border-amber-500/30 shadow-2xs overflow-hidden">
              <CardHeader className="bg-amber-500/5 pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <div>
                      <CardTitle className="text-sm font-bold">Smart Ad Code Importer &amp; Auto-Detector</CardTitle>
                      <CardDescription className="text-xs">
                        Paste your Google AdSense tag, Google Ad Manager (GAM) snippet, or sponsor code. We will auto-detect the slot ID, format, publisher ID, and optimal placement.
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline" className="border-amber-500/30 text-amber-600 bg-amber-500/10 text-[10px]">
                    Auto-Parser
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-5 space-y-3">
                <div className="relative">
                  <Textarea
                    value={adCodeSnippet}
                    onChange={(e) => handleCodeChange(e.target.value)}
                    placeholder='Paste ad snippet here, e.g.:
<ins class="adsbygoogle"
     style="display:block"
     data-ad-client="ca-pub-7489201948271049"
     data-ad-slot="4920194820"
     data-ad-format="auto"></ins>'
                    rows={5}
                    className="font-mono text-xs resize-y bg-background"
                  />
                  {adCodeSnippet && (
                    <button
                      type="button"
                      onClick={() => setAdCodeSnippet('')}
                      className="absolute right-2.5 top-2.5 text-[11px] text-muted-foreground hover:text-foreground bg-card/80 px-1.5 py-0.5 rounded border"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* Live Detection Feedback Bar */}
                {parsedResult && parsedResult.detected && (
                  <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 font-semibold">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        <span>Detected {parsedResult.providerLabel} Unit</span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap text-[11px] opacity-90 font-mono">
                        {parsedResult.slotId && <span>Slot: {parsedResult.slotId}</span>}
                        {parsedResult.dimensions && <span>• Size: {parsedResult.dimensions}</span>}
                        {parsedResult.formatLabel && <span>• Format: {parsedResult.formatLabel}</span>}
                        {parsedResult.publisherId && <span>• Pub: {parsedResult.publisherId}</span>}
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => applyDetectedSettings(parsedResult)}
                      className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 self-start sm:self-center"
                    >
                      Apply To Form
                    </Button>
                  </div>
                )}

                {/* Quick Fill Templates */}
                <div className="pt-1">
                  <div className="text-[11px] font-medium text-muted-foreground mb-1.5">
                    Or try a sample ad snippet template:
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {SAMPLE_SNIPPETS.map((sample, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleCodeChange(sample.code)}
                        className="text-[11px] px-2 py-1 rounded border bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                      >
                        + {sample.label}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 2. AD IDENTITY & PROVIDER */}
            <Card className="border shadow-2xs">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Layers className="h-4 w-4 text-amber-600" />
                  Ad Unit Identity &amp; Provider
                </CardTitle>
                <CardDescription className="text-xs">
                  Define the display label, network provider, slot ID, and publisher account credentials.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Ad Unit Name */}
                  <div className="space-y-1.5">
                    <Label htmlFor="unitName" className="font-semibold text-xs">
                      Ad Unit Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="unitName"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Header Leaderboard 728×90"
                      className="h-9 text-xs"
                      required
                    />
                    <p className="text-[10px] text-muted-foreground">
                      Human-readable title used in administrative reports and waterfalls.
                    </p>
                  </div>

                  {/* Ad Network Provider */}
                  <div className="space-y-1.5">
                    <Label htmlFor="unitProvider" className="font-semibold text-xs">
                      Network / Provider
                    </Label>
                    <Select value={provider} onValueChange={(val) => setProvider(val)}>
                      <SelectTrigger id="unitProvider" className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="adsense">Google AdSense (Official Script Tag)</SelectItem>
                        <SelectItem value="gam">Google Ad Manager (GAM / GPT Tag)</SelectItem>
                        <SelectItem value="direct_sponsor">Direct Brand Sponsor / Paid Partner</SelectItem>
                        <SelectItem value="affiliate">Affiliate Network (Bookshop, Amazon, CJ)</SelectItem>
                        <SelectItem value="house_ad">MediaBird In-House Promotion</SelectItem>
                        <SelectItem value="custom_script">Custom HTML5 / JavaScript Embed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Slot ID */}
                  <div className="space-y-1.5">
                    <Label htmlFor="slotId" className="font-semibold text-xs">
                      Slot ID / Tag ID <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="slotId"
                      value={slotId}
                      onChange={(e) => setSlotId(e.target.value)}
                      placeholder="e.g. 1092837461 or div-gpt-ad-1234"
                      className="h-9 font-mono text-xs"
                      required
                    />
                    <p className="text-[10px] text-muted-foreground">
                      Numeric AdSense data-ad-slot ID or GAM tag slot identifier.
                    </p>
                  </div>

                  {/* Publisher ID */}
                  <div className="space-y-1.5">
                    <Label htmlFor="publisherId" className="font-semibold text-xs">
                      Publisher Account ID
                    </Label>
                    <Input
                      id="publisherId"
                      value={publisherId}
                      onChange={(e) => setPublisherId(e.target.value)}
                      placeholder="ca-pub-7489201948271049"
                      className="h-9 font-mono text-xs"
                    />
                    <p className="text-[10px] text-muted-foreground">
                      Google AdSense client ID (defaults to verified site publisher ID).
                    </p>
                  </div>
                </div>

                {/* Notes */}
                <div className="space-y-1.5">
                  <Label htmlFor="unitNotes" className="font-semibold text-xs">
                    Publisher Campaign Notes (Optional)
                  </Label>
                  <Input
                    id="unitNotes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Direct sponsor contract #MB-2027; runs in Tech & Culture verticals"
                    className="h-9 text-xs"
                  />
                </div>
              </CardContent>
            </Card>

            {/* 3. PLACEMENT & LOCATION SELECTOR (ALL 16 LOCATIONS) */}
            <Card className="border shadow-2xs">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-bold flex items-center gap-2">
                      <Sliders className="h-4 w-4 text-amber-600" />
                      Ad Placement Location ({AD_PLACEMENT_OPTIONS.length} Locations)
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Choose where this ad unit renders on the live MediaBird Magazine site.
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    Current: {currentPlacementInfo.name}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-5 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {AD_PLACEMENT_OPTIONS.map((plc) => {
                    const isSelected = placement === plc.key;
                    return (
                      <div
                        key={plc.key}
                        onClick={() => setPlacement(plc.key)}
                        className={cn(
                          'p-3 rounded-lg border cursor-pointer transition-all flex flex-col justify-between text-left select-none',
                          isSelected
                            ? 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500/30'
                            : 'border-border bg-card hover:bg-muted/40 hover:border-border'
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                            <span className={cn('h-2 w-2 rounded-full shrink-0', isSelected ? 'bg-amber-600' : 'bg-muted-foreground/40')} />
                            {plc.name}
                          </div>
                          <Badge variant="outline" className="text-[9px] px-1.5 py-0 uppercase shrink-0">
                            {plc.device.replace('_', ' ')}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">
                          {plc.description}
                        </p>
                        <div className="mt-2 text-[10px] text-muted-foreground/80 font-mono">
                          Typical: {plc.typicalDimensions}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <label className="flex items-start gap-2.5 p-3 rounded-lg border bg-emerald-500/5 border-emerald-500/20 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={assignToPlacement}
                    onChange={(e) => setAssignToPlacement(e.target.checked)}
                    className="mt-0.5 rounded"
                  />
                  <div>
                    <div className="text-xs font-semibold text-foreground">
                      Immediately assign as primary live ad for &ldquo;{currentPlacementInfo.name}&rdquo;
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Updates the selected placement in PostgreSQL so this unit renders live on the website right away.
                    </div>
                  </div>
                </label>
              </CardContent>
            </Card>

            {/* 4. AD FORMAT & CREATIVE SIZING */}
            <Card className="border shadow-2xs">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-bold flex items-center gap-2">
                      <Zap className="h-4 w-4 text-amber-600" />
                      Ad Format &amp; Creative Sizing
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Select IAB standard fixed dimension canvas or Google auto-responsive fluid layout.
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    {currentFormatInfo.dimensions}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {AD_FORMAT_OPTIONS.map((fmt) => {
                    const isSelected = format === fmt.key;
                    return (
                      <div
                        key={fmt.key}
                        onClick={() => setFormat(fmt.key)}
                        className={cn(
                          'p-3 rounded-lg border cursor-pointer transition-all flex flex-col justify-between text-left select-none',
                          isSelected
                            ? 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500/30'
                            : 'border-border bg-card hover:bg-muted/40 hover:border-border'
                        )}
                      >
                        <div>
                          <div className="font-semibold text-xs text-foreground">
                            {fmt.name}
                          </div>
                          <div className="text-[11px] font-mono text-amber-600 dark:text-amber-400 mt-0.5">
                            {fmt.dimensions}
                          </div>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-2 line-clamp-2">
                          {fmt.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* 5. DIRECT SPONSOR & CUSTOM FALLBACK HTML */}
            <Card className="border shadow-2xs">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-amber-600" />
                  Custom Fallback HTML &amp; Sponsor Banner
                </CardTitle>
                <CardDescription className="text-xs">
                  Provide custom HTML markup or affiliate banners to display when AdSense returns no-fill (HTTP 204) or adblock is detected.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
                <div className="space-y-1.5">
                  <Label htmlFor="fallbackHtml" className="font-semibold text-xs">
                    Fallback HTML / Direct Creative Markup
                  </Label>
                  <Textarea
                    id="fallbackHtml"
                    value={customFallbackHtml}
                    onChange={(e) => setCustomFallbackHtml(e.target.value)}
                    placeholder='<a href="https://example.com" target="_blank"><img src="/ads/custom-banner.png" alt="Sponsor" /></a>'
                    rows={4}
                    className="font-mono text-xs resize-y bg-background"
                  />
                  <p className="text-[10px] text-muted-foreground">
                    Guarantees 100% fill rate across your inventory by eliminating dead space.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="targetUrl" className="font-semibold text-xs">
                    Direct Sponsor Target Click URL (Optional)
                  </Label>
                  <Input
                    id="targetUrl"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="https://sponsorbrand.com/campaign?utm_source=mediabird"
                    className="h-9 text-xs"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* ── Right Column: Live Interactive Preview & Controls (4 Cols) ──── */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
            {/* LIVE PREVIEW CANVAS */}
            <Card className="border shadow-sm overflow-hidden">
              <CardHeader className="p-4 pb-2 bg-muted/30 border-b">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5 text-amber-600" />
                    Live Creative Preview
                  </span>
                  <div className="flex items-center gap-1 border rounded p-0.5 bg-background">
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('desktop')}
                      className={cn(
                        'p-1 rounded text-muted-foreground hover:text-foreground',
                        previewDevice === 'desktop' && 'bg-accent text-accent-foreground'
                      )}
                      title="Desktop View"
                    >
                      <Monitor className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('tablet')}
                      className={cn(
                        'p-1 rounded text-muted-foreground hover:text-foreground',
                        previewDevice === 'tablet' && 'bg-accent text-accent-foreground'
                      )}
                      title="Tablet View"
                    >
                      <Tablet className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('mobile')}
                      className={cn(
                        'p-1 rounded text-muted-foreground hover:text-foreground',
                        previewDevice === 'mobile' && 'bg-accent text-accent-foreground'
                      )}
                      title="Mobile View"
                    >
                      <Smartphone className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                {/* Simulated Container */}
                <div
                  className={cn(
                    'mx-auto border border-dashed rounded-lg p-3 transition-all flex flex-col items-center justify-center bg-muted/10',
                    cardStyle && 'bg-card border-solid shadow-xs',
                    previewDevice === 'mobile' && 'max-w-[280px]',
                    previewDevice === 'tablet' && 'max-w-[360px]',
                    previewDevice === 'desktop' && 'w-full'
                  )}
                >
                  {/* Advertisement Label */}
                  {showAdBadge && (
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono mb-1.5 select-none text-center">
                      {badgeText || 'Advertisement'}
                    </div>
                  )}

                  {/* Creative Box */}
                  <div
                    className="w-full bg-card border rounded flex flex-col items-center justify-center text-center p-4 relative overflow-hidden transition-all"
                    style={{
                      minHeight: currentFormatInfo.height ? `${Math.min(currentFormatInfo.height, 220)}px` : '120px',
                    }}
                  >
                    <div className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400">
                      {provider.replace('_', ' ').toUpperCase()}
                    </div>
                    <div className="text-xs font-semibold mt-1 max-w-[200px] truncate">
                      {name || 'Ad Unit Preview'}
                    </div>
                    <div className="text-[11px] font-mono text-muted-foreground mt-0.5">
                      {currentFormatInfo.dimensions}
                    </div>
                    {slotId && (
                      <div className="text-[10px] font-mono text-muted-foreground/70 mt-1">
                        Slot: {slotId}
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-[11px] text-muted-foreground flex items-center justify-between pt-1 border-t">
                  <span>Placement:</span>
                  <span className="font-medium text-foreground text-right truncate max-w-[170px]">
                    {currentPlacementInfo.name}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* AD DELIVERY CONTROLS & TARGETING */}
            <Card className="border shadow-2xs">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Settings className="h-3.5 w-3.5 text-amber-600" />
                  Delivery &amp; Targeting Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4 text-xs">
                {/* Active Status Toggle */}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold">Unit Active Status</div>
                    <p className="text-[11px] text-muted-foreground">Deliver impressions on live site</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsActive(!isActive)}
                    className={cn(
                      'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out',
                      isActive ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
                    )}
                  >
                    <span
                      className={cn(
                        'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out',
                        isActive ? 'translate-x-[16px]' : 'translate-x-0'
                      )}
                    />
                  </button>
                </div>

                {/* Device Targeting */}
                <div className="space-y-1.5">
                  <Label htmlFor="deviceTarget" className="font-semibold text-xs">
                    Device Targeting
                  </Label>
                  <Select value={deviceTargeting} onValueChange={(val) => setDeviceTargeting(val)}>
                    <SelectTrigger id="deviceTarget" className="h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Devices (Responsive)</SelectItem>
                      <SelectItem value="desktop_only">Desktop Only (≥ 1024px)</SelectItem>
                      <SelectItem value="mobile_only">Mobile Only (&lt; 768px)</SelectItem>
                      <SelectItem value="tablet_only">Tablet Only (768px – 1023px)</SelectItem>
                      <SelectItem value="desktop_tablet">Desktop &amp; Tablet (≥ 768px)</SelectItem>
                      <SelectItem value="mobile_tablet">Mobile &amp; Tablet (&lt; 1024px)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Floor CPM */}
                <div className="space-y-1.5">
                  <Label htmlFor="floorCpm" className="font-semibold text-xs">
                    Floor CPM Threshold ($ USD)
                  </Label>
                  <Input
                    id="floorCpm"
                    type="number"
                    step="0.1"
                    min="0"
                    value={cpmFloor}
                    onChange={(e) => setCpmFloor(e.target.value)}
                    placeholder="e.g. 4.50"
                    className="h-9 text-xs"
                  />
                  <p className="text-[10px] text-muted-foreground">
                    Minimum required eCPM before waterfall shifts to fallback tier.
                  </p>
                </div>

                {/* Lazy Loading Toggle */}
                <div className="flex items-center justify-between pt-1 border-t">
                  <div>
                    <div className="font-semibold">Lazy Load Off-Screen</div>
                    <p className="text-[11px] text-muted-foreground">Load 200px before scroll margin</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLazyLoadEnabled(!lazyLoadEnabled)}
                    className={cn(
                      'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out',
                      lazyLoadEnabled ? 'bg-amber-600' : 'bg-slate-300 dark:bg-slate-700'
                    )}
                  >
                    <span
                      className={cn(
                        'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out',
                        lazyLoadEnabled ? 'translate-x-[16px]' : 'translate-x-0'
                      )}
                    />
                  </button>
                </div>

                {/* Auto Refresh Toggle & Timer */}
                <div className="space-y-2 pt-1 border-t">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold">In-View Auto-Refresh</div>
                      <p className="text-[11px] text-muted-foreground">Refresh tag when continuously visible</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAutoRefreshEnabled(!autoRefreshEnabled)}
                      className={cn(
                        'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out',
                        autoRefreshEnabled ? 'bg-amber-600' : 'bg-slate-300 dark:bg-slate-700'
                      )}
                    >
                      <span
                        className={cn(
                          'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out',
                          autoRefreshEnabled ? 'translate-x-[16px]' : 'translate-x-0'
                        )}
                      />
                    </button>
                  </div>

                  {autoRefreshEnabled && (
                    <div className="space-y-1 animate-in fade-in">
                      <Label htmlFor="refreshInterval" className="text-[11px]">Interval Rate</Label>
                      <Select
                        value={String(refreshIntervalSeconds)}
                        onValueChange={(val) => setRefreshIntervalSeconds(Number(val))}
                      >
                        <SelectTrigger id="refreshInterval" className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="30">Every 30 Seconds</SelectItem>
                          <SelectItem value="45">Every 45 Seconds</SelectItem>
                          <SelectItem value="60">Every 60 Seconds</SelectItem>
                          <SelectItem value="90">Every 90 Seconds</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                {/* Show Advertisement Badge */}
                <div className="space-y-2 pt-1 border-t">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold">Display Regulatory Badge</div>
                      <p className="text-[11px] text-muted-foreground">Shows &quot;Advertisement&quot; label</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAdBadge(!showAdBadge)}
                      className={cn(
                        'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out',
                        showAdBadge ? 'bg-amber-600' : 'bg-slate-300 dark:bg-slate-700'
                      )}
                    >
                      <span
                        className={cn(
                          'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out',
                          showAdBadge ? 'translate-x-[16px]' : 'translate-x-0'
                        )}
                      />
                    </button>
                  </div>

                  {showAdBadge && (
                    <Input
                      value={badgeText}
                      onChange={(e) => setBadgeText(e.target.value)}
                      placeholder="e.g. Sponsored or Advertisement"
                      className="h-8 text-xs font-mono"
                    />
                  )}
                </div>

                {/* Elevated Card Style */}
                <div className="flex items-center justify-between pt-1 border-t">
                  <div>
                    <div className="font-semibold">Elevated Card Frame</div>
                    <p className="text-[11px] text-muted-foreground">Wrap unit in subtle bordered card</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCardStyle(!cardStyle)}
                    className={cn(
                      'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out',
                      cardStyle ? 'bg-amber-600' : 'bg-slate-300 dark:bg-slate-700'
                    )}
                  >
                    <span
                      className={cn(
                        'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out',
                        cardStyle ? 'translate-x-[16px]' : 'translate-x-0'
                      )}
                    />
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CreateOrEditAdUnitPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 max-w-6xl mx-auto flex items-center justify-center min-h-[50vh]">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
        </div>
      }
    >
      <CreateOrEditAdUnitContent />
    </Suspense>
  );
}
