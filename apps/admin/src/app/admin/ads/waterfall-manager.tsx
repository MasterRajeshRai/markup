'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Layers,
  Search,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Sliders,
  LayoutGrid,
  List,
  ExternalLink,
  CheckCircle2,
  Power,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import type { AdPlacementItem, WaterfallTier, AdUnitItem } from '@/lib/ads-service';

interface WaterfallManagerProps {
  placements: AdPlacementItem[];
  adUnits: AdUnitItem[];
  onUpdatePlacements: (placements: AdPlacementItem[]) => void;
  onUpdateAdUnits?: (units: AdUnitItem[]) => void;
}

const CONDITION_LABELS: Record<WaterfallTier['condition'], string> = {
  always: 'Primary',
  on_no_fill: 'On No-Fill',
  on_timeout: 'On Timeout',
  on_adblock: 'On AdBlock',
};

export function AdPlacementsWaterfallView({
  placements,
  adUnits,
  onUpdatePlacements,
}: WaterfallManagerProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'PAUSED'>('ALL');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const [selectedPlacementId, setSelectedPlacementId] = useState<string | null>(null);
  const [addUnitId, setAddUnitId] = useState<string>('');
  const [addCondition, setAddCondition] = useState<WaterfallTier['condition']>('on_no_fill');

  const selectedPlacement = useMemo(
    () => placements.find((p) => p.id === selectedPlacementId) || null,
    [placements, selectedPlacementId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return placements.filter((p) => {
      const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.key.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [placements, search, statusFilter]);

  const updateWaterfall = (placementId: string, nextWaterfall: WaterfallTier[]) => {
    const updated = placements.map((p) => {
      if (p.id !== placementId) return p;
      const firstActive = nextWaterfall.find((t) => t.isActive !== false);
      return {
        ...p,
        assignedUnitId: firstActive?.adUnitId || nextWaterfall[0]?.adUnitId,
        waterfall: nextWaterfall,
      };
    });
    onUpdatePlacements(updated);
  };

  const handleAddTier = () => {
    if (!selectedPlacement || !addUnitId) return;
    const unit = adUnits.find((u) => u.id === addUnitId);
    if (!unit) return;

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

    const existing = selectedPlacement.waterfall || [];
    const newTier: WaterfallTier = {
      id: `tier_${unit.id}_${Date.now()}`,
      name: unit.name,
      type: tierType,
      adUnitId: unit.id,
      provider: tierType === 'adsense' ? 'Google AdSense' : unit.provider || 'Google AdSense',
      slotOrCode: unit.adCodeSnippet || unit.customFallbackHtml || unit.slotId || '',
      targetUrl: unit.targetUrl,
      cpmFloor: unit.cpmFloor,
      timeoutMs: 600,
      condition: existing.length === 0 ? 'always' : addCondition,
      isActive: true,
    };

    updateWaterfall(selectedPlacement.id, [...existing, newTier]);
    setAddUnitId('');
  };

  const handleMoveTier = (placement: AdPlacementItem, index: number, dir: -1 | 1) => {
    const tiers = [...(placement.waterfall || [])];
    const target = index + dir;
    if (target < 0 || target >= tiers.length) return;
    const [moved] = tiers.splice(index, 1);
    tiers.splice(target, 0, moved);
    const normalized = tiers.map((t, idx) => ({
      ...t,
      condition: idx === 0 ? ('always' as const) : t.condition === 'always' ? ('on_no_fill' as const) : t.condition,
    }));
    updateWaterfall(placement.id, normalized);
  };

  const handleToggleTier = (placement: AdPlacementItem, tierId: string) => {
    const next = (placement.waterfall || []).map((t) =>
      t.id === tierId ? { ...t, isActive: !t.isActive } : t
    );
    updateWaterfall(placement.id, next);
  };

  const handleRemoveTier = (placement: AdPlacementItem, tierId: string) => {
    const next = (placement.waterfall || []).filter((t) => t.id !== tierId);
    updateWaterfall(placement.id, next);
  };

  const handleChangeCondition = (
    placement: AdPlacementItem,
    tierId: string,
    condition: WaterfallTier['condition']
  ) => {
    const next = (placement.waterfall || []).map((t) =>
      t.id === tierId ? { ...t, condition } : t
    );
    updateWaterfall(placement.id, next);
  };

  const hasRealSlot = (tier: WaterfallTier) => {
    const unit = tier.adUnitId ? adUnits.find((u) => u.id === tier.adUnitId) : undefined;
    const raw = unit?.adCodeSnippet || unit?.customFallbackHtml || unit?.slotId || tier.slotOrCode || '';
    return raw.trim().length > 0;
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative w-full sm:w-72">
            <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search placement or key..."
              className="h-9 pl-9 text-xs"
            />
          </div>

          <div className="inline-flex items-center rounded-lg border bg-muted/40 p-0.5 text-xs">
            {(['ALL', 'ACTIVE', 'PAUSED'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={cn(
                  'px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors',
                  statusFilter === st
                    ? 'bg-background text-foreground shadow-2xs font-semibold'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {st === 'ALL' ? 'All' : st === 'ACTIVE' ? 'Active' : 'Paused'}
              </button>
            ))}
          </div>
        </div>

        <div className="inline-flex items-center rounded-lg border bg-muted/40 p-0.5 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={cn(
              'p-1.5 rounded-md cursor-pointer transition-colors',
              viewMode === 'list' ? 'bg-background text-foreground shadow-2xs' : 'text-muted-foreground'
            )}
            title="List view"
          >
            <List className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={cn(
              'p-1.5 rounded-md cursor-pointer transition-colors',
              viewMode === 'grid' ? 'bg-background text-foreground shadow-2xs' : 'text-muted-foreground'
            )}
            title="Grid view"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Placement Cascades */}
      <div
        className={cn(
          viewMode === 'grid'
            ? 'grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4'
            : 'space-y-3'
        )}
      >
        {filtered.map((p) => {
          const tiers = p.waterfall || [];
          return (
            <Card key={p.id} className="shadow-xs hover:border-primary/30 transition-colors">
              <CardContent className="p-4 flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-semibold text-foreground">{p.name}</h3>
                      <code className="text-[10px] font-mono bg-muted px-1.5 py-0.5 rounded text-muted-foreground">
                        {p.key}
                      </code>
                      <Badge
                        variant="outline"
                        className={cn(
                          'text-[9px] uppercase font-bold',
                          p.status === 'ACTIVE'
                            ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                            : 'bg-muted text-muted-foreground'
                        )}
                      >
                        {p.status}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {p.location} • {p.dimensions}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedPlacementId(p.id)}
                      className="h-8 px-2.5 text-xs gap-1.5 cursor-pointer"
                    >
                      <Sliders className="h-3.5 w-3.5" />
                      Edit Cascade
                    </Button>
                    <Link href={`/admin/ads/placements/${p.id}`}>
                      <Button size="sm" variant="ghost" className="h-8 px-2 text-xs" title="Advanced settings">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Inline Cascade Stepper */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-border/60">
                  {tiers.length === 0 ? (
                    <span className="text-[11px] text-muted-foreground italic">
                      No ad units in cascade — placement collapsed on frontend.
                    </span>
                  ) : (
                    tiers.map((tier, idx) => {
                      const ready = hasRealSlot(tier);
                      return (
                        <React.Fragment key={tier.id}>
                          <div
                            className={cn(
                              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px]',
                              !tier.isActive
                                ? 'bg-muted/40 border-border text-muted-foreground line-through opacity-70'
                                : ready
                                ? 'bg-emerald-500/10 border-emerald-500/25 text-foreground'
                                : 'bg-amber-500/10 border-amber-500/25 text-foreground'
                            )}
                          >
                            <span className="font-mono text-[9px] font-bold px-1 rounded bg-background/80 border">
                              T{idx + 1}
                            </span>
                            <span className="font-medium truncate max-w-[160px]">{tier.name}</span>
                            <span className="text-[9px] text-muted-foreground">
                              {CONDITION_LABELS[tier.condition]}
                            </span>
                            {ready && tier.isActive && (
                              <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0" />
                            )}
                          </div>
                          {idx < tiers.length - 1 && (
                            <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
                          )}
                        </React.Fragment>
                      );
                    })
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Edit Cascade Modal */}
      <Dialog
        open={Boolean(selectedPlacement)}
        onOpenChange={(open) => !open && setSelectedPlacementId(null)}
      >
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Layers className="h-4 w-4 text-amber-500" />
              Waterfall Cascade — {selectedPlacement?.name}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Placement key: <code className="font-mono bg-muted px-1 rounded">{selectedPlacement?.key}</code>. Tiers are evaluated top-to-bottom until an active unit with a valid slot/creative fills.
            </DialogDescription>
          </DialogHeader>

          {selectedPlacement && (
            <div className="space-y-4 py-2">
              {/* Existing Tiers */}
              <div className="space-y-2">
                {(selectedPlacement.waterfall || []).length === 0 ? (
                  <div className="p-6 text-center rounded-xl border border-dashed text-xs text-muted-foreground">
                    No tiers assigned yet. Add an ad unit below to activate this placement.
                  </div>
                ) : (
                  (selectedPlacement.waterfall || []).map((tier, idx) => {
                    const ready = hasRealSlot(tier);
                    return (
                      <div
                        key={tier.id}
                        className={cn(
                          'flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl border',
                          tier.isActive ? 'bg-card' : 'bg-muted/30 opacity-70'
                        )}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="h-6 w-6 rounded-md bg-amber-500/15 text-amber-600 font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                            T{idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold truncate">{tier.name}</span>
                              {!ready && (
                                <Badge variant="outline" className="text-[9px] bg-amber-500/10 text-amber-600 border-amber-500/30">
                                  Needs Slot ID
                                </Badge>
                              )}
                            </div>
                            <div className="text-[10px] font-mono text-muted-foreground truncate">
                              {tier.provider} • {tier.adUnitId || 'inline'}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {idx > 0 && (
                            <Select
                              value={tier.condition}
                              onValueChange={(val) =>
                                handleChangeCondition(
                                  selectedPlacement,
                                  tier.id,
                                  val as WaterfallTier['condition']
                                )
                              }
                            >
                              <SelectTrigger className="h-7 text-[11px] w-[112px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="on_no_fill">On No-Fill</SelectItem>
                                <SelectItem value="on_timeout">On Timeout</SelectItem>
                                <SelectItem value="on_adblock">On AdBlock</SelectItem>
                              </SelectContent>
                            </Select>
                          )}

                          <Button
                            size="icon"
                            variant="ghost"
                            disabled={idx === 0}
                            onClick={() => handleMoveTier(selectedPlacement, idx, -1)}
                            className="h-7 w-7 cursor-pointer"
                            title="Move up"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            disabled={idx === (selectedPlacement.waterfall || []).length - 1}
                            onClick={() => handleMoveTier(selectedPlacement, idx, 1)}
                            className="h-7 w-7 cursor-pointer"
                            title="Move down"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleToggleTier(selectedPlacement, tier.id)}
                            className={cn(
                              'h-7 w-7 cursor-pointer',
                              tier.isActive ? 'text-emerald-600' : 'text-muted-foreground'
                            )}
                            title={tier.isActive ? 'Disable tier' : 'Enable tier'}
                          >
                            <Power className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleRemoveTier(selectedPlacement, tier.id)}
                            className="h-7 w-7 text-red-500 hover:text-red-600 cursor-pointer"
                            title="Remove tier"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Add Tier Bar */}
              <div className="p-3.5 rounded-xl border bg-muted/25 space-y-2.5">
                <Label className="text-xs font-semibold">Add Ad Unit to Cascade</Label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <Select value={addUnitId} onValueChange={setAddUnitId} className="flex-1">
                    <SelectTrigger className="h-9 text-xs bg-background w-full">
                      <SelectValue placeholder="Choose an ad unit..." />
                    </SelectTrigger>
                    <SelectContent>
                      {adUnits.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.name} {u.slotId ? `(${u.slotId})` : '(Needs Slot ID)'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={addCondition}
                    onValueChange={(v) => setAddCondition(v as WaterfallTier['condition'])}
                    className="sm:w-[130px]"
                  >
                    <SelectTrigger className="h-9 text-xs bg-background w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="on_no_fill">On No-Fill</SelectItem>
                      <SelectItem value="on_timeout">On Timeout</SelectItem>
                      <SelectItem value="on_adblock">On AdBlock</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button
                    size="sm"
                    disabled={!addUnitId}
                    onClick={handleAddTier}
                    className="h-9 gap-1.5 text-xs bg-amber-600 hover:bg-amber-700 text-white cursor-pointer shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Tier
                  </Button>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="flex items-center justify-between sm:justify-between w-full">
            {selectedPlacement && (
              <Link
                href={`/admin/ads/placements/${selectedPlacement.id}`}
                className="text-xs text-primary hover:underline font-medium"
              >
                Open Full Placement Settings &rarr;
              </Link>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedPlacementId(null)}
              className="text-xs cursor-pointer"
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
