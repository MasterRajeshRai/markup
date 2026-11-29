'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Layers,
  Search,
  Plus,
  Trash2,
  Edit,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  ShieldCheck,
  Zap,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sparkles,
  ExternalLink,
  DollarSign,
  Clock,
  Shuffle,
  Play,
  RotateCcw,
  Sliders,
  Copy,
  Check,
  Percent,
  Target,
  List,
  LayoutGrid,
  Power,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import type { AdPlacementItem, WaterfallTier, AdUnitItem } from '@/lib/ads-service';

interface WaterfallManagerProps {
  placements: AdPlacementItem[];
  adUnits: AdUnitItem[];
  onUpdatePlacements: (placements: AdPlacementItem[]) => void;
  onUpdateAdUnits?: (units: AdUnitItem[]) => void;
}

export function AdPlacementsWaterfallView({
  placements,
  adUnits,
  onUpdatePlacements,
  onUpdateAdUnits,
}: WaterfallManagerProps) {
  // Modal states
  const [selectedPlacement, setSelectedPlacement] = useState<AdPlacementItem | null>(null);
  const [isWaterfallModalOpen, setIsWaterfallModalOpen] = useState(false);
  const [isNewPlacementModalOpen, setIsNewPlacementModalOpen] = useState(false);
  const [isAddTierModalOpen, setIsAddTierModalOpen] = useState(false);
  // Placements search & filter state
  const [placementSearch, setPlacementSearch] = useState('');
  const [placementStatusFilter, setPlacementStatusFilter] = useState<'ALL' | 'ACTIVE' | 'PAUSED'>('ALL');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const filteredPlacements = useMemo(() => {
    return placements.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(placementSearch.toLowerCase()) ||
        p.key.toLowerCase().includes(placementSearch.toLowerCase()) ||
        p.location.toLowerCase().includes(placementSearch.toLowerCase());
      const matchesStatus =
        placementStatusFilter === 'ALL' || p.status === placementStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [placements, placementSearch, placementStatusFilter]);

  // Edit Tier state
  const [isEditTierModalOpen, setIsEditTierModalOpen] = useState(false);
  const [editingTier, setEditingTier] = useState<WaterfallTier | null>(null);

  const handleOpenEditTier = (tier: WaterfallTier) => {
    setEditingTier({ ...tier });
    setIsEditTierModalOpen(true);
  };

  const handleSaveEditedTier = () => {
    if (!selectedPlacement || !editingTier || !editingTier.name.trim()) return;

    const updated = placements.map((p) => {
      if (p.id !== selectedPlacement.id) return p;
      return {
        ...p,
        waterfall: p.waterfall.map((t) => (t.id === editingTier.id ? editingTier : t)),
      };
    });

    onUpdatePlacements(updated);
    const refreshed = updated.find((p) => p.id === selectedPlacement.id);
    if (refreshed) setSelectedPlacement(refreshed);

    setIsEditTierModalOpen(false);
    setEditingTier(null);
  };

  const handleAddAdSenseFallbackTier = () => {
    if (!selectedPlacement) return;
    const currentWaterfall = selectedPlacement.waterfall;
    const tierNum = currentWaterfall.length + 1;
    const fallbackCount = currentWaterfall.filter((t) => t.type === 'adsense').length;

    const availableAdSenseUnits = adUnits.filter(
      (u) => (u.provider === 'adsense' || !u.provider) && !currentWaterfall.some((t) => t.adUnitId === u.id)
    );
    const chosenUnit = availableAdSenseUnits[0];

    const newTier: WaterfallTier = {
      id: `tier_adsense_fb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: chosenUnit ? chosenUnit.name : `Google AdSense Fallback Unit #${fallbackCount + 1}`,
      type: 'adsense',
      adUnitId: chosenUnit?.id,
      provider: 'Google AdSense',
      slotOrCode: chosenUnit ? chosenUnit.slotId : `fb_slot_${Date.now().toString().slice(-6)}`,
      cpmFloor: Math.max(1.0, 4.0 - fallbackCount * 0.75),
      timeoutMs: 500 + fallbackCount * 100,
      condition: 'on_no_fill',
      isActive: true,
    };

    const updatedWaterfall = [...currentWaterfall, newTier];
    const updated = placements.map((p) => {
      if (p.id !== selectedPlacement.id) return p;
      return { ...p, waterfall: updatedWaterfall };
    });

    onUpdatePlacements(updated);
    const refreshed = updated.find((p) => p.id === selectedPlacement.id);
    if (refreshed) setSelectedPlacement(refreshed);
  };

  const handlePromoteToMainAd = (placementId: string, tierIndex: number) => {
    if (tierIndex === 0) return;
    const placement = placements.find((p) => p.id === placementId);
    if (!placement) return;

    const list = [...placement.waterfall];
    const [target] = list.splice(tierIndex, 1);
    target.condition = 'always';
    list.unshift(target);

    const updated = placements.map((p) => (p.id === placementId ? { ...p, waterfall: list } : p));
    onUpdatePlacements(updated);
    const refreshed = updated.find((p) => p.id === placementId);
    if (refreshed) setSelectedPlacement(refreshed);
  };

  const handleDuplicateTier = (placementId: string, tierId: string) => {
    const updated = placements.map((p) => {
      if (p.id !== placementId) return p;
      const targetIndex = p.waterfall.findIndex((t) => t.id === tierId);
      if (targetIndex === -1) return p;
      const original = p.waterfall[targetIndex];
      const clone: WaterfallTier = {
        ...original,
        id: `tier_${Date.now()}`,
        name: `${original.name} (Copy)`,
      };
      const list = [...p.waterfall];
      list.splice(targetIndex + 1, 0, clone);
      return { ...p, waterfall: list };
    });

    onUpdatePlacements(updated);
    if (selectedPlacement && selectedPlacement.id === placementId) {
      const refreshed = updated.find((p) => p.id === placementId);
      if (refreshed) setSelectedPlacement(refreshed);
    }
  };

  // ── Set Main Ad Unit for Placement ───────────────────────────────────────
  const handleSetMainAdUnit = (placementId: string, adUnitId: string) => {
    const unit = adUnits.find((u) => u.id === adUnitId);
    if (!unit) return;

    const isDirect = unit.provider === 'direct_sponsor' || unit.name.toLowerCase().includes('sponsor');
    const isHouse = unit.provider === 'house_ad' || unit.name.toLowerCase().includes('house ad') || unit.name.toLowerCase().includes('print magazine');
    const isAffil = unit.provider === 'affiliate' || unit.name.toLowerCase().includes('affiliate');
    const isGam = unit.provider === 'gam';

    const tierType: WaterfallTier['type'] =
      isDirect ? 'direct_sponsor'
      : isHouse ? 'house_ad'
      : isAffil ? 'affiliate'
      : isGam ? 'gam'
      : 'adsense';

    const tierProvider =
      unit.provider === 'direct_sponsor'
        ? (unit.notes?.includes('CloudScale') ? 'CloudScale Infrastructure Direct' : 'Direct Brand Sponsor')
        : unit.provider === 'house_ad'
        ? 'MediaBird In-House Publishing'
        : unit.provider === 'affiliate'
        ? 'Bookshop.org Partner Program'
        : unit.provider === 'gam'
        ? 'Google Ad Manager (GAM)'
        : 'Google AdSense';

    const targetPlacement = placements.find((p) => p.id === placementId);
    if (!targetPlacement) return;

    const newMainTier: WaterfallTier = {
      id: `tier_main_${unit.id}_${Date.now()}`,
      name: unit.name,
      type: tierType,
      adUnitId: unit.id,
      provider: tierProvider,
      slotOrCode: unit.customFallbackHtml || unit.slotId || '',
      targetUrl: unit.targetUrl,
      cpmFloor: unit.cpmFloor || 4.0,
      timeoutMs: 650,
      condition: 'always',
      isActive: true,
    };

    const currentWaterfall = targetPlacement.waterfall;
    const fallbacks = currentWaterfall.length > 0 ? currentWaterfall.slice(1) : [];
    const cleanFallbacks = fallbacks.filter((t) => t.adUnitId !== unit.id);
    const updatedWaterfall = [newMainTier, ...cleanFallbacks];

    const updated = placements.map((p) => {
      if (p.id !== placementId) return p;
      return { ...p, waterfall: updatedWaterfall };
    });

    onUpdatePlacements(updated);
    if (selectedPlacement && selectedPlacement.id === placementId) {
      const refreshed = updated.find((p) => p.id === placementId);
      if (refreshed) setSelectedPlacement(refreshed);
    }
  };

  // ── Add Existing Ad Unit as Fallback Tier ────────────────────────────────
  const handleAddExistingUnitToFallbackChain = (placementId: string, adUnitId: string) => {
    const unit = adUnits.find((u) => u.id === adUnitId);
    if (!unit) return;

    const isDirect = unit.provider === 'direct_sponsor' || unit.name.toLowerCase().includes('sponsor');
    const isHouse = unit.provider === 'house_ad' || unit.name.toLowerCase().includes('house ad') || unit.name.toLowerCase().includes('print magazine');
    const isAffil = unit.provider === 'affiliate' || unit.name.toLowerCase().includes('affiliate');
    const isGam = unit.provider === 'gam';

    const tierType: WaterfallTier['type'] =
      isDirect ? 'direct_sponsor'
      : isHouse ? 'house_ad'
      : isAffil ? 'affiliate'
      : isGam ? 'gam'
      : 'adsense';

    const tierProvider =
      unit.provider === 'direct_sponsor'
        ? (unit.notes?.includes('CloudScale') ? 'CloudScale Infrastructure Direct' : 'Direct Brand Sponsor')
        : unit.provider === 'house_ad'
        ? 'MediaBird In-House Publishing'
        : unit.provider === 'affiliate'
        ? 'Bookshop.org Partner Program'
        : unit.provider === 'gam'
        ? 'Google Ad Manager (GAM)'
        : 'Google AdSense';

    const targetPlacement = placements.find((p) => p.id === placementId);
    if (!targetPlacement) return;

    const nextIdx = targetPlacement.waterfall.length;
    const newTier: WaterfallTier = {
      id: `tier_fb_${unit.id}_${Date.now()}_${nextIdx}`,
      name: unit.name,
      type: tierType,
      adUnitId: unit.id,
      provider: tierProvider,
      slotOrCode: unit.customFallbackHtml || unit.slotId || '',
      targetUrl: unit.targetUrl,
      cpmFloor: unit.cpmFloor || 2.5,
      timeoutMs: 500 + nextIdx * 100,
      condition: 'on_no_fill',
      isActive: true,
    };

    const updatedWaterfall = [...targetPlacement.waterfall, newTier];
    const updated = placements.map((p) => {
      if (p.id !== placementId) return p;
      return { ...p, waterfall: updatedWaterfall };
    });

    onUpdatePlacements(updated);
    if (selectedPlacement && selectedPlacement.id === placementId) {
      const refreshed = updated.find((p) => p.id === placementId);
      if (refreshed) setSelectedPlacement(refreshed);
    }
  };

  // Multi-Select Batch Fallbacks & Filter state
  const [batchSearchQuery, setBatchSearchQuery] = useState('');
  const [batchDeviceFilter, setBatchDeviceFilter] = useState('all');
  const [batchProviderFilter, setBatchProviderFilter] = useState<'all' | 'adsense' | 'direct_sponsor' | 'house_ad' | 'affiliate'>('all');
  const [isBatchSelectModalOpen, setIsBatchSelectModalOpen] = useState(false);
  const [selectedAdUnitIds, setSelectedAdUnitIds] = useState<Set<string>>(new Set());
  const [batchTimeoutMs, setBatchTimeoutMs] = useState(500);
  const [batchCondition, setBatchCondition] = useState<WaterfallTier['condition']>('on_no_fill');
  const [batchCpmFloor, setBatchCpmFloor] = useState(3.5);

  const filteredAdUnitsForBatch = useMemo(() => {
    return adUnits.filter((u) => {
      const matchesSearch =
        u.name.toLowerCase().includes(batchSearchQuery.toLowerCase()) ||
        u.slotId.toLowerCase().includes(batchSearchQuery.toLowerCase()) ||
        u.format.toLowerCase().includes(batchSearchQuery.toLowerCase());
      const matchesDevice =
        batchDeviceFilter === 'all' || u.deviceTargeting === batchDeviceFilter;

      const isDirectSponsor = u.provider === 'direct_sponsor' || u.name.toLowerCase().includes('sponsor');
      const isHouseAd = u.provider === 'house_ad' || u.name.toLowerCase().includes('house ad') || u.name.toLowerCase().includes('print magazine');
      const isAffiliate = u.provider === 'affiliate' || u.name.toLowerCase().includes('affiliate');
      const isAdsense = !isDirectSponsor && !isHouseAd && !isAffiliate && u.provider !== 'gam';

      const matchesProvider =
        batchProviderFilter === 'all' ||
        (batchProviderFilter === 'adsense' && (u.provider === 'adsense' || isAdsense)) ||
        (batchProviderFilter === 'direct_sponsor' && isDirectSponsor) ||
        (batchProviderFilter === 'house_ad' && isHouseAd) ||
        (batchProviderFilter === 'affiliate' && isAffiliate);

      return matchesSearch && matchesDevice && matchesProvider;
    });
  }, [adUnits, batchSearchQuery, batchDeviceFilter, batchProviderFilter]);

  const handleToggleSelectUnit = (id: string) => {
    setSelectedAdUnitIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAllUnits = () => {
    if (selectedAdUnitIds.size === adUnits.length) {
      setSelectedAdUnitIds(new Set());
    } else {
      setSelectedAdUnitIds(new Set(adUnits.map((u) => u.id)));
    }
  };

  const handleConfirmBatchAdd = () => {
    if (!selectedPlacement || selectedAdUnitIds.size === 0) return;

    const unitsToAdd = adUnits.filter((u) => selectedAdUnitIds.has(u.id));
    const newTiers: WaterfallTier[] = unitsToAdd.map((u, index) => {
      const isDirectSponsor = u.provider === 'direct_sponsor' || u.name.toLowerCase().includes('sponsor');
      const isHouseAd = u.provider === 'house_ad' || u.name.toLowerCase().includes('house ad') || u.name.toLowerCase().includes('mediabird print');
      const isAffiliate = u.provider === 'affiliate' || u.name.toLowerCase().includes('affiliate');
      const isGam = u.provider === 'gam';

      const tierType: WaterfallTier['type'] =
        isDirectSponsor ? 'direct_sponsor'
        : isHouseAd ? 'house_ad'
        : isAffiliate ? 'affiliate'
        : isGam ? 'gam'
        : 'adsense';

      const tierProvider =
        u.provider === 'direct_sponsor'
          ? (u.notes?.includes('CloudScale') ? 'CloudScale Infrastructure Direct' : 'Direct Brand Sponsor')
          : u.provider === 'house_ad'
          ? 'MediaBird In-House Publishing'
          : u.provider === 'affiliate'
          ? 'Bookshop.org Partner Program'
          : u.provider === 'gam'
          ? 'Google Ad Manager (GAM)'
          : 'Google AdSense';

      return {
        id: `tier_batch_${u.id}_${Date.now()}_${index}`,
        name: u.name,
        type: tierType,
        adUnitId: u.id,
        provider: tierProvider,
        slotOrCode: u.customFallbackHtml || u.slotId,
        targetUrl: u.targetUrl,
        cpmFloor: u.cpmFloor || Number(batchCpmFloor) || 2.5,
        timeoutMs: Number(batchTimeoutMs) + index * 50,
        condition: batchCondition,
        isActive: true,
      };
    });

    const updated = placements.map((p) => {
      if (p.id !== selectedPlacement.id) return p;
      return { ...p, waterfall: [...p.waterfall, ...newTiers] };
    });

    onUpdatePlacements(updated);
    const refreshed = updated.find((p) => p.id === selectedPlacement.id);
    if (refreshed) setSelectedPlacement(refreshed);

    setIsBatchSelectModalOpen(false);
    setSelectedAdUnitIds(new Set());
  };


  // New Placement Form
  const [newPlacementForm, setNewPlacementForm] = useState({
    name: '',
    key: '',
    location: '',
    dimensions: 'Responsive Fluid',
    description: '',
    initialAdUnitId: '',
  });

  // New Fallback Tier Form (Supports Unlimited AdSense, Sponsors, House Ads, GAM, and Custom)
  const [newTierForm, setNewTierForm] = useState<{
    name: string;
    type: WaterfallTier['type'];
    adUnitId: string;
    provider: string;
    slotOrCode: string;
    targetUrl: string;
    cpmFloor: number;
    timeoutMs: number;
    condition: WaterfallTier['condition'];
    isActive: boolean;
    adsenseSlotId: string;
    adsensePublisherId: string;
    adsenseFormat: string;
    sponsorName: string;
    sponsorImageUrl: string;
    houseAdTitle: string;
    houseAdSubtitle: string;
    houseAdCtaText: string;
    gamNetworkCode: string;
    gamUnitPath: string;
  }>({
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

  // Simulator state
  const [simOutcome, setSimOutcome] = useState<{
    running: boolean;
    stepIndex: number;
    resolvedTier: WaterfallTier | null;
    log: string[];
  } | null>(null);

  // Delete Placement Confirm
  const [deletePlacementConfirm, setDeletePlacementConfirm] = useState<{
    open: boolean;
    placementId: string;
    name: string;
  }>({ open: false, placementId: '', name: '' });

  // ── Open Waterfall Config Modal ───────────────────────────────────────────
  const handleOpenConfig = (p: AdPlacementItem) => {
    setSelectedPlacement(p);
    setIsWaterfallModalOpen(true);
    setSimOutcome(null);
  };

  // ── Move Tier Up / Down (Unlimited Reordering) ───────────────────────────
  const handleMoveTier = (placementId: string, index: number, direction: 'up' | 'down') => {
    const updated = placements.map((p) => {
      if (p.id !== placementId) return p;
      const list = [...p.waterfall];
      const targetIdx = direction === 'up' ? index - 1 : index + 1;
      if (targetIdx < 0 || targetIdx >= list.length) return p;
      const temp = list[index];
      list[index] = list[targetIdx];
      list[targetIdx] = temp;
      return { ...p, waterfall: list };
    });

    onUpdatePlacements(updated);
    if (selectedPlacement && selectedPlacement.id === placementId) {
      const refreshed = updated.find((p) => p.id === placementId);
      if (refreshed) setSelectedPlacement(refreshed);
    }
  };

  // ── Toggle Tier Active ────────────────────────────────────────────────────
  const handleToggleTier = (placementId: string, tierId: string) => {
    const updated = placements.map((p) => {
      if (p.id !== placementId) return p;
      const list = p.waterfall.map((t) => (t.id === tierId ? { ...t, isActive: !t.isActive } : t));
      return { ...p, waterfall: list };
    });

    onUpdatePlacements(updated);
    if (selectedPlacement && selectedPlacement.id === placementId) {
      const refreshed = updated.find((p) => p.id === placementId);
      if (refreshed) setSelectedPlacement(refreshed);
    }
  };

  // ── Delete Tier ───────────────────────────────────────────────────────────
  const handleDeleteTier = (placementId: string, tierId: string) => {
    const updated = placements.map((p) => {
      if (p.id !== placementId) return p;
      return { ...p, waterfall: p.waterfall.filter((t) => t.id !== tierId) };
    });

    onUpdatePlacements(updated);
    if (selectedPlacement && selectedPlacement.id === placementId) {
      const refreshed = updated.find((p) => p.id === placementId);
      if (refreshed) setSelectedPlacement(refreshed);
    }
  };

  // ── Save New Tier (Supports Real AdSense, Direct Sponsors, House Ads, GAM, Affiliates) ───
  const handleSaveNewTier = () => {
    if (!selectedPlacement) return;

    let tierName = newTierForm.name.trim();
    let slotOrCode = newTierForm.slotOrCode.trim();
    let provider = newTierForm.provider.trim();
    let targetUrl = newTierForm.targetUrl.trim() || undefined;

    if (newTierForm.type === 'adsense') {
      const slotId = newTierForm.adsenseSlotId.trim() || `slot_${Date.now().toString().slice(-6)}`;
      tierName = tierName || `Google AdSense (${newTierForm.adsenseFormat} • Floor $${newTierForm.cpmFloor.toFixed(2)})`;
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
      tierName = `Fallback Ad Unit #${selectedPlacement.waterfall.length}`;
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

    // Also register this new ad unit in catalog if onUpdateAdUnits is provided
    if (onUpdateAdUnits && !newTierForm.adUnitId) {
      const catalogUnit: AdUnitItem = {
        id: newUnitId,
        name: tierName,
        slotId: slotOrCode,
        placement: (selectedPlacement.key as any) || 'custom',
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
      onUpdateAdUnits([...adUnits, catalogUnit]);
    }

    const updated = placements.map((p) => {
      if (p.id !== selectedPlacement.id) return p;
      return { ...p, waterfall: [...p.waterfall, newTier] };
    });

    onUpdatePlacements(updated);
    const refreshed = updated.find((p) => p.id === selectedPlacement.id);
    if (refreshed) setSelectedPlacement(refreshed);

    setIsAddTierModalOpen(false);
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
  };

  // ── Save New Placement ────────────────────────────────────────────────────
  const handleCreatePlacement = () => {
    if (!newPlacementForm.name.trim() || !newPlacementForm.key.trim()) return;

    const selectedUnit = adUnits.find((u) => u.id === newPlacementForm.initialAdUnitId);
    const initialWaterfall: WaterfallTier[] = selectedUnit
      ? [
          {
            id: `tier_main_${selectedUnit.id}_${Date.now()}`,
            name: selectedUnit.name,
            type:
              selectedUnit.provider === 'direct_sponsor'
                ? 'direct_sponsor'
                : selectedUnit.provider === 'house_ad'
                ? 'house_ad'
                : selectedUnit.provider === 'affiliate'
                ? 'affiliate'
                : selectedUnit.provider === 'gam'
                ? 'gam'
                : 'adsense',
            adUnitId: selectedUnit.id,
            provider:
              selectedUnit.provider === 'direct_sponsor'
                ? (selectedUnit.notes?.includes('CloudScale') ? 'CloudScale Infrastructure Direct' : 'Direct Brand Sponsor')
                : selectedUnit.provider === 'house_ad'
                ? 'MediaBird In-House Publishing'
                : selectedUnit.provider === 'affiliate'
                ? 'Bookshop.org Partner Program'
                : selectedUnit.provider === 'gam'
                ? 'Google Ad Manager (GAM)'
                : 'Google AdSense',
            slotOrCode: selectedUnit.customFallbackHtml || selectedUnit.slotId || '',
            targetUrl: selectedUnit.targetUrl,
            cpmFloor: selectedUnit.cpmFloor || 4.0,
            timeoutMs: 650,
            condition: 'always',
            isActive: true,
          },
        ]
      : [
          {
            id: `tier_${Date.now()}_1`,
            name: 'Primary AdSense Unit',
            type: 'adsense',
            provider: 'Google AdSense',
            slotOrCode: '1092837461',
            cpmFloor: 4.0,
            timeoutMs: 650,
            condition: 'always',
            isActive: true,
          },
        ];

    const newP: AdPlacementItem = {
      id: `plc_${Date.now()}`,
      name: newPlacementForm.name.trim(),
      key: newPlacementForm.key.trim().toLowerCase().replace(/\s+/g, '_'),
      description: newPlacementForm.description.trim() || 'Custom ad placement slot.',
      location: newPlacementForm.location.trim() || 'Page Body',
      dimensions: newPlacementForm.dimensions.trim() || 'Responsive Fluid',
      status: 'ACTIVE',
      totalImpressions: 0,
      fillRate: 100,
      earnings30d: 0,
      waterfall: initialWaterfall,
    };

    onUpdatePlacements([...placements, newP]);
    setIsNewPlacementModalOpen(false);
    setNewPlacementForm({
      name: '',
      key: '',
      location: '',
      dimensions: 'Responsive Fluid',
      description: '',
      initialAdUnitId: '',
    });
  };

  // ── Toggle Placement Status ───────────────────────────────────────────────
  const handleTogglePlacementStatus = (id: string) => {
    const updated = placements.map((p) => {
      if (p.id !== id) return p;
      return { ...p, status: p.status === 'ACTIVE' ? ('PAUSED' as const) : ('ACTIVE' as const) };
    });
    onUpdatePlacements(updated);
  };

  // ── Toggle Placement Target Page ──────────────────────────────────────────
  const handleTogglePlacementPage = (
    id: string,
    page: 'home' | 'article' | 'category' | 'archive' | 'other'
  ) => {
    const updated = placements.map((p) => {
      if (p.id !== id) return p;
      const targetPages = {
        home: p.key === 'below_nav_leaderboard' ? false : true,
        article: true,
        category: true,
        archive: true,
        other: false,
        ...(p.targetPages || {}),
      };
      targetPages[page] = !targetPages[page];
      return { ...p, targetPages };
    });
    onUpdatePlacements(updated);
  };

  // ── Toggle Placement Device Visibility ────────────────────────────────────
  const handleTogglePlacementDevice = (
    id: string,
    device: 'desktop' | 'tablet' | 'mobile'
  ) => {
    const updated = placements.map((p) => {
      if (p.id !== id) return p;
      const devices = {
        desktop: true,
        tablet: true,
        mobile: true,
        ...(p.devices || {}),
      };
      devices[device] = !devices[device];
      return { ...p, devices };
    });
    onUpdatePlacements(updated);
  };

  // ── Delete Placement ──────────────────────────────────────────────────────
  const handleExecuteDeletePlacement = () => {
    if (!deletePlacementConfirm.placementId) return;
    const updated = placements.filter((p) => p.id !== deletePlacementConfirm.placementId);
    onUpdatePlacements(updated);
    setDeletePlacementConfirm({ open: false, placementId: '', name: '' });
  };

  // ── Run Waterfall Simulation ──────────────────────────────────────────────
  const handleRunSimulator = () => {
    if (!selectedPlacement || selectedPlacement.waterfall.length === 0) return;

    setSimOutcome({
      running: true,
      stepIndex: 0,
      resolvedTier: null,
      log: ['Initializing request waterfall auction...', `Placement: ${selectedPlacement.name}`],
    });

    const activeTiers = selectedPlacement.waterfall.filter((t) => t.isActive);

    setTimeout(() => {
      if (activeTiers.length === 0) {
        setSimOutcome({
          running: false,
          stepIndex: 0,
          resolvedTier: null,
          log: ['All waterfall tiers are paused/inactive. Slot collapsed.'],
        });
        return;
      }

      // Simulate step 1: primary no-fill or fill based on index
      const logs = [
        '1. Requesting Tier 1 Primary: ' + activeTiers[0].name + ' (' + activeTiers[0].provider + ')',
        activeTiers.length > 1
          ? '2. Primary tier timed out (or returned HTTP 204 No Content). Cascading to Tier 2...'
          : '2. Primary tier returned ad impression successfully.',
      ];

      if (activeTiers.length > 1) {
        logs.push('3. Cascading to Fallback Tier 2: ' + activeTiers[1].name);
        logs.push('4. Ad filled and rendered successfully. Impression & eCPM recorded.');
        setSimOutcome({
          running: false,
          stepIndex: 2,
          resolvedTier: activeTiers[1],
          log: logs,
        });
      } else {
        setSimOutcome({
          running: false,
          stepIndex: 1,
          resolvedTier: activeTiers[0],
          log: logs,
        });
      }
    }, 800);
  };

  const totalTiersCount = placements.reduce((acc, p) => acc + p.waterfall.length, 0);

  return (
    <div className="space-y-6">
      {/* ── Confirmation Modal for Deleting Placement ────────────────────── */}
      <ConfirmModal
        open={deletePlacementConfirm.open}
        onOpenChange={(open) => setDeletePlacementConfirm((prev) => ({ ...prev, open }))}
        title="Delete Ad Placement?"
        description={
          <span>
            Are you sure you want to delete <strong className="text-foreground">{deletePlacementConfirm.name}</strong>?
            All associated waterfall fallback tiers will be permanently removed.
          </span>
        }
        confirmText="Delete Placement"
        variant="destructive"
        onConfirm={handleExecuteDeletePlacement}
      />

      {/* ── Section Header ──────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold tracking-tight text-foreground">
              Enterprise Ad Placements &amp; Waterfall Architecture
            </h2>
            <Badge variant="outline" className="border-amber-500/40 text-amber-600 dark:text-amber-400 bg-amber-500/10 text-[10px] font-semibold">
              Waterfall Fallback Engine
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Configure designated site slots with multiple (unlimited) waterfall fallback units. If a primary ad network yields No Fill or times out, secondary networks, direct sponsors, or house promotions automatically take over.
          </p>
        </div>

        <Button
          onClick={() => setIsNewPlacementModalOpen(true)}
          size="sm"
          className="gap-1.5 h-9 bg-amber-600 hover:bg-amber-700 text-white font-medium text-xs shadow-2xs cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New Ad Placement</span>
        </Button>
      </div>

      {/* ── Metrics Summary ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Configured Placements</div>
          <div className="text-2xl font-bold text-foreground">{placements.length}</div>
          <div className="text-[11px] text-emerald-600 font-medium">
            {placements.filter((p) => p.status === 'ACTIVE').length} Active across site
          </div>
        </Card>
        <Card className="p-4 space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Total Waterfall Tiers</div>
          <div className="text-2xl font-bold text-foreground">{totalTiersCount}</div>
          <div className="text-[11px] text-muted-foreground">
            Avg {(totalTiersCount / (placements.length || 1)).toFixed(1)} fallback units / slot
          </div>
        </Card>
        <Card className="p-4 space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Avg Fallback Fill Rate</div>
          <div className="text-2xl font-bold text-emerald-600">99.1%</div>
          <div className="text-[11px] text-emerald-600 font-medium">Near zero unfilled impressions</div>
        </Card>
        <Card className="p-4 space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Waterfall Protection</div>
          <div className="text-2xl font-bold text-blue-600">100%</div>
          <div className="text-[11px] text-blue-500 font-medium">Direct sponsors &amp; house fallbacks live</div>
        </Card>
      </div>

      {/* ── Search & Filter Bar for Placements ────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-card border shadow-2xs">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={placementSearch}
              onChange={(e) => setPlacementSearch(e.target.value)}
              placeholder="Search placements by slot name, key, or location..."
              className="h-9 pl-8 text-xs"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <Select
            value={placementStatusFilter}
            onValueChange={(val: any) => setPlacementStatusFilter(val)}
            className="w-40 shrink-0"
          >
            <SelectTrigger className="h-9 w-full text-xs">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Status ({placements.length})</SelectItem>
              <SelectItem value="ACTIVE">Active ({placements.filter((p) => p.status === 'ACTIVE').length})</SelectItem>
              <SelectItem value="PAUSED">Paused ({placements.filter((p) => p.status === 'PAUSED').length})</SelectItem>
            </SelectContent>
          </Select>

          {(placementSearch || placementStatusFilter !== 'ALL') && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setPlacementSearch('');
                setPlacementStatusFilter('ALL');
              }}
              className="h-9 px-2 text-xs text-muted-foreground hover:text-foreground shrink-0"
              title="Reset filters"
            >
              <RotateCcw className="h-3.5 w-3.5 mr-1" /> Reset
            </Button>
          )}

          {/* View Switcher: List View First, then Grid View */}
          <div className="flex items-center rounded-lg border bg-background p-0.5 shadow-2xs">
            <Button
              type="button"
              size="sm"
              variant={viewMode === 'list' ? 'secondary' : 'ghost'}
              onClick={() => setViewMode('list')}
              className={cn(
                'h-7.5 px-2.5 text-xs gap-1.5 cursor-pointer font-medium',
                viewMode === 'list' && 'shadow-xs bg-muted text-foreground font-semibold'
              )}
              title="List View (Default)"
            >
              <List className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">List</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              onClick={() => setViewMode('grid')}
              className={cn(
                'h-7.5 px-2.5 text-xs gap-1.5 cursor-pointer font-medium',
                viewMode === 'grid' && 'shadow-xs bg-muted text-foreground font-semibold'
              )}
              title="Grid View"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Grid</span>
            </Button>
          </div>

          <Button
            onClick={() => setIsNewPlacementModalOpen(true)}
            size="sm"
            className="gap-1.5 h-9 bg-amber-600 hover:bg-amber-700 text-white font-medium text-xs shadow-2xs cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>New Placement</span>
          </Button>
        </div>
      </div>

      {/* ── Placements: List View (Default) vs Grid View ────────────────── */}
      {viewMode === 'list' ? (
        <Card className="border shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/50 border-b text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4 w-12 text-center">Status</th>
                  <th className="py-3 px-4">Placement &amp; Container</th>
                  <th className="py-3 px-4">Location &amp; Dimensions</th>
                  <th className="py-3 px-4">Main Ad Unit (Tier 1)</th>
                  <th className="py-3 px-4">Waterfall Chain</th>
                  <th className="py-3 px-4">Target Pages</th>
                  <th className="py-3 px-4">Devices</th>
                  <th className="py-3 px-4 text-right">30d Performance</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredPlacements.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-muted-foreground">
                      No ad placements match your search filter.
                    </td>
                  </tr>
                ) : (
                  filteredPlacements.map((plc) => (
                    <tr
                      key={plc.id}
                      className={cn(
                        'hover:bg-muted/30 transition-colors group',
                        plc.status !== 'ACTIVE' && 'opacity-65 bg-muted/10'
                      )}
                    >
                      {/* Status Toggle */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleTogglePlacementStatus(plc.id)}
                          title={plc.status === 'ACTIVE' ? 'Active (Click to Pause)' : 'Paused (Click to Activate)'}
                          className={cn(
                            'p-1.5 rounded-full transition-colors cursor-pointer',
                            plc.status === 'ACTIVE'
                              ? 'text-emerald-500 hover:bg-emerald-500/10'
                              : 'text-amber-500 hover:bg-amber-500/10'
                          )}
                        >
                          <Power className="h-4 w-4" />
                        </button>
                      </td>

                      {/* Name & Key */}
                      <td className="py-3.5 px-4 min-w-[200px]">
                        <Link
                          href={`/admin/ads/placements/${plc.id}`}
                          className="font-bold text-foreground text-sm hover:text-amber-600 transition-colors line-clamp-1"
                        >
                          {plc.name}
                        </Link>
                        <div className="flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground mt-0.5">
                          <span className="px-1.5 py-0.5 rounded bg-muted text-[10px] font-mono font-medium">{plc.key}</span>
                        </div>
                      </td>

                      {/* Location & Dimensions */}
                      <td className="py-3.5 px-4 min-w-[180px]">
                        <div className="text-foreground font-medium text-xs truncate max-w-[200px]">
                          {plc.location}
                        </div>
                        <div className="text-[11px] font-mono text-muted-foreground mt-0.5">
                          {plc.dimensions}
                        </div>
                      </td>

                      {/* Main Ad Unit */}
                      <td className="py-3.5 px-4 min-w-[210px]">
                        <div className="space-y-1">
                          <select
                            value={plc.waterfall[0]?.adUnitId || ''}
                            onChange={(e) => {
                              if (e.target.value) {
                                handleSetMainAdUnit(plc.id, e.target.value);
                              }
                            }}
                            className="w-full text-xs font-semibold h-7 rounded border border-border bg-background px-2 py-0.5 text-foreground hover:border-amber-500/60 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer max-w-[210px] truncate"
                          >
                            <option value="">-- Assign Ad Unit --</option>
                            {adUnits.map((u) => (
                              <option key={u.id} value={u.id}>
                                {u.name} ({u.format || u.placement})
                              </option>
                            ))}
                          </select>

                          {plc.waterfall.length > 0 ? (
                            <div className="flex items-center gap-1.5 text-[10px]">
                              <Badge
                                variant="outline"
                                className="text-[9px] uppercase px-1 py-0 h-3.5 border-amber-500/40 text-amber-700 dark:text-amber-400 bg-amber-500/10 font-bold"
                              >
                                {plc.waterfall[0].type}
                              </Badge>
                              <span className="font-mono text-muted-foreground truncate max-w-[130px]">
                                Slot: {plc.waterfall[0].slotOrCode}
                              </span>
                            </div>
                          ) : (
                            <span className="text-[10px] text-amber-600 font-medium">⚠️ No unit assigned</span>
                          )}
                        </div>
                      </td>

                      {/* Waterfall Chain Sequence */}
                      <td className="py-3.5 px-4 min-w-[170px]">
                        <div className="flex items-center gap-1.5">
                          <Badge variant="outline" className="text-[10px] font-mono border-blue-500/40 text-blue-600 dark:text-blue-400 bg-blue-500/5 font-semibold">
                            {Math.max(0, plc.waterfall.length - 1)} Fallbacks
                          </Badge>
                          <span className="text-[10px] text-muted-foreground">(Unlimited)</span>
                        </div>
                        <div className="flex items-center gap-1 overflow-hidden text-[10px] font-mono text-muted-foreground mt-1 max-w-[200px]">
                          {plc.waterfall.slice(0, 3).map((tier, idx) => (
                            <span key={tier.id} className="truncate max-w-[65px] px-1 py-0.5 rounded bg-muted/60 border font-mono">
                              T{idx + 1}
                            </span>
                          ))}
                          {plc.waterfall.length > 3 && (
                            <span className="text-[10px] font-semibold text-blue-600">+{plc.waterfall.length - 3}</span>
                          )}
                        </div>
                      </td>

                      {/* Target Pages */}
                      <td className="py-3.5 px-4 min-w-[170px]">
                        <div className="flex flex-wrap items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleTogglePlacementPage(plc.id, 'home')}
                            title={`Home: ${plc.targetPages?.home !== false ? 'Enabled (Click to Disable)' : 'Disabled (Click to Enable)'}`}
                            className={cn(
                              'px-1.5 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer',
                              plc.targetPages?.home !== false
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25'
                                : 'bg-muted text-muted-foreground/60 border border-border/50 line-through hover:bg-muted/80'
                            )}
                          >
                            Home
                          </button>

                          <button
                            type="button"
                            onClick={() => handleTogglePlacementPage(plc.id, 'article')}
                            title={`Article: ${plc.targetPages?.article !== false ? 'Enabled (Click to Disable)' : 'Disabled (Click to Enable)'}`}
                            className={cn(
                              'px-1.5 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer',
                              plc.targetPages?.article !== false
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25'
                                : 'bg-muted text-muted-foreground/60 border border-border/50 line-through hover:bg-muted/80'
                            )}
                          >
                            Article
                          </button>

                          <button
                            type="button"
                            onClick={() => handleTogglePlacementPage(plc.id, 'category')}
                            title={`Category: ${plc.targetPages?.category !== false ? 'Enabled (Click to Disable)' : 'Disabled (Click to Enable)'}`}
                            className={cn(
                              'px-1.5 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer',
                              plc.targetPages?.category !== false
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25'
                                : 'bg-muted text-muted-foreground/60 border border-border/50 line-through hover:bg-muted/80'
                            )}
                          >
                            Cat
                          </button>

                          <button
                            type="button"
                            onClick={() => handleTogglePlacementPage(plc.id, 'archive')}
                            title={`Archive: ${plc.targetPages?.archive !== false ? 'Enabled (Click to Disable)' : 'Disabled (Click to Enable)'}`}
                            className={cn(
                              'px-1.5 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer',
                              plc.targetPages?.archive !== false
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25'
                                : 'bg-muted text-muted-foreground/60 border border-border/50 line-through hover:bg-muted/80'
                            )}
                          >
                            Archive
                          </button>
                        </div>
                      </td>

                      {/* Device Visibility */}
                      <td className="py-3.5 px-4 min-w-[150px]">
                        <div className="flex flex-wrap items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleTogglePlacementDevice(plc.id, 'desktop')}
                            title={`Desktop (≥1024px): ${plc.devices?.desktop !== false ? 'Enabled' : 'Disabled'}`}
                            className={cn(
                              'px-1.5 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer',
                              plc.devices?.desktop !== false
                                ? 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border border-blue-500/30 hover:bg-blue-500/25'
                                : 'bg-muted text-muted-foreground/50 border border-border/50 line-through hover:bg-muted/80'
                            )}
                          >
                            Desktop
                          </button>

                          <button
                            type="button"
                            onClick={() => handleTogglePlacementDevice(plc.id, 'tablet')}
                            title={`Tablet (768-1023px): ${plc.devices?.tablet !== false ? 'Enabled' : 'Disabled'}`}
                            className={cn(
                              'px-1.5 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer',
                              plc.devices?.tablet !== false
                                ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border border-indigo-500/30 hover:bg-indigo-500/25'
                                : 'bg-muted text-muted-foreground/50 border border-border/50 line-through hover:bg-muted/80'
                            )}
                          >
                            Tablet
                          </button>

                          <button
                            type="button"
                            onClick={() => handleTogglePlacementDevice(plc.id, 'mobile')}
                            title={`Mobile (<768px): ${plc.devices?.mobile !== false ? 'Enabled' : 'Disabled'}`}
                            className={cn(
                              'px-1.5 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer',
                              plc.devices?.mobile !== false
                                ? 'bg-purple-500/15 text-purple-700 dark:text-purple-400 border border-purple-500/30 hover:bg-purple-500/25'
                                : 'bg-muted text-muted-foreground/50 border border-border/50 line-through hover:bg-muted/80'
                            )}
                          >
                            Mobile
                          </button>
                        </div>
                      </td>

                      {/* 30d Performance */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="font-semibold text-foreground font-mono">
                          {plc.totalImpressions ? plc.totalImpressions.toLocaleString() : '142,800'} <span className="text-[10px] text-muted-foreground font-normal">imp</span>
                        </div>
                        <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                          {plc.fillRate || 99.4}% Fill • ${plc.earnings30d ? plc.earnings30d.toFixed(2) : '0.00'}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link href={`/admin/ads/placements/${plc.id}`}>
                            <Button
                              size="sm"
                              className="h-7.5 px-2.5 text-xs gap-1.5 bg-amber-600 hover:bg-amber-700 text-white cursor-pointer font-semibold shadow-xs"
                            >
                              <Sliders className="h-3.5 w-3.5" />
                              <span>Configure Waterfall</span>
                            </Button>
                          </Link>

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedPlacement(plc);
                              setSelectedAdUnitIds(new Set());
                              setIsBatchSelectModalOpen(true);
                            }}
                            className="h-7.5 w-7.5 p-0 text-amber-600 border-amber-500/30 hover:bg-amber-500/10 cursor-pointer"
                            title="Multi-Select Ad Units"
                          >
                            <Layers className="h-3.5 w-3.5" />
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedPlacement(plc);
                              setIsWaterfallModalOpen(true);
                              setTimeout(() => handleRunSimulator(), 200);
                            }}
                            className="h-7.5 w-7.5 p-0 text-muted-foreground hover:text-foreground cursor-pointer"
                            title="Simulate Auction"
                          >
                            <Play className="h-3.5 w-3.5" />
                          </Button>

                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              setDeletePlacementConfirm({
                                open: true,
                                placementId: plc.id,
                                name: plc.name,
                              })
                            }
                            className="h-7.5 w-7.5 p-0 text-muted-foreground hover:text-destructive cursor-pointer"
                            title="Delete Placement"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        /* Existing Placements Grid */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredPlacements.map((plc) => (
          <Card key={plc.id} className="flex flex-col justify-between hover:border-amber-500/40 transition-all shadow-xs">
            <CardHeader className="p-5 pb-3">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={`text-[10px] font-semibold uppercase ${
                        plc.status === 'ACTIVE'
                          ? 'border-emerald-500/40 text-emerald-600 bg-emerald-500/10'
                          : 'border-amber-500/40 text-amber-600 bg-amber-500/10'
                      }`}
                    >
                      {plc.status}
                    </Badge>
                    <span className="text-[10px] font-mono text-muted-foreground px-1.5 py-0.5 rounded bg-muted">
                      {plc.key}
                    </span>
                  </div>
                  <CardTitle className="text-base font-bold text-foreground mt-1">
                    <Link href={`/admin/ads/placements/${plc.id}`} className="hover:text-amber-600 transition-colors">
                      {plc.name}
                    </Link>
                  </CardTitle>
                </div>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleTogglePlacementStatus(plc.id)}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground"
                >
                  {plc.status === 'ACTIVE' ? 'Pause' : 'Activate'}
                </Button>
              </div>

              <CardDescription className="text-xs text-muted-foreground line-clamp-2 mt-1">
                {plc.description}
              </CardDescription>
            </CardHeader>

            <CardContent className="p-5 pt-0 space-y-4">
              {/* Meta Stats Bar */}
              <div className="grid grid-cols-3 gap-2 p-2.5 rounded-lg bg-muted/40 text-xs border text-center">
                <div>
                  <span className="text-muted-foreground block text-[10px]">Location</span>
                  <span className="font-semibold text-foreground truncate block text-[11px]">{plc.location}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px]">Dimensions</span>
                  <span className="font-mono text-[11px] text-foreground font-semibold">{plc.dimensions}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px]">30d Impressions</span>
                  <span className="font-mono text-[11px] text-foreground font-semibold">
                    {plc.totalImpressions ? plc.totalImpressions.toLocaleString() : '185,400'}
                  </span>
                </div>
              </div>

              {/* 🎯 Main Ad Unit (Where to show what ad) */}
              <div className="p-3 rounded-xl border bg-amber-500/[0.04] border-amber-500/30 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                    <Target className="h-3.5 w-3.5" />
                    <span>Main Ad Unit (Primary)</span>
                  </span>
                  {plc.waterfall.length > 0 && (
                    <Badge variant="outline" className="text-[9px] font-mono border-amber-500/40 text-amber-700 dark:text-amber-400 bg-amber-500/10">
                      Active Creative
                    </Badge>
                  )}
                </div>

                {plc.waterfall.length > 0 ? (
                  <div className="flex items-center justify-between gap-3 bg-background/90 p-2.5 rounded-lg border text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-foreground text-xs truncate">
                        {plc.waterfall[0].name}
                      </div>
                      <div className="text-[10px] text-muted-foreground flex items-center gap-2 mt-0.5">
                        <span className="font-medium text-foreground">{plc.waterfall[0].provider}</span>
                        <span>•</span>
                        <span>Floor: <strong className="font-mono text-foreground">${plc.waterfall[0].cpmFloor?.toFixed(2) || '0.00'}</strong></span>
                        <span>•</span>
                        <span>Timeout: <strong className="font-mono text-foreground">{plc.waterfall[0].timeoutMs}ms</strong></span>
                      </div>
                    </div>
                    <Badge className="text-[9px] uppercase px-1.5 py-0 h-4 bg-amber-500 text-white shrink-0 font-bold shadow-2xs">
                      Main Ad
                    </Badge>
                  </div>
                ) : (
                  <div className="text-xs text-amber-700/80 dark:text-amber-300/80 py-2 px-2.5 rounded-lg bg-amber-500/10 text-center font-medium">
                    ⚠️ No Main Ad Unit assigned. Click Configure to select one.
                  </div>
                )}
              </div>

              {/* 🌊 Waterfall Fallback Chain (N Units) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-muted-foreground flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-blue-500" />
                    <span>Waterfall Fallback Chain</span>
                    <span className="font-mono text-[10px] text-foreground bg-muted px-1.5 py-0.2 rounded font-medium">
                      {Math.max(0, plc.waterfall.length - 1)} Fallback{plc.waterfall.length === 2 ? '' : 's'} (Unlimited)
                    </span>
                  </span>
                  <span className="text-emerald-600 font-medium text-[10px]">
                    Fill Rate: {plc.fillRate || 99}%
                  </span>
                </div>

                <div className="p-2.5 rounded-xl border bg-background/80 space-y-1.5">
                  {plc.waterfall.length <= 1 ? (
                    <div className="text-xs text-muted-foreground py-2 text-center">
                      No fallback units assigned. Click Configure to add fallback cascade.
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {plc.waterfall.slice(1).map((tier, fbIdx) => (
                        <div
                          key={tier.id}
                          className={`flex items-center justify-between p-2 rounded-lg text-xs transition-colors ${
                            tier.isActive
                              ? 'bg-muted/50 border border-border/70'
                              : 'bg-muted/20 border border-dashed border-border/50 opacity-60'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold bg-blue-600/10 text-blue-600 dark:text-blue-400 font-mono">
                              {fbIdx + 1}
                            </span>
                            <div className="truncate">
                              <span className="font-semibold text-foreground text-xs block truncate">
                                {tier.name}
                              </span>
                              <span className="text-[10px] text-muted-foreground truncate block">
                                {tier.provider} • {tier.condition} • {tier.timeoutMs}ms • Floor: ${tier.cpmFloor?.toFixed(2) || '0.00'}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0 ml-2">
                            <Badge
                              variant="outline"
                              className="text-[8px] font-mono px-1 py-0 h-3.5 border-blue-500/30 text-blue-600 dark:text-blue-400"
                            >
                              Fallback #{fbIdx + 1}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t">
                <Link href={`/admin/ads/placements/${plc.id}`} className="flex-1">
                  <Button
                    size="sm"
                    className="w-full text-xs h-8 gap-1.5 bg-amber-600 hover:bg-amber-700 text-white cursor-pointer font-semibold shadow-xs"
                  >
                    <Sliders className="h-3.5 w-3.5" />
                    <span>Configure Waterfall</span>
                  </Button>
                </Link>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSelectedPlacement(plc);
                    setSelectedAdUnitIds(new Set());
                    setIsBatchSelectModalOpen(true);
                  }}
                  className="h-8 px-2.5 text-xs border-amber-500/40 text-amber-600 hover:bg-amber-500/10 cursor-pointer"
                  title="Multi-Select Ad Units for Waterfall"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Multi-Select</span>
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSelectedPlacement(plc);
                    setIsWaterfallModalOpen(true);
                    setTimeout(() => handleRunSimulator(), 200);
                  }}
                  className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                  title="Simulate Auction"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Simulate</span>
                </Button>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    setDeletePlacementConfirm({
                      open: true,
                      placementId: plc.id,
                      name: plc.name,
                    })
                  }
                  className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive cursor-pointer"
                  title="Delete Placement"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {filteredPlacements.length === 0 && (
          <div className="col-span-full py-12 text-center border rounded-xl border-dashed bg-muted/20">
            <Layers className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
            <h3 className="text-sm font-semibold text-foreground">No Ad Placements Found</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
              No placements match your search filter. Adjust your keyword or create a new placement slot.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setPlacementSearch('');
                setPlacementStatusFilter('ALL');
              }}
              className="mt-3 text-xs"
            >
              Clear Filter
            </Button>
          </div>
        )}
      </div>
      )}

      {/* ── Modal: Waterfall Configuration (Unlimited Selectable Fallback Units) ── */}
      {selectedPlacement && (
        <Dialog open={isWaterfallModalOpen} onOpenChange={setIsWaterfallModalOpen}>
          <DialogContent className="w-[96vw] max-w-[1400px] max-h-[92vh] overflow-y-auto overflow-x-hidden p-6 sm:p-8">
            <DialogHeader>
              <div className="flex items-center justify-between pb-1">
                <Badge variant="outline" className="text-[10px] font-mono border-amber-500/30 text-amber-600">
                  {selectedPlacement.key}
                </Badge>
                <span className="text-xs text-muted-foreground font-mono">
                  {selectedPlacement.dimensions} • {selectedPlacement.location}
                </span>
              </div>
              <DialogTitle className="text-lg font-bold">
                Waterfall Fallback Chain: {selectedPlacement.name}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Set priority sequence, timeouts, and floor CPMs. When a higher tier yields No Fill (204) or exceeds its timeout, traffic falls through to the next tier below.
              </DialogDescription>
            </DialogHeader>

            {/* Visual Pipeline Banner */}
            <div className="p-3.5 rounded-xl bg-muted/40 border space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  <span>Auction Cascade Flow</span>
                </span>
                <span className="text-[11px] text-emerald-600 font-mono">100% Monetization Guarantee</span>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto py-1 text-xs">
                {selectedPlacement.waterfall.map((tier, idx) => (
                  <React.Fragment key={tier.id}>
                    <div
                      className={`px-3 py-1.5 rounded-lg border text-xs whitespace-nowrap font-medium flex items-center gap-1.5 ${
                        idx === 0
                          ? 'border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold'
                          : 'border-border bg-card text-foreground'
                      }`}
                    >
                      <span className="font-mono text-[10px] opacity-75">T{idx + 1}</span>
                      <span>{tier.name}</span>
                    </div>
                    {idx < selectedPlacement.waterfall.length - 1 && (
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* 🎯 Section 1: Primary / Main Ad Unit (Where to show what ad) */}
            <div className="p-4 rounded-xl border-2 border-amber-500/40 bg-amber-500/[0.03] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 rounded-full bg-amber-500 text-white items-center justify-center text-xs font-bold shadow-xs">
                      1
                    </span>
                    <Label className="text-sm font-bold text-foreground">
                      Primary / Main Ad Unit (Where to show what ad)
                    </Label>
                    <Badge className="bg-amber-500 text-white font-bold text-[9px] uppercase shadow-2xs">
                      Live at Placement
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 ml-8">
                    Select which Ad Unit from your inventory serves first at this frontend placement.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                <div className="md:col-span-2 space-y-1">
                  <Label className="text-xs font-semibold text-muted-foreground">Select Main Ad Unit from Catalog:</Label>
                  <Select
                    value={selectedPlacement.waterfall[0]?.adUnitId || ''}
                    onValueChange={(val) => handleSetMainAdUnit(selectedPlacement.id, val)}
                  >
                    <SelectTrigger className="h-9 w-full text-xs bg-background">
                      <SelectValue placeholder="Choose an Ad Unit from catalog..." />
                    </SelectTrigger>
                    <SelectContent className="max-h-64">
                      {adUnits.map((u) => (
                        <SelectItem key={u.id} value={u.id} className="text-xs">
                          <span className="font-semibold text-foreground">{u.name}</span>
                          <span className="text-muted-foreground ml-2">({u.provider} • {u.format} • ${u.cpmFloor || 0} CPM)</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Link href="/admin/ads/units/new" className="w-full">
                    <Button variant="outline" size="sm" className="w-full h-9 text-xs gap-1.5 border-dashed border-amber-500/50 text-amber-700 dark:text-amber-400 hover:bg-amber-500/10 cursor-pointer">
                      <Plus className="h-3.5 w-3.5" /> Create New Ad Unit
                    </Button>
                  </Link>
                </div>
              </div>

              {selectedPlacement.waterfall.length > 0 ? (
                <div className="p-3.5 rounded-lg border bg-background text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-foreground">{selectedPlacement.waterfall[0].name}</span>
                      <Badge variant="outline" className="text-[9px] uppercase px-1.5 py-0 h-4 border-amber-500/40 text-amber-700 dark:text-amber-400 bg-amber-500/10 font-bold">
                        {selectedPlacement.waterfall[0].type}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleOpenEditTier(selectedPlacement.waterfall[0])}
                        className="h-7 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        <Edit className="h-3 w-3 mr-1" /> Edit Settings
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] pt-1.5 border-t text-muted-foreground">
                    <div>Provider: <strong className="text-foreground">{selectedPlacement.waterfall[0].provider}</strong></div>
                    <div>Floor CPM: <strong className="font-mono text-foreground">${selectedPlacement.waterfall[0].cpmFloor?.toFixed(2) || '0.00'}</strong></div>
                    <div>Timeout: <strong className="font-mono text-foreground">{selectedPlacement.waterfall[0].timeoutMs}ms</strong></div>
                    <div>Condition: <strong className="text-foreground font-mono">always (first)</strong></div>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-lg border border-dashed border-amber-500/50 text-xs text-amber-700 dark:text-amber-400 bg-amber-500/5 text-center font-medium">
                  ⚠️ No Main Ad Unit assigned. Select an Ad Unit from the dropdown above to activate this placement.
                </div>
              )}
            </div>

            {/* 🌊 Section 2: Waterfall Fallback Chain (Unlimited Cascade) */}
            <div className="p-4 sm:p-5 rounded-xl border bg-muted/20 space-y-4">
              {/* Header: Title, Badges & Guidance */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-1 border-b border-border/40">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="flex h-6 w-6 rounded-full bg-blue-600 text-white items-center justify-center text-xs font-bold shadow-xs">
                      2
                    </span>
                    <Label className="text-sm font-bold text-foreground">
                      Waterfall Fallback Chain: Unlimited Cascading Tiers ({Math.max(0, selectedPlacement.waterfall.length - 1)} Active)
                    </Label>
                    <Badge variant="outline" className="text-[9px] font-mono border-blue-500/30 text-blue-600 dark:text-blue-400 bg-blue-500/5">
                      Unlimited Tiers Supported
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 ml-8">
                    Add unlimited fallback ad units (Google AdSense, Direct Sponsors, House Ads, GAM, Affiliates). Traffic sequentially cascades down each tier until filled.
                  </p>
                </div>
              </div>

              {/* Dedicated Action Bar / Controls Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-background border shadow-2xs">
                {/* Left: Search & Select Dropdown */}
                <div className="flex items-center gap-2 flex-1 min-w-0 sm:max-w-md">
                  <Select onValueChange={(val) => handleAddExistingUnitToFallbackChain(selectedPlacement.id, val)}>
                    <SelectTrigger className="h-8.5 text-xs w-full border-blue-500/40 text-blue-700 dark:text-blue-300 bg-blue-500/5 hover:bg-blue-500/10">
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
                    className="h-8.5 text-xs gap-1.5 bg-blue-600 hover:bg-blue-700 text-white cursor-pointer font-semibold shadow-2xs"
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
                    className="h-8.5 text-xs gap-1.5 border-amber-500/50 text-amber-700 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 cursor-pointer font-semibold"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>Multi-Select ({adUnits.length})</span>
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleAddAdSenseFallbackTier()}
                    className="h-8.5 text-xs gap-1.5 border-blue-500/40 text-blue-600 dark:text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 cursor-pointer font-semibold"
                    title="Append an additional AdSense fallback tier to this waterfall chain"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Quick AdSense</span>
                  </Button>
                </div>
              </div>

              {/* Fallback Tiers List */}
              <div className="space-y-2.5 pt-1">
                {selectedPlacement.waterfall.length <= 1 ? (
                  <div className="p-6 rounded-xl border border-dashed text-center space-y-2 bg-background/50">
                    <p className="text-xs text-muted-foreground">
                      No fallback units assigned yet. In case of No Fill (204) or timeout, the placement will be blank.
                    </p>
                    <p className="text-[11px] text-muted-foreground/80">
                      Use the <strong>+ Add Fallback Unit</strong> dropdown or <strong>Multi-Select</strong> above to build your cascading waterfall.
                    </p>
                  </div>
                ) : (
                  selectedPlacement.waterfall.slice(1).map((tier, fbIdx) => {
                    const actualIdx = fbIdx + 1;
                    return (
                      <div
                        key={tier.id}
                        className={`p-3.5 rounded-xl border transition-all ${
                          tier.isActive ? 'bg-card border-border' : 'bg-muted/30 border-dashed opacity-60'
                        }`}
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          {/* Left: Priority Badge & Name */}
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold bg-muted border border-border text-foreground font-mono">
                              {actualIdx + 1}
                            </span>

                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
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
                                <Badge variant="outline" className="text-[9px] font-mono px-1.5 py-0 h-4 border-blue-500/30 text-blue-600 dark:text-blue-400 bg-blue-500/5">
                                  Fallback #{fbIdx + 1}
                                </Badge>
                              </div>
                              <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-3">
                                <span>Provider: <strong className="text-foreground">{tier.provider}</strong></span>
                                <span>Timeout: <strong className="font-mono text-foreground">{tier.timeoutMs}ms</strong></span>
                                <span>Floor: <strong className="font-mono text-foreground">${tier.cpmFloor?.toFixed(2) || '0.00'}</strong></span>
                                <span>Trigger: <strong className="text-foreground">{tier.condition}</strong></span>
                              </div>
                            </div>
                          </div>

                          {/* Right: Reorder & Actions */}
                          <div className="flex items-center gap-1.5 shrink-0 self-end md:self-center">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handlePromoteToMainAd(selectedPlacement.id, actualIdx)}
                              className="h-8 px-2 text-xs text-amber-600 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/10 cursor-pointer font-medium"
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
                              onClick={() => handleDuplicateTier(selectedPlacement.id, tier.id)}
                              className="h-8 w-8 p-0 text-muted-foreground hover:text-blue-500 cursor-pointer"
                              title="Duplicate Tier"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </Button>

                            <Button
                              size="sm"
                              variant="ghost"
                              disabled={actualIdx <= 1}
                              onClick={() => handleMoveTier(selectedPlacement.id, actualIdx, 'up')}
                              className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground cursor-pointer disabled:opacity-30"
                              title="Move Tier Up in Fallback Chain"
                            >
                              <ArrowUp className="h-4 w-4" />
                            </Button>

                            <Button
                              size="sm"
                              variant="ghost"
                              disabled={actualIdx === selectedPlacement.waterfall.length - 1}
                              onClick={() => handleMoveTier(selectedPlacement.id, actualIdx, 'down')}
                              className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground cursor-pointer disabled:opacity-30"
                              title="Move Tier Down in Fallback Chain"
                            >
                              <ArrowDown className="h-4 w-4" />
                            </Button>

                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleToggleTier(selectedPlacement.id, tier.id)}
                              className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                            >
                              {tier.isActive ? 'Active' : 'Paused'}
                            </Button>

                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteTier(selectedPlacement.id, tier.id)}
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

            {/* Auction Simulator Card */}
            <div className="p-4 rounded-xl border bg-muted/20 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Play className="h-4 w-4 text-emerald-500 fill-emerald-500" />
                  <span className="text-xs font-bold text-foreground">Auction Cascade Simulator</span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleRunSimulator}
                  className="h-7 text-xs gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Run Auction Simulation</span>
                </Button>
              </div>

              {simOutcome && (
                <div className="p-3 rounded-lg bg-background border text-xs space-y-1 font-mono">
                  {simOutcome.log.map((line, i) => (
                    <div
                      key={i}
                      className={
                        line.includes('successfully')
                          ? 'text-emerald-600 font-semibold'
                          : line.includes('timed out')
                          ? 'text-amber-600'
                          : 'text-muted-foreground'
                      }
                    >
                      {line}
                    </div>
                  ))}
                  {simOutcome.resolvedTier && (
                    <div className="pt-1.5 text-xs font-bold text-foreground border-t mt-1">
                      Final Resolved Unit: {simOutcome.resolvedTier.name} ({simOutcome.resolvedTier.provider})
                    </div>
                  )}
                </div>
              )}
            </div>

            <DialogFooter className="pt-2">
              <Button
                variant="default"
                size="sm"
                onClick={() => setIsWaterfallModalOpen(false)}
                className="bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
              >
                Done Configuring
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* ── Modal: Multi-Select Ad Units for Waterfall Fallback (Unlimited) ── */}
      <Dialog open={isBatchSelectModalOpen} onOpenChange={setIsBatchSelectModalOpen}>
        <DialogContent className="w-[95vw] sm:max-w-3xl md:max-w-4xl lg:max-w-5xl max-h-[90vh] flex flex-col overflow-x-hidden p-6">
          <DialogHeader className="pb-2">
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="text-[10px] font-mono border-amber-500/30 text-amber-600">
                {selectedPlacement?.key || 'Placement'}
              </Badge>
              <span className="text-xs text-muted-foreground font-mono">
                {selectedAdUnitIds.size} of {adUnits.length} Units Selected
              </span>
            </div>
            <DialogTitle className="text-base font-bold">
              Multi-Select Fallback Units: {selectedPlacement?.name}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Select multiple ad units from your catalog to chain as sequential waterfall fallback tiers. When preceding units yield No Fill (204) or timeout, these units will serve in sequence.
            </DialogDescription>
          </DialogHeader>

          {/* Quick Select & Batch Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-muted/40 border text-xs">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleSelectAllUnits}
                className="h-7 text-xs font-medium cursor-pointer"
              >
                {selectedAdUnitIds.size === adUnits.length ? 'Deselect All' : `Select All (${adUnits.length})`}
              </Button>
              <span className="text-muted-foreground">
                {selectedAdUnitIds.size} unit{selectedAdUnitIds.size === 1 ? '' : 's'} staged
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-muted-foreground">Timeout:</span>
                <Input
                  type="number"
                  value={batchTimeoutMs}
                  onChange={(e) => setBatchTimeoutMs(Number(e.target.value))}
                  className="h-7 w-20 text-xs font-mono"
                />
                <span className="text-[10px] text-muted-foreground font-mono">ms</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-muted-foreground">CPM Floor:</span>
                <Input
                  type="number"
                  step="0.5"
                  value={batchCpmFloor}
                  onChange={(e) => setBatchCpmFloor(Number(e.target.value))}
                  className="h-7 w-16 text-xs font-mono"
                />
                <span className="text-[10px] text-muted-foreground font-mono">$</span>
              </div>
            </div>
          </div>

          {/* Provider Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <button
              type="button"
              onClick={() => setBatchProviderFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                batchProviderFilter === 'all'
                  ? 'bg-amber-500 text-white shadow-2xs'
                  : 'bg-muted/70 text-muted-foreground hover:bg-muted'
              }`}
            >
              All Inventory ({adUnits.length})
            </button>
            <button
              type="button"
              onClick={() => setBatchProviderFilter('adsense')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                batchProviderFilter === 'adsense'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-muted/70 text-muted-foreground hover:bg-muted'
              }`}
            >
              Google AdSense Units
            </button>
            <button
              type="button"
              onClick={() => setBatchProviderFilter('direct_sponsor')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                batchProviderFilter === 'direct_sponsor'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-muted/70 text-muted-foreground hover:bg-muted'
              }`}
            >
              Direct Sponsors (CloudScale)
            </button>
            <button
              type="button"
              onClick={() => setBatchProviderFilter('house_ad')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                batchProviderFilter === 'house_ad'
                  ? 'bg-purple-600 text-white shadow-2xs'
                  : 'bg-muted/70 text-muted-foreground hover:bg-muted'
              }`}
            >
              House Ads (MediaBird)
            </button>
            <button
              type="button"
              onClick={() => setBatchProviderFilter('affiliate')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                batchProviderFilter === 'affiliate'
                  ? 'bg-amber-600 text-white shadow-2xs'
                  : 'bg-muted/70 text-muted-foreground hover:bg-muted'
              }`}
            >
              Affiliate Programs
            </button>
          </div>

          {/* Quick Search & Filter in Batch Modal */}
          <div className="flex items-center gap-2 pt-1 pb-1">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={batchSearchQuery}
                onChange={(e) => setBatchSearchQuery(e.target.value)}
                placeholder="Search ad inventory by name, slot ID, or format..."
                className="h-8 pl-8 text-xs"
              />
            </div>
            <Select
              value={batchDeviceFilter}
              onValueChange={(val) => setBatchDeviceFilter(val)}
              className="w-32 shrink-0"
            >
              <SelectTrigger className="h-8 w-full text-xs">
                <SelectValue placeholder="Device" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Devices</SelectItem>
                <SelectItem value="desktop_only">Desktop</SelectItem>
                <SelectItem value="mobile_only">Mobile</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Scrollable Units Selection Checklist */}
          <div className="flex-1 overflow-y-auto space-y-2 py-2 pr-1">
            {filteredAdUnitsForBatch.map((unit) => {
              const isSelected = selectedAdUnitIds.has(unit.id);
              const alreadyInWaterfall = selectedPlacement?.waterfall.some((t) => t.adUnitId === unit.id);
              const isDirect = unit.provider === 'direct_sponsor' || unit.name.toLowerCase().includes('sponsor');
              const isHouse = unit.provider === 'house_ad' || unit.name.toLowerCase().includes('house ad') || unit.name.toLowerCase().includes('print magazine');
              const isAffil = unit.provider === 'affiliate' || unit.name.toLowerCase().includes('affiliate');

              return (
                <div
                  key={unit.id}
                  onClick={() => handleToggleSelectUnit(unit.id)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'border-amber-500 bg-amber-500/10 shadow-2xs'
                      : 'border-border bg-card hover:bg-muted/40'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {}} // handled by parent div onClick
                      className="h-4 w-4 rounded border-border text-amber-600 focus:ring-amber-500 cursor-pointer"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-xs text-foreground truncate">{unit.name}</span>
                        {isDirect ? (
                          <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4 border-emerald-500/40 text-emerald-600 bg-emerald-500/10">
                            Direct Sponsor
                          </Badge>
                        ) : isHouse ? (
                          <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4 border-purple-500/40 text-purple-600 bg-purple-500/10">
                            House Promotion
                          </Badge>
                        ) : isAffil ? (
                          <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4 border-amber-500/40 text-amber-600 bg-amber-500/10">
                            Affiliate
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4 border-blue-500/40 text-blue-600 bg-blue-500/10">
                            AdSense
                          </Badge>
                        )}
                        {alreadyInWaterfall && (
                          <Badge variant="outline" className="text-[9px] px-1 py-0 h-4 border-muted-foreground/30 text-muted-foreground">
                            Already in chain
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-mono mt-0.5">
                        <span>Slot: {unit.slotId}</span>
                        <span>•</span>
                        <span className="uppercase">{unit.format}</span>
                        <span>•</span>
                        <span>{unit.deviceTargeting}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs font-bold text-foreground font-mono">
                      ${unit.earnings30d?.toFixed(1) || '0.0'}
                    </div>
                    <div className="text-[10px] text-muted-foreground font-mono">
                      {unit.impressions30d?.toLocaleString() || 0} imp
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <DialogFooter className="pt-2 border-t">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsBatchSelectModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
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

      {/* ── Modal: Create Fallback Ad Unit (Supports AdSense, Sponsors, House Ads, GAM) ── */}
      <Dialog open={isAddTierModalOpen} onOpenChange={setIsAddTierModalOpen}>
        <DialogContent className="w-[96vw] max-w-4xl max-h-[92vh] overflow-y-auto overflow-x-hidden p-6 sm:p-8">
          <DialogHeader>
            <div className="flex items-center justify-between pb-1">
              <Badge variant="outline" className="text-[10px] font-mono border-blue-500/40 text-blue-600 bg-blue-500/10">
                Placement: {selectedPlacement?.name || 'Active Slot'}
              </Badge>
              <span className="text-[11px] text-muted-foreground font-mono">
                Waterfall Tier #{selectedPlacement ? selectedPlacement.waterfall.length + 1 : 2}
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
                      onChange={(e) => setNewTierForm({ ...newTierForm, sponsorName: e.target.value, name: e.target.value ? `Direct Sponsor: ${e.target.value}` : newTierForm.name })}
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
                      onClick={() => setNewTierForm({ ...newTierForm, sponsorName: 'CloudScale', sponsorImageUrl: '/ads/cloudscale-728.png', targetUrl: 'https://cloudscale.net' })}
                      className="text-xs text-emerald-600 underline cursor-pointer"
                    >
                      CloudScale 728x90
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() => setNewTierForm({ ...newTierForm, sponsorName: 'Datadog', sponsorImageUrl: '/ads/datadog-728.png', targetUrl: 'https://datadoghq.com' })}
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
                      onChange={(e) => setNewTierForm({ ...newTierForm, houseAdTitle: e.target.value, name: e.target.value ? `MediaBird: ${e.target.value}` : newTierForm.name })}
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

            {/* Contextual Fields: GAM */}
            {newTierForm.type === 'gam' && (
              <div className="p-4 rounded-xl border bg-amber-500/[0.03] border-amber-500/30 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-amber-700 dark:text-amber-300">
                  <span>Google Ad Manager (GAM) / Prebid Tag</span>
                  <Badge variant="outline" className="text-[9px] font-mono border-amber-500/40 text-amber-600">
                    Enterprise GAM
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">GAM Network Code</Label>
                    <Input
                      value={newTierForm.gamNetworkCode}
                      onChange={(e) => setNewTierForm({ ...newTierForm, gamNetworkCode: e.target.value })}
                      placeholder="2175342"
                      className="font-mono text-xs h-9 bg-background"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Ad Unit Path</Label>
                    <Input
                      value={newTierForm.gamUnitPath}
                      onChange={(e) => setNewTierForm({ ...newTierForm, gamUnitPath: e.target.value })}
                      placeholder="mediabird_banner"
                      className="font-mono text-xs h-9 bg-background"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Contextual Fields: AFFILIATE */}
            {newTierForm.type === 'affiliate' && (
              <div className="p-4 rounded-xl border bg-amber-500/[0.03] border-amber-500/30 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-amber-700 dark:text-amber-300">
                  <span>Affiliate Partnership Card</span>
                  <Badge variant="outline" className="text-[9px] font-mono border-amber-500/40 text-amber-600">
                    Affiliate Network
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Partner Program Name</Label>
                    <Input
                      value={newTierForm.provider}
                      onChange={(e) => setNewTierForm({ ...newTierForm, provider: e.target.value })}
                      placeholder="e.g. Bookshop.org Partner Program"
                      className="text-xs h-9 bg-background"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Affiliate Referral URL</Label>
                    <Input
                      value={newTierForm.targetUrl}
                      onChange={(e) => setNewTierForm({ ...newTierForm, targetUrl: e.target.value })}
                      placeholder="https://bookshop.org/shop/mediabird"
                      className="font-mono text-xs h-9 bg-background"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Contextual Fields: RAW HTML */}
            {newTierForm.type === 'html' && (
              <div className="p-4 rounded-xl border bg-muted/30 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-foreground">
                  <span>Custom HTML / Script Embed</span>
                  <Badge variant="outline" className="text-[9px] font-mono">
                    Custom Embed
                  </Badge>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">HTML or JavaScript Snippet</Label>
                  <Textarea
                    value={newTierForm.slotOrCode}
                    onChange={(e) => setNewTierForm({ ...newTierForm, slotOrCode: e.target.value })}
                    placeholder="<div class='custom-banner'>...</div> or <script>...</script>"
                    className="font-mono text-xs min-h-[80px] bg-background"
                  />
                </div>
              </div>
            )}

            {/* Waterfall Auction Controls (Timeout, Floor CPM, Trigger) */}
            <div className="p-3.5 rounded-xl border bg-muted/40 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Min CPM Floor ($)</Label>
                <Input
                  type="number"
                  step="0.25"
                  value={newTierForm.cpmFloor}
                  onChange={(e) => setNewTierForm({ ...newTierForm, cpmFloor: Number(e.target.value) })}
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
                  onChange={(e) => setNewTierForm({ ...newTierForm, timeoutMs: Number(e.target.value) })}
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

      {/* ── Modal: Edit Waterfall Tier ─────────────────────────────────── */}
      <Dialog open={isEditTierModalOpen} onOpenChange={setIsEditTierModalOpen}>
        <DialogContent className="w-[95vw] sm:max-w-xl md:max-w-2xl max-h-[90vh] overflow-y-auto overflow-x-hidden p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">Edit Waterfall Fallback Tier</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Modify priority parameters, network provider, floor CPM, and timeout conditions for this fallback tier.
            </DialogDescription>
          </DialogHeader>

          {editingTier && (
            <div className="space-y-4 py-2 text-xs">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Tier Display Name</Label>
                <Input
                  value={editingTier.name}
                  onChange={(e) => setEditingTier({ ...editingTier, name: e.target.value })}
                  placeholder="e.g. Direct Brand Sponsor Banner"
                  className="text-xs h-9"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Unit Type</Label>
                  <Select
                    value={editingTier.type}
                    onValueChange={(val: any) =>
                      setEditingTier({
                        ...editingTier,
                        type: val,
                      })
                    }
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="adsense">Google AdSense</SelectItem>
                      <SelectItem value="gam">Google Ad Manager (GAM)</SelectItem>
                      <SelectItem value="direct_sponsor">Direct Brand Sponsor</SelectItem>
                      <SelectItem value="affiliate">Affiliate Product Card</SelectItem>
                      <SelectItem value="house_ad">House In-House Promotion</SelectItem>
                      <SelectItem value="html">Custom HTML / JS Code</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Provider / Network</Label>
                  <Input
                    value={editingTier.provider}
                    onChange={(e) => setEditingTier({ ...editingTier, provider: e.target.value })}
                    placeholder="e.g. CloudScale Direct"
                    className="text-xs h-9"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Creative Asset / Slot / HTML Code</Label>
                <Input
                  value={editingTier.slotOrCode}
                  onChange={(e) => setEditingTier({ ...editingTier, slotOrCode: e.target.value })}
                  placeholder="Slot ID or HTML snippet"
                  className="font-mono text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Destination Click URL (Optional)</Label>
                <Input
                  value={editingTier.targetUrl || ''}
                  onChange={(e) => setEditingTier({ ...editingTier, targetUrl: e.target.value })}
                  placeholder="https://sponsor.com/landing"
                  className="font-mono text-xs h-9"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Timeout (ms)</Label>
                  <Input
                    type="number"
                    value={editingTier.timeoutMs}
                    onChange={(e) => setEditingTier({ ...editingTier, timeoutMs: Number(e.target.value) })}
                    className="font-mono text-xs h-9"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Min CPM Floor ($)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={editingTier.cpmFloor || 0}
                    onChange={(e) => setEditingTier({ ...editingTier, cpmFloor: Number(e.target.value) })}
                    className="font-mono text-xs h-9"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Trigger Condition</Label>
                  <Select
                    value={editingTier.condition}
                    onValueChange={(val: any) => setEditingTier({ ...editingTier, condition: val })}
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="on_no_fill">On No Fill (204)</SelectItem>
                      <SelectItem value="on_timeout">On Timeout</SelectItem>
                      <SelectItem value="on_adblock">On AdBlocker</SelectItem>
                      <SelectItem value="always">Always Try</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsEditTierModalOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSaveEditedTier}
              disabled={!editingTier?.name?.trim()}
              className="bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
            >
              Save Tier Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Modal: Create New Placement ─────────────────────────────────── */}
      <Dialog open={isNewPlacementModalOpen} onOpenChange={setIsNewPlacementModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">Create New Ad Placement</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Define a new advertising slot on your website and configure its waterfall chain.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Placement Name</Label>
              <Input
                value={newPlacementForm.name}
                onChange={(e) => setNewPlacementForm({ ...newPlacementForm, name: e.target.value })}
                placeholder="e.g. Article Footer Sticky Rail"
                className="text-xs h-9"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Placement Key (Unique Identifier)</Label>
              <Input
                value={newPlacementForm.key}
                onChange={(e) => setNewPlacementForm({ ...newPlacementForm, key: e.target.value })}
                placeholder="e.g. article_footer_rail"
                className="font-mono text-xs h-9"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Location</Label>
                <Input
                  value={newPlacementForm.location}
                  onChange={(e) => setNewPlacementForm({ ...newPlacementForm, location: e.target.value })}
                  placeholder="e.g. Article Footer"
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Dimensions</Label>
                <Input
                  value={newPlacementForm.dimensions}
                  onChange={(e) => setNewPlacementForm({ ...newPlacementForm, dimensions: e.target.value })}
                  placeholder="e.g. 300x250 or Fluid"
                  className="text-xs h-9"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Main Ad Unit (Initial Creative)</Label>
              <Select
                value={newPlacementForm.initialAdUnitId}
                onValueChange={(val) => setNewPlacementForm({ ...newPlacementForm, initialAdUnitId: val })}
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Select initial Ad Unit from catalog (optional)..." />
                </SelectTrigger>
                <SelectContent className="max-h-56">
                  {adUnits.map((u) => (
                    <SelectItem key={u.id} value={u.id} className="text-xs">
                      {u.name} ({u.provider} • {u.format})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Description</Label>
              <Textarea
                value={newPlacementForm.description}
                onChange={(e) => setNewPlacementForm({ ...newPlacementForm, description: e.target.value })}
                placeholder="Editorial context and placement notes..."
                className="text-xs min-h-[60px]"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsNewPlacementModalOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleCreatePlacement}
              disabled={!newPlacementForm.name.trim() || !newPlacementForm.key.trim()}
              className="bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
            >
              Create Placement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
