'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  FileCode,
  Plus,
  Search,
  Eye,
  Edit3,
  Trash2,
  ExternalLink,
  Sparkles,
  Copy,
  Check,
  X,
  RotateCcw,
  Send,
  FileEdit,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { ModuleGuard } from '@/components/module-guard';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { cn } from '@/lib/utils';
import { normalizePublicSiteUrl, buildPublicEntryUrl } from '@/lib/site-url';

interface PageEntry {
  id: string;
  slug: string;
  title: string;
  status: string;
  locale: string;
  contentType: string;
  currentVersion?: number;
  publishedAt?: string;
  updatedAt: string;
  author?: { name: string } | null;
}

const STATUS_CONFIG: Record<string, { label: string; dot: string; className: string }> = {
  PUBLISHED: {
    label: 'Published',
    dot: 'bg-emerald-500',
    className: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
  },
  DRAFT: {
    label: 'Draft',
    dot: 'bg-amber-500',
    className: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25',
  },
  IN_REVIEW: {
    label: 'In Review',
    dot: 'bg-blue-500',
    className: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/25',
  },
  SCHEDULED: {
    label: 'Scheduled',
    dot: 'bg-violet-500',
    className: 'bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/25',
  },
  ARCHIVED: {
    label: 'Archived',
    dot: 'bg-slate-400',
    className: 'bg-muted text-muted-foreground border-border',
  },
  TRASH: {
    label: 'Trash',
    dot: 'bg-destructive',
    className: 'bg-destructive/10 text-destructive border-destructive/25',
  },
};

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] ?? {
    label: status,
    dot: 'bg-muted-foreground',
    className: 'bg-muted text-muted-foreground border-border',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap',
        cfg.className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', cfg.dot)} />
      <span>{cfg.label}</span>
    </span>
  );
}

function formatCompactDate(dateStr?: string | null): { date: string; full: string } {
  if (!dateStr) return { date: '—', full: '' };
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return { date: dateStr, full: dateStr };
    return {
      date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      full: d.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }),
    };
  } catch {
    return { date: dateStr, full: dateStr };
  }
}

export default function PagesManagementPage() {
  const router = useRouter();
  const [allPages, setAllPages] = useState<PageEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [banner, setBanner] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Create page modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [publicSiteUrl, setPublicSiteUrl] = useState<string>(() => normalizePublicSiteUrl());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/v1/settings')
      .then((r) => r.json())
      .then((res) => {
        if (res?.site?.domain) {
          setPublicSiteUrl(normalizePublicSiteUrl(res.site.domain));
        }
      })
      .catch(() => {});
  }, []);

  const handleCopyLink = (pageSlug: string, id: string) => {
    const url = buildPublicEntryUrl(publicSiteUrl, pageSlug, 'pages');
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const fetchPages = () => {
    setLoading(true);
    fetch('/api/v1/content?type=pages&limit=100', { cache: 'no-store' })
      .then((r) => r.json())
      .then((res) => {
        if (Array.isArray(res.data)) {
          setAllPages(res.data);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchPages();
  }, []);

  const statusCounts = useMemo(() => {
    const nonTrash = allPages.filter((p) => p.status !== 'TRASH');
    return {
      all: nonTrash.length,
      PUBLISHED: allPages.filter((p) => p.status === 'PUBLISHED').length,
      DRAFT: allPages.filter((p) => p.status === 'DRAFT').length,
      ARCHIVED: allPages.filter((p) => p.status === 'ARCHIVED').length,
      TRASH: allPages.filter((p) => p.status === 'TRASH').length,
    };
  }, [allPages]);

  const filteredPages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allPages.filter((p) => {
      if (statusFilter === '') {
        if (p.status === 'TRASH') return false;
      } else if (p.status !== statusFilter) {
        return false;
      }
      if (q) {
        return (
          p.title.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allPages, statusFilter, search]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    setSlug(
      val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
    );
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreating(true);

    try {
      const res = await fetch('/api/v1/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentTypeSlug: 'pages',
          title,
          slug,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to create page');
        setCreating(false);
        return;
      }

      setIsCreateOpen(false);
      setTitle('');
      setSlug('');
      const createdId = data.entry?.id || data.data?.id;
      if (createdId) {
        router.push(`/admin/content/pages/${createdId}`);
      } else {
        fetchPages();
      }
    } catch {
      setError('An unexpected error occurred');
      setCreating(false);
    }
  };

  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; id: string; title: string }>({
    open: false,
    id: '',
    title: '',
  });

  const handlePublish = async (id: string) => {
    await fetch(`/api/v1/content/${id}/publish`, { method: 'POST' });
    setBanner({ text: 'Page published live.', type: 'success' });
    setTimeout(() => setBanner(null), 3000);
    fetchPages();
  };

  const handleDelete = (id: string, pageTitle: string) => {
    setDeleteConfirm({ open: true, id, title: pageTitle });
  };

  const executeDelete = async () => {
    if (!deleteConfirm.id) return;
    await fetch(`/api/v1/content/${deleteConfirm.id}`, { method: 'DELETE' });
    setDeleteConfirm({ open: false, id: '', title: '' });
    setBanner({ text: `“${deleteConfirm.title}” moved to Trash.`, type: 'success' });
    setTimeout(() => setBanner(null), 3000);
    fetchPages();
  };

  const executeBulkAction = async (action: 'publish' | 'draft' | 'trash') => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    try {
      const res = await fetch('/api/v1/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bulkAction: action, ids }),
      });
      if (!res.ok) throw new Error('Bulk action failed');
      setSelectedIds(new Set());
      const label = action === 'publish' ? 'published' : action === 'draft' ? 'moved to Draft' : 'moved to Trash';
      setBanner({ text: `Successfully ${label} ${ids.length} page(s).`, type: 'success' });
      setTimeout(() => setBanner(null), 3500);
      fetchPages();
    } catch (err: any) {
      setBanner({ text: err?.message || 'Bulk action failed.', type: 'error' });
      setTimeout(() => setBanner(null), 3500);
    }
  };

  const isAllSelected =
    filteredPages.length > 0 && filteredPages.every((p) => selectedIds.has(p.id));

  const toggleSelectAll = (checked: boolean) => {
    if (checked) setSelectedIds(new Set(filteredPages.map((p) => p.id)));
    else setSelectedIds(new Set());
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const statusTabs = [
    { key: '', label: 'All', count: statusCounts.all, dot: 'bg-primary' },
    { key: 'PUBLISHED', label: 'Published', count: statusCounts.PUBLISHED, dot: 'bg-emerald-500' },
    { key: 'DRAFT', label: 'Drafts', count: statusCounts.DRAFT, dot: 'bg-amber-500' },
    { key: 'ARCHIVED', label: 'Archived', count: statusCounts.ARCHIVED, dot: 'bg-slate-400' },
  ];

  const hasActiveFilters = Boolean(statusFilter || search.trim());

  return (
    <ModuleGuard moduleId="content_core">
      <div className="admin-clean-ui space-y-5 max-w-[1440px] mx-auto">
        {/* Confirm Delete Modal */}
        <ConfirmModal
          open={deleteConfirm.open}
          onOpenChange={(open) => setDeleteConfirm((prev) => ({ ...prev, open }))}
          title="Move Page to Trash?"
          description={
            <span>
              Move <strong className="text-foreground">“{deleteConfirm.title}”</strong> to the Trash? You can restore it later if needed.
            </span>
          }
          confirmText="Move to Trash"
          variant="destructive"
          onConfirm={executeDelete}
        />

        {/* ── Page Header (Matches Articles Layout) ────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Pages</h1>
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground tabular-nums">
              {statusCounts.all}
            </span>
          </div>

          <Button
            onClick={() => setIsCreateOpen(true)}
            size="sm"
            className="h-9 px-4 text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs cursor-pointer gap-1.5 self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>New Page</span>
          </Button>
        </div>

        {/* ── Modern Status Pill Tabs ──────────────────────────────────────── */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
          {statusTabs.map((tab) => {
            const isActive = statusFilter === tab.key;
            return (
              <button
                key={tab.key || 'all'}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.key);
                  setSelectedIds(new Set());
                }}
                className={cn(
                  'inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap border shrink-0',
                  isActive
                    ? 'bg-card text-foreground border-border shadow-2xs font-semibold'
                    : 'bg-transparent border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/60'
                )}
              >
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full shrink-0 transition-opacity',
                    tab.dot,
                    isActive ? 'opacity-100' : 'opacity-45'
                  )}
                />
                <span>{tab.label}</span>
                <span
                  className={cn(
                    'px-1.5 py-0 rounded-full text-[11px] font-mono tabular-nums',
                    isActive
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'bg-muted/80 text-muted-foreground'
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Feedback Banner */}
        {banner && (
          <div
            role="status"
            className={cn(
              'flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-medium border animate-in fade-in',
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
              <span>{banner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="hover:opacity-75 cursor-pointer p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* ── Unified Pages Table Card ─────────────────────────────────────── */}
        <div className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
          {/* Card Top Bar: Contextual Bulk Actions OR Clean Search Bar */}
          {selectedIds.size > 0 ? (
            <div className="px-4 py-2.5 border-b border-primary/20 bg-primary/[0.06] flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center justify-center h-6 px-2.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold tabular-nums">
                  {selectedIds.size} selected
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIds(new Set())}
                  className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Clear
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => executeBulkAction('publish')}
                  className="h-8 px-3 text-xs font-medium gap-1.5 cursor-pointer bg-card hover:text-emerald-600"
                >
                  <Send className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Publish</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => executeBulkAction('draft')}
                  className="h-8 px-3 text-xs font-medium gap-1.5 cursor-pointer bg-card"
                >
                  <FileEdit className="h-3.5 w-3.5 text-amber-500" />
                  <span>Move to Draft</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => executeBulkAction('trash')}
                  className="h-8 px-3 text-xs font-medium gap-1.5 cursor-pointer bg-card text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Trash</span>
                </Button>
              </div>
            </div>
          ) : (
            <div className="px-4 py-3 border-b border-border/70 bg-muted/15 flex flex-wrap items-center justify-between gap-2.5">
              <div className="relative flex-1 min-w-[200px] max-w-[340px]">
                <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  type="search"
                  placeholder="Search pages by title or slug…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-9 pl-9 pr-8 text-xs bg-background border-border/80 rounded-lg"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {hasActiveFilters && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setSearch('');
                      setStatusFilter('');
                    }}
                    className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer gap-1"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </Button>
                )}
                <span className="tabular-nums hidden sm:inline">
                  {filteredPages.length} {filteredPages.length === 1 ? 'page' : 'pages'}
                </span>
              </div>
            </div>
          )}

          {/* Zero-Overflow Scannable Table */}
          <div className="overflow-x-auto thin-scrollbar">
            <table className="w-full text-left border-collapse lg:table-fixed">
              <thead className="border-b border-border/70 bg-muted/25 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground select-none">
                <tr>
                  <th scope="col" className="py-2.5 pl-4 pr-2 w-[42px]">
                    <div className="flex items-center justify-center">
                      <Checkbox
                        checked={isAllSelected}
                        onCheckedChange={(checked) => toggleSelectAll(Boolean(checked))}
                        aria-label="Select all pages"
                      />
                    </div>
                  </th>
                  <th scope="col" className="py-2.5 px-3">
                    Page
                  </th>
                  <th scope="col" className="py-2.5 px-3 w-[94px] hidden md:table-cell">
                    Locale
                  </th>
                  <th scope="col" className="py-2.5 px-3 w-[82px] hidden sm:table-cell">
                    Version
                  </th>
                  <th scope="col" className="py-2.5 px-3 w-[124px] hidden sm:table-cell whitespace-nowrap">
                    Updated
                  </th>
                  <th scope="col" className="py-2.5 pl-3 pr-4 w-[108px] text-right">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border/55">
                {loading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="py-3.5 pl-4 pr-2">
                        <div className="h-4 w-4 bg-muted rounded mx-auto" />
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="h-4 bg-muted rounded w-1/2 mb-1.5" />
                        <div className="h-3 bg-muted/60 rounded w-1/3" />
                      </td>
                      <td className="py-3.5 px-3 hidden md:table-cell">
                        <div className="h-4 bg-muted rounded w-12" />
                      </td>
                      <td className="py-3.5 px-3 hidden sm:table-cell">
                        <div className="h-4 bg-muted rounded w-8" />
                      </td>
                      <td className="py-3.5 px-3 hidden sm:table-cell">
                        <div className="h-4 bg-muted rounded w-20" />
                      </td>
                      <td className="py-3.5 pl-3 pr-4 text-right">
                        <div className="h-5 bg-muted rounded-full w-16 ml-auto" />
                      </td>
                    </tr>
                  ))
                ) : filteredPages.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center">
                      <div className="h-12 w-12 rounded-full bg-muted/60 flex items-center justify-center mx-auto mb-3">
                        <FileCode className="h-5 w-5 text-muted-foreground/50" />
                      </div>
                      <p className="text-sm font-semibold text-foreground">No pages found</p>
                      <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
                        {hasActiveFilters
                          ? 'No pages match your current filter criteria.'
                          : 'Create your first landing or institutional page to begin.'}
                      </p>
                      {hasActiveFilters ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSearch('');
                            setStatusFilter('');
                          }}
                          className="mt-4 h-8 text-xs gap-1.5 cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Reset Filters</span>
                        </Button>
                      ) : (
                        <Button
                          onClick={() => setIsCreateOpen(true)}
                          size="sm"
                          className="mt-4 h-8 text-xs gap-1.5 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>New Page</span>
                        </Button>
                      )}
                    </td>
                  </tr>
                ) : (
                  filteredPages.map((p) => {
                    const isPublished = p.status === 'PUBLISHED';
                    const isSelected = selectedIds.has(p.id);
                    const formatted = formatCompactDate(p.updatedAt || p.publishedAt);
                    const editHref = `/admin/content/${
                      p.contentType === 'page' ? 'pages' : p.contentType || 'pages'
                    }/${p.id}`;

                    return (
                      <tr
                        key={p.id}
                        className={cn(
                          'group transition-colors',
                          isSelected ? 'bg-primary/[0.06]' : 'hover:bg-muted/35'
                        )}
                      >
                        {/* Checkbox */}
                        <td className="py-3 pl-4 pr-2 align-middle">
                          <div className="flex items-center justify-center">
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => toggleSelectRow(p.id)}
                              aria-label={`Select ${p.title}`}
                            />
                          </div>
                        </td>

                        {/* Title + Clean Hover Action Swap */}
                        <td className="py-3 px-3 align-middle min-w-0">
                          <div className="min-w-0 space-y-1">
                            <Link
                              href={editHref}
                              className="font-semibold text-[13.5px] leading-snug text-foreground hover:text-primary transition-colors line-clamp-1 flex items-center gap-2"
                              title={p.title}
                            >
                              <FileCode className="h-3.5 w-3.5 text-primary/80 shrink-0" />
                              <span className="truncate">{p.title}</span>
                            </Link>

                            <div className="relative h-5 flex items-center min-w-0 pl-5">
                              <span className="text-[11.5px] text-muted-foreground/75 font-mono truncate block group-hover:opacity-0 group-focus-within:opacity-0 transition-opacity duration-150">
                                /{p.slug}
                              </span>

                              <div className="absolute inset-0 pl-5 flex items-center gap-1.5 text-[11.5px] opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 overflow-hidden">
                                <Link
                                  href={editHref}
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-primary/10 text-primary hover:bg-primary/20 font-medium shrink-0"
                                >
                                  <Edit3 className="h-3 w-3" />
                                  <span>Edit</span>
                                </Link>
                                <a
                                  href={`/api/v1/preview?id=${encodeURIComponent(p.id)}&slug=${encodeURIComponent(p.slug)}&type=pages`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-muted-foreground hover:text-primary hover:bg-muted font-medium shrink-0"
                                  title={isPublished ? 'View live page' : 'Preview unpublished page'}
                                >
                                  <Eye className="h-3 w-3" />
                                  <span>{isPublished ? 'View' : 'Preview'}</span>
                                  <ExternalLink className="h-2.5 w-2.5 opacity-70" />
                                </a>
                                <button
                                  type="button"
                                  onClick={() => handleCopyLink(p.slug, p.id)}
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted font-medium cursor-pointer shrink-0"
                                >
                                  {copiedId === p.id ? (
                                    <>
                                      <Check className="h-3 w-3 text-emerald-500" />
                                      <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3 w-3" />
                                      <span>Copy</span>
                                    </>
                                  )}
                                </button>
                                {!isPublished && (
                                  <button
                                    type="button"
                                    onClick={() => handlePublish(p.id)}
                                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 font-medium cursor-pointer shrink-0"
                                  >
                                    <Send className="h-3 w-3" />
                                    <span>Publish</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleDelete(p.id, p.title)}
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 font-medium cursor-pointer shrink-0"
                                >
                                  <Trash2 className="h-3 w-3" />
                                  <span>Trash</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Locale */}
                        <td className="py-3 px-3 align-middle hidden md:table-cell">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono text-muted-foreground bg-muted/60">
                            {p.locale || 'en-US'}
                          </span>
                        </td>

                        {/* Version */}
                        <td className="py-3 px-3 align-middle hidden sm:table-cell font-mono text-xs text-muted-foreground">
                          v{p.currentVersion || 1}
                        </td>

                        {/* Updated Date */}
                        <td
                          className="py-3 px-3 align-middle hidden sm:table-cell whitespace-nowrap"
                          title={formatted.full}
                        >
                          <div className="text-xs font-medium text-foreground/90 leading-tight">
                            {formatted.date}
                          </div>
                          <div className="text-[11px] text-muted-foreground mt-0.5 leading-tight">
                            {isPublished ? 'Published' : 'Modified'}
                          </div>
                        </td>

                        {/* Status */}
                        <td className="py-3 pl-3 pr-4 align-middle text-right">
                          <StatusBadge status={p.status} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Attached Table Footer */}
          <div className="px-4 py-3 border-t border-border/70 bg-muted/15 flex items-center justify-between text-xs text-muted-foreground">
            <span className="tabular-nums">
              Showing <strong className="font-semibold text-foreground">{filteredPages.length}</strong> of{' '}
              <strong className="font-semibold text-foreground">{statusCounts.all}</strong> pages
            </span>
            <span className="text-[11px] hidden sm:inline">
              Hover any row to edit, preview, or copy public link
            </span>
          </div>
        </div>

        {/* ── Create Page Modal ────────────────────────────────────────────── */}
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
            <Card className="w-full max-w-md shadow-2xl border rounded-2xl overflow-hidden">
              <CardHeader className="border-b pb-4">
                <CardTitle className="text-base flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span>Create New Page</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Add a new website page and open it directly in the Block Editor.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleCreateSubmit}>
                <CardContent className="space-y-4 pt-4">
                  {error && (
                    <div className="p-3 text-xs bg-destructive/10 border border-destructive/20 text-destructive rounded-lg">
                      {error}
                    </div>
                  )}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold block">Page Title</label>
                    <Input
                      required
                      placeholder="e.g. About Our Mission"
                      value={title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      className="h-9 text-xs"
                      autoFocus
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold block">URL Slug</label>
                    <Input
                      required
                      placeholder="e.g. about-our-mission"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      className="h-9 text-xs font-mono"
                    />
                    <div className="text-[11px] text-muted-foreground font-mono">
                      {publicSiteUrl}/{slug || 'page-slug'}
                    </div>
                  </div>
                </CardContent>
                <div className="flex items-center justify-end gap-2 border-t p-4 bg-muted/20">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsCreateOpen(false)}
                    disabled={creating}
                    className="h-8 text-xs cursor-pointer"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={creating}
                    className="h-8 px-4 text-xs font-semibold gap-1.5 cursor-pointer"
                  >
                    {creating ? 'Creating…' : 'Create & Open Editor'}
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}
      </div>
    </ModuleGuard>
  );
}
