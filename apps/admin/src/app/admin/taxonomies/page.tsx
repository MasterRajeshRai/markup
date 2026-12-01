'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Tags,
  Plus,
  FolderTree,
  Hash,
  Layers,
  Trash2,
  Search,
  Tag,
  X,
  Pencil,
  CornerDownRight,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { ModuleGuard } from '@/components/module-guard';
import { ConfirmModal } from '@/components/ui/confirm-modal';

interface Term {
  id: string;
  taxonomyId?: string;
  parentId?: string | null;
  parent?: { id: string; name: string; slug: string } | null;
  name: string;
  slug: string;
  description?: string | null;
  order?: number;
  _count?: { entries: number };
}

interface TaxonomyItem {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  isHierarchical: boolean;
  terms: Term[];
}

interface FlatTreeTerm {
  term: Term;
  depth: number;
}

const COLORS = [
  'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  'bg-violet-500/15 text-violet-600 dark:text-violet-400',
  'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  'bg-rose-500/15 text-rose-600 dark:text-rose-400',
  'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400',
];

const BAR_COLORS = [
  'bg-blue-500',
  'bg-violet-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-cyan-500',
];

const TAX_ICON_COLORS = [
  { bg: 'bg-blue-500/10', text: 'text-blue-500', dot: 'bg-blue-500' },
  { bg: 'bg-violet-500/10', text: 'text-violet-500', dot: 'bg-violet-500' },
  { bg: 'bg-emerald-500/10', text: 'text-emerald-500', dot: 'bg-emerald-500' },
  { bg: 'bg-amber-500/10', text: 'text-amber-500', dot: 'bg-amber-500' },
  { bg: 'bg-rose-500/10', text: 'text-rose-500', dot: 'bg-rose-500' },
];

function slugify(val: string): string {
  return val
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function buildTermTreeList(terms: Term[], isHierarchical: boolean): FlatTreeTerm[] {
  if (!isHierarchical) {
    return terms.map((term) => ({ term, depth: 0 }));
  }

  const byId = new Map(terms.map((t) => [t.id, t]));
  const childrenMap = new Map<string | null, Term[]>();

  for (const term of terms) {
    const parentKey = term.parentId && byId.has(term.parentId) ? term.parentId : null;
    const list = childrenMap.get(parentKey) || [];
    list.push(term);
    childrenMap.set(parentKey, list);
  }

  const result: FlatTreeTerm[] = [];
  const visited = new Set<string>();

  const walk = (parentId: string | null, depth: number) => {
    const kids = childrenMap.get(parentId) || [];
    for (const child of kids) {
      if (visited.has(child.id)) continue;
      visited.add(child.id);
      result.push({ term: child, depth });
      walk(child.id, Math.min(depth + 1, 5));
    }
  };

  walk(null, 0);

  // Append any remaining orphaned terms safely
  for (const term of terms) {
    if (!visited.has(term.id)) {
      result.push({ term, depth: 0 });
    }
  }

  return result;
}

export default function TaxonomiesPage() {
  const [taxonomies, setTaxonomies] = useState<TaxonomyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTaxId, setActiveTaxId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Add Term form state
  const [termName, setTermName] = useState('');
  const [termSlug, setTermSlug] = useState('');
  const [termDesc, setTermDesc] = useState('');
  const [termParentId, setTermParentId] = useState('');
  const [termSubmitting, setTermSubmitting] = useState(false);
  const [termSearch, setTermSearch] = useState('');

  // Create / Edit Taxonomy Modal state
  const [showTaxModal, setShowTaxModal] = useState(false);
  const [editingTax, setEditingTax] = useState<TaxonomyItem | null>(null);
  const [taxName, setTaxName] = useState('');
  const [taxSlug, setTaxSlug] = useState('');
  const [taxDesc, setTaxDesc] = useState('');
  const [isHierarchical, setIsHierarchical] = useState(true);
  const [taxSubmitting, setTaxSubmitting] = useState(false);

  // Edit Term Modal state
  const [editingTerm, setEditingTerm] = useState<Term | null>(null);
  const [editTermName, setEditTermName] = useState('');
  const [editTermSlug, setEditTermSlug] = useState('');
  const [editTermDesc, setEditTermDesc] = useState('');
  const [editTermParentId, setEditTermParentId] = useState('');
  const [editTermSubmitting, setEditTermSubmitting] = useState(false);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
    type: 'term' | 'taxonomy';
  } | null>(null);

  const showFeedback = (type: 'success' | 'error', message: string) => {
    setBanner({ type, message });
    setTimeout(() => {
      setBanner((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  };

  const load = useCallback(async (preferredTaxId?: string | null) => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/taxonomies', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to load taxonomies');
      }
      const data: TaxonomyItem[] = Array.isArray(json.data) ? json.data : [];
      setTaxonomies(data);
      setActiveTaxId((prev) => {
        const target = preferredTaxId ?? prev;
        if (target && data.some((t) => t.id === target)) return target;
        return data[0]?.id ?? null;
      });
    } catch (err: any) {
      showFeedback('error', err?.message || 'Could not load taxonomies from database');
      setTaxonomies([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreateTaxonomyModal = () => {
    setEditingTax(null);
    setTaxName('');
    setTaxSlug('');
    setTaxDesc('');
    setIsHierarchical(true);
    setShowTaxModal(true);
  };

  const openEditTaxonomyModal = (tax: TaxonomyItem) => {
    setEditingTax(tax);
    setTaxName(tax.name);
    setTaxSlug(tax.slug);
    setTaxDesc(tax.description || '');
    setIsHierarchical(tax.isHierarchical);
    setShowTaxModal(true);
  };

  const handleSaveTaxonomy = async (e: React.FormEvent) => {
    e.preventDefault();
    setTaxSubmitting(true);
    try {
      const isEdit = Boolean(editingTax);
      const res = await fetch('/api/v1/taxonomies', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isEdit
            ? {
                type: 'taxonomy',
                taxonomyId: editingTax!.id,
                name: taxName,
                slug: taxSlug,
                description: taxDesc,
                hierarchical: isHierarchical,
              }
            : {
                type: 'taxonomy',
                name: taxName,
                slug: taxSlug,
                description: taxDesc,
                hierarchical: isHierarchical,
              }
        ),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || `Failed to ${isEdit ? 'update' : 'create'} taxonomy`);
      }

      setShowTaxModal(false);
      showFeedback('success', isEdit ? `Updated taxonomy "${taxName}".` : `Created taxonomy "${taxName}".`);
      await load(json.taxonomy?.id || editingTax?.id);
    } catch (err: any) {
      showFeedback('error', err?.message || 'Failed to save taxonomy');
    } finally {
      setTaxSubmitting(false);
    }
  };

  const handleCreateTerm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTaxId) return;
    setTermSubmitting(true);
    try {
      const res = await fetch('/api/v1/taxonomies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'term',
          taxonomyId: activeTaxId,
          name: termName,
          slug: termSlug,
          description: termDesc,
          parentId: termParentId || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to create term');
      }
      setTermName('');
      setTermSlug('');
      setTermDesc('');
      setTermParentId('');
      showFeedback('success', `Added term "${json.term?.name || termName}".`);
      await load(activeTaxId);
    } catch (err: any) {
      showFeedback('error', err?.message || 'Failed to create term');
    } finally {
      setTermSubmitting(false);
    }
  };

  const openEditTermModal = (term: Term) => {
    setEditingTerm(term);
    setEditTermName(term.name);
    setEditTermSlug(term.slug);
    setEditTermDesc(term.description || '');
    setEditTermParentId(term.parentId || '');
  };

  const handleUpdateTerm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTerm) return;
    setEditTermSubmitting(true);
    try {
      const res = await fetch('/api/v1/taxonomies', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'term',
          termId: editingTerm.id,
          name: editTermName,
          slug: editTermSlug,
          description: editTermDesc,
          parentId: editTermParentId || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to update term');
      }
      setEditingTerm(null);
      showFeedback('success', `Updated term "${editTermName}".`);
      await load(activeTaxId);
    } catch (err: any) {
      showFeedback('error', err?.message || 'Failed to update term');
    } finally {
      setEditTermSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const query =
        deleteTarget.type === 'term'
          ? `termId=${encodeURIComponent(deleteTarget.id)}&type=term`
          : `taxonomyId=${encodeURIComponent(deleteTarget.id)}&type=taxonomy`;

      const res = await fetch(`/api/v1/taxonomies?${query}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Delete failed');
      }
      const deletedType = deleteTarget.type;
      const deletedName = deleteTarget.name;
      setDeleteTarget(null);
      showFeedback(
        'success',
        deletedType === 'taxonomy'
          ? `Deleted taxonomy "${deletedName}".`
          : `Deleted term "${deletedName}".`
      );
      await load(deletedType === 'taxonomy' ? null : activeTaxId);
    } catch (err: any) {
      setDeleteTarget(null);
      showFeedback('error', err?.message || 'Failed to delete item');
    }
  };

  const activeTax = taxonomies.find((t) => t.id === activeTaxId) || null;

  const treeTerms = useMemo(() => {
    if (!activeTax) return [];
    const ordered = buildTermTreeList(activeTax.terms || [], activeTax.isHierarchical);
    if (!termSearch.trim()) return ordered;
    const q = termSearch.toLowerCase();
    return ordered.filter(
      ({ term }) =>
        term.name.toLowerCase().includes(q) ||
        term.slug.toLowerCase().includes(q) ||
        (term.description || '').toLowerCase().includes(q)
    );
  }, [activeTax, termSearch]);

  const maxEntries = Math.max(...(activeTax?.terms ?? []).map((t) => t._count?.entries ?? 0), 1);
  const totalEntries = (activeTax?.terms ?? []).reduce((s, t) => s + (t._count?.entries ?? 0), 0);
  const taxIdx = (id: string) => Math.max(0, taxonomies.findIndex((t) => t.id === id));

  return (
    <ModuleGuard moduleId="taxonomies">
      <div className="h-full flex flex-col gap-4">
        {/* Top bar */}
        <div className="flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">Taxonomies</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Organize content with hierarchical categories, flat tags, and custom classifications.
            </p>
          </div>
          <Button size="sm" className="gap-1.5 text-xs cursor-pointer" onClick={openCreateTaxonomyModal}>
            <Plus className="h-3.5 w-3.5" /> New Taxonomy
          </Button>
        </div>

        {/* Feedback Banner */}
        {banner && (
          <div
            className={cn(
              'flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-medium shrink-0',
              banner.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400'
                : 'bg-destructive/10 border-destructive/25 text-destructive'
            )}
          >
            <div className="flex items-center gap-2">
              {banner.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{banner.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Body: 3-column layout */}
        <div className="flex gap-4 flex-1 min-h-0">
          {/* Col 1: Taxonomy list */}
          <div className="w-56 shrink-0 flex flex-col gap-1">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50 px-2 mb-1">
              All ({taxonomies.length})
            </p>
            {loading ? (
              [1, 2, 3].map((i) => <div key={i} className="h-14 rounded-lg bg-muted/40 animate-pulse" />)
            ) : taxonomies.length === 0 ? (
              <div className="text-xs text-muted-foreground p-3 border border-dashed rounded-xl text-center">
                No taxonomies found. Create one above.
              </div>
            ) : (
              taxonomies.map((tax, i) => {
                const c = TAX_ICON_COLORS[i % TAX_ICON_COLORS.length];
                const active = tax.id === activeTaxId;
                return (
                  <button
                    key={tax.id}
                    type="button"
                    onClick={() => {
                      setActiveTaxId(tax.id);
                      setTermSearch('');
                      setTermParentId('');
                    }}
                    className={cn(
                      'w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all cursor-pointer',
                      active
                        ? 'bg-card border-primary/25 shadow-sm'
                        : 'bg-card/50 border-transparent hover:bg-card hover:border-border'
                    )}
                  >
                    <div className={cn('h-8 w-8 rounded-lg flex items-center justify-center shrink-0', c.bg)}>
                      {tax.isHierarchical ? (
                        <FolderTree className={cn('h-3.5 w-3.5', c.text)} />
                      ) : (
                        <Hash className={cn('h-3.5 w-3.5', c.text)} />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold text-foreground truncate">{tax.name}</span>
                        <span
                          className={cn(
                            'text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0',
                            active ? `${c.bg} ${c.text}` : 'bg-muted text-muted-foreground'
                          )}
                        >
                          {tax.terms?.length ?? 0}
                        </span>
                      </div>
                      <span className="text-[10px] text-muted-foreground">
                        {tax.isHierarchical ? 'Hierarchical' : 'Flat tags'}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Col 2: Terms panel */}
          {activeTax ? (
            <div className="flex-1 min-w-0 flex flex-col gap-3">
              {/* Panel header */}
              <div className="bg-card border rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={cn(
                      'h-8 w-8 rounded-lg flex items-center justify-center shrink-0',
                      TAX_ICON_COLORS[taxIdx(activeTax.id) % TAX_ICON_COLORS.length].bg
                    )}
                  >
                    {activeTax.isHierarchical ? (
                      <FolderTree
                        className={cn(
                          'h-3.5 w-3.5',
                          TAX_ICON_COLORS[taxIdx(activeTax.id) % TAX_ICON_COLORS.length].text
                        )}
                      />
                    ) : (
                      <Hash
                        className={cn(
                          'h-3.5 w-3.5',
                          TAX_ICON_COLORS[taxIdx(activeTax.id) % TAX_ICON_COLORS.length].text
                        )}
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-bold text-foreground leading-tight truncate">
                        {activeTax.name}
                      </h2>
                      <Badge variant="secondary" className="text-[10px] shrink-0">
                        {activeTax.isHierarchical ? 'Hierarchical' : 'Flat Tags'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                      <code className="text-[10px] text-muted-foreground font-mono">{activeTax.slug}</code>
                      <span className="text-muted-foreground/30">·</span>
                      <span className="text-[10px] text-muted-foreground">{activeTax.terms.length} terms</span>
                      <span className="text-muted-foreground/30">·</span>
                      <span className="text-[10px] text-muted-foreground">{totalEntries} entries</span>
                      {activeTax.description && (
                        <>
                          <span className="text-muted-foreground/30">·</span>
                          <span className="text-[10px] text-muted-foreground truncate max-w-xs">
                            {activeTax.description}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                    <Input
                      value={termSearch}
                      onChange={(e) => setTermSearch(e.target.value)}
                      placeholder="Filter terms…"
                      className="pl-8 h-8 text-xs w-40"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openEditTaxonomyModal(activeTax)}
                    className="h-8 w-8 text-muted-foreground hover:text-foreground cursor-pointer"
                    title="Edit Taxonomy"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                      setDeleteTarget({ id: activeTax.id, name: activeTax.name, type: 'taxonomy' })
                    }
                    className="h-8 w-8 text-muted-foreground hover:text-destructive cursor-pointer"
                    title="Delete Taxonomy"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Add term form */}
              <form
                onSubmit={handleCreateTerm}
                className="bg-card border rounded-xl px-4 py-3 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end shrink-0"
              >
                <div className={cn(activeTax.isHierarchical ? 'md:col-span-3' : 'md:col-span-4')}>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                    Term Name
                  </label>
                  <Input
                    required
                    placeholder={activeTax.isHierarchical ? 'e.g. Cinema' : 'e.g. breaking-news'}
                    value={termName}
                    onChange={(e) => {
                      setTermName(e.target.value);
                      setTermSlug(slugify(e.target.value));
                    }}
                    className="h-8 text-xs mt-1"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                    Slug
                  </label>
                  <Input
                    required
                    placeholder="cinema"
                    value={termSlug}
                    onChange={(e) => setTermSlug(e.target.value)}
                    className="h-8 text-xs font-mono mt-1"
                  />
                </div>
                <div className={cn(activeTax.isHierarchical ? 'md:col-span-3' : 'md:col-span-4')}>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                    Description
                  </label>
                  <Input
                    placeholder="Optional description"
                    value={termDesc}
                    onChange={(e) => setTermDesc(e.target.value)}
                    className="h-8 text-xs mt-1"
                  />
                </div>
                {activeTax.isHierarchical && (
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                      Parent Term
                    </label>
                    <select
                      value={termParentId}
                      onChange={(e) => setTermParentId(e.target.value)}
                      className="mt-1 h-8 w-full rounded-md border border-input bg-background px-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="">None (Top-level)</option>
                      {activeTax.terms.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="md:col-span-2 flex justify-end">
                  <Button
                    type="submit"
                    size="sm"
                    disabled={termSubmitting}
                    className="h-8 text-xs gap-1 w-full cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> {termSubmitting ? 'Adding...' : 'Add Term'}
                  </Button>
                </div>
              </form>

              {/* Terms list */}
              <div className="bg-card border rounded-xl overflow-hidden flex-1">
                {treeTerms.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                    {activeTax.isHierarchical ? (
                      <FolderTree className="h-10 w-10 text-muted-foreground/20 mb-3" />
                    ) : (
                      <Hash className="h-10 w-10 text-muted-foreground/20 mb-3" />
                    )}
                    <p className="text-sm font-semibold text-muted-foreground">
                      {termSearch ? 'No terms match' : 'No terms yet'}
                    </p>
                    <p className="text-xs text-muted-foreground/60 mt-1">
                      {termSearch
                        ? `Nothing matched "${termSearch}"`
                        : 'Add your first term using the form above'}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-[1fr_100px_140px_68px] gap-2 px-4 py-2 border-b bg-muted/30 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                      <span>Term</span>
                      <span>Entries</span>
                      <span>Usage</span>
                      <span className="text-right">Actions</span>
                    </div>

                    {treeTerms.map(({ term, depth }, i) => {
                      const count = term._count?.entries ?? 0;
                      const pct = Math.round((count / maxEntries) * 100);
                      const color = COLORS[i % COLORS.length];
                      const barColor = BAR_COLORS[i % BAR_COLORS.length];

                      return (
                        <div
                          key={term.id}
                          className="group grid grid-cols-[1fr_100px_140px_68px] gap-2 items-center px-4 py-3 border-b last:border-0 hover:bg-muted/20 transition-colors"
                        >
                          <div
                            className="flex items-center gap-2.5 min-w-0"
                            style={{ paddingLeft: `${depth * 20}px` }}
                          >
                            {depth > 0 && (
                              <CornerDownRight className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
                            )}
                            <span
                              className={cn(
                                'inline-flex items-center justify-center h-6 w-6 rounded-md text-[10px] font-bold shrink-0',
                                color
                              )}
                            >
                              {term.name.charAt(0).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm font-medium text-foreground leading-tight truncate">
                                  {term.name}
                                </span>
                                {term.parent && (
                                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-muted text-muted-foreground shrink-0">
                                    in {term.parent.name}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                <code className="text-[10px] text-muted-foreground font-mono">
                                  {term.slug}
                                </code>
                                {term.description && (
                                  <span className="text-[10px] text-muted-foreground/70 truncate">
                                    — {term.description}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="text-xs font-semibold text-foreground">
                            {count}{' '}
                            <span className="font-normal text-muted-foreground text-[10px]">
                              {count === 1 ? 'entry' : 'entries'}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div
                                className={cn('h-full rounded-full transition-all', barColor)}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-muted-foreground w-7 text-right shrink-0">
                              {pct}%
                            </span>
                          </div>

                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => openEditTermModal(term)}
                              className="h-7 w-7 rounded-md flex items-center justify-center text-muted-foreground/60 hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                              title="Edit Term"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({ id: term.id, name: term.name, type: 'term' })
                              }
                              className="h-7 w-7 rounded-md flex items-center justify-center text-muted-foreground/60 hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                              title="Delete Term"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center border rounded-xl border-dashed bg-card/50">
              <div className="text-center">
                <Tags className="h-10 w-10 text-muted-foreground/20 mx-auto mb-3" />
                <p className="text-sm font-semibold text-muted-foreground">Select a taxonomy</p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  Choose one from the left panel or create a new taxonomy
                </p>
              </div>
            </div>
          )}

          {/* Col 3: Overview */}
          <div className="w-52 shrink-0 hidden xl:flex flex-col gap-3">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50 px-2">
              Overview
            </p>

            {activeTax && (
              <>
                {[
                  {
                    label: 'Terms',
                    value: activeTax.terms.length,
                    icon: Tag,
                    color: 'text-blue-500',
                    bg: 'bg-blue-500/10',
                  },
                  {
                    label: 'Linked Entries',
                    value: totalEntries,
                    icon: Layers,
                    color: 'text-emerald-500',
                    bg: 'bg-emerald-500/10',
                  },
                ].map(({ label, value, icon: Icon, color, bg }) => (
                  <div key={label} className="bg-card border rounded-xl p-4 flex items-center gap-3">
                    <div className={cn('h-9 w-9 rounded-lg flex items-center justify-center shrink-0', bg)}>
                      <Icon className={cn('h-4 w-4', color)} />
                    </div>
                    <div>
                      <div className="text-[10px] text-muted-foreground">{label}</div>
                      <div className="text-xl font-bold text-foreground leading-tight">{value}</div>
                    </div>
                  </div>
                ))}
              </>
            )}

            <div className="bg-card border rounded-xl p-4 space-y-3 mt-1">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50">
                Type Guide
              </p>
              {[
                {
                  icon: FolderTree,
                  color: 'text-blue-500',
                  bg: 'bg-blue-500/10',
                  label: 'Hierarchical',
                  desc: 'Parent → child nesting',
                },
                {
                  icon: Hash,
                  color: 'text-violet-500',
                  bg: 'bg-violet-500/10',
                  label: 'Flat Tags',
                  desc: 'Simple keyword labels',
                },
              ].map(({ icon: Icon, color, bg, label, desc }) => (
                <div key={label} className="flex items-start gap-2.5">
                  <div className={cn('h-7 w-7 rounded-md flex items-center justify-center shrink-0 mt-0.5', bg)}>
                    <Icon className={cn('h-3.5 w-3.5', color)} />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-foreground">{label}</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">{desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {taxonomies.length > 0 && (
              <div className="bg-card border rounded-xl p-4 space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50 mb-2">
                  All Taxonomies
                </p>
                {taxonomies.map((tax, i) => {
                  const c = TAX_ICON_COLORS[i % TAX_ICON_COLORS.length];
                  return (
                    <div key={tax.id} className="flex items-center gap-2">
                      <span className={cn('h-2 w-2 rounded-full shrink-0', c.dot)} />
                      <span className="text-xs text-foreground flex-1 truncate">{tax.name}</span>
                      <span className="text-[10px] text-muted-foreground">{tax.terms.length}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Create / Edit Taxonomy Modal */}
        {showTaxModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-card border rounded-2xl shadow-2xl w-full max-w-md">
              <div className="flex items-center justify-between px-5 py-4 border-b">
                <div>
                  <h2 className="text-sm font-bold text-foreground">
                    {editingTax ? 'Edit Taxonomy' : 'New Taxonomy'}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {editingTax
                      ? 'Update taxonomy settings and hierarchy mode'
                      : 'Define a classification system'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTaxModal(false)}
                  className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted/50 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={handleSaveTaxonomy}>
                <div className="p-5 space-y-4">
                  <div>
                    <label className="text-xs font-semibold">Name</label>
                    <Input
                      required
                      value={taxName}
                      onChange={(e) => {
                        setTaxName(e.target.value);
                        if (!editingTax) setTaxSlug(slugify(e.target.value));
                      }}
                      placeholder="e.g. Regions"
                      className="h-8 text-xs mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">API Slug</label>
                    <Input
                      required
                      value={taxSlug}
                      onChange={(e) => setTaxSlug(e.target.value)}
                      placeholder="regions"
                      className="h-8 text-xs font-mono mt-1"
                    />
                    <p className="text-[10px] text-muted-foreground mt-1">
                      Used in API endpoints and content queries
                    </p>
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Description</label>
                    <Input
                      value={taxDesc}
                      onChange={(e) => setTaxDesc(e.target.value)}
                      placeholder="Optional editorial description"
                      className="h-8 text-xs mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Type</label>
                    <div className="grid grid-cols-2 gap-2 mt-1.5">
                      {[
                        { label: 'Hierarchical', sub: 'Nested categories', icon: FolderTree, val: true },
                        { label: 'Flat Tags', sub: 'Simple labels', icon: Hash, val: false },
                      ].map((opt) => (
                        <button
                          key={String(opt.val)}
                          type="button"
                          onClick={() => setIsHierarchical(opt.val)}
                          className={cn(
                            'flex items-center gap-2 p-3 rounded-xl border text-left transition-all cursor-pointer',
                            isHierarchical === opt.val
                              ? 'border-primary bg-primary/5'
                              : 'border-border hover:bg-muted/40'
                          )}
                        >
                          <opt.icon
                            className={cn(
                              'h-4 w-4 shrink-0',
                              isHierarchical === opt.val ? 'text-primary' : 'text-muted-foreground'
                            )}
                          />
                          <div>
                            <div className="text-xs font-semibold">{opt.label}</div>
                            <div className="text-[10px] text-muted-foreground">{opt.sub}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 px-5 py-4 border-t bg-muted/20 rounded-b-2xl">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-xs cursor-pointer"
                    onClick={() => setShowTaxModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={taxSubmitting} className="text-xs gap-1 cursor-pointer">
                    {taxSubmitting ? 'Saving...' : editingTax ? 'Save Changes' : 'Create'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Term Modal */}
        {editingTerm && activeTax && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-card border rounded-2xl shadow-2xl w-full max-w-md">
              <div className="flex items-center justify-between px-5 py-4 border-b">
                <div>
                  <h2 className="text-sm font-bold text-foreground">Edit Term</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Update term details in {activeTax.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingTerm(null)}
                  className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted/50 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={handleUpdateTerm}>
                <div className="p-5 space-y-4">
                  <div>
                    <label className="text-xs font-semibold">Term Name</label>
                    <Input
                      required
                      value={editTermName}
                      onChange={(e) => setEditTermName(e.target.value)}
                      className="h-8 text-xs mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Slug</label>
                    <Input
                      required
                      value={editTermSlug}
                      onChange={(e) => setEditTermSlug(e.target.value)}
                      className="h-8 text-xs font-mono mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Description</label>
                    <Input
                      value={editTermDesc}
                      onChange={(e) => setEditTermDesc(e.target.value)}
                      placeholder="Optional description"
                      className="h-8 text-xs mt-1"
                    />
                  </div>
                  {activeTax.isHierarchical && (
                    <div>
                      <label className="text-xs font-semibold">Parent Term</label>
                      <select
                        value={editTermParentId}
                        onChange={(e) => setEditTermParentId(e.target.value)}
                        className="mt-1 h-8 w-full rounded-md border border-input bg-background px-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value="">None (Top-level)</option>
                        {activeTax.terms
                          .filter((t) => t.id !== editingTerm.id)
                          .map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                      </select>
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-2 px-5 py-4 border-t bg-muted/20 rounded-b-2xl">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-xs cursor-pointer"
                    onClick={() => setEditingTerm(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={editTermSubmitting}
                    className="text-xs cursor-pointer"
                  >
                    {editTermSubmitting ? 'Saving...' : 'Save Term'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        <ConfirmModal
          open={!!deleteTarget}
          onOpenChange={(open) => !open && setDeleteTarget(null)}
          title={deleteTarget?.type === 'taxonomy' ? 'Delete Taxonomy' : 'Delete Term'}
          description={
            deleteTarget?.type === 'taxonomy'
              ? `Are you sure you want to delete "${deleteTarget?.name}" and all associated terms? This action cannot be undone.`
              : `Are you sure you want to delete the term "${deleteTarget?.name}"?`
          }
          confirmText="Delete"
          variant="destructive"
          onConfirm={handleConfirmDelete}
        />
      </div>
    </ModuleGuard>
  );
}
