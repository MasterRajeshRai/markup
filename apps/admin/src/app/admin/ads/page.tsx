'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  DollarSign,
  Megaphone,
  Layers,
  Settings,
  FileText,
  Plus,
  Trash2,
  Edit,
  ExternalLink,
  Eye,
  RefreshCw,
  CheckCircle2,
  MousePointerClick,
  Percent,
  Download,
  Search,
  Save,
  Loader2,
  Sliders,
  AlertCircle,
  Check,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { AdUnitItem, AdSenseSettings, AdPlacementItem, WaterfallTier } from '@/lib/ads-service';
import { AdPlacementsWaterfallView } from './waterfall-manager';
import { ModuleGuard } from '@/components/module-guard';
import { ConfirmModal } from '@/components/ui/confirm-modal';

function unitHasCreative(u?: AdUnitItem | null): boolean {
  if (!u) return false;
  return Boolean(
    (u.slotId && u.slotId.trim().length > 0) ||
      (u.adCodeSnippet && u.adCodeSnippet.trim().length > 0) ||
      (u.customFallbackHtml && u.customFallbackHtml.trim().length > 0)
  );
}

function formatReadableLabel(fmt?: string): string {
  switch (fmt) {
    case 'fixed_320x50':
      return '320×50 Anchor';
    case 'fixed_970x90':
      return '970×90 Leaderboard';
    case 'fixed_970x250':
      return '970×250 Billboard';
    case 'fixed_300x600':
      return '300×600 Half-Page';
    case 'fixed_300x250':
      return '300×250 Rectangle';
    case 'fixed_728x90':
      return '728×90 Banner';
    case 'multiplex':
      return 'Multiplex (autorelaxed)';
    case 'fluid_native':
      return 'Fluid Native';
    default:
      return 'Responsive';
  }
}

export default function AdsPage() {
  const [activeTab, setActiveTab] = useState<'units' | 'placements' | 'waterfall' | 'settings' | 'adstxt'>('units');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [settings, setSettings] = useState<AdSenseSettings>({
    publisherId: 'ca-pub-5273119900162802',
    autoAdsEnabled: false,
    lazyLoadEnabled: true,
    consentModeV2: true,
    testMode: false,
    adBlockerNoticeEnabled: false,
    minWordCountForAds: 450,
    autoInjectParagraphs: [2, 5, 9],
    excludedCategories: ['privacy-policy', 'terms-of-use'],
  });

  const [adUnits, setAdUnits] = useState<AdUnitItem[]>([]);
  const [placements, setPlacements] = useState<AdPlacementItem[]>([]);
  const [adsTxt, setAdsTxt] = useState<string>('');
  const [analytics, setAnalytics] = useState({
    totalImpressions: 0,
    totalClicks: 0,
    avgCtr: 0,
    activePlacements: 0,
    activeUnits: 0,
  });

  // Inline quick Slot ID drafts
  const [slotDrafts, setSlotDrafts] = useState<Record<string, string>>({});
  const [savedUnitId, setSavedUnitId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [placementSearch, setPlacementSearch] = useState('');
  const [deleteUnitTarget, setDeleteUnitTarget] = useState<{ id: string; name: string } | null>(null);
  const [adsTxtValidation, setAdsTxtValidation] = useState<{
    validCount: number;
    invalidCount: number;
    errors: string[];
  } | null>(null);

  const notify = (type: 'success' | 'error', text: string) => {
    setSaveMessage({ type, text });
    setTimeout(() => setSaveMessage(null), 4000);
  };

  const syncSlotDrafts = (units: AdUnitItem[]) => {
    const map: Record<string, string> = {};
    units.forEach((u) => {
      map[u.id] = u.slotId || '';
    });
    setSlotDrafts(map);
  };

  const fetchAdsData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/v1/ads', { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        if (data.settings) setSettings(data.settings);
        if (Array.isArray(data.adUnits)) {
          setAdUnits(data.adUnits);
          syncSlotDrafts(data.adUnits);
        }
        if (Array.isArray(data.placements)) setPlacements(data.placements);
        if (typeof data.adsTxt === 'string') setAdsTxt(data.adsTxt);
        if (data.analytics) {
          setAnalytics({
            totalImpressions: data.analytics.totalImpressions || 0,
            totalClicks: data.analytics.totalClicks || 0,
            avgCtr: data.analytics.avgCtr || 0,
            activePlacements: data.analytics.activePlacements || 0,
            activeUnits: data.analytics.activeUnits || 0,
          });
        }
      }
    } catch {
      notify('error', 'Failed to load monetization configuration.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdsData();
  }, []);

  const persistAll = async (overrides?: {
    settings?: AdSenseSettings;
    adUnits?: AdUnitItem[];
    placements?: AdPlacementItem[];
    adsTxt?: string;
  }) => {
    setSaving(true);
    try {
      const res = await fetch('/api/v1/ads', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          settings: overrides?.settings ?? settings,
          adUnits: overrides?.adUnits ?? adUnits,
          placements: overrides?.placements ?? placements,
          adsTxt: overrides?.adsTxt !== undefined ? overrides.adsTxt : adsTxt,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save');
      }
      if (data.settings) setSettings(data.settings);
      if (Array.isArray(data.adUnits)) {
        setAdUnits(data.adUnits);
        syncSlotDrafts(data.adUnits);
      }
      if (Array.isArray(data.placements)) setPlacements(data.placements);
      if (typeof data.adsTxt === 'string') setAdsTxt(data.adsTxt);
      if (data.analytics) {
        setAnalytics({
          totalImpressions: data.analytics.totalImpressions || 0,
          totalClicks: data.analytics.totalClicks || 0,
          avgCtr: data.analytics.avgCtr || 0,
          activePlacements: data.analytics.activePlacements || 0,
          activeUnits: data.analytics.activeUnits || 0,
        });
      }
      notify('success', 'Saved to PostgreSQL — live on MediaBird Magazine.');
    } catch (err: any) {
      notify('error', err?.message || 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  // Inline quick-save Slot ID for a unit & sync every placement referencing it
  const handleQuickSaveSlotId = async (unitId: string) => {
    const newSlot = (slotDrafts[unitId] ?? '').trim();
    const updatedUnits = adUnits.map((u) => {
      if (u.id !== unitId) return u;
      // Clear stale pasted <ins> snippet if the admin changed the numeric Slot ID inline
      const snippetHasDifferentSlot =
        u.adCodeSnippet &&
        /data-ad-slot=["'](\d+)["']/i.test(u.adCodeSnippet) &&
        !u.adCodeSnippet.includes(`data-ad-slot="${newSlot}"`) &&
        !u.adCodeSnippet.includes(`data-ad-slot='${newSlot}'`);
      return {
        ...u,
        slotId: newSlot,
        ...(snippetHasDifferentSlot ? { adCodeSnippet: undefined } : {}),
      };
    });
    const updatedUnit = updatedUnits.find((u) => u.id === unitId);
    const updatedPlacements = placements.map((p) => ({
      ...p,
      waterfall: (p.waterfall || []).map((t) =>
        t.adUnitId === unitId
          ? {
              ...t,
              slotOrCode:
                updatedUnit?.adCodeSnippet || updatedUnit?.customFallbackHtml || newSlot,
            }
          : t
      ),
    }));

    setAdUnits(updatedUnits);
    setPlacements(updatedPlacements);
    await persistAll({ adUnits: updatedUnits, placements: updatedPlacements });
    setSavedUnitId(unitId);
    setTimeout(() => setSavedUnitId((curr) => (curr === unitId ? null : curr)), 2000);
  };

  // Quick-assign an ad unit to a placement (updates both assignedUnitId and Tier 1 of waterfall)
  const handleQuickAssignUnit = (placementId: string, unitId: string) => {
    const unit = adUnits.find((u) => u.id === unitId);
    const updated = placements.map((p) => {
      if (p.id !== placementId) return p;

      if (unitId === '__none__' || !unit) {
        return {
          ...p,
          assignedUnitId: undefined,
          waterfall: [],
        };
      }

      const provider = String(unit.provider || 'adsense').toLowerCase();
      const tierType: WaterfallTier['type'] =
        provider === 'direct_sponsor'
          ? 'direct_sponsor'
          : provider === 'affiliate'
          ? 'affiliate'
          : provider === 'house_ad'
          ? 'house_ad'
          : provider === 'html' || provider === 'custom_html' || provider === 'custom_script'
          ? 'custom_html'
          : provider === 'gam'
          ? 'gam'
          : 'adsense';

      const primaryTier: WaterfallTier = {
        id: `tier_primary_${unit.id}_${p.key}`,
        name: unit.name,
        type: tierType,
        adUnitId: unit.id,
        provider: tierType === 'adsense' ? 'Google AdSense' : unit.provider || 'Google AdSense',
        slotOrCode: unit.adCodeSnippet || unit.customFallbackHtml || unit.slotId || '',
        targetUrl: unit.targetUrl,
        cpmFloor: unit.cpmFloor,
        timeoutMs: 600,
        condition: 'always',
        isActive: unit.isActive !== false,
      };

      const remainingFallbacks = (p.waterfall || []).filter(
        (t, idx) => idx > 0 && t.adUnitId !== unit.id
      );

      return {
        ...p,
        assignedUnitId: unit.id,
        waterfall: [primaryTier, ...remainingFallbacks],
      };
    });

    setPlacements(updated);
    persistAll({ placements: updated });
  };

  const handleTogglePlacementStatus = (placementId: string) => {
    const updated = placements.map((p) =>
      p.id === placementId
        ? { ...p, status: p.status === 'ACTIVE' ? ('PAUSED' as const) : ('ACTIVE' as const) }
        : p
    );
    setPlacements(updated);
    persistAll({ placements: updated });
  };

  const handleTogglePlacementPage = (
    placementId: string,
    page: 'home' | 'article' | 'category' | 'archive'
  ) => {
    const updated = placements.map((p) => {
      if (p.id !== placementId) return p;
      const targetPages = {
        home: p.key !== 'below_nav_leaderboard',
        article: true,
        category: true,
        archive: true,
        other: true,
        ...(p.targetPages || {}),
      };
      targetPages[page] = !targetPages[page];
      return { ...p, targetPages };
    });
    setPlacements(updated);
    persistAll({ placements: updated });
  };

  const toggleUnitStatus = (unitId: string) => {
    const updated = adUnits.map((u) => (u.id === unitId ? { ...u, isActive: !u.isActive } : u));
    const updatedPlacements = placements.map((p) => ({
      ...p,
      waterfall: (p.waterfall || []).map((t) =>
        t.adUnitId === unitId ? { ...t, isActive: !t.isActive } : t
      ),
    }));
    setAdUnits(updated);
    setPlacements(updatedPlacements);
    persistAll({ adUnits: updated, placements: updatedPlacements });
  };

  const handleConfirmDeleteUnit = async () => {
    if (!deleteUnitTarget) return;
    const deletedId = deleteUnitTarget.id;
    const updatedUnits = adUnits.filter((u) => u.id !== deletedId);
    const updatedPlacements = placements.map((p) => {
      const nextWaterfall = (p.waterfall || []).filter((t) => t.adUnitId !== deletedId);
      const nextAssigned =
        p.assignedUnitId === deletedId ? nextWaterfall[0]?.adUnitId : p.assignedUnitId;
      return { ...p, assignedUnitId: nextAssigned, waterfall: nextWaterfall };
    });
    setAdUnits(updatedUnits);
    setPlacements(updatedPlacements);
    setDeleteUnitTarget(null);
    await persistAll({ adUnits: updatedUnits, placements: updatedPlacements });
  };

  const validateAdsTxtSyntax = () => {
    const lines = adsTxt.split('\n');
    let validCount = 0;
    let invalidCount = 0;
    const errors: string[] = [];
    lines.forEach((rawLine, idx) => {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) return;
      const parts = line.split(',').map((p) => p.trim());
      if (parts.length < 3) {
        invalidCount++;
        errors.push(`Line ${idx + 1}: Expected at least 3 comma-separated fields.`);
      } else if (!['DIRECT', 'RESELLER'].includes(parts[2].toUpperCase())) {
        invalidCount++;
        errors.push(`Line ${idx + 1}: Relationship must be DIRECT or RESELLER.`);
      } else {
        validCount++;
      }
    });
    setAdsTxtValidation({ validCount, invalidCount, errors });
  };

  const handleDownloadAdsTxt = () => {
    const blob = new Blob([adsTxt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ads.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const missingSlotCount = useMemo(
    () => adUnits.filter((u) => u.isActive && !unitHasCreative(u)).length,
    [adUnits]
  );

  const placementCountByUnit = useMemo(() => {
    const map: Record<string, number> = {};
    placements.forEach((p) => {
      const uid = p.assignedUnitId || p.waterfall?.[0]?.adUnitId;
      if (uid) map[uid] = (map[uid] || 0) + 1;
    });
    return map;
  }, [placements]);

  const filteredPlacements = useMemo(() => {
    if (!placementSearch.trim()) return placements;
    const q = placementSearch.toLowerCase();
    return placements.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.key.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q)
    );
  }, [placements, placementSearch]);

  const filteredUnits = useMemo(() => {
    if (!searchQuery.trim()) return adUnits;
    const q = searchQuery.toLowerCase();
    return adUnits.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        (u.slotId || '').toLowerCase().includes(q) ||
        (u.format || '').toLowerCase().includes(q)
    );
  }, [adUnits, searchQuery]);

  return (
    <ModuleGuard moduleId="adsense">
      <div className="space-y-6 w-full pb-12">
        {/* ── Clean Header ────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/70 pb-5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20 shrink-0">
              <DollarSign className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold tracking-tight">AdSense &amp; Monetization</h1>
                <Badge variant="outline" className="font-mono text-[10px] border-emerald-500/30 text-emerald-600 bg-emerald-500/10">
                  {settings.publisherId}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Configure your ad units, assign them to live frontend placements, and manage waterfall fallbacks.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchAdsData}
              disabled={loading}
              className="h-9 gap-1.5 text-xs cursor-pointer"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
              Refresh
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open('/ads.txt', '_blank')}
              className="h-9 gap-1.5 text-xs cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              /ads.txt
            </Button>
            <Link href="/admin/ads/units/new">
              <Button size="sm" className="h-9 gap-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs cursor-pointer">
                <Plus className="h-4 w-4" />
                New Ad Unit
              </Button>
            </Link>
          </div>
        </div>

        {/* ── Status Toast Banner ─────────────────────────────────────────── */}
        {saveMessage && (
          <div
            className={cn(
              'flex items-center gap-2 px-4 py-3 rounded-xl border text-xs font-medium',
              saveMessage.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                : 'bg-red-500/10 border-red-500/20 text-red-700 dark:text-red-300'
            )}
          >
            {saveMessage.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{saveMessage.text}</span>
          </div>
        )}

        {/* ── Actionable Slot ID & Unassigned Placement Banner ────────────── */}
        {!loading &&
          (missingSlotCount > 0 ||
            placements.some((p) => p.status === 'ACTIVE' && !p.assignedUnitId && (!p.waterfall || p.waterfall.length === 0))) && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs">
              <div className="flex items-start sm:items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 sm:mt-0" />
                <span>
                  {missingSlotCount > 0 && (
                    <>
                      <strong>{missingSlotCount}</strong> of your <strong>{adUnits.length}</strong> ad units still need a real Google AdSense <strong>Slot ID</strong>.{' '}
                    </>
                  )}
                  {(() => {
                    const unassigned = placements.filter(
                      (p) => p.status === 'ACTIVE' && !p.assignedUnitId && (!p.waterfall || p.waterfall.length === 0)
                    );
                    if (unassigned.length === 0) return null;
                    return (
                      <>
                        <strong>{unassigned.length}</strong> active placement{unassigned.length === 1 ? '' : 's'} ({unassigned.map((u) => u.name).join(', ')}) {unassigned.length === 1 ? 'has' : 'have'} no ad unit assigned yet.
                      </>
                    );
                  })()}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {missingSlotCount > 0 && activeTab !== 'units' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setActiveTab('units')}
                    className="h-7 px-2.5 text-[11px] border-amber-500/40 cursor-pointer"
                  >
                    Enter Slot IDs
                  </Button>
                )}
                {placements.some((p) => p.status === 'ACTIVE' && !p.assignedUnitId && (!p.waterfall || p.waterfall.length === 0)) &&
                  activeTab !== 'placements' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setActiveTab('placements')}
                      className="h-7 px-2.5 text-[11px] border-amber-500/40 cursor-pointer"
                    >
                      Assign Placements
                    </Button>
                  )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const nextSettings = { ...settings, testMode: !settings.testMode };
                    setSettings(nextSettings);
                    persistAll({ settings: nextSettings });
                  }}
                  className="h-7 px-2.5 text-[11px] border-amber-500/40 cursor-pointer"
                >
                  {settings.testMode ? 'Disable Test Mode' : 'Enable Test Mode'}
                </Button>
              </div>
            </div>
          )}

        {/* ── Real Telemetry KPIs ─────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>30-Day Impressions</span>
                <Eye className="h-4 w-4 text-blue-500" />
              </div>
              <div className="text-2xl font-bold mt-1.5">{analytics.totalImpressions.toLocaleString()}</div>
              <p className="text-[11px] text-muted-foreground mt-1">Live recorded frontend views</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>30-Day Ad Clicks</span>
                <MousePointerClick className="h-4 w-4 text-purple-500" />
              </div>
              <div className="text-2xl font-bold mt-1.5">{analytics.totalClicks.toLocaleString()}</div>
              <p className="text-[11px] text-muted-foreground mt-1">Tracked across active slots</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>30-Day Avg CTR</span>
                <Percent className="h-4 w-4 text-emerald-500" />
              </div>
              <div className="text-2xl font-bold mt-1.5">{analytics.avgCtr.toFixed(2)}%</div>
              <p className="text-[11px] text-muted-foreground mt-1">Clicks / impressions ratio</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Active Inventory</span>
                <Layers className="h-4 w-4 text-amber-500" />
              </div>
              <div className="text-2xl font-bold mt-1.5">
                {analytics.activePlacements}{' '}
                <span className="text-sm font-normal text-muted-foreground">/ {placements.length} placements</span>
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">
                {adUnits.filter(unitHasCreative).length} / {adUnits.length} units configured
              </p>
            </CardContent>
          </Card>
        </div>

        {/* ── Clean Tab Bar ───────────────────────────────────────────────── */}
        <div className="flex items-center gap-1.5 border-b pb-px overflow-x-auto text-xs font-medium">
          {[
            { id: 'units', label: `Ad Units (${adUnits.length})`, icon: Megaphone },
            { id: 'placements', label: `Placements (${placements.length})`, icon: Layers },
            { id: 'waterfall', label: 'Waterfall Manager', icon: Sliders },
            { id: 'settings', label: 'AdSense Setup', icon: Settings },
            { id: 'adstxt', label: 'ads.txt', icon: FileText },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2.5 border-b-2 transition-colors whitespace-nowrap cursor-pointer',
                  activeTab === tab.id
                    ? 'border-amber-500 text-amber-600 dark:text-amber-400 font-semibold'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ── TAB 1: Ad Units (Clean Inline Slot ID Editor) ───────────────── */}
        {activeTab === 'units' && (
          <Card className="shadow-xs">
            <CardHeader className="pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-sm font-bold">Ad Units ({adUnits.length})</CardTitle>
                  <CardDescription className="text-xs">
                    Paste each numeric Google AdSense Slot ID inline and click Save — changes sync automatically to all assigned placements.
                  </CardDescription>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search unit name or slot..."
                    className="h-8 pl-8 text-xs"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted/40 border-y text-muted-foreground uppercase text-[10px]">
                    <tr>
                      <th className="px-4 py-3">Ad Unit</th>
                      <th className="px-4 py-3">Format &amp; Device</th>
                      <th className="px-4 py-3 min-w-[260px]">AdSense Slot ID</th>
                      <th className="px-4 py-3 text-center">Used In</th>
                      <th className="px-4 py-3 text-right">30d Stats</th>
                      <th className="px-4 py-3 text-center">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredUnits.map((u) => {
                      const ready = unitHasCreative(u);
                      const draftVal = slotDrafts[u.id] ?? u.slotId ?? '';
                      const isDirty = draftVal.trim() !== (u.slotId || '').trim();
                      const assignedCount = placementCountByUnit[u.id] || 0;

                      return (
                        <tr key={u.id} className="hover:bg-muted/20 transition-colors">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-foreground">{u.name}</div>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <Badge variant="outline" className="text-[9px] capitalize px-1.5 py-0">
                                {(u.provider || 'adsense').replace(/_/g, ' ')}
                              </Badge>
                              <code className="text-[10px] font-mono text-muted-foreground">{u.id}</code>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-foreground">{formatReadableLabel(u.format)}</div>
                            <div className="text-[10px] text-muted-foreground capitalize mt-0.5">
                              {(u.deviceTargeting || 'all').replace(/_/g, ' ')}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              <Input
                                value={draftVal}
                                onChange={(e) =>
                                  setSlotDrafts((prev) => ({ ...prev, [u.id]: e.target.value }))
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleQuickSaveSlotId(u.id);
                                }}
                                placeholder="e.g. 8320682415"
                                className="h-8 text-xs font-mono max-w-[180px]"
                              />
                              <Button
                                size="sm"
                                variant={isDirty ? 'default' : 'outline'}
                                disabled={saving && isDirty}
                                onClick={() => handleQuickSaveSlotId(u.id)}
                                className={cn(
                                  'h-8 px-2.5 text-[11px] cursor-pointer shrink-0',
                                  isDirty && 'bg-amber-600 hover:bg-amber-700 text-white'
                                )}
                                title="Save Slot ID"
                              >
                                {savedUnitId === u.id ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                                ) : (
                                  'Save'
                                )}
                              </Button>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <Badge variant="outline" className="text-[10px] font-mono">
                              {assignedCount} {assignedCount === 1 ? 'slot' : 'slots'}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-[11px] text-muted-foreground whitespace-nowrap">
                            <div>{u.impressions30d.toLocaleString()} imp</div>
                            <div className="text-[10px]">
                              {u.clicks30d.toLocaleString()} clk • {u.ctr.toFixed(1)}%
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => toggleUnitStatus(u.id)}
                              className={cn(
                                'px-2.5 py-1 rounded-full text-[10px] font-bold uppercase cursor-pointer transition-colors whitespace-nowrap',
                                !u.isActive
                                  ? 'bg-muted text-muted-foreground'
                                  : ready
                                  ? 'bg-emerald-500/15 text-emerald-600'
                                  : 'bg-amber-500/15 text-amber-600'
                              )}
                            >
                              {!u.isActive ? 'Paused' : ready ? 'Ready' : 'Needs Slot'}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Link href={`/admin/ads/units/${u.id}`}>
                                <Button variant="ghost" size="sm" className="h-7 px-2 text-xs gap-1 cursor-pointer">
                                  <Edit className="h-3.5 w-3.5" />
                                  <span className="hidden xl:inline">Edit</span>
                                </Button>
                              </Link>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setDeleteUnitTarget({ id: u.id, name: u.name })}
                                className="h-7 px-2 text-xs text-red-500 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* ── TAB 2: Placements & Quick-Assign ────────────────────────────── */}
        {activeTab === 'placements' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative max-w-sm flex-1">
                <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={placementSearch}
                  onChange={(e) => setPlacementSearch(e.target.value)}
                  placeholder="Search placement keys or locations..."
                  className="h-9 pl-9 text-xs"
                />
              </div>
              {saving && (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Saving to database...</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
              {filteredPlacements.map((p) => {
                const currentUnitId = p.assignedUnitId || p.waterfall?.[0]?.adUnitId || '__none__';
                const assignedUnitObj =
                  currentUnitId !== '__none__'
                    ? adUnits.find((u) => u.id === currentUnitId) || null
                    : null;
                const isUnitPaused = Boolean(assignedUnitObj && assignedUnitObj.isActive === false);
                const isUnassigned = currentUnitId === '__none__' && (!p.waterfall || p.waterfall.length === 0);
                const isMissingSlot = Boolean(assignedUnitObj && !unitHasCreative(assignedUnitObj));
                const isLive = p.status === 'ACTIVE' && !isUnassigned && !isUnitPaused && !isMissingSlot;
                const tp = {
                  home: p.key !== 'below_nav_leaderboard',
                  article: true,
                  category: true,
                  archive: true,
                  ...(p.targetPages || {}),
                };

                return (
                  <Card key={p.id} className="shadow-xs flex flex-col">
                    <CardContent className="p-5 flex-1 flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-sm text-foreground">{p.name}</h3>
                            {isLive && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase bg-emerald-500/15 text-emerald-600">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                Live
                              </span>
                            )}
                            {p.status === 'ACTIVE' && isUnitPaused && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase bg-amber-500/15 text-amber-600">
                                Unit Paused
                              </span>
                            )}
                            {p.status === 'ACTIVE' && !isUnitPaused && isMissingSlot && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase bg-amber-500/15 text-amber-600">
                                Needs Slot ID
                              </span>
                            )}
                            {p.status === 'ACTIVE' && isUnassigned && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase bg-muted text-muted-foreground">
                                Unassigned
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <code className="text-[10px] font-mono bg-muted px-1.5 py-0.5 rounded text-muted-foreground">
                              {p.key}
                            </code>
                            <span className="text-[11px] text-muted-foreground">{p.dimensions}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleTogglePlacementStatus(p.id)}
                          className={cn(
                            'px-2.5 py-1 rounded-full text-[10px] font-bold uppercase cursor-pointer shrink-0 transition-colors',
                            p.status === 'ACTIVE'
                              ? 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20'
                              : 'bg-muted text-muted-foreground hover:bg-muted/80'
                          )}
                        >
                          {p.status}
                        </button>
                      </div>

                      {/* Quick-Assign Ad Unit Dropdown */}
                      <div className="space-y-1.5">
                        <Label className="text-[11px] font-medium text-muted-foreground">
                          Assigned Primary Ad Unit
                        </Label>
                        <Select
                          value={currentUnitId}
                          onValueChange={(val) => handleQuickAssignUnit(p.id, val)}
                        >
                          <SelectTrigger className="h-9 text-xs">
                            <SelectValue placeholder="Select an ad unit..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="__none__">— None (Collapse Placement) —</SelectItem>
                            {adUnits.map((u) => (
                              <SelectItem key={u.id} value={u.id}>
                                {u.name} {u.slotId ? `(${u.slotId})` : '(No Slot)'}
                                {!u.isActive ? ' [Paused]' : ''}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        {isUnitPaused && assignedUnitObj && (
                          <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-700 dark:text-amber-300">
                            <span>Assigned unit is paused.</span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => toggleUnitStatus(assignedUnitObj.id)}
                              className="h-6 px-2 text-[10px] border-amber-500/40 cursor-pointer"
                            >
                              Enable
                            </Button>
                          </div>
                        )}
                      </div>

                      {/* Page Visibility Toggles + Stats + Waterfall */}
                      <div className="mt-auto pt-3 border-t flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1 flex-wrap">
                          {(['home', 'article', 'category', 'archive'] as const).map((pg) => (
                            <button
                              key={pg}
                              type="button"
                              onClick={() => handleTogglePlacementPage(p.id, pg)}
                              className={cn(
                                'px-2 py-0.5 rounded text-[10px] font-medium border cursor-pointer capitalize transition-colors',
                                tp[pg]
                                  ? 'bg-primary/10 border-primary/30 text-primary'
                                  : 'bg-muted/40 border-border text-muted-foreground line-through opacity-60'
                              )}
                            >
                              {pg}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-muted-foreground">
                            {(p.totalImpressions || 0).toLocaleString()} imp
                          </span>
                          <Link href={`/admin/ads/placements/${p.id}`}>
                            <Button variant="outline" size="sm" className="h-7 px-2 text-[10px] gap-1 cursor-pointer">
                              <Sliders className="h-3 w-3" />
                              Waterfall
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* ── TAB 3: Clean Waterfall Manager ──────────────────────────────── */}
        {activeTab === 'waterfall' && (
          <AdPlacementsWaterfallView
            placements={placements}
            adUnits={adUnits}
            onUpdatePlacements={(next) => {
              setPlacements(next);
              persistAll({ placements: next });
            }}
            onUpdateAdUnits={(next) => {
              setAdUnits(next);
              persistAll({ adUnits: next });
            }}
          />
        )}

        {/* ── TAB 4: AdSense Global Settings ──────────────────────────────── */}
        {activeTab === 'settings' && (
          <Card className="max-w-2xl shadow-xs">
            <CardHeader>
              <CardTitle className="text-sm font-bold">Google AdSense Publisher Configuration</CardTitle>
              <CardDescription className="text-xs">
                Synced directly to PostgreSQL and loaded natively in &lt;head&gt; on MediaBird Magazine.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Google AdSense Publisher ID</Label>
                <Input
                  value={settings.publisherId}
                  onChange={(e) => setSettings({ ...settings, publisherId: e.target.value })}
                  placeholder="ca-pub-5273119900162802"
                  className="h-9 text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {[
                  { key: 'autoAdsEnabled', label: 'Google Auto Ads', desc: 'Allow Google to auto-place ads' },
                  { key: 'lazyLoadEnabled', label: 'Lazy Load Ads', desc: 'Defer below-the-fold ad pushes' },
                  { key: 'consentModeV2', label: 'Google Consent Mode v2', desc: 'GDPR / EEA consent compliance' },
                  { key: 'testMode', label: 'Test / Preview Mode', desc: 'Show preview boxes for empty slots' },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-start gap-3 p-3 rounded-xl border bg-muted/20 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean((settings as any)[item.key])}
                      onChange={(e) => setSettings({ ...settings, [item.key]: e.target.checked })}
                      className="mt-0.5 rounded"
                    />
                    <div>
                      <div className="text-xs font-semibold">{item.label}</div>
                      <div className="text-[11px] text-muted-foreground">{item.desc}</div>
                    </div>
                  </label>
                ))}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Minimum Article Word Count for In-Article Ads</Label>
                <Input
                  type="number"
                  value={settings.minWordCountForAds}
                  onChange={(e) =>
                    setSettings({ ...settings, minWordCountForAds: Number(e.target.value) || 0 })
                  }
                  className="h-9 text-xs w-40"
                />
              </div>

              <Button
                onClick={() => persistAll({ settings })}
                disabled={saving}
                className="gap-1.5 text-xs cursor-pointer bg-amber-600 hover:bg-amber-700 text-white"
              >
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                Save AdSense Settings
              </Button>
            </CardContent>
          </Card>
        )}

        {/* ── TAB 5: ads.txt Editor ───────────────────────────────────────── */}
        {activeTab === 'adstxt' && (
          <Card className="max-w-3xl shadow-xs">
            <CardHeader>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <CardTitle className="text-sm font-bold">Authorized Digital Sellers (ads.txt)</CardTitle>
                  <CardDescription className="text-xs">
                    Served live at <code className="font-mono">/ads.txt</code> on MediaBird Magazine.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={validateAdsTxtSyntax} className="h-8 text-xs cursor-pointer">
                    Validate Syntax
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleDownloadAdsTxt} className="h-8 text-xs gap-1 cursor-pointer">
                    <Download className="h-3.5 w-3.5" /> Download
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={adsTxt}
                onChange={(e) => setAdsTxt(e.target.value)}
                className="font-mono text-xs min-h-[200px]"
                placeholder="google.com, pub-5273119900162802, DIRECT, f08c47fec0942fa0"
              />

              {adsTxtValidation && (
                <div
                  className={cn(
                    'p-3 rounded-lg border text-xs',
                    adsTxtValidation.invalidCount === 0
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
                  )}
                >
                  <div className="font-semibold">
                    {adsTxtValidation.validCount} valid record(s), {adsTxtValidation.invalidCount} issue(s)
                  </div>
                  {adsTxtValidation.errors.map((err, i) => (
                    <div key={i} className="mt-1 font-mono text-[11px]">
                      • {err}
                    </div>
                  ))}
                </div>
              )}

              <Button
                onClick={() => persistAll({ adsTxt })}
                disabled={saving}
                className="gap-1.5 text-xs cursor-pointer bg-amber-600 hover:bg-amber-700 text-white"
              >
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                Save ads.txt to Database
              </Button>
            </CardContent>
          </Card>
        )}

        <ConfirmModal
          open={Boolean(deleteUnitTarget)}
          onOpenChange={(open) => !open && setDeleteUnitTarget(null)}
          title="Delete Ad Unit"
          description={`Are you sure you want to delete "${deleteUnitTarget?.name}"? Any placement referencing it will be cleared automatically.`}
          confirmText="Delete"
          variant="destructive"
          onConfirm={handleConfirmDeleteUnit}
        />
      </div>
    </ModuleGuard>
  );
}
