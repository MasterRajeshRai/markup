'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { CalendarPicker } from '@/components/ui/calendar-picker';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { cn } from '@/lib/utils';
import { normalizePublicSiteUrl, buildPublicEntryUrl } from '@/lib/site-url';
import {
  FileText,
  Plus,
  Search,
  Edit3,
  Trash2,
  CheckCircle2,
  X,
  ExternalLink,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  RotateCcw,
  Lock,
  AlertCircle,
  Send,
  FileEdit,
  Eye,
  SlidersHorizontal,
} from 'lucide-react';
import { useAuth } from '@/components/auth-context';

interface TaxonomyItem {
  id: string;
  name: string;
  slug: string;
}

interface EntryItem {
  id: string;
  slug: string;
  title: string;
  status: string;
  locale: string;
  contentType: string;
  currentVersion?: number;
  publishedAt?: string | null;
  createdAt?: string;
  updatedAt: string;
  author?: { id?: string; name: string; email?: string; avatarUrl?: string | null } | null;
  taxonomies?: TaxonomyItem[];
}

interface ContentTypeSummary {
  id: string;
  name: string;
  slug: string;
}

interface StatusCounts {
  all: number;
  PUBLISHED: number;
  DRAFT: number;
  IN_REVIEW: number;
  SCHEDULED: number;
  ARCHIVED: number;
  TRASH: number;
}

interface AvailableMonth {
  value: string;
  label: string;
  count: number;
}

interface AvailableCategory {
  slug: string;
  name: string;
  count: number;
}

interface AvailableAuthor {
  id: string;
  name: string;
  count: number;
}

interface MetaData {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  statusCounts: StatusCounts;
  availableMonths: AvailableMonth[];
  availableCategories: AvailableCategory[];
  availableAuthors: AvailableAuthor[];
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
  APPROVED: {
    label: 'Approved',
    dot: 'bg-indigo-500',
    className: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/25',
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
    const date = d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const full = d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
    return { date, full };
  } catch {
    return { date: dateStr, full: dateStr };
  }
}

function getInitials(name?: string): string {
  return (
    (name || 'TM')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase() || 'TM'
  );
}

function ContentListPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, canViewAllContent, isLoading: authLoading } = useAuth();

  // Navigation & Model State
  const [contentType, setContentType] = useState<string>(() => searchParams?.get('type') || 'articles');
  const [contentTypes, setContentTypes] = useState<ContentTypeSummary[]>([
    { id: 'articles', name: 'Articles (Posts)', slug: 'articles' },
    { id: 'pages', name: 'Pages', slug: 'pages' },
    { id: 'products', name: 'Products', slug: 'products' },
    { id: 'faqs', name: 'FAQs', slug: 'faqs' },
  ]);

  // Filter States
  const [selectedStatus, setSelectedStatus] = useState<string>(() => searchParams?.get('status') || '');
  const [selectedMonth, setSelectedMonth] = useState<string>(() => searchParams?.get('month') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(() => searchParams?.get('category') || '');
  const [selectedAuthor, setSelectedAuthor] = useState<string>(() => searchParams?.get('author') || '');
  const [searchQuery, setSearchQuery] = useState<string>(() => searchParams?.get('q') || '');
  const [searchInputValue, setSearchInputValue] = useState<string>(() => searchParams?.get('q') || '');
  const [currentPage, setCurrentPage] = useState<number>(() => {
    const p = parseInt(searchParams?.get('page') || '1', 10);
    return isNaN(p) || p < 1 ? 1 : p;
  });
  const [perPage, setPerPage] = useState<number>(() => {
    const lim = parseInt(searchParams?.get('limit') || '20', 10);
    return [20, 50, 100].includes(lim) ? lim : 20;
  });
  const [scopeFilter] = useState<'all' | 'mine'>('all');

  // Data & Metadata State
  const [entries, setEntries] = useState<EntryItem[]>([]);
  const [meta, setMeta] = useState<MetaData>({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
    statusCounts: { all: 0, PUBLISHED: 0, DRAFT: 0, IN_REVIEW: 0, SCHEDULED: 0, ARCHIVED: 0, TRASH: 0 },
    availableMonths: [],
    availableCategories: [],
    availableAuthors: [],
  });
  const [loading, setLoading] = useState(true);

  // Bulk Action State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkMessage, setBulkMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Quick Edit State
  const [quickEditId, setQuickEditId] = useState<string | null>(null);
  const [quickEditForm, setQuickEditForm] = useState<{
    title: string;
    slug: string;
    status: string;
    categorySlug: string;
    authorId: string;
    publishedAt: string;
  }>({
    title: '',
    slug: '',
    status: 'PUBLISHED',
    categorySlug: '',
    authorId: '',
    publishedAt: '',
  });
  const [quickEditSaving, setQuickEditSaving] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [publicSiteUrl, setPublicSiteUrl] = useState<string>(() => normalizePublicSiteUrl());

  // Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    title: string;
    description: React.ReactNode;
    confirmText?: string;
    cancelText?: string;
    variant?: 'destructive' | 'default' | 'info';
    hideCancel?: boolean;
    onConfirm?: () => void | Promise<void>;
  }>({
    open: false,
    title: '',
    description: '',
  });

  const isTrashView = selectedStatus === 'TRASH';

  // Fetch available content types & public website domain
  useEffect(() => {
    fetch('/api/v1/content-types')
      .then((r) => r.json())
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setContentTypes(res.data);
        }
      })
      .catch(() => {});

    fetch('/api/v1/settings')
      .then((r) => r.json())
      .then((res) => {
        if (res?.site?.domain) {
          setPublicSiteUrl(normalizePublicSiteUrl(res.site.domain));
        }
      })
      .catch(() => {});
  }, []);

  // Update browser URL query params without reloading
  const syncUrlParams = useCallback((newParams: Record<string, string | number | null | undefined>) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    Object.entries(newParams).forEach(([k, v]) => {
      if (v === null || v === undefined || v === '') {
        url.searchParams.delete(k);
      } else {
        url.searchParams.set(k, String(v));
      }
    });
    window.history.replaceState({}, '', url.toString());
  }, []);

  // Load Content Entries
  const fetchEntries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (contentType) params.set('type', contentType);
      if (selectedStatus) params.set('status', selectedStatus);
      if (selectedMonth) params.set('month', selectedMonth);
      if (selectedCategory) params.set('category', selectedCategory);
      if (selectedAuthor) params.set('author', selectedAuthor);
      if (searchQuery) params.set('q', searchQuery);
      if (scopeFilter === 'mine') params.set('author', 'me');
      params.set('page', String(currentPage));
      params.set('limit', String(perPage));

      const res = await fetch(`/api/v1/content?${params.toString()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to fetch entries');
      const data = await res.json();

      setEntries(data.data || []);
      if (data.meta) {
        setMeta({
          total: data.meta.total ?? (data.data?.length || 0),
          page: data.meta.page ?? currentPage,
          limit: data.meta.limit ?? perPage,
          totalPages: data.meta.totalPages ?? 1,
          hasNextPage: !!data.meta.hasNextPage,
          hasPrevPage: !!data.meta.hasPrevPage,
          statusCounts: data.meta.statusCounts || {
            all: data.meta.total || 0,
            PUBLISHED: data.meta.total || 0,
            DRAFT: 0,
            IN_REVIEW: 0,
            SCHEDULED: 0,
            ARCHIVED: 0,
            TRASH: 0,
          },
          availableMonths: data.meta.availableMonths || [],
          availableCategories: data.meta.availableCategories || [],
          availableAuthors: data.meta.availableAuthors || [],
        });
      }
    } catch (err) {
      console.error('Error fetching entries:', err);
    } finally {
      setLoading(false);
    }
  }, [
    contentType,
    selectedStatus,
    selectedMonth,
    selectedCategory,
    selectedAuthor,
    searchQuery,
    currentPage,
    perPage,
    scopeFilter,
    canViewAllContent,
    authLoading,
    user,
  ]);

  useEffect(() => {
    fetchEntries();
    syncUrlParams({
      type: contentType,
      status: selectedStatus || null,
      month: selectedMonth || null,
      category: selectedCategory || null,
      author: selectedAuthor || null,
      q: searchQuery || null,
      page: currentPage > 1 ? currentPage : null,
      limit: perPage !== 20 ? perPage : null,
    });
  }, [
    fetchEntries,
    syncUrlParams,
    contentType,
    selectedStatus,
    selectedMonth,
    selectedCategory,
    selectedAuthor,
    searchQuery,
    currentPage,
    perPage,
  ]);

  // Search handlers
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    setSearchQuery(searchInputValue.trim());
  };

  const handleClearSearch = () => {
    setSearchInputValue('');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSelectedStatus('');
    setSelectedMonth('');
    setSelectedCategory('');
    setSelectedAuthor('');
    setSearchInputValue('');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const hasActiveFilters = Boolean(
    selectedStatus || selectedMonth || selectedCategory || selectedAuthor || searchQuery
  );

  // Selection handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(entries.map((e) => e.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleToggleSelectRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Contextual Bulk Action Execution
  const triggerBulkAction = (action: string) => {
    if (selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);

    if (action === 'trash') {
      setConfirmModal({
        open: true,
        title: 'Move Selected Posts to Trash?',
        description: `Move ${ids.length} selected post(s) to Trash? You can restore them from the Trash tab at any time.`,
        confirmText: 'Move to Trash',
        variant: 'destructive',
        onConfirm: () => executeBulkAction(action, ids),
      });
    } else if (action === 'delete' || action === 'delete_permanently') {
      setConfirmModal({
        open: true,
        title: 'Permanently Delete Selected Posts?',
        description: `Permanently delete ${ids.length} selected post(s)? This action cannot be undone.`,
        confirmText: 'Delete Permanently',
        variant: 'destructive',
        onConfirm: () => executeBulkAction(action, ids),
      });
    } else {
      executeBulkAction(action, ids);
    }
  };

  const executeBulkAction = async (action: string, ids: string[]) => {
    try {
      const res = await fetch('/api/v1/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bulkAction: action, ids }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Bulk operation failed');

      setSelectedIds(new Set());
      const actionLabel =
        action === 'trash'
          ? 'moved to Trash'
          : action === 'restore'
          ? 'restored'
          : action === 'delete' || action === 'delete_permanently'
          ? 'permanently deleted'
          : action === 'publish'
          ? 'published'
          : action === 'draft'
          ? 'moved to Draft'
          : 'updated';
      setBulkMessage({
        text: `Successfully ${actionLabel} ${ids.length} post(s).`,
        type: 'success',
      });
      setTimeout(() => setBulkMessage(null), 4000);
      fetchEntries();
    } catch (err: any) {
      setConfirmModal({
        open: true,
        title: 'Operation Failed',
        description: err.message || 'The requested bulk operation could not be completed.',
        hideCancel: true,
        confirmText: 'Dismiss',
        variant: 'destructive',
      });
    }
  };

  const handleEmptyTrash = () => {
    setConfirmModal({
      open: true,
      title: 'Empty Trash?',
      description: 'Permanently delete all items in the Trash? This action cannot be reversed.',
      confirmText: 'Empty Trash',
      variant: 'destructive',
      onConfirm: async () => {
        try {
          const res = await fetch('/api/v1/content', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ bulkAction: 'empty_trash', contentTypeSlug: contentType }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Failed to empty trash');
          setBulkMessage({ text: 'Trash emptied successfully.', type: 'success' });
          setTimeout(() => setBulkMessage(null), 4000);
          fetchEntries();
        } catch (err: any) {
          setConfirmModal({
            open: true,
            title: 'Error Emptying Trash',
            description: err.message || 'Could not empty trash.',
            hideCancel: true,
            confirmText: 'Dismiss',
            variant: 'destructive',
          });
        }
      },
    });
  };

  const handleTrashSingle = (id: string, title: string) => {
    setConfirmModal({
      open: true,
      title: 'Move Post to Trash?',
      description: (
        <span>
          Move <strong className="text-foreground">“{title}”</strong> to the Trash? You can restore it later from the Trash tab.
        </span>
      ),
      confirmText: 'Move to Trash',
      variant: 'destructive',
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/v1/content/${id}`, { method: 'DELETE' });
          if (!res.ok) throw new Error('Failed to move post to trash');
          setBulkMessage({ text: `“${title}” moved to Trash.`, type: 'success' });
          setTimeout(() => setBulkMessage(null), 4000);
          fetchEntries();
        } catch (err: any) {
          setConfirmModal({
            open: true,
            title: 'Failed to Move to Trash',
            description: err.message || 'An error occurred while moving the post to trash.',
            hideCancel: true,
            confirmText: 'Dismiss',
            variant: 'destructive',
          });
        }
      },
    });
  };

  const handleRestoreSingle = async (id: string, title: string) => {
    try {
      const res = await fetch('/api/v1/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bulkAction: 'restore', ids: [id] }),
      });
      if (!res.ok) throw new Error('Failed to restore post');
      setBulkMessage({ text: `“${title}” restored from Trash.`, type: 'success' });
      setTimeout(() => setBulkMessage(null), 4000);
      fetchEntries();
    } catch (err: any) {
      setConfirmModal({
        open: true,
        title: 'Restore Failed',
        description: err.message || 'Could not restore post.',
        hideCancel: true,
        confirmText: 'Dismiss',
        variant: 'destructive',
      });
    }
  };

  const handleDeletePermanentlySingle = (id: string, title: string) => {
    setConfirmModal({
      open: true,
      title: 'Delete Post Permanently?',
      description: (
        <span>
          Permanently delete <strong className="text-foreground">“{title}”</strong>? This operation is irreversible.
        </span>
      ),
      confirmText: 'Delete Permanently',
      variant: 'destructive',
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/v1/content/${id}?permanent=true`, { method: 'DELETE' });
          if (!res.ok) throw new Error('Failed to permanently delete post');
          setBulkMessage({ text: `“${title}” permanently deleted.`, type: 'success' });
          setTimeout(() => setBulkMessage(null), 4000);
          fetchEntries();
        } catch (err: any) {
          setConfirmModal({
            open: true,
            title: 'Delete Failed',
            description: err.message || 'An error occurred while deleting the post.',
            hideCancel: true,
            confirmText: 'Dismiss',
            variant: 'destructive',
          });
        }
      },
    });
  };

  const handleCopyLink = (slug: string, id: string, entryType?: string) => {
    const url = buildPublicEntryUrl(publicSiteUrl, slug, entryType);
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const handleStartQuickEdit = (entry: EntryItem) => {
    setQuickEditId(entry.id);
    const cat = entry.taxonomies?.[0]?.slug || '';
    setQuickEditForm({
      title: entry.title,
      slug: entry.slug,
      status: entry.status || 'PUBLISHED',
      categorySlug: cat,
      authorId: entry.author?.id || '',
      publishedAt: entry.publishedAt || entry.createdAt || new Date().toISOString(),
    });
  };

  const handleSaveQuickEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickEditId) return;
    setQuickEditSaving(true);
    try {
      const payload: any = {
        title: quickEditForm.title,
        slug: quickEditForm.slug,
        status: quickEditForm.status,
      };
      if (quickEditForm.publishedAt) {
        payload.publishedAt = new Date(quickEditForm.publishedAt).toISOString();
      }
      if (quickEditForm.authorId) {
        payload.authorId = quickEditForm.authorId;
        const authorObj = meta.availableAuthors.find((a) => a.id === quickEditForm.authorId);
        if (authorObj) {
          payload.author = { id: authorObj.id, name: authorObj.name };
          payload.data = { byline: authorObj.name };
        }
      }
      if (quickEditForm.categorySlug) {
        const catObj = meta.availableCategories.find((c) => c.slug === quickEditForm.categorySlug);
        payload.taxonomies = [
          {
            id: `cat_${quickEditForm.categorySlug}`,
            name: catObj?.name || quickEditForm.categorySlug,
            slug: quickEditForm.categorySlug,
          },
        ];
      }

      const res = await fetch(`/api/v1/content/${quickEditId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to update entry');
      }

      setQuickEditId(null);
      setBulkMessage({ text: 'Post updated successfully.', type: 'success' });
      setTimeout(() => setBulkMessage(null), 3000);
      fetchEntries();
    } catch (err: any) {
      setConfirmModal({
        open: true,
        title: 'Save Failed',
        description: err.message || 'Failed to save quick edit changes.',
        hideCancel: true,
        confirmText: 'Dismiss',
        variant: 'destructive',
      });
    } finally {
      setQuickEditSaving(false);
    }
  };

  const goToPage = (pageNumber: number) => {
    if (pageNumber < 1 || pageNumber > meta.totalPages) return;
    setCurrentPage(pageNumber);
  };

  const isAllSelected = entries.length > 0 && entries.every((e) => selectedIds.has(e.id));
  const rangeStart = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const rangeEnd = Math.min(meta.total, meta.page * meta.limit);

  const statusTabs = [
    { key: '', label: 'All', count: meta.statusCounts.all, dot: 'bg-primary' },
    { key: 'PUBLISHED', label: 'Published', count: meta.statusCounts.PUBLISHED, dot: 'bg-emerald-500' },
    { key: 'DRAFT', label: 'Drafts', count: meta.statusCounts.DRAFT, dot: 'bg-amber-500' },
    { key: 'IN_REVIEW', label: 'In Review', count: meta.statusCounts.IN_REVIEW, dot: 'bg-blue-500' },
    { key: 'SCHEDULED', label: 'Scheduled', count: meta.statusCounts.SCHEDULED, dot: 'bg-violet-500' },
    { key: 'TRASH', label: 'Trash', count: meta.statusCounts.TRASH, dot: 'bg-destructive' },
  ];

  return (
    <div className="admin-clean-ui space-y-5 max-w-[1440px] mx-auto">
      {/* Reusable Confirm & Alert Modal */}
      <ConfirmModal
        open={confirmModal.open}
        onOpenChange={(open) => setConfirmModal((prev) => ({ ...prev, open }))}
        title={confirmModal.title}
        description={confirmModal.description}
        confirmText={confirmModal.confirmText}
        cancelText={confirmModal.cancelText}
        variant={confirmModal.variant}
        hideCancel={confirmModal.hideCancel}
        onConfirm={confirmModal.onConfirm}
      />

      {/* ── Page Header ────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground capitalize">
              {contentType === 'articles' ? 'Articles' : contentType}
            </h1>
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground tabular-nums">
              {meta.statusCounts.all.toLocaleString()}
            </span>
          </div>

          <Select
            value={contentType}
            onValueChange={(val) => {
              setContentType(val);
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="h-8.5 w-[160px] text-xs font-medium bg-card border-border/80 cursor-pointer">
              <SelectValue placeholder="Content Model" />
            </SelectTrigger>
            <SelectContent>
              {contentTypes.map((ct) => (
                <SelectItem key={ct.id} value={ct.slug} className="text-xs">
                  {ct.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {!canViewAllContent && user && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              <Lock className="h-3 w-3" />
              <span>Your posts only</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isTrashView && meta.statusCounts.TRASH > 0 && (
            <Button
              size="sm"
              variant="outline"
              className="h-9 px-3 text-xs font-medium text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive cursor-pointer gap-1.5"
              onClick={handleEmptyTrash}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Empty Trash</span>
            </Button>
          )}
          <Button
            size="sm"
            className="h-9 px-4 text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs cursor-pointer gap-1.5"
            onClick={() => router.push(`/admin/content/${contentType}/new`)}
          >
            <Plus className="h-4 w-4" />
            <span>New {contentType === 'articles' ? 'Article' : 'Entry'}</span>
          </Button>
        </div>
      </div>

      {/* ── Modern Status Pill Tabs ────────────────────────────────────────── */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
        {statusTabs.map((tab) => {
          const isActive = selectedStatus === tab.key;
          return (
            <button
              key={tab.key || 'all'}
              type="button"
              onClick={() => {
                setSelectedStatus(tab.key);
                setSelectedIds(new Set());
                setCurrentPage(1);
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
                    : tab.key === 'TRASH' && tab.count > 0
                    ? 'bg-destructive/10 text-destructive font-semibold'
                    : 'bg-muted/80 text-muted-foreground'
                )}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Feedback Banner ────────────────────────────────────────────────── */}
      {bulkMessage && (
        <div
          role="status"
          className={cn(
            'flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-medium border animate-in fade-in',
            bulkMessage.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400'
              : 'bg-destructive/10 border-destructive/25 text-destructive'
          )}
        >
          <div className="flex items-center gap-2">
            {bulkMessage.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{bulkMessage.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBulkMessage(null)}
            className="hover:opacity-75 cursor-pointer p-0.5"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* ── Unified Content Table Card ─────────────────────────────────────── */}
      <div className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
        {/* Card Toolbar: Contextual Bulk Bar OR Single-Row Search + Filters */}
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
              {isTrashView ? (
                <>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => triggerBulkAction('restore')}
                    className="h-8 px-3 text-xs font-medium gap-1.5 cursor-pointer bg-card"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-primary" />
                    <span>Restore</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => triggerBulkAction('delete_permanently')}
                    className="h-8 px-3 text-xs font-medium gap-1.5 cursor-pointer bg-card text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Permanently</span>
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => triggerBulkAction('publish')}
                    className="h-8 px-3 text-xs font-medium gap-1.5 cursor-pointer bg-card hover:text-emerald-600"
                  >
                    <Send className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Publish</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => triggerBulkAction('draft')}
                    className="h-8 px-3 text-xs font-medium gap-1.5 cursor-pointer bg-card"
                  >
                    <FileEdit className="h-3.5 w-3.5 text-amber-500" />
                    <span>Move to Draft</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => triggerBulkAction('trash')}
                    className="h-8 px-3 text-xs font-medium gap-1.5 cursor-pointer bg-card text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Trash</span>
                  </Button>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="px-4 py-3 border-b border-border/70 bg-muted/15 flex flex-wrap items-center justify-between gap-2.5">
            {/* Search input */}
            <form onSubmit={handleSearchSubmit} className="relative flex-1 min-w-[200px] max-w-[340px]">
              <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="search"
                placeholder={`Search ${contentType === 'articles' ? 'articles' : 'entries'}…`}
                value={searchInputValue}
                onChange={(e) => {
                  setSearchInputValue(e.target.value);
                  if (e.target.value === '' && searchQuery) {
                    setSearchQuery('');
                    setCurrentPage(1);
                  }
                }}
                className="h-8.5 pl-8.5 pr-8 text-xs bg-background border-border/80 rounded-lg"
              />
              {searchInputValue && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </form>

            {/* Right: Inline Filters (auto-apply on select — zero redundant Filter button) */}
            <div className="flex flex-wrap items-center gap-2">
              {!isTrashView && (
                <>
                  <Select
                    value={selectedCategory}
                    onValueChange={(val) => {
                      setSelectedCategory(val);
                      setCurrentPage(1);
                    }}
                  >
                    <SelectTrigger className="h-8.5 w-[138px] text-xs bg-background border-border/80 cursor-pointer">
                      <SelectValue placeholder="All categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="" className="text-xs">All categories</SelectItem>
                      {meta.availableCategories.map((c) => (
                        <SelectItem key={c.slug} value={c.slug} className="text-xs">
                          {c.name} ({c.count})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {meta.availableAuthors.length > 1 && (
                    <Select
                      value={selectedAuthor}
                      onValueChange={(val) => {
                        setSelectedAuthor(val);
                        setCurrentPage(1);
                      }}
                    >
                      <SelectTrigger className="h-8.5 w-[136px] text-xs bg-background border-border/80 cursor-pointer">
                        <SelectValue placeholder="All authors" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="" className="text-xs">All authors</SelectItem>
                        {meta.availableAuthors.map((a) => (
                          <SelectItem key={a.id} value={a.id} className="text-xs">
                            {a.name} ({a.count})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}

                  <Select
                    value={selectedMonth}
                    onValueChange={(val) => {
                      setSelectedMonth(val);
                      setCurrentPage(1);
                    }}
                  >
                    <SelectTrigger className="h-8.5 w-[126px] text-xs bg-background border-border/80 cursor-pointer">
                      <SelectValue placeholder="All dates" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="" className="text-xs">All dates</SelectItem>
                      {meta.availableMonths.map((m) => (
                        <SelectItem key={m.value} value={m.value} className="text-xs">
                          {m.label} ({m.count})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </>
              )}

              {hasActiveFilters && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-8.5 px-2.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer gap-1"
                  onClick={handleResetFilters}
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </Button>
              )}
            </div>
          </div>
        )}

        {/* ── Scannable, Zero-Overflow Data Table ──────────────────────────── */}
        <div className="overflow-x-auto thin-scrollbar">
          <table className="w-full text-left border-collapse lg:table-fixed">
            <thead className="border-b border-border/70 bg-muted/25 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground select-none">
              <tr>
                <th scope="col" className="py-2.5 pl-4 pr-2 w-[42px]">
                  <div className="flex items-center justify-center">
                    <Checkbox
                      checked={isAllSelected}
                      onCheckedChange={(checked) => handleSelectAll(Boolean(checked))}
                      aria-label="Select all posts on this page"
                    />
                  </div>
                </th>
                <th scope="col" className="py-2.5 px-3">
                  Title
                </th>
                <th scope="col" className="py-2.5 px-3 w-[112px]">
                  Category
                </th>
                <th scope="col" className="py-2.5 px-3 w-[150px] hidden md:table-cell">
                  Author
                </th>
                <th scope="col" className="py-2.5 px-3 w-[116px] hidden sm:table-cell">
                  Date
                </th>
                <th scope="col" className="py-2.5 pl-3 pr-4 w-[104px] text-right">
                  Status
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border/55">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-3.5 pl-4 pr-2">
                      <div className="h-4 w-4 bg-muted rounded mx-auto" />
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="h-4 bg-muted rounded w-3/4 mb-1.5" />
                      <div className="h-3 bg-muted/60 rounded w-1/2" />
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="h-5 bg-muted rounded-md w-18" />
                    </td>
                    <td className="py-3.5 px-3 hidden md:table-cell">
                      <div className="h-4 bg-muted rounded w-24" />
                    </td>
                    <td className="py-3.5 px-3 hidden sm:table-cell">
                      <div className="h-4 bg-muted rounded w-20" />
                    </td>
                    <td className="py-3.5 pl-3 pr-4 text-right">
                      <div className="h-5 bg-muted rounded-full w-16 ml-auto" />
                    </td>
                  </tr>
                ))
              ) : entries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <div className="h-12 w-12 rounded-full bg-muted/60 flex items-center justify-center mx-auto mb-3">
                      <FileText className="h-5 w-5 text-muted-foreground/50" />
                    </div>
                    <p className="text-sm font-semibold text-foreground">
                      {isTrashView ? 'Trash is empty' : 'No articles found'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
                      {isTrashView
                        ? 'There are currently no items in the Trash.'
                        : hasActiveFilters
                        ? 'Try clearing or adjusting your active filters.'
                        : 'Create your first article to get started.'}
                    </p>
                    {hasActiveFilters ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-4 h-8 text-xs font-medium cursor-pointer gap-1.5"
                        onClick={handleResetFilters}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reset Filters</span>
                      </Button>
                    ) : (
                      !isTrashView && (
                        <Button
                          size="sm"
                          className="mt-4 h-8 text-xs font-medium cursor-pointer gap-1.5"
                          onClick={() => router.push(`/admin/content/${contentType}/new`)}
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>New {contentType === 'articles' ? 'Article' : 'Entry'}</span>
                        </Button>
                      )
                    )}
                  </td>
                </tr>
              ) : (
                entries.map((entry) => {
                  const isSelected = selectedIds.has(entry.id);
                  const isQuickEditing = quickEditId === entry.id;
                  const formatted = formatCompactDate(entry.publishedAt || entry.updatedAt);
                  const authorName = entry.author?.name || 'Team Mediabird Magazine';
                  const primaryCat = entry.taxonomies?.[0];

                  return (
                    <React.Fragment key={entry.id}>
                      <tr
                        className={cn(
                          'group transition-colors',
                          isSelected ? 'bg-primary/[0.06]' : 'hover:bg-muted/35',
                          isQuickEditing && 'bg-muted/40'
                        )}
                      >
                        {/* Checkbox */}
                        <td className="py-3 pl-4 pr-2 align-middle">
                          <div className="flex items-center justify-center">
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => handleToggleSelectRow(entry.id)}
                              aria-label={`Select ${entry.title}`}
                            />
                          </div>
                        </td>

                        {/* Title + Clean Single Meta / Hover Action Row */}
                        <td className="py-3 px-3 align-middle min-w-0">
                          <div className="min-w-0 space-y-1">
                            <Link
                              href={`/admin/content/${entry.contentType}/${entry.id}`}
                              className="font-semibold text-[13.5px] leading-snug text-foreground hover:text-primary transition-colors line-clamp-1 block"
                              title={entry.title}
                            >
                              {entry.title}
                            </Link>

                            {/* Swap cleanly between quiet slug & quick actions on hover/focus */}
                            <div className="relative h-5 flex items-center min-w-0">
                              <span className="text-[11.5px] text-muted-foreground/75 font-mono truncate block group-hover:opacity-0 group-focus-within:opacity-0 transition-opacity duration-150">
                                /{entry.slug}
                              </span>

                              <div className="absolute inset-0 flex items-center gap-1.5 text-[11.5px] opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 overflow-hidden">
                                {isTrashView ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleRestoreSingle(entry.id, entry.title)}
                                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-primary/10 text-primary hover:bg-primary/20 font-medium cursor-pointer shrink-0"
                                    >
                                      <RotateCcw className="h-3 w-3" />
                                      <span>Restore</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeletePermanentlySingle(entry.id, entry.title)}
                                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-destructive hover:bg-destructive/10 font-medium cursor-pointer shrink-0"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                      <span>Delete Forever</span>
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <Link
                                      href={`/admin/content/${entry.contentType}/${entry.id}`}
                                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-primary/10 text-primary hover:bg-primary/20 font-medium shrink-0"
                                    >
                                      <Edit3 className="h-3 w-3" />
                                      <span>Edit</span>
                                    </Link>
                                    <button
                                      type="button"
                                      onClick={() => handleStartQuickEdit(entry)}
                                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted font-medium cursor-pointer shrink-0"
                                    >
                                      <SlidersHorizontal className="h-3 w-3" />
                                      <span>Quick Edit</span>
                                    </button>
                                    <a
                                      href={`/api/v1/preview?id=${encodeURIComponent(entry.id)}&slug=${encodeURIComponent(entry.slug)}&type=${encodeURIComponent(entry.contentType || 'articles')}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-muted-foreground hover:text-primary hover:bg-muted font-medium shrink-0"
                                      title={
                                        entry.status === 'PUBLISHED'
                                          ? 'View live article'
                                          : 'Preview unpublished draft (logged-in admin)'
                                      }
                                    >
                                      <Eye className="h-3 w-3" />
                                      <span>{entry.status === 'PUBLISHED' ? 'View' : 'Preview'}</span>
                                      <ExternalLink className="h-2.5 w-2.5 opacity-70" />
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() => handleCopyLink(entry.slug, entry.id, entry.contentType)}
                                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted font-medium cursor-pointer shrink-0"
                                    >
                                      {copiedId === entry.id ? (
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
                                    <button
                                      type="button"
                                      onClick={() => handleTrashSingle(entry.id, entry.title)}
                                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 font-medium cursor-pointer shrink-0"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                      <span>Trash</span>
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-3 px-3 align-middle">
                          {primaryCat ? (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCategory(primaryCat.slug);
                                setCurrentPage(1);
                              }}
                              className="inline-flex items-center px-2 py-0.5 rounded-md text-[11.5px] font-medium bg-muted/80 hover:bg-primary/12 hover:text-primary text-foreground/85 transition-colors cursor-pointer max-w-full truncate"
                              title={`Filter by ${primaryCat.name}`}
                            >
                              {primaryCat.name}
                            </button>
                          ) : (
                            <span className="text-xs text-muted-foreground/50">—</span>
                          )}
                        </td>

                        {/* Author */}
                        <td className="py-3 px-3 align-middle hidden md:table-cell">
                          <button
                            type="button"
                            onClick={() => {
                              if (entry.author?.id) {
                                setSelectedAuthor(entry.author.id);
                                setCurrentPage(1);
                              }
                            }}
                            className="inline-flex items-center gap-2 max-w-full text-left text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer group/author"
                            title={authorName}
                          >
                            <span className="h-5 w-5 rounded-full bg-primary/12 text-primary text-[10px] font-semibold flex items-center justify-center shrink-0">
                              {getInitials(authorName)}
                            </span>
                            <span className="truncate">{authorName}</span>
                          </button>
                        </td>

                        {/* Date */}
                        <td className="py-3 px-3 align-middle hidden sm:table-cell whitespace-nowrap" title={formatted.full}>
                          <div className="text-xs font-medium text-foreground/90 leading-tight">
                            {formatted.date}
                          </div>
                          <div className="text-[11px] text-muted-foreground mt-0.5 leading-tight">
                            {entry.status === 'PUBLISHED'
                              ? 'Published'
                              : entry.status === 'TRASH'
                              ? 'Trashed'
                              : 'Modified'}
                          </div>
                        </td>

                        {/* Status */}
                        <td className="py-3 pl-3 pr-4 align-middle text-right">
                          <StatusBadge status={entry.status} />
                        </td>
                      </tr>

                      {/* Inline Quick Edit Drawer Row */}
                      {isQuickEditing && (
                        <tr className="bg-muted/25 border-y border-primary/35">
                          <td colSpan={6} className="p-4 sm:p-5">
                            <form onSubmit={handleSaveQuickEdit} className="space-y-4">
                              <div className="flex items-center justify-between pb-2.5 border-b border-border/70">
                                <span className="font-semibold text-xs text-primary flex items-center gap-1.5">
                                  <Edit3 className="h-3.5 w-3.5" />
                                  <span>Quick Edit</span>
                                </span>
                                <span className="text-[11px] text-muted-foreground font-mono">
                                  {entry.id}
                                </span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-3">
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-medium text-muted-foreground block">
                                      Title
                                    </label>
                                    <Input
                                      value={quickEditForm.title}
                                      onChange={(e) =>
                                        setQuickEditForm({ ...quickEditForm, title: e.target.value })
                                      }
                                      required
                                      className="h-8.5 text-xs bg-background"
                                    />
                                  </div>

                                  <div className="space-y-1">
                                    <label className="text-[11px] font-medium text-muted-foreground block">
                                      URL Slug
                                    </label>
                                    <Input
                                      value={quickEditForm.slug}
                                      onChange={(e) =>
                                        setQuickEditForm({ ...quickEditForm, slug: e.target.value })
                                      }
                                      required
                                      className="h-8.5 text-xs font-mono bg-background"
                                    />
                                  </div>

                                  <div className="space-y-1">
                                    <label className="text-[11px] font-medium text-muted-foreground block">
                                      Publish Date &amp; Time
                                    </label>
                                    <CalendarPicker
                                      value={quickEditForm.publishedAt}
                                      onChange={(val) =>
                                        setQuickEditForm({ ...quickEditForm, publishedAt: val })
                                      }
                                      placeholder="Pick publish date & time"
                                    />
                                  </div>
                                </div>

                                <div className="space-y-3">
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-medium text-muted-foreground block">
                                      Category
                                    </label>
                                    <Select
                                      value={quickEditForm.categorySlug}
                                      onValueChange={(val) =>
                                        setQuickEditForm({ ...quickEditForm, categorySlug: val })
                                      }
                                    >
                                      <SelectTrigger className="h-8.5 text-xs bg-background">
                                        <SelectValue placeholder="Select Category" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="" className="text-xs">Select Category</SelectItem>
                                        {meta.availableCategories.map((c) => (
                                          <SelectItem key={c.slug} value={c.slug} className="text-xs">
                                            {c.name}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>

                                  <div className="space-y-1">
                                    <label className="text-[11px] font-medium text-muted-foreground block">
                                      Status
                                    </label>
                                    <Select
                                      value={quickEditForm.status}
                                      onValueChange={(val) =>
                                        setQuickEditForm({ ...quickEditForm, status: val })
                                      }
                                    >
                                      <SelectTrigger className="h-8.5 text-xs bg-background">
                                        <SelectValue placeholder="Status" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="PUBLISHED" className="text-xs">Published</SelectItem>
                                        <SelectItem value="DRAFT" className="text-xs">Draft</SelectItem>
                                        <SelectItem value="IN_REVIEW" className="text-xs">In Review</SelectItem>
                                        <SelectItem value="SCHEDULED" className="text-xs">Scheduled</SelectItem>
                                        <SelectItem value="TRASH" className="text-xs">Trash</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>

                                  {meta.availableAuthors.length > 0 && (
                                    <div className="space-y-1">
                                      <label className="text-[11px] font-medium text-muted-foreground block">
                                        Author
                                      </label>
                                      <Select
                                        value={quickEditForm.authorId}
                                        onValueChange={(val) =>
                                          setQuickEditForm({ ...quickEditForm, authorId: val })
                                        }
                                      >
                                        <SelectTrigger className="h-8.5 text-xs bg-background">
                                          <SelectValue placeholder="Author" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {meta.availableAuthors.map((a) => (
                                            <SelectItem key={a.id} value={a.id} className="text-xs">
                                              {a.name}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/70">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 px-3 text-xs cursor-pointer"
                                  onClick={() => setQuickEditId(null)}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  type="submit"
                                  size="sm"
                                  className="h-8 px-4 text-xs font-semibold cursor-pointer"
                                  disabled={quickEditSaving}
                                >
                                  {quickEditSaving ? 'Saving…' : 'Save Changes'}
                                </Button>
                              </div>
                            </form>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Clean Attached Table Footer (Pagination & Per-Page) ──────────── */}
        <div className="px-4 py-3 border-t border-border/70 bg-muted/15 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-3 whitespace-nowrap">
            <span className="tabular-nums">
              Showing <strong className="font-semibold text-foreground">{rangeStart}–{rangeEnd}</strong> of{' '}
              <strong className="font-semibold text-foreground">{meta.total.toLocaleString()}</strong>
            </span>

            <Select
              value={String(perPage)}
              onValueChange={(val) => {
                setPerPage(parseInt(val, 10));
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="h-7.5 w-[98px] text-xs bg-background border-border/80 cursor-pointer">
                <SelectValue placeholder="Per page" />
              </SelectTrigger>
              <SelectContent align="start">
                <SelectItem value="20" className="text-xs">20 / page</SelectItem>
                <SelectItem value="50" className="text-xs">50 / page</SelectItem>
                <SelectItem value="100" className="text-xs">100 / page</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1 whitespace-nowrap">
            <button
              type="button"
              onClick={() => goToPage(1)}
              disabled={meta.page <= 1}
              className="h-7.5 w-7.5 rounded-lg border border-border/80 bg-background flex items-center justify-center hover:bg-muted disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              title="First page"
              aria-label="First page"
            >
              <ChevronsLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => goToPage(meta.page - 1)}
              disabled={meta.page <= 1}
              className="h-7.5 w-7.5 rounded-lg border border-border/80 bg-background flex items-center justify-center hover:bg-muted disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              title="Previous page"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            <span className="px-2.5 text-xs tabular-nums">
              Page <strong className="font-semibold text-foreground">{meta.page}</strong> of{' '}
              <strong className="font-semibold text-foreground">{meta.totalPages}</strong>
            </span>

            <button
              type="button"
              onClick={() => goToPage(meta.page + 1)}
              disabled={meta.page >= meta.totalPages}
              className="h-7.5 w-7.5 rounded-lg border border-border/80 bg-background flex items-center justify-center hover:bg-muted disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              title="Next page"
              aria-label="Next page"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => goToPage(meta.totalPages)}
              disabled={meta.page >= meta.totalPages}
              className="h-7.5 w-7.5 rounded-lg border border-border/80 bg-background flex items-center justify-center hover:bg-muted disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              title="Last page"
              aria-label="Last page"
            >
              <ChevronsRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ContentListPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-muted-foreground">Loading articles…</div>}>
      <ContentListPageContent />
    </Suspense>
  );
}
