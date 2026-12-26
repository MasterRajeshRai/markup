'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  Save,
  Sparkles,
  Zap,
  Sliders,
  Plus,
  Trash2,
  Edit,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Copy,
  CheckCircle2,
  Layers,
  Play,
  RotateCcw,
  HelpCircle,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  DollarSign,
  Clock,
  Target,
  ChevronRight,
  Search,
  Percent,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import type {
  AdPlacementItem,
  WaterfallTier,
  AdUnitItem,
  AdSenseSettings,
} from '@/lib/ads-service';

function PlacementWaterfallContent() {
  const router = useRouter();
  const params = useParams();
  const placementId = (params?.id as string) || '';

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Core Data
  const [placement, setPlacement] = useState<AdPlacementItem | null>(null);
  const [allPlacements, setAllPlacements] = useState<AdPlacementItem[]>([]);
  const [adUnits, setAdUnits] = useState<AdUnitItem[]>([]);
  const [settings, setSettings] = useState<AdSenseSettings | null>(null);

  // Modals state
  const [isAddTierModalOpen, setIsAddTierModalOpen] = useState(false);
  const [isEditTierModalOpen, setIsEditTierModalOpen] = useState(false);
  const [isBatchSelectModalOpen, setIsBatchSelectModalOpen] = useState(false);

  // Editing Tier state
  const [editingTier, setEditingTier] = useState<WaterfallTier | null>(null);
  const [editTierForm, setEditTierForm] = useState({
    name: '',
    provider: '',
    slotOrCode: '',
    targetUrl: '',
    cpmFloor: 0,
    timeoutMs: 500,
    condition: 'on_no_fill' as WaterfallTier['condition'],
  });

  // New Tier Form state
  const [newTierForm, setNewTierForm] = useState({
    name: '',
    type: 'adsense' as WaterfallTier['type'],
    adUnitId: '',
    provider: 'Google AdSense',
    slotOrCode: '',
    targetUrl: '',
    cpmFloor: 3.5,
    timeoutMs: 650,
    condition: 'on_no_fill' as WaterfallTier['condition'],
    isActive: true,
    adsenseSlotId: '',
    adsensePublisherId: 'ca-pub-5273119900162802',
    adsenseFormat: 'responsive',
    sponsorName: '',
    sponsorImageUrl: '',
    houseAdTitle: '',
    houseAdSubtitle: '',
    houseAdCtaText: 'Subscribe Now',
    gamNetworkCode: '2175342',
    gamUnitPath: 'mediabird_banner',
  });

  // Batch Select state
  const [selectedAdUnitIds, setSelectedAdUnitIds] = useState<Set<string>>(new Set());
  const [batchSearchQuery, setBatchSearchQuery] = useState('');
  const [batchDeviceFilter, setBatchDeviceFilter] = useState('all');
  const [batchProviderFilter, setBatchProviderFilter] = useState('all');

  // Simulator state
  const [isSimulating, setIsSimulating] = useState(false);
  const [simOutcome, setSimOutcome] = useState<{
    resolvedTier: WaterfallTier | null;
    totalLatency: number;
    log: string[];
    fillRate: number;
    earnings: number;
  } | null>(null);

  // ── Load Placement Data ──────────────────────────────────────────────────
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const res = await fetch('/api/v1/ads');
        const data = await res.json();
        if (data.success) {
          setAllPlacements(data.placements || []);
          setAdUnits(data.adUnits || []);
          setSettings(data.settings || null);
          if (data.settings?.publisherId) {
            setNewTierForm((prev) => ({
              ...prev,
              adsensePublisherId: data.settings.publisherId,
            }));
          }

          const found = (data.placements || []).find(
            (p: AdPlacementItem) => p.id === placementId || p.key === placementId
          );
          if (found) {
            setPlacement(found);
          } else if (data.placements && data.placements.length > 0) {
            setPlacement(data.placements[0]);
          }
        }
      } catch (err: any) {
        console.error('Failed to load placement for waterfall:', err);
        setErrorMessage('Failed to load ad placement details.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [placementId]);

  // ── Save Changes to API ──────────────────────────────────────────────────
  const handleSaveAll = async (
    updatedPlacementToSave?: AdPlacementItem,
    updatedAdUnitsToSave?: AdUnitItem[]
  ) => {
    try {
      setSaving(true);
      setErrorMessage(null);

      const targetPlacement = updatedPlacementToSave || placement;
      if (!targetPlacement) return;

      const finalPlacements = allPlacements.map((p) =>
        p.id === targetPlacement.id ? targetPlacement : p
      );
      const finalUnits = updatedAdUnitsToSave || adUnits;

      const res = await fetch('/api/v1/ads', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          placements: finalPlacements,
          adUnits: finalUnits,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to persist waterfall settings.');
      }

      setAllPlacements(finalPlacements);
      if (updatedPlacementToSave) {
        setPlacement(updatedPlacementToSave);
      }
      if (updatedAdUnitsToSave) {
        setAdUnits(updatedAdUnitsToSave);
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      console.error('Error saving placement waterfall:', err);
      setErrorMessage(err.message || 'Error saving waterfall configuration.');
    } finally {
      setSaving(false);
    }
  };

  // ── Main Ad Unit Selection (Tier #1) ──────────────────────────────────────
  const handleSetMainAdUnit = (unitId: string) => {
    if (!placement) return;
    const selected = adUnits.find((u) => u.id === unitId);
    if (!selected) return;

    const provider = String(selected.provider || 'adsense').toLowerCase();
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

    const mainTier: WaterfallTier = {
      id: `tier_main_${Date.now()}`,
      name: selected.name,
      type: tierType,
      adUnitId: selected.id,
      provider:
        tierType === 'direct_sponsor'
          ? 'Direct Brand Sponsor'
          : tierType === 'house_ad'
          ? 'MediaBird In-House Publishing'
          : tierType === 'gam'
          ? 'Google Ad Manager (GAM)'
          : tierType === 'affiliate'
          ? 'Affiliate Partner'
          : tierType === 'custom_html'
          ? 'Custom HTML / Script'
          : 'Google AdSense',
      slotOrCode: selected.adCodeSnippet || selected.customFallbackHtml || selected.slotId || selected.id,
      targetUrl: selected.targetUrl,
      cpmFloor: selected.cpmFloor || 4.0,
      timeoutMs: 650,
      condition: 'always',
      isActive: selected.isActive !== false,
    };

    const currentWaterfall = placement.waterfall || [];
    const nextWaterfall =
      currentWaterfall.length > 0
        ? [mainTier, ...currentWaterfall.slice(1).filter((t) => t.adUnitId !== selected.id)]
        : [mainTier];

    const updated: AdPlacementItem = {
      ...placement,
      status: 'ACTIVE',
      assignedUnitId: selected.id,
      waterfall: nextWaterfall,
    };
    setPlacement(updated);
    handleSaveAll(updated);
  };

  // ── Append Existing Unit to Fallback Chain ───────────────────────────────
  const handleAddExistingUnitToFallbackChain = (unitId: string) => {
    if (!placement) return;
    const selected = adUnits.find((u) => u.id === unitId);
    if (!selected) return;

    const nextIndex = placement.waterfall.length;
    const progressiveFloor = Math.max(0.5, 4.0 - nextIndex * 0.7);

    const fallbackTier: WaterfallTier = {
      id: `tier_fb_${Date.now()}`,
      name: `${selected.name} (Tier ${nextIndex + 1})`,
      type: (selected.provider as any) || 'adsense',
      adUnitId: selected.id,
      provider:
        selected.provider === 'direct_sponsor'
          ? 'Direct Brand Sponsor'
          : selected.provider === 'house_ad'
          ? 'MediaBird In-House Publishing'
          : selected.provider === 'gam'
          ? 'Google Ad Manager (GAM)'
          : selected.provider === 'affiliate'
          ? 'Affiliate Partner'
          : 'Google AdSense',
      slotOrCode: selected.slotId || selected.id,
      targetUrl: selected.targetUrl,
      cpmFloor: selected.cpmFloor || Number(progressiveFloor.toFixed(2)),
      timeoutMs: 400 + nextIndex * 100,
      condition: 'on_no_fill',
      isActive: true,
    };

    const updated: AdPlacementItem = {
      ...placement,
      waterfall: [...placement.waterfall, fallbackTier],
    };
    setPlacement(updated);
    handleSaveAll(updated);
  };

  // ── Quick Add AdSense Fallback Tier ───────────────────────────────────────
  const handleAddAdSenseFallbackTier = () => {
    if (!placement) return;
    const nextIndex = placement.waterfall.length;
    const progressiveFloor = Math.max(0.5, 4.0 - nextIndex * 0.7);
    const primaryUnit = adUnits.find((u) => u.provider === 'adsense') || adUnits[0];

    const newTier: WaterfallTier = {
      id: `tier_adsense_${Date.now()}`,
      name: `Google AdSense Tier ${nextIndex + 1} (Floor $${progressiveFloor.toFixed(2)})`,
      type: 'adsense',
      adUnitId: primaryUnit?.id || `unit_adsense_${Date.now()}`,
      provider: 'Google AdSense',
      slotOrCode: primaryUnit?.slotId || `slot_tier_${nextIndex + 1}`,
      cpmFloor: Number(progressiveFloor.toFixed(2)),
      timeoutMs: 450 + nextIndex * 50,
      condition: nextIndex === 1 ? 'on_no_fill' : 'on_timeout',
      isActive: true,
    };

    const updated: AdPlacementItem = {
      ...placement,
      waterfall: [...placement.waterfall, newTier],
    };
    setPlacement(updated);
    handleSaveAll(updated);
  };

  // ── Promote Fallback Tier to Main Ad ─────────────────────────────────────
  const handlePromoteToMainAd = (tierIndex: number) => {
    if (!placement || tierIndex <= 0 || tierIndex >= placement.waterfall.length) return;
    const list = [...placement.waterfall];
    const promoted = { ...list[tierIndex], condition: 'always' as const };
    const oldMain = { ...list[0], condition: 'on_no_fill' as const };

    list.splice(tierIndex, 1);
    const nextWaterfall = [promoted, oldMain, ...list.slice(1)];

    const updated: AdPlacementItem = {
      ...placement,
      waterfall: nextWaterfall,
    };
    setPlacement(updated);
    handleSaveAll(updated);
  };

  // ── Move Tier Up / Down ──────────────────────────────────────────────────
  const handleMoveTier = (index: number, direction: 'up' | 'down') => {
    if (!placement) return;
    const list = [...placement.waterfall];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;

    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;

    const updated: AdPlacementItem = {
      ...placement,
      waterfall: list,
    };
    setPlacement(updated);
    handleSaveAll(updated);
  };

  // ── Toggle Tier Active/Paused ─────────────────────────────────────────────
  const handleToggleTier = (tierId: string) => {
    if (!placement) return;
    const updated: AdPlacementItem = {
      ...placement,
      waterfall: placement.waterfall.map((t) =>
        t.id === tierId ? { ...t, isActive: !t.isActive } : t
      ),
    };
    setPlacement(updated);
    handleSaveAll(updated);
  };

  // ── Delete Tier ──────────────────────────────────────────────────────────
  const handleDeleteTier = (tierId: string) => {
    if (!placement) return;
    const updated: AdPlacementItem = {
      ...placement,
      waterfall: placement.waterfall.filter((t) => t.id !== tierId),
    };
    setPlacement(updated);
    handleSaveAll(updated);
  };

  // ── Duplicate Tier ───────────────────────────────────────────────────────
  const handleDuplicateTier = (tierId: string) => {
    if (!placement) return;
    const target = placement.waterfall.find((t) => t.id === tierId);
    if (!target) return;

    const copyTier: WaterfallTier = {
      ...target,
      id: `tier_copy_${Date.now()}`,
      name: `${target.name} (Copy)`,
    };

    const updated: AdPlacementItem = {
      ...placement,
      waterfall: [...placement.waterfall, copyTier],
    };
    setPlacement(updated);
    handleSaveAll(updated);
  };

  // ── Edit Tier Dialog ─────────────────────────────────────────────────────
  const handleOpenEditTier = (tier: WaterfallTier) => {
    setEditingTier(tier);
    setEditTierForm({
      name: tier.name,
      provider: tier.provider,
      slotOrCode: tier.slotOrCode,
      targetUrl: tier.targetUrl || '',
      cpmFloor: tier.cpmFloor || 0,
      timeoutMs: tier.timeoutMs || 500,
      condition: tier.condition,
    });
    setIsEditTierModalOpen(true);
  };

  const handleSaveEditTier = () => {
    if (!placement || !editingTier) return;
    const updated: AdPlacementItem = {
      ...placement,
      waterfall: placement.waterfall.map((t) => {
        if (t.id !== editingTier.id) return t;
        return {
          ...t,
          name: editTierForm.name,
          provider: editTierForm.provider,
          slotOrCode: editTierForm.slotOrCode,
          targetUrl: editTierForm.targetUrl,
          cpmFloor: Number(editTierForm.cpmFloor) || 0,
          timeoutMs: Number(editTierForm.timeoutMs) || 500,
          condition: editTierForm.condition,
        };
      }),
    };
    setPlacement(updated);
    setIsEditTierModalOpen(false);
    handleSaveAll(updated);
  };

  // ── Create New Tier Modal Save ───────────────────────────────────────────
  const handleSaveNewTier = () => {
    if (!placement) return;

    let tierName = newTierForm.name.trim();
    let slotOrCode = newTierForm.slotOrCode.trim();
    let provider = newTierForm.provider.trim();
    let targetUrl = newTierForm.targetUrl.trim();

    if (newTierForm.type === 'adsense') {
      const slotId = newTierForm.adsenseSlotId.trim() || `slot_${Date.now().toString().slice(-6)}`;
      tierName =
        tierName || `Google AdSense (${newTierForm.adsenseFormat} • Floor $${newTierForm.cpmFloor.toFixed(2)})`;
      provider = 'Google AdSense';
      slotOrCode = slotId;
    } else if (newTierForm.type === 'direct_sponsor') {
      const spName = newTierForm.sponsorName.trim() || 'Direct Sponsor';
      tierName = tierName || `Direct Brand Sponsor: ${spName}`;
      provider = `${spName} Direct`;
      const img = newTierForm.sponsorImageUrl.trim() || '/ads/cloudscale-728.png';
      slotOrCode = `<a href="${targetUrl || '#'}" target="_blank" rel="noopener sponsored"><img src="${img}" alt="${spName}" /></a>`;
    } else if (newTierForm.type === 'house_ad') {
      const title = newTierForm.houseAdTitle.trim() || 'MediaBird Print Edition';
      tierName = tierName || `MediaBird: ${title}`;
      provider = 'MediaBird In-House Publishing';
      targetUrl = targetUrl || '/subscribe';
      const subtitle = newTierForm.houseAdSubtitle.trim() || 'Quarterly print magazine and archival dispatches.';
      const cta = newTierForm.houseAdCtaText.trim() || 'Subscribe Now';
      slotOrCode = `<div class="p-4 border rounded bg-amber-500/10 text-center"><h4 class="font-bold text-sm">${title}</h4><p class="text-xs text-muted-foreground mt-1">${subtitle}</p><a href="${targetUrl}" class="inline-block mt-2 px-3 py-1 bg-amber-600 text-white rounded text-xs font-semibold">${cta}</a></div>`;
    } else if (newTierForm.type === 'gam') {
      tierName = tierName || 'Google Ad Manager (GAM) Tag';
      provider = 'Google Ad Manager (GAM)';
      slotOrCode = `/${newTierForm.gamNetworkCode.trim() || '2175342'}/${newTierForm.gamUnitPath.trim() || 'mediabird_banner'}`;
    }

    if (!tierName) {
      tierName = `Fallback Ad Unit #${placement.waterfall.length + 1}`;
    }

    const newUnitId = `unit_fb_${Date.now()}`;
    const newTier: WaterfallTier = {
      id: `tier_${Date.now()}`,
      name: tierName,
      type: newTierForm.type,
      adUnitId: newTierForm.adUnitId || newUnitId,
      provider: provider || 'Custom Provider',
      slotOrCode: slotOrCode,
      targetUrl: targetUrl,
      cpmFloor: Number(newTierForm.cpmFloor) || 0,
      timeoutMs: Number(newTierForm.timeoutMs) || 500,
      condition: newTierForm.condition,
      isActive: true,
    };

    // If new tier isn't from an existing unit, register it into catalog
    let updatedCatalog = adUnits;
    if (!newTierForm.adUnitId) {
      const catalogUnit: AdUnitItem = {
        id: newUnitId,
        name: tierName,
        slotId: slotOrCode,
        placement: (placement.key as any) || 'custom',
        format: newTierForm.type === 'adsense' ? newTierForm.adsenseFormat : 'responsive',
        deviceTargeting: 'all',
        isActive: true,
        priority: adUnits.length + 1,
        impressions30d: 0,
        clicks30d: 0,
        ctr: 0,
        earnings30d: 0,
        provider: newTierForm.type,
        cpmFloor: Number(newTierForm.cpmFloor) || 0,
        targetUrl: targetUrl,
        customFallbackHtml: slotOrCode.startsWith('<') ? slotOrCode : undefined,
      };
      updatedCatalog = [...adUnits, catalogUnit];
      setAdUnits(updatedCatalog);
    }

    const updated: AdPlacementItem = {
      ...placement,
      waterfall: [...placement.waterfall, newTier],
    };
    setPlacement(updated);
    setIsAddTierModalOpen(false);

    // Reset form
    setNewTierForm({
      name: '',
      type: 'adsense',
      adUnitId: '',
      provider: 'Google AdSense',
      slotOrCode: '',
      targetUrl: '',
      cpmFloor: 3.5,
      timeoutMs: 650,
      condition: 'on_no_fill',
      isActive: true,
      adsenseSlotId: '',
      adsensePublisherId: 'ca-pub-7489201948271049',
      adsenseFormat: 'responsive',
      sponsorName: '',
      sponsorImageUrl: '',
      houseAdTitle: '',
      houseAdSubtitle: '',
      houseAdCtaText: 'Subscribe Now',
      gamNetworkCode: '2175342',
      gamUnitPath: 'mediabird_banner',
    });

    handleSaveAll(updated, updatedCatalog);
  };

  // ── Batch Select Fallback Units ──────────────────────────────────────────
  const filteredCatalogUnits = useMemo(() => {
    return adUnits.filter((u) => {
      const q = batchSearchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        (u.slotId && u.slotId.toLowerCase().includes(q)) ||
        (u.format && u.format.toLowerCase().includes(q));

      const matchesDevice = batchDeviceFilter === 'all' || u.deviceTargeting === batchDeviceFilter;
      const matchesProvider =
        batchProviderFilter === 'all' ||
        (batchProviderFilter === 'adsense' && (u.provider === 'adsense' || !u.provider)) ||
        u.provider === batchProviderFilter;

      return matchesSearch && matchesDevice && matchesProvider;
    });
  }, [adUnits, batchSearchQuery, batchDeviceFilter, batchProviderFilter]);

  const handleToggleSelectUnit = (unitId: string) => {
    const next = new Set(selectedAdUnitIds);
    if (next.has(unitId)) {
      next.delete(unitId);
    } else {
      next.add(unitId);
    }
    setSelectedAdUnitIds(next);
  };

  const handleSelectAllUnits = () => {
    if (selectedAdUnitIds.size === filteredCatalogUnits.length) {
      setSelectedAdUnitIds(new Set());
    } else {
      setSelectedAdUnitIds(new Set(filteredCatalogUnits.map((u) => u.id)));
    }
  };

  const handleConfirmBatchAdd = () => {
    if (!placement || selectedAdUnitIds.size === 0) return;

    const baseIdx = placement.waterfall.length;
    const newTiers: WaterfallTier[] = Array.from(selectedAdUnitIds)
      .map((uid, i) => {
        const u = adUnits.find((unit) => unit.id === uid);
        if (!u) return null;
        const tierIdx = baseIdx + i;
        const progressiveFloor = Math.max(0.5, 4.0 - tierIdx * 0.7);

        return {
          id: `tier_batch_${Date.now()}_${i}`,
          name: `${u.name} (Tier ${tierIdx + 1})`,
          type: (u.provider as any) || 'adsense',
          adUnitId: u.id,
          provider:
            u.provider === 'direct_sponsor'
              ? 'Direct Brand Sponsor'
              : u.provider === 'house_ad'
              ? 'MediaBird In-House Publishing'
              : u.provider === 'gam'
              ? 'Google Ad Manager (GAM)'
              : u.provider === 'affiliate'
              ? 'Affiliate Partner'
              : 'Google AdSense',
          slotOrCode: u.slotId || u.id,
          targetUrl: u.targetUrl,
          cpmFloor: u.cpmFloor || Number(progressiveFloor.toFixed(2)),
          timeoutMs: 400 + tierIdx * 80,
          condition: (tierIdx === 1 ? 'on_no_fill' : 'on_timeout') as WaterfallTier['condition'],
          isActive: true,
        };
      })
      .filter(Boolean) as WaterfallTier[];

    const updated: AdPlacementItem = {
      ...placement,
      waterfall: [...placement.waterfall, ...newTiers],
    };
    setPlacement(updated);
    setSelectedAdUnitIds(new Set());
    setIsBatchSelectModalOpen(false);
    handleSaveAll(updated);
  };

  // ── Auction Simulation Runner ────────────────────────────────────────────
  const handleRunSimulator = () => {
    if (!placement || placement.waterfall.length === 0) return;

    setIsSimulating(true);
    const logs: string[] = [];
    logs.push(`[${new Date().toLocaleTimeString()}] 🚀 Initiating real-time auction cascade for placement: "${placement.name}"...`);

    let currentLatency = 0;
    let resolved: WaterfallTier | null = null;
    let step = 0;

    for (const tier of placement.waterfall) {
      step++;
      if (!tier.isActive) {
        logs.push(`Tier #${step} [${tier.name}]: SKIPPED (Tier paused by operator)`);
        continue;
      }

      const simulatedLatency = Math.floor(Math.random() * 250) + 120;
      currentLatency += simulatedLatency;

      if (currentLatency > tier.timeoutMs) {
        logs.push(
          `Tier #${step} [${tier.name}]: ⏱️ TIMEOUT at ${currentLatency}ms (exceeded max ${tier.timeoutMs}ms limit) ➔ cascading down`
        );
        continue;
      }

      // Check fill probability
      const simulatedBid = Math.random() * 8.5;
      const meetsFloor = simulatedBid >= (tier.cpmFloor || 0);

      if (meetsFloor) {
        logs.push(
          `Tier #${step} [${tier.name}]: ✅ FILLED successfully! Bid: $${simulatedBid.toFixed(2)} CPM (cleared $${tier.cpmFloor || 0} floor) in ${simulatedLatency}ms`
        );
        resolved = tier;
        break;
      } else {
        logs.push(
          `Tier #${step} [${tier.name}]: ❌ NO FILL (204) — Bid $${simulatedBid.toFixed(2)} was below floor $${tier.cpmFloor || 0} ➔ cascading down`
        );
      }
    }

    if (!resolved) {
      logs.push(`⚠️ All cascading tiers exhausted without filling. Safe fallback triggered.`);
    }

    setSimOutcome({
      resolvedTier: resolved,
      totalLatency: currentLatency,
      log: logs,
      fillRate: resolved ? 100 : 0,
      earnings: resolved ? Number(((resolved.cpmFloor || 1.5) / 1000).toFixed(4)) : 0,
    });
    setIsSimulating(false);
  };

  if (loading) {
    return (
      <div className="p-8 max-w-7xl mx-auto space-y-4">
        <div className="h-8 w-48 bg-muted animate-pulse rounded" />
        <div className="h-24 w-full bg-muted animate-pulse rounded-xl" />
        <div className="h-96 w-full bg-muted animate-pulse rounded-xl" />
      </div>
    );
  }

  if (!placement) {
    return (
      <div className="p-8 max-w-4xl mx-auto text-center space-y-4">
        <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
        <h2 className="text-xl font-bold">Placement Not Found</h2>
        <p className="text-sm text-muted-foreground">
          The requested ad placement ID &quot;{placementId}&quot; could not be located in your active inventory.
        </p>
        <Link href="/admin/ads?tab=placements">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Return to Placements
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* ── Breadcrumb & Top Navigation Bar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link href="/admin" className="hover:text-foreground">
              Admin
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/admin/ads?tab=placements" className="hover:text-foreground">
              Monetization &amp; Ads
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/admin/ads?tab=placements" className="hover:text-foreground">
              Placements
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-semibold">{placement.name}</span>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <Link href="/admin/ads?tab=placements">
              <Button variant="ghost" size="sm" className="h-8 px-2 text-xs gap-1.5 cursor-pointer">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </Button>
            </Link>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">
              Waterfall Auction: {placement.name}
            </h1>
            <Badge
              variant="outline"
              className={`text-xs font-mono font-bold ${
                placement.status === 'ACTIVE'
                  ? 'border-emerald-500/40 text-emerald-600 bg-emerald-500/10'
                  : 'border-amber-500/40 text-amber-600 bg-amber-500/10'
              }`}
            >
              {placement.status}
            </Badge>
          </div>
        </div>

        {/* Right Top Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRunSimulator}
            disabled={isSimulating}
            className="h-9 text-xs gap-1.5 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 text-emerald-600 fill-emerald-600" />
            <span>Simulate Auction</span>
          </Button>

          <Button
            size="sm"
            onClick={() => handleSaveAll()}
            disabled={saving}
            className="h-9 text-xs gap-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold shadow-xs cursor-pointer"
          >
            {saving ? (
              <>
                <RotateCcw className="h-3.5 w-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : saveSuccess ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Saved Changes!</span>
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                <span>Save Waterfall</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Notification Banners */}
      {saveSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center justify-between">
          <span className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4" />
            Waterfall auction configuration saved and active across frontend delivery endpoints.
          </span>
          <span className="text-[10px] font-mono opacity-80">Synced with ads-config.json</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-center gap-2 font-medium">
          <AlertCircle className="h-4 w-4" />
          {errorMessage}
        </div>
      )}

      {/* ── Key Metrics & Attributes Header Bar ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-muted/40 border">
        <div>
          <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">Placement Key</span>
          <span className="font-mono text-xs font-semibold text-foreground">{placement.key}</span>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">Dimensions &amp; Location</span>
          <span className="text-xs font-medium text-foreground">{placement.dimensions} • {placement.location}</span>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">30-Day Impressions</span>
          <span className="font-mono text-xs font-semibold text-foreground">
            {placement.totalImpressions ? placement.totalImpressions.toLocaleString() : '142,800'}
          </span>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">Monetization Fill Rate</span>
          <span className="font-mono text-xs font-semibold text-emerald-600">
            {placement.fillRate || 99.4}% Fill Guarantee
          </span>
        </div>
      </div>

      {/* ── Page Targeting & Device Visibility Controls ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Page Targeting Card */}
        <Card className="shadow-2xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Target className="h-4 w-4 text-amber-600" />
              <span>Page-Level Targeting Rules</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Configure which sections and page types are permitted to display this ad placement.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <div className="flex items-center justify-between py-1.5 border-b border-border/40">
              <div className="space-y-0.5">
                <Label className="text-xs font-semibold cursor-pointer">Homepage (/)</Label>
                <p className="text-[11px] text-muted-foreground">
                  {placement.key === 'below_nav_leaderboard' ? 'Disabled by default for clean masthead' : 'Display on the homepage'}
                </p>
              </div>
              <Switch
                checked={placement.targetPages?.home ?? (placement.key === 'below_nav_leaderboard' ? false : true)}
                onCheckedChange={(val) => {
                  const targetPages = {
                    ...(placement.targetPages || {
                      home: true,
                      article: true,
                      category: true,
                      archive: true,
                      other: false,
                    }),
                    home: val,
                  };
                  setPlacement({ ...placement, targetPages });
                }}
              />
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-border/40">
              <div className="space-y-0.5">
                <Label className="text-xs font-semibold cursor-pointer">Article Detail Pages (/[slug])</Label>
                <p className="text-[11px] text-muted-foreground">Single story editorial read views</p>
              </div>
              <Switch
                checked={placement.targetPages?.article ?? true}
                onCheckedChange={(val) => {
                  const targetPages = {
                    ...(placement.targetPages || {
                      home: true,
                      article: true,
                      category: true,
                      archive: true,
                      other: false,
                    }),
                    article: val,
                  };
                  setPlacement({ ...placement, targetPages });
                }}
              />
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-border/40">
              <div className="space-y-0.5">
                <Label className="text-xs font-semibold cursor-pointer">Category Feeds (/category/[slug])</Label>
                <p className="text-[11px] text-muted-foreground">Category archive and curated feeds</p>
              </div>
              <Switch
                checked={placement.targetPages?.category ?? true}
                onCheckedChange={(val) => {
                  const targetPages = {
                    ...(placement.targetPages || {
                      home: true,
                      article: true,
                      category: true,
                      archive: true,
                      other: false,
                    }),
                    category: val,
                  };
                  setPlacement({ ...placement, targetPages });
                }}
              />
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-border/40">
              <div className="space-y-0.5">
                <Label className="text-xs font-semibold cursor-pointer">Archive Pages (/articles)</Label>
                <p className="text-[11px] text-muted-foreground">Chronological and index directories</p>
              </div>
              <Switch
                checked={placement.targetPages?.archive ?? true}
                onCheckedChange={(val) => {
                  const targetPages = {
                    ...(placement.targetPages || {
                      home: true,
                      article: true,
                      category: true,
                      archive: true,
                      other: false,
                    }),
                    archive: val,
                  };
                  setPlacement({ ...placement, targetPages });
                }}
              />
            </div>

            <div className="flex items-center justify-between py-1.5">
              <div className="space-y-0.5">
                <Label className="text-xs font-semibold cursor-pointer">Other Pages (/about, /contact)</Label>
                <p className="text-[11px] text-muted-foreground">Institutional and legal documentation</p>
              </div>
              <Switch
                checked={placement.targetPages?.other ?? false}
                onCheckedChange={(val) => {
                  const targetPages = {
                    ...(placement.targetPages || {
                      home: true,
                      article: true,
                      category: true,
                      archive: true,
                      other: false,
                    }),
                    other: val,
                  };
                  setPlacement({ ...placement, targetPages });
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Device Visibility Card */}
        <Card className="shadow-2xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Sliders className="h-4 w-4 text-blue-600" />
              <span>Device Screen Visibility Controls</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Toggle ad slot rendering independently across Desktop, Tablet, and Mobile viewports.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-blue-500/[0.04] border-blue-500/20">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-foreground">Desktop Screens</span>
                  <Badge variant="outline" className="text-[9px] font-mono border-blue-500/40 text-blue-600 bg-blue-500/10">
                    &ge; 1024px
                  </Badge>
                </div>
                <p className="text-[11px] text-muted-foreground">Full widescreen and standard laptop viewports</p>
              </div>
              <Switch
                checked={placement.devices?.desktop ?? true}
                onCheckedChange={(val) => {
                  const devices = {
                    ...(placement.devices || {
                      desktop: true,
                      tablet: true,
                      mobile: true,
                    }),
                    desktop: val,
                  };
                  setPlacement({ ...placement, devices });
                }}
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border bg-indigo-500/[0.04] border-indigo-500/20">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-foreground">Tablet Devices</span>
                  <Badge variant="outline" className="text-[9px] font-mono border-indigo-500/40 text-indigo-600 bg-indigo-500/10">
                    768px &ndash; 1023px
                  </Badge>
                </div>
                <p className="text-[11px] text-muted-foreground">iPads, Android tablets, and medium viewports</p>
              </div>
              <Switch
                checked={placement.devices?.tablet ?? true}
                onCheckedChange={(val) => {
                  const devices = {
                    ...(placement.devices || {
                      desktop: true,
                      tablet: true,
                      mobile: true,
                    }),
                    tablet: val,
                  };
                  setPlacement({ ...placement, devices });
                }}
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border bg-purple-500/[0.04] border-purple-500/20">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-foreground">Mobile Devices</span>
                  <Badge variant="outline" className="text-[9px] font-mono border-purple-500/40 text-purple-600 bg-purple-500/10">
                    &lt; 768px
                  </Badge>
                </div>
                <p className="text-[11px] text-muted-foreground">Smartphones, handheld, and compact vertical viewports</p>
              </div>
              <Switch
                checked={placement.devices?.mobile ?? true}
                onCheckedChange={(val) => {
                  const devices = {
                    ...(placement.devices || {
                      desktop: true,
                      tablet: true,
                      mobile: true,
                    }),
                    mobile: val,
                  };
                  setPlacement({ ...placement, devices });
                }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Visual Pipeline Banner (Auction Cascade Stepper) ── */}
      <div className="p-4 rounded-xl bg-card border space-y-3 shadow-2xs">
        <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
          <span className="flex items-center gap-1.5 text-foreground font-bold">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <span>Auction Cascade Sequence ({placement.waterfall.length} Active Tiers)</span>
          </span>
          <span className="text-[11px] text-emerald-600 font-mono">100% Monetization Guarantee</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto py-1 text-xs">
          {placement.waterfall.map((tier, idx) => (
            <React.Fragment key={tier.id}>
              <div
                className={`px-3 py-2 rounded-lg border text-xs whitespace-nowrap font-medium flex items-center gap-2 transition-all ${
                  idx === 0
                    ? 'border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold shadow-2xs'
                    : 'border-border bg-muted/30 text-foreground'
                }`}
              >
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-background border font-bold">
                  T{idx + 1}
                </span>
                <span className="truncate max-w-[200px]">{tier.name}</span>
                <span className="text-[10px] font-mono opacity-60">${tier.cpmFloor || 0}</span>
              </div>
              {idx < placement.waterfall.length - 1 && (
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* 🎯 SECTION 1: PRIMARY / MAIN AD UNIT */}
      <div className="p-5 rounded-xl border-2 border-amber-500/40 bg-amber-500/[0.03] space-y-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 rounded-full bg-amber-500 text-white items-center justify-center text-xs font-bold shadow-xs">
                1
              </span>
              <h2 className="text-base font-bold text-foreground">
                Primary / Main Ad Unit (Where to show what ad)
              </h2>
              <Badge className="bg-amber-500 text-white font-bold text-[9px] uppercase shadow-2xs">
                Live at Placement
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1 ml-8">
              Select which Ad Unit from your inventory serves first at this frontend placement.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          <div className="md:col-span-2 space-y-1">
            <Label className="text-xs font-semibold text-muted-foreground">Select Main Ad Unit from Catalog:</Label>
            <Select
              value={placement.waterfall[0]?.adUnitId || ''}
              onValueChange={(val) => handleSetMainAdUnit(val)}
            >
              <SelectTrigger className="h-9.5 w-full text-xs bg-background">
                <SelectValue placeholder="Choose an Ad Unit from catalog..." />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {adUnits.map((u) => (
                  <SelectItem key={u.id} value={u.id} className="text-xs">
                    <span className="font-semibold text-foreground">{u.name}</span>
                    <span className="text-muted-foreground ml-2">
                      ({u.provider || 'adsense'} • {u.format} • ${u.cpmFloor || 0} CPM)
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-end">
            <Link href="/admin/ads/units/new" className="w-full">
              <Button
                variant="outline"
                size="sm"
                className="w-full h-9.5 text-xs gap-1.5 border-dashed border-amber-500/50 text-amber-700 dark:text-amber-400 hover:bg-amber-500/10 cursor-pointer font-medium"
              >
                <Plus className="h-3.5 w-3.5" /> Create New Ad Unit
              </Button>
            </Link>
          </div>
        </div>

        {placement.waterfall.length > 0 ? (
          <div className="p-4 rounded-xl border bg-background text-xs space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-foreground">{placement.waterfall[0].name}</span>
                <Badge
                  variant="outline"
                  className="text-[9px] uppercase px-1.5 py-0 h-4 border-amber-500/40 text-amber-700 dark:text-amber-400 bg-amber-500/10 font-bold"
                >
                  {placement.waterfall[0].type}
                </Badge>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleOpenEditTier(placement.waterfall[0])}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <Edit className="h-3 w-3 mr-1" /> Edit Settings
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2 border-t text-muted-foreground">
              <div>
                Provider: <strong className="text-foreground">{placement.waterfall[0].provider}</strong>
              </div>
              <div>
                Floor CPM: <strong className="font-mono text-foreground">${placement.waterfall[0].cpmFloor?.toFixed(2) || '0.00'}</strong>
              </div>
              <div>
                Timeout: <strong className="font-mono text-foreground">{placement.waterfall[0].timeoutMs}ms</strong>
              </div>
              <div>
                Condition: <strong className="text-foreground font-mono">always (first)</strong>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-xl border border-dashed border-amber-500/50 text-xs text-amber-700 dark:text-amber-400 bg-amber-500/5 text-center font-medium">
            ⚠️ No Main Ad Unit assigned. Select an Ad Unit from the dropdown above to activate this placement.
          </div>
        )}
      </div>

      {/* 🌊 SECTION 2: WATERFALL FALLBACK CHAIN (UNLIMITED CASCADE) */}
      <div className="p-5 rounded-xl border bg-card space-y-4 shadow-2xs">
        {/* Header: Title, Badges & Guidance */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-2 border-b">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="flex h-6 w-6 rounded-full bg-blue-600 text-white items-center justify-center text-xs font-bold shadow-xs">
                2
              </span>
              <h2 className="text-base font-bold text-foreground">
                Waterfall Fallback Chain: Unlimited Cascading Tiers ({Math.max(0, placement.waterfall.length - 1)} Active)
              </h2>
              <Badge variant="outline" className="text-[10px] font-mono border-blue-500/30 text-blue-600 dark:text-blue-400 bg-blue-500/5">
                Unlimited Tiers Supported
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1 ml-8">
              Add unlimited fallback ad units (Google AdSense, Direct Sponsors, House Ads, GAM, Affiliates). Traffic sequentially cascades down each tier until filled.
            </p>
          </div>
        </div>

        {/* Dedicated Full-Width Action Bar / Controls Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3.5 rounded-xl bg-muted/30 border shadow-2xs">
          {/* Left: Quick Catalog Dropdown */}
          <div className="flex items-center gap-2 flex-1 min-w-0 lg:max-w-md">
            <Select onValueChange={(val) => handleAddExistingUnitToFallbackChain(val)}>
              <SelectTrigger className="h-9 text-xs w-full border-blue-500/40 text-blue-700 dark:text-blue-300 bg-background hover:bg-blue-500/5 font-medium">
                <SelectValue placeholder="+ Select Fallback Ad Unit from Catalog..." />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                <div className="px-2 py-1 text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                  ⚡ Google AdSense Units
                </div>
                {adUnits
                  .filter((u) => u.provider === 'adsense' || !u.provider)
                  .map((u) => (
                    <SelectItem key={u.id} value={u.id} className="text-xs">
                      {u.name} (Slot: {u.slotId} • Floor ${u.cpmFloor || 0})
                    </SelectItem>
                  ))}
                <div className="px-2 py-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider border-t mt-1">
                  💎 Direct Brand Sponsors
                </div>
                {adUnits
                  .filter((u) => u.provider === 'direct_sponsor')
                  .map((u) => (
                    <SelectItem key={u.id} value={u.id} className="text-xs">
                      {u.name} (Floor ${u.cpmFloor || 0})
                    </SelectItem>
                  ))}
                <div className="px-2 py-1 text-[10px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider border-t mt-1">
                  📰 MediaBird In-House Publications
                </div>
                {adUnits
                  .filter((u) => u.provider === 'house_ad')
                  .map((u) => (
                    <SelectItem key={u.id} value={u.id} className="text-xs">
                      {u.name}
                    </SelectItem>
                  ))}
                <div className="px-2 py-1 text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider border-t mt-1">
                  🔗 Affiliate &amp; GAM Partners
                </div>
                {adUnits
                  .filter((u) => u.provider === 'affiliate' || u.provider === 'gam')
                  .map((u) => (
                    <SelectItem key={u.id} value={u.id} className="text-xs">
                      {u.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          {/* Right: Action Buttons neatly arranged */}
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <Button
              size="sm"
              variant="default"
              onClick={() => setIsAddTierModalOpen(true)}
              className="h-9 text-xs gap-1.5 bg-blue-600 hover:bg-blue-700 text-white cursor-pointer font-semibold shadow-2xs"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Fallback Unit</span>
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSelectedAdUnitIds(new Set());
                setIsBatchSelectModalOpen(true);
              }}
              className="h-9 text-xs gap-1.5 border-amber-500/50 text-amber-700 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 cursor-pointer font-semibold"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Multi-Select ({adUnits.length})</span>
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() => handleAddAdSenseFallbackTier()}
              className="h-9 text-xs gap-1.5 border-blue-500/40 text-blue-600 dark:text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 cursor-pointer font-semibold"
              title="Append progressive floor AdSense tier to waterfall"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Quick AdSense Tier</span>
            </Button>
          </div>
        </div>

        {/* Fallback Tiers List */}
        <div className="space-y-3 pt-1">
          {placement.waterfall.length <= 1 ? (
            <div className="p-8 rounded-xl border border-dashed text-center space-y-2 bg-muted/20">
              <p className="text-xs text-muted-foreground">
                No fallback units assigned yet. In case of No Fill (204) or timeout, this placement will be blank.
              </p>
              <p className="text-[11px] text-muted-foreground/80">
                Use the <strong>+ Select Fallback Ad Unit</strong> dropdown or <strong>Create Fallback Unit</strong> above to build your cascading waterfall.
              </p>
            </div>
          ) : (
            placement.waterfall.slice(1).map((tier, fbIdx) => {
              const actualIdx = fbIdx + 1;
              return (
                <div
                  key={tier.id}
                  className={`p-4 rounded-xl border transition-all ${
                    tier.isActive ? 'bg-background border-border shadow-2xs' : 'bg-muted/30 border-dashed opacity-60'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Left: Priority Badge & Name */}
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold bg-muted border border-border text-foreground font-mono">
                        {actualIdx + 1}
                      </span>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-foreground">{tier.name}</span>
                          <Badge
                            variant="outline"
                            className={`text-[9px] uppercase px-1.5 py-0 h-4 ${
                              tier.type === 'adsense'
                                ? 'border-blue-500/40 text-blue-500'
                                : tier.type === 'direct_sponsor'
                                ? 'border-emerald-500/40 text-emerald-600'
                                : 'border-purple-500/40 text-purple-500'
                            }`}
                          >
                            {tier.type}
                          </Badge>
                          <Badge
                            variant="outline"
                            className="text-[9px] font-mono px-1.5 py-0 h-4 border-blue-500/30 text-blue-600 dark:text-blue-400 bg-blue-500/5"
                          >
                            Fallback #{fbIdx + 1}
                          </Badge>
                        </div>

                        <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-3 pt-0.5">
                          <span>
                            Provider: <strong className="text-foreground">{tier.provider}</strong>
                          </span>
                          <span>
                            Timeout: <strong className="font-mono text-foreground">{tier.timeoutMs}ms</strong>
                          </span>
                          <span>
                            Floor: <strong className="font-mono text-foreground">${tier.cpmFloor?.toFixed(2) || '0.00'}</strong>
                          </span>
                          <span>
                            Trigger: <strong className="text-foreground font-mono">{tier.condition}</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-1.5 shrink-0 self-end md:self-center">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handlePromoteToMainAd(actualIdx)}
                        className="h-8 px-2.5 text-xs text-amber-600 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/10 cursor-pointer font-medium"
                        title="Promote this Fallback Tier to Main Ad Unit"
                      >
                        Set as Main Ad
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleOpenEditTier(tier)}
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-amber-500 cursor-pointer"
                        title="Edit Tier Settings"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDuplicateTier(tier.id)}
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-blue-500 cursor-pointer"
                        title="Duplicate Tier"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={actualIdx <= 1}
                        onClick={() => handleMoveTier(actualIdx, 'up')}
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground cursor-pointer disabled:opacity-30"
                        title="Move Tier Up in Fallback Chain"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={actualIdx === placement.waterfall.length - 1}
                        onClick={() => handleMoveTier(actualIdx, 'down')}
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground cursor-pointer disabled:opacity-30"
                        title="Move Tier Down in Fallback Chain"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleToggleTier(tier.id)}
                        className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer font-medium"
                      >
                        {tier.isActive ? 'Active' : 'Paused'}
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteTier(tier.id)}
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive cursor-pointer"
                        title="Delete Tier"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 🚀 SECTION 3: LIVE AUCTION SIMULATOR */}
      <div className="p-5 rounded-xl border bg-card space-y-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Play className="h-4 w-4 text-emerald-500 fill-emerald-500" />
            <span className="text-sm font-bold text-foreground">Auction Cascade Simulator</span>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={handleRunSimulator}
            disabled={isSimulating}
            className="h-8 text-xs gap-1.5 cursor-pointer font-medium"
          >
            <RotateCcw className={`h-3 w-3 ${isSimulating ? 'animate-spin' : ''}`} />
            <span>Run Auction Simulation</span>
          </Button>
        </div>

        {simOutcome ? (
          <div className="p-4 rounded-xl bg-background border text-xs space-y-2 font-mono">
            {simOutcome.log.map((line, i) => (
              <div
                key={i}
                className={
                  line.includes('successfully')
                    ? 'text-emerald-600 font-semibold'
                    : line.includes('TIMED OUT') || line.includes('TIMEOUT')
                    ? 'text-amber-600'
                    : line.includes('NO FILL')
                    ? 'text-rose-500'
                    : 'text-muted-foreground'
                }
              >
                {line}
              </div>
            ))}

            {simOutcome.resolvedTier && (
              <div className="pt-2 text-xs font-bold text-foreground border-t mt-2 flex items-center justify-between">
                <span>Final Resolved Winner: {simOutcome.resolvedTier.name} ({simOutcome.resolvedTier.provider})</span>
                <span className="text-emerald-600 font-mono">Fill Latency: {simOutcome.totalLatency}ms</span>
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            Click <strong>&quot;Run Auction Simulation&quot;</strong> to test your cascading waterfall priorities, simulated bid floors, timeouts, and monetization fill rates.
          </p>
        )}
      </div>

      {/* ── Sticky Bottom Action Bar ── */}
      <div className="sticky bottom-4 z-20 p-3.5 rounded-xl bg-background/95 backdrop-blur-md border shadow-lg flex items-center justify-between gap-4">
        <Link href="/admin/ads?tab=placements">
          <Button variant="ghost" size="sm" className="h-9 text-xs gap-1.5">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Placements</span>
          </Button>
        </Link>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => handleSaveAll()}
            disabled={saving}
            className="h-9 px-5 text-xs gap-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold shadow-xs cursor-pointer"
          >
            {saving ? (
              <>
                <RotateCcw className="h-3.5 w-3.5 animate-spin" />
                <span>Saving Waterfall...</span>
              </>
            ) : saveSuccess ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Changes Saved!</span>
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                <span>Save Waterfall Configuration</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* ── MODAL: CREATE FALLBACK AD UNIT (WITH AUTO-FILL SELECTOR) ── */}
      <Dialog open={isAddTierModalOpen} onOpenChange={setIsAddTierModalOpen}>
        <DialogContent className="w-[96vw] max-w-4xl max-h-[92vh] overflow-y-auto overflow-x-hidden p-6 sm:p-8">
          <DialogHeader>
            <div className="flex items-center justify-between pb-1">
              <Badge variant="outline" className="text-[10px] font-mono border-blue-500/40 text-blue-600 bg-blue-500/10">
                Placement: {placement.name}
              </Badge>
              <span className="text-[11px] text-muted-foreground font-mono">
                Waterfall Tier #{placement.waterfall.length + 1}
              </span>
            </div>
            <DialogTitle className="text-lg font-bold">
              Create Fallback Ad Unit (Unlimited Waterfall)
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Create a real ad unit (Google AdSense, Direct Sponsor, House Ad, or GAM) and automatically insert it as a fallback in this placement&apos;s waterfall cascade.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            {/* Ad Unit Type Picker */}
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-foreground uppercase tracking-wider">
                Select Ad Provider &amp; Unit Type
              </Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { id: 'adsense', label: 'Google AdSense', icon: '⚡', desc: 'Auto-fill programmatic' },
                  { id: 'direct_sponsor', label: 'Direct Sponsor', icon: '💎', desc: 'Paid sponsor banner' },
                  { id: 'house_ad', label: 'House Promotion', icon: '📰', desc: 'MediaBird internal ad' },
                  { id: 'gam', label: 'Google Ad Manager', icon: '🌐', desc: 'GAM tag / Prebid' },
                  { id: 'affiliate', label: 'Affiliate Partner', icon: '🔗', desc: 'Bookshop / Amazon' },
                  { id: 'html', label: 'Custom HTML', icon: '💻', desc: 'Raw HTML / Embed' },
                ].map((typeItem) => (
                  <button
                    key={typeItem.id}
                    type="button"
                    onClick={() => {
                      setNewTierForm({
                        ...newTierForm,
                        type: typeItem.id as any,
                        provider:
                          typeItem.id === 'adsense'
                            ? 'Google AdSense'
                            : typeItem.id === 'direct_sponsor'
                            ? 'Direct Brand Sponsor'
                            : typeItem.id === 'house_ad'
                            ? 'MediaBird In-House Publishing'
                            : typeItem.id === 'gam'
                            ? 'Google Ad Manager (GAM)'
                            : typeItem.id === 'affiliate'
                            ? 'Bookshop.org Affiliate'
                            : 'Custom Provider',
                      });
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      newTierForm.type === typeItem.id
                        ? 'border-blue-600 bg-blue-500/10 text-foreground ring-1 ring-blue-500 shadow-2xs'
                        : 'border-border/70 hover:border-border hover:bg-muted/30 text-muted-foreground'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-xs text-foreground">
                      <span>{typeItem.icon}</span>
                      <span>{typeItem.label}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground mt-0.5">{typeItem.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Contextual Fields: GOOGLE ADSENSE */}
            {newTierForm.type === 'adsense' && (
              <div className="p-4 sm:p-5 rounded-xl border bg-blue-500/[0.03] border-blue-500/30 space-y-3.5">
                <div className="flex items-center justify-between text-xs font-bold text-blue-700 dark:text-blue-300">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-blue-500" />
                    <span>Google AdSense Fallback Configuration</span>
                  </span>
                  <Badge variant="outline" className="text-[9px] font-mono border-blue-500/40 text-blue-600">
                    Google Certified
                  </Badge>
                </div>

                {/* ⚡ Auto-Fill From Existing AdSense Unit */}
                <div className="p-3.5 rounded-lg bg-background border border-blue-500/30 space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <Layers className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Select Existing Ad Unit (Auto-fill Slot ID &amp; Details)</span>
                    </Label>
                    <Badge variant="outline" className="text-[9px] font-mono border-blue-500/30 text-blue-600">
                      Auto-fills Slot ID &amp; Format
                    </Badge>
                  </div>

                  <Select
                    value={newTierForm.adUnitId || ''}
                    onValueChange={(unitId) => {
                      const selected = adUnits.find((u) => u.id === unitId);
                      if (selected) {
                        setNewTierForm({
                          ...newTierForm,
                          adUnitId: selected.id,
                          name: `${selected.name} (Fallback)`,
                          adsenseSlotId: selected.slotId || '',
                          adsenseFormat: selected.format || 'responsive',
                          adsensePublisherId: 'ca-pub-7489201948271049',
                          cpmFloor: selected.cpmFloor || 2.5,
                        });
                      }
                    }}
                  >
                    <SelectTrigger className="h-9 text-xs w-full bg-background border-blue-500/40 font-medium">
                      <SelectValue placeholder="👉 Choose an existing AdSense Unit to auto-fill Slot ID..." />
                    </SelectTrigger>
                    <SelectContent className="max-h-64">
                      {adUnits
                        .filter((u) => u.provider === 'adsense' || !u.provider || (u.slotId && !u.slotId.includes('<')))
                        .map((u) => (
                          <SelectItem key={u.id} value={u.id} className="text-xs">
                            <span className="font-semibold text-foreground">{u.name}</span>
                            <span className="text-blue-600 dark:text-blue-400 font-mono ml-2">
                              (Slot: {u.slotId || 'auto'})
                            </span>
                            <span className="text-muted-foreground ml-1 font-mono">
                              • {u.format} • ${u.cpmFloor || 0} CPM
                            </span>
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>

                  {newTierForm.adsenseSlotId ? (
                    <div className="flex items-center justify-between pt-0.5 text-[11px] text-emerald-600 font-medium">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Auto-filled Slot ID: <strong className="font-mono text-foreground">{newTierForm.adsenseSlotId}</strong></span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setNewTierForm({
                            ...newTierForm,
                            adUnitId: '',
                            adsenseSlotId: '',
                            name: '',
                          })
                        }
                        className="text-xs text-muted-foreground hover:text-foreground underline cursor-pointer"
                      >
                        Reset / Custom Slot
                      </button>
                    </div>
                  ) : (
                    <p className="text-[11px] text-muted-foreground">
                      Pick any existing AdSense unit from your catalog above, or enter custom details manually below.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Ad Unit Name</Label>
                    <Input
                      value={newTierForm.name}
                      onChange={(e) => setNewTierForm({ ...newTierForm, name: e.target.value })}
                      placeholder="e.g. AdSense Secondary Fallback Unit"
                      className="text-xs h-9 bg-background"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">AdSense Slot ID</Label>
                    <Input
                      value={newTierForm.adsenseSlotId}
                      onChange={(e) => setNewTierForm({ ...newTierForm, adsenseSlotId: e.target.value })}
                      placeholder="e.g. 5829104829 or 1092837461"
                      className="font-mono text-xs h-9 bg-background"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">AdSense Format</Label>
                    <Select
                      value={newTierForm.adsenseFormat}
                      onValueChange={(val) => setNewTierForm({ ...newTierForm, adsenseFormat: val })}
                    >
                      <SelectTrigger className="h-9 text-xs bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="responsive">Responsive (Fluid auto-sizing)</SelectItem>
                        <SelectItem value="fixed_728x90">Leaderboard (728 × 90)</SelectItem>
                        <SelectItem value="fixed_970x250">Billboard (970 × 250)</SelectItem>
                        <SelectItem value="fixed_300x250">Medium Rectangle (300 × 250)</SelectItem>
                        <SelectItem value="fixed_300x600">Half-Page / Sticky (300 × 600)</SelectItem>
                        <SelectItem value="fixed_320x50">Mobile Anchor (320 × 50)</SelectItem>
                        <SelectItem value="multiplex">Multiplex Recommendations Grid</SelectItem>
                        <SelectItem value="fluid_native">In-Feed Native Editorial Card</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">AdSense Publisher ID</Label>
                    <Input
                      value={newTierForm.adsensePublisherId}
                      onChange={(e) => setNewTierForm({ ...newTierForm, adsensePublisherId: e.target.value })}
                      placeholder="ca-pub-7489201948271049"
                      className="font-mono text-xs h-9 bg-background"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Contextual Fields: DIRECT BRAND SPONSOR */}
            {newTierForm.type === 'direct_sponsor' && (
              <div className="p-4 sm:p-5 rounded-xl border bg-emerald-500/[0.03] border-emerald-500/30 space-y-3.5">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  <span className="flex items-center gap-1.5">
                    <span>💎</span>
                    <span>Direct Brand Sponsor Creative</span>
                  </span>
                  <Badge variant="outline" className="text-[9px] font-mono border-emerald-500/40 text-emerald-600">
                    High CPM Direct
                  </Badge>
                </div>

                {/* 💎 Auto-Fill From Existing Sponsor Unit */}
                <div className="p-3.5 rounded-lg bg-background border border-emerald-500/30 space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <Layers className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Select Existing Sponsor (Auto-fill Creative &amp; URLs)</span>
                    </Label>
                    <Badge variant="outline" className="text-[9px] font-mono border-emerald-500/30 text-emerald-600">
                      Auto-populates Creative
                    </Badge>
                  </div>

                  <Select
                    value={newTierForm.adUnitId || ''}
                    onValueChange={(unitId) => {
                      const selected = adUnits.find((u) => u.id === unitId);
                      if (selected) {
                        const isDatadog = selected.name.toLowerCase().includes('datadog');
                        setNewTierForm({
                          ...newTierForm,
                          adUnitId: selected.id,
                          name: selected.name,
                          sponsorName: isDatadog ? 'Datadog' : 'CloudScale',
                          sponsorImageUrl: isDatadog ? '/ads/datadog-728.png' : '/ads/cloudscale-728.png',
                          targetUrl: isDatadog ? 'https://datadoghq.com' : 'https://cloudscale.net',
                          cpmFloor: selected.cpmFloor || 8.0,
                        });
                      }
                    }}
                  >
                    <SelectTrigger className="h-9 text-xs w-full bg-background border-emerald-500/40 font-medium">
                      <SelectValue placeholder="Choose an existing Direct Sponsor to auto-fill..." />
                    </SelectTrigger>
                    <SelectContent>
                      {adUnits
                        .filter((u) => u.provider === 'direct_sponsor')
                        .map((u) => (
                          <SelectItem key={u.id} value={u.id} className="text-xs">
                            <span className="font-semibold text-foreground">{u.name}</span>
                            <span className="text-muted-foreground ml-2 font-mono">
                              (${u.cpmFloor || 0} CPM Floor)
                            </span>
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Sponsor Brand Name</Label>
                    <Input
                      value={newTierForm.sponsorName}
                      onChange={(e) =>
                        setNewTierForm({
                          ...newTierForm,
                          sponsorName: e.target.value,
                          name: e.target.value ? `Direct Sponsor: ${e.target.value}` : newTierForm.name,
                        })
                      }
                      placeholder="e.g. CloudScale Infrastructure or Datadog"
                      className="text-xs h-9 bg-background"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Destination Click URL</Label>
                    <Input
                      value={newTierForm.targetUrl}
                      onChange={(e) => setNewTierForm({ ...newTierForm, targetUrl: e.target.value })}
                      placeholder="https://sponsor.com/landing-page"
                      className="font-mono text-xs h-9 bg-background"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Banner Image URL</Label>
                  <Input
                    value={newTierForm.sponsorImageUrl}
                    onChange={(e) => setNewTierForm({ ...newTierForm, sponsorImageUrl: e.target.value })}
                    placeholder="/ads/cloudscale-728.png or https://cdn.sponsor.com/banner.png"
                    className="font-mono text-xs h-9 bg-background"
                  />
                  <div className="flex items-center gap-2 pt-1 text-[11px] text-muted-foreground">
                    <span>Quick presets:</span>
                    <button
                      type="button"
                      onClick={() =>
                        setNewTierForm({
                          ...newTierForm,
                          sponsorName: 'CloudScale',
                          sponsorImageUrl: '/ads/cloudscale-728.png',
                          targetUrl: 'https://cloudscale.net',
                        })
                      }
                      className="text-xs text-emerald-600 underline cursor-pointer"
                    >
                      CloudScale 728x90
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() =>
                        setNewTierForm({
                          ...newTierForm,
                          sponsorName: 'Datadog',
                          sponsorImageUrl: '/ads/datadog-728.png',
                          targetUrl: 'https://datadoghq.com',
                        })
                      }
                      className="text-xs text-emerald-600 underline cursor-pointer"
                    >
                      Datadog 728x90
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Contextual Fields: HOUSE AD */}
            {newTierForm.type === 'house_ad' && (
              <div className="p-4 sm:p-5 rounded-xl border bg-purple-500/[0.03] border-purple-500/30 space-y-3.5">
                <div className="flex items-center justify-between text-xs font-bold text-purple-700 dark:text-purple-300">
                  <span className="flex items-center gap-1.5">
                    <span>📰</span>
                    <span>MediaBird In-House Promotion</span>
                  </span>
                  <Badge variant="outline" className="text-[9px] font-mono border-purple-500/40 text-purple-600">
                    100% Guaranteed Fill
                  </Badge>
                </div>

                {/* 📰 Auto-Fill From Existing House Ad Campaign */}
                <div className="p-3.5 rounded-lg bg-background border border-purple-500/30 space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <Layers className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
                      <span>Select Existing House Ad Campaign</span>
                    </Label>
                    <Badge variant="outline" className="text-[9px] font-mono border-purple-500/30 text-purple-600">
                      Auto-populates Copy &amp; Links
                    </Badge>
                  </div>

                  <Select
                    value={newTierForm.adUnitId || ''}
                    onValueChange={(unitId) => {
                      const selected = adUnits.find((u) => u.id === unitId);
                      if (selected) {
                        const isSlipcase = selected.name.toLowerCase().includes('slipcase');
                        setNewTierForm({
                          ...newTierForm,
                          adUnitId: selected.id,
                          name: selected.name,
                          houseAdTitle: isSlipcase ? 'Archival Slipcase Edition' : 'Subscribe to MediaBird Print Edition',
                          houseAdSubtitle: isSlipcase ? 'Limited cloth-bound archive with silver foil debossing.' : 'Quarterly print magazine and archival dispatches.',
                          houseAdCtaText: isSlipcase ? 'Order Slipcase' : 'Subscribe Now',
                          targetUrl: isSlipcase ? '/editions' : '/subscribe',
                          cpmFloor: 0,
                        });
                      }
                    }}
                  >
                    <SelectTrigger className="h-9 text-xs w-full bg-background border-purple-500/40 font-medium">
                      <SelectValue placeholder="Choose an existing House Campaign to auto-fill..." />
                    </SelectTrigger>
                    <SelectContent>
                      {adUnits
                        .filter((u) => u.provider === 'house_ad')
                        .map((u) => (
                          <SelectItem key={u.id} value={u.id} className="text-xs">
                            <span className="font-semibold text-foreground">{u.name}</span>
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Promotion Headline</Label>
                    <Input
                      value={newTierForm.houseAdTitle}
                      onChange={(e) =>
                        setNewTierForm({
                          ...newTierForm,
                          houseAdTitle: e.target.value,
                          name: e.target.value ? `MediaBird: ${e.target.value}` : newTierForm.name,
                        })
                      }
                      placeholder="e.g. Subscribe to MediaBird Print Edition"
                      className="text-xs h-9 bg-background"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Destination Link</Label>
                    <Input
                      value={newTierForm.targetUrl}
                      onChange={(e) => setNewTierForm({ ...newTierForm, targetUrl: e.target.value })}
                      placeholder="/subscribe or /contact"
                      className="font-mono text-xs h-9 bg-background"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                    <Label className="text-xs font-semibold">Supporting Body Text</Label>
                    <Input
                      value={newTierForm.houseAdSubtitle}
                      onChange={(e) => setNewTierForm({ ...newTierForm, houseAdSubtitle: e.target.value })}
                      placeholder="Archival slipcase, linen-bound essays, and exclusive folio plates."
                      className="text-xs h-9 bg-background"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Button Label</Label>
                    <Input
                      value={newTierForm.houseAdCtaText}
                      onChange={(e) => setNewTierForm({ ...newTierForm, houseAdCtaText: e.target.value })}
                      placeholder="Subscribe Now"
                      className="text-xs h-9 bg-background"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Universal Cascade Rules: Floor, Timeout, Condition */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Min CPM Floor ($)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={newTierForm.cpmFloor}
                  onChange={(e) => setNewTierForm({ ...newTierForm, cpmFloor: parseFloat(e.target.value) || 0 })}
                  className="font-mono text-xs h-9 bg-background"
                />
                <span className="text-[10px] text-muted-foreground block">Waterfall auction floor</span>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Timeout (ms)</Label>
                <Input
                  type="number"
                  step="50"
                  value={newTierForm.timeoutMs}
                  onChange={(e) => setNewTierForm({ ...newTierForm, timeoutMs: parseInt(e.target.value, 10) || 500 })}
                  className="font-mono text-xs h-9 bg-background"
                />
                <span className="text-[10px] text-muted-foreground block">Max auction latency</span>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Trigger Condition</Label>
                <Select
                  value={newTierForm.condition}
                  onValueChange={(val: any) => setNewTierForm({ ...newTierForm, condition: val })}
                >
                  <SelectTrigger className="h-9 text-xs bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="on_no_fill">On No Fill (204)</SelectItem>
                    <SelectItem value="on_timeout">On Latency Timeout</SelectItem>
                    <SelectItem value="on_adblock">On AdBlock Detection</SelectItem>
                    <SelectItem value="always">Always Cascade</SelectItem>
                  </SelectContent>
                </Select>
                <span className="text-[10px] text-muted-foreground block">Failover trigger rule</span>
              </div>
            </div>
          </div>

          <DialogFooter className="pt-2 border-t">
            <Button variant="outline" size="sm" onClick={() => setIsAddTierModalOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSaveNewTier}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer shadow-xs gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Insert Fallback Unit into Cascade</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── MODAL: MULTI-SELECT AD UNITS FOR FALLBACK ── */}
      <Dialog open={isBatchSelectModalOpen} onOpenChange={setIsBatchSelectModalOpen}>
        <DialogContent className="w-[96vw] max-w-5xl max-h-[90vh] flex flex-col overflow-x-hidden p-6 sm:p-7">
          <DialogHeader className="pb-2">
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="text-[10px] font-mono border-amber-500/30 text-amber-600">
                {placement.key}
              </Badge>
              <span className="text-xs text-muted-foreground font-mono">
                {selectedAdUnitIds.size} of {adUnits.length} Units Selected
              </span>
            </div>
            <DialogTitle className="text-base font-bold">
              Multi-Select Fallback Units: {placement.name}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Select multiple ad units from your catalog to chain as sequential waterfall fallback tiers. When preceding units yield No Fill (204) or timeout, these units will serve in sequence.
            </DialogDescription>
          </DialogHeader>

          {/* Quick Select & Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-muted/40 border text-xs">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleSelectAllUnits}
                className="h-7 text-xs font-medium cursor-pointer"
              >
                {selectedAdUnitIds.size === filteredCatalogUnits.length ? 'Deselect All' : `Select All (${filteredCatalogUnits.length})`}
              </Button>
              <span className="text-muted-foreground">
                {selectedAdUnitIds.size} unit{selectedAdUnitIds.size === 1 ? '' : 's'} staged
              </span>
            </div>

            <div className="flex items-center gap-2 flex-1 max-w-sm">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Filter catalog units..."
                  value={batchSearchQuery}
                  onChange={(e) => setBatchSearchQuery(e.target.value)}
                  className="pl-8 h-7.5 text-xs bg-background"
                />
              </div>

              <Select value={batchProviderFilter} onValueChange={setBatchProviderFilter}>
                <SelectTrigger className="h-7.5 text-xs w-28 bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Providers</SelectItem>
                  <SelectItem value="adsense">AdSense</SelectItem>
                  <SelectItem value="direct_sponsor">Sponsor</SelectItem>
                  <SelectItem value="house_ad">House Ad</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Ad Units Inventory List */}
          <div className="flex-1 overflow-y-auto max-h-[50vh] pr-1 py-2 space-y-2">
            {filteredCatalogUnits.length === 0 ? (
              <div className="p-8 text-center text-xs text-muted-foreground">
                No matching ad units found in inventory.
              </div>
            ) : (
              filteredCatalogUnits.map((u) => {
                const isSelected = selectedAdUnitIds.has(u.id);
                return (
                  <div
                    key={u.id}
                    onClick={() => handleToggleSelectUnit(u.id)}
                    className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-3 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-amber-500 bg-amber-500/10 shadow-2xs ring-1 ring-amber-500/30'
                        : 'border-border/60 hover:border-border hover:bg-muted/20'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`h-4 w-4 rounded border flex items-center justify-center shrink-0 ${
                          isSelected ? 'bg-amber-600 border-amber-600 text-white' : 'border-muted-foreground/40'
                        }`}
                      >
                        {isSelected && <Check className="h-3 w-3" />}
                      </div>

                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-foreground truncate">{u.name}</span>
                          <Badge
                            variant="outline"
                            className="text-[9px] uppercase px-1.5 py-0 h-4 border-muted-foreground/30 font-mono"
                          >
                            {u.provider || 'adsense'}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground font-mono">
                            Slot: {u.slotId || 'auto'}
                          </span>
                        </div>
                        <div className="text-[11px] text-muted-foreground flex items-center gap-3">
                          <span>Format: {u.format}</span>
                          <span>•</span>
                          <span>Floor: ${u.cpmFloor || 0} CPM</span>
                          <span>•</span>
                          <span>Targeting: {u.deviceTargeting}</span>
                        </div>
                      </div>
                    </div>

                    <span className="font-mono text-xs font-semibold text-amber-600 dark:text-amber-400 shrink-0">
                      {isSelected ? 'Selected' : '+ Select'}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          <DialogFooter className="pt-3 border-t flex items-center justify-between">
            <Button variant="ghost" size="sm" onClick={() => setIsBatchSelectModalOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={selectedAdUnitIds.size === 0}
              onClick={handleConfirmBatchAdd}
              className="bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer"
            >
              Add Selected Units to Waterfall ({selectedAdUnitIds.size})
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── MODAL: EDIT TIER SETTINGS ── */}
      <Dialog open={isEditTierModalOpen} onOpenChange={setIsEditTierModalOpen}>
        <DialogContent className="w-[96vw] max-w-lg p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">Edit Waterfall Tier Settings</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Modify priority label, timeout threshold, floor pricing, and failover trigger condition.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3.5 py-2 text-xs">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Tier Display Name</Label>
              <Input
                value={editTierForm.name}
                onChange={(e) => setEditTierForm({ ...editTierForm, name: e.target.value })}
                className="text-xs h-9 bg-background"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Min CPM Floor ($)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={editTierForm.cpmFloor}
                  onChange={(e) =>
                    setEditTierForm({
                      ...editTierForm,
                      cpmFloor: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="font-mono text-xs h-9 bg-background"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Latency Timeout (ms)</Label>
                <Input
                  type="number"
                  step="50"
                  value={editTierForm.timeoutMs}
                  onChange={(e) =>
                    setEditTierForm({
                      ...editTierForm,
                      timeoutMs: parseInt(e.target.value, 10) || 500,
                    })
                  }
                  className="font-mono text-xs h-9 bg-background"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Failover Trigger Rule</Label>
              <Select
                value={editTierForm.condition}
                onValueChange={(val: any) => setEditTierForm({ ...editTierForm, condition: val })}
              >
                <SelectTrigger className="h-9 text-xs bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="always">Always Cascade (First Unit)</SelectItem>
                  <SelectItem value="on_no_fill">On No Fill (204 Empty Inventory)</SelectItem>
                  <SelectItem value="on_timeout">On Latency Timeout</SelectItem>
                  <SelectItem value="on_adblock">On AdBlock Detection</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="pt-2 border-t">
            <Button variant="outline" size="sm" onClick={() => setIsEditTierModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSaveEditTier} className="bg-amber-600 hover:bg-amber-700 text-white font-semibold">
              Save Tier Settings
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function PlacementWaterfallPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 max-w-7xl mx-auto space-y-4">
          <div className="h-8 w-48 bg-muted animate-pulse rounded" />
          <div className="h-96 w-full bg-muted animate-pulse rounded-xl" />
        </div>
      }
    >
      <PlacementWaterfallContent />
    </Suspense>
  );
}
