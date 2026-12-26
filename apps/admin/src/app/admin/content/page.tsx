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
  FileText, Plus, Search, Edit3, Trash2,
  Globe, CheckCircle2, X, ExternalLink, Copy, Check,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight,
  Filter, RotateCcw, Lock, AlertCircle, RotateCcw as RestoreIcon,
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

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  PUBLISHED:  { label: 'Published',  className: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/20' },
  DRAFT:      { label: 'Draft',      className: 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20' },
  IN_REVIEW:  { label: 'In Review',  className: 'bg-amber-500/12 text-amber-700 dark:text-amber-400 border-amber-500/20' },
  APPROVED:   { label: 'Approved',   className: 'bg-blue-500/12 text-blue-700 dark:text-blue-400 border-blue-500/20' },
  SCHEDULED:  { label: 'Scheduled',  className: 'bg-violet-500/12 text-violet-700 dark:text-violet-400 border-violet-500/20' },
  ARCHIVED:   { label: 'Archived',   className: 'bg-zinc-400/10 text-zinc-400 border-zinc-400/20' },
  TRASH:      { label: 'Trash',      className: 'bg-destructive/10 text-destructive border-destructive/20 font-semibold' },
};

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] ?? { label: status, className: 'bg-muted text-muted-foreground border-border' };
  return (
    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border', cfg.className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {cfg.label}
    </span>
  );
}

function formatDate(dateStr?: string | null) {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = d.getHours();
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'pm' : 'am';
    const formattedHours = hours % 12 || 12;
    return `${year}/${month}/${day} at ${formattedHours}:${minutes} ${ampm}`;
  } catch {
    return dateStr;
  }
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
  const [scopeFilter, setScopeFilter] = useState<'all' | 'mine'>('all');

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
  const [bulkAction, setBulkAction] = useState<string>('');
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

  // Modal Confirmation State (replaces all window.confirm and window.alert)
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
      .then(r => r.json())
      .then(res => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setContentTypes(res.data);
        }
      })
      .catch(() => {});

    fetch('/api/v1/settings')
      .then(r => r.json())
      .then(res => {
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
      if (scopeFilter === 'mine') {
        params.set('author', 'me');
      }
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
  }, [fetchEntries, syncUrlParams, contentType, selectedStatus, selectedMonth, selectedCategory, selectedAuthor, searchQuery, currentPage, perPage]);

  // Handle Search Submission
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

  // Reset all filters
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

  // Bulk Selection Handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(entries.map(e => e.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleToggleSelectRow = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Bulk Action Execution with Confirmation Modal
  const handleApplyBulkAction = () => {
    if (!bulkAction) {
      setConfirmModal({
        open: true,
        title: 'No Bulk Action Selected',
        description: 'Please select an action from the dropdown before clicking Apply.',
        hideCancel: true,
        confirmText: 'Understood',
        variant: 'info',
      });
      return;
    }
    if (selectedIds.size === 0) {
      setConfirmModal({
        open: true,
        title: 'No Posts Selected',
        description: 'Please select at least one post using the checkboxes before applying a bulk action.',
        hideCancel: true,
        confirmText: 'Understood',
        variant: 'info',
      });
      return;
    }

    const ids = Array.from(selectedIds);

    if (bulkAction === 'trash') {
      setConfirmModal({
        open: true,
        title: 'Move Selected Posts to Trash?',
        description: `Are you sure you want to move ${ids.length} post(s) to the Trash? You can restore them from the Trash tab at any time.`,
        confirmText: 'Move to Trash',
        variant: 'destructive',
        onConfirm: () => executeBulkAction(bulkAction, ids),
      });
    } else if (bulkAction === 'delete' || bulkAction === 'delete_permanently') {
      setConfirmModal({
        open: true,
        title: 'Permanently Delete Selected Posts?',
        description: `Are you sure you want to permanently delete ${ids.length} post(s)? This action cannot be undone.`,
        confirmText: 'Delete Permanently',
        variant: 'destructive',
        onConfirm: () => executeBulkAction(bulkAction, ids),
      });
    } else {
      executeBulkAction(bulkAction, ids);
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
      setBulkAction('');
      const actionName = action === 'trash' ? 'moved to Trash' : action === 'restore' ? 'restored' : action === 'delete' ? 'permanently deleted' : 'updated';
      setBulkMessage({
        text: `Successfully ${actionName} ${ids.length} post(s).`,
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

  // Empty Trash Action with Confirmation Modal
  const handleEmptyTrash = () => {
    setConfirmModal({
      open: true,
      title: 'Empty Trash?',
      description: 'Are you sure you want to permanently delete all items in the Trash? This action cannot be reversed.',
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

  // Single Item Move to Trash with Confirmation Modal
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
          setBulkMessage({ text: `“${title}” was moved to Trash.`, type: 'success' });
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

  // Single Item Restore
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

  // Single Item Permanent Delete with Confirmation Modal
  const handleDeletePermanentlySingle = (id: string, title: string) => {
    setConfirmModal({
      open: true,
      title: 'Delete Post Permanently?',
      description: (
        <span>
          Are you sure you want to permanently delete <strong className="text-foreground">“{title}”</strong>? This operation is irreversible.
        </span>
      ),
      confirmText: 'Delete Permanently',
      variant: 'destructive',
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/v1/content/${id}?permanent=true`, { method: 'DELETE' });
          if (!res.ok) throw new Error('Failed to permanently delete post');
          setBulkMessage({ text: `“${title}” was permanently deleted.`, type: 'success' });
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

  // Copy Public Link
  const handleCopyLink = (slug: string, id: string, entryType?: string) => {
    const url = buildPublicEntryUrl(publicSiteUrl, slug, entryType);
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  // Start Quick Edit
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

  // Save Quick Edit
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
        const authorObj = meta.availableAuthors.find(a => a.id === quickEditForm.authorId);
        if (authorObj) {
          payload.author = { id: authorObj.id, name: authorObj.name };
          payload.data = { byline: authorObj.name };
        }
      }
      if (quickEditForm.categorySlug) {
        const catObj = meta.availableCategories.find(c => c.slug === quickEditForm.categorySlug);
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

  // Pagination navigation helpers
  const goToPage = (pageNumber: number) => {
    if (pageNumber < 1 || pageNumber > meta.totalPages) return;
    setCurrentPage(pageNumber);
  };

  const isAllSelected = entries.length > 0 && entries.every(e => selectedIds.has(e.id));
  const isPartiallySelected = entries.some(e => selectedIds.has(e.id)) && !isAllSelected;

  return (
    <div className="space-y-4">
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

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-foreground capitalize">
            {contentType === 'articles' ? 'Articles' : contentType}
          </h1>
          <Button
            size="sm"
            variant="outline"
            className="h-8 px-2.5 text-xs font-medium border-border hover:bg-muted text-foreground cursor-pointer"
            onClick={() => router.push(`/admin/content/${contentType}/new`)}
          >
            <Plus className="h-3.5 w-3.5 mr-1 text-primary" /> Add New {contentType === 'articles' ? 'Article' : 'Entry'}
          </Button>

          {/* Shadcn Content Model Switcher Dropdown */}
          <div className="w-44">
            <Select
              value={contentType}
              onValueChange={(val) => {
                setContentType(val);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="h-8 text-xs font-medium">
                <SelectValue placeholder="Content Model" />
              </SelectTrigger>
              <SelectContent>
                {contentTypes.map((ct) => (
                  <SelectItem key={ct.id} value={ct.slug}>
                    {ct.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* WordPress Search Box (Top Right) */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-1.5 self-start sm:self-auto">
          <div className="relative">
            <Input
              type="search"
              placeholder={`Search ${contentType === 'articles' ? 'Articles' : 'Entries'}...`}
              value={searchInputValue}
              onChange={(e) => setSearchInputValue(e.target.value)}
              className="h-8 w-48 sm:w-64 text-xs pr-7 pl-3 rounded-md"
            />
            {searchInputValue && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <Button
            type="submit"
            variant="secondary"
            size="sm"
            className="h-8 px-3 text-xs font-medium cursor-pointer"
          >
            Search {contentType === 'articles' ? 'Posts' : 'Entries'}
          </Button>
        </form>
      </div>

      {/* WordPress Subsubsub Status Views Bar */}
      <div className="flex flex-wrap items-center gap-2 text-xs border-b border-border pb-2.5 text-muted-foreground">
        {[
          { key: '', label: 'All', count: meta.statusCounts.all },
          { key: 'PUBLISHED', label: 'Published', count: meta.statusCounts.PUBLISHED },
          { key: 'DRAFT', label: 'Drafts', count: meta.statusCounts.DRAFT },
          { key: 'IN_REVIEW', label: 'In Review', count: meta.statusCounts.IN_REVIEW },
          { key: 'SCHEDULED', label: 'Scheduled', count: meta.statusCounts.SCHEDULED },
          { key: 'TRASH', label: 'Trash', count: meta.statusCounts.TRASH },
        ].map((tab, idx, arr) => {
          const isActive = selectedStatus === tab.key;
          return (
            <React.Fragment key={tab.key || 'all'}>
              <button
                type="button"
                onClick={() => {
                  setSelectedStatus(tab.key);
                  setCurrentPage(1);
                }}
                className={cn(
                  'transition-colors cursor-pointer inline-flex items-center gap-1',
                  isActive
                    ? 'font-bold text-foreground underline underline-offset-4 decoration-primary decoration-2'
                    : 'hover:text-foreground'
                )}
              >
                <span>{tab.label}</span>
                <span className={cn('text-[11px]', tab.key === 'TRASH' && meta.statusCounts.TRASH > 0 ? 'text-destructive font-bold' : 'text-muted-foreground')}>
                  ({tab.count})
                </span>
              </button>
              {idx < arr.length - 1 && <span className="text-muted-foreground/40">|</span>}
            </React.Fragment>
          );
        })}

        {/* Ownership Scope Indicator for Limited Roles */}
        {!canViewAllContent && user && (
          <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <Lock className="h-3 w-3" /> Showing your authored posts only
          </span>
        )}
      </div>

      {/* Active Search & Filter Indicator */}
      {searchQuery && (
        <div className="flex items-center justify-between bg-primary/5 border border-primary/20 px-3 py-2 rounded-lg text-xs">
          <div className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-primary" />
            <span>
              Search results for: <strong className="text-foreground font-semibold">“{searchQuery}”</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={handleClearSearch}
            className="text-xs text-primary hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
          >
            <X className="h-3 w-3" /> Clear search
          </button>
        </div>
      )}

      {/* Action Notification Banner */}
      {bulkMessage && (
        <div
          className={cn(
            'flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs border transition-all animate-in fade-in',
            bulkMessage.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400'
              : 'bg-destructive/10 border-destructive/20 text-destructive'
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
          <button onClick={() => setBulkMessage(null)} className="hover:opacity-75 cursor-pointer">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* WordPress Table Navigation Bar (TOP) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
        {/* Left: Bulk Actions + Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Shadcn Bulk Action Dropdown */}
          <div className="w-44">
            <Select value={bulkAction} onValueChange={setBulkAction}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="Bulk actions" />
              </SelectTrigger>
              <SelectContent>
                {isTrashView ? (
                  <>
                    <SelectItem value="restore">Restore</SelectItem>
                    <SelectItem value="delete_permanently">Delete Permanently</SelectItem>
                  </>
                ) : (
                  <>
                    <SelectItem value="publish">Mark as Published</SelectItem>
                    <SelectItem value="draft">Mark as Draft</SelectItem>
                    <SelectItem value="trash">Move to Trash</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>

          <Button
            size="sm"
            variant="outline"
            className="h-8 px-2.5 text-xs font-medium cursor-pointer"
            onClick={handleApplyBulkAction}
            disabled={!bulkAction || selectedIds.size === 0}
          >
            Apply
          </Button>

          {isTrashView && meta.statusCounts.TRASH > 0 && (
            <Button
              size="sm"
              variant="outline"
              className="h-8 px-2.5 text-xs text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive cursor-pointer"
              onClick={handleEmptyTrash}
            >
              <Trash2 className="h-3.5 w-3.5 mr-1" /> Empty Trash
            </Button>
          )}

          {selectedIds.size > 0 && (
            <span className="text-xs text-primary font-medium ml-1">
              {selectedIds.size} selected
            </span>
          )}

          {!isTrashView && (
            <>
              <div className="h-4 w-px bg-border mx-1 hidden sm:block" />

              {/* Shadcn Date Filter Dropdown */}
              <div className="w-40">
                <Select
                  value={selectedMonth}
                  onValueChange={(val) => {
                    setSelectedMonth(val);
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="All dates" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All dates</SelectItem>
                    {meta.availableMonths.map((m) => (
                      <SelectItem key={m.value} value={m.value}>
                        {m.label} ({m.count})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Shadcn Category Filter Dropdown */}
              <div className="w-40">
                <Select
                  value={selectedCategory}
                  onValueChange={(val) => {
                    setSelectedCategory(val);
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All categories</SelectItem>
                    {meta.availableCategories.map((c) => (
                      <SelectItem key={c.slug} value={c.slug}>
                        {c.name} ({c.count})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Shadcn Author Filter Dropdown */}
              {meta.availableAuthors.length > 1 && (
                <div className="w-40">
                  <Select
                    value={selectedAuthor}
                    onValueChange={(val) => {
                      setSelectedAuthor(val);
                      setCurrentPage(1);
                    }}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue placeholder="All authors" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All authors</SelectItem>
                      {meta.availableAuthors.map((a) => (
                        <SelectItem key={a.id} value={a.id}>
                          {a.name} ({a.count})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Filter Button */}
              <Button
                size="sm"
                variant="outline"
                className="h-8 px-2.5 text-xs font-medium cursor-pointer"
                onClick={fetchEntries}
              >
                <Filter className="h-3 w-3 mr-1 text-muted-foreground" /> Filter
              </Button>
            </>
          )}

          {/* Reset Filters Button */}
          {hasActiveFilters && (
            <Button
              size="sm"
              variant="ghost"
              className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
              onClick={handleResetFilters}
            >
              <RotateCcw className="h-3 w-3 mr-1" /> Reset Filters
            </Button>
          )}
        </div>

        {/* Right: Items Count & Top Pagination */}
        <div className="flex items-center gap-3 self-end md:self-auto text-xs text-muted-foreground">
          <span>
            <strong className="font-semibold text-foreground">{meta.total}</strong> items
          </span>

          {/* Shadcn Per Page Selector */}
          <div className="w-28">
            <Select
              value={String(perPage)}
              onValueChange={(val) => {
                setPerPage(parseInt(val, 10));
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="h-7 text-[11px]">
                <SelectValue placeholder="Per page" />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="20">20 / page</SelectItem>
                <SelectItem value="50">50 / page</SelectItem>
                <SelectItem value="100">100 / page</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Pagination Controls */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => goToPage(1)}
              disabled={meta.page <= 1}
              className="h-7 w-7 rounded border border-border flex items-center justify-center hover:bg-muted disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              title="First page"
            >
              <ChevronsLeft className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => goToPage(meta.page - 1)}
              disabled={meta.page <= 1}
              className="h-7 w-7 rounded border border-border flex items-center justify-center hover:bg-muted disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              title="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            <span className="px-2 text-xs">
              <span className="font-semibold text-foreground">{meta.page}</span> of{' '}
              <span className="font-semibold text-foreground">{meta.totalPages}</span>
            </span>

            <button
              onClick={() => goToPage(meta.page + 1)}
              disabled={meta.page >= meta.totalPages}
              className="h-7 w-7 rounded border border-border flex items-center justify-center hover:bg-muted disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              title="Next page"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => goToPage(meta.totalPages)}
              disabled={meta.page >= meta.totalPages}
              className="h-7 w-7 rounded border border-border flex items-center justify-center hover:bg-muted disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              title="Last page"
            >
              <ChevronsRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* WordPress Table View */}
      <div className="rounded-xl border border-border bg-card overflow-hidden shadow-xs">
        <div className="overflow-x-auto thin-scrollbar">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="border-b border-border bg-muted/40 font-semibold text-muted-foreground select-none">
              <tr>
                <th className="py-2.5 px-3 w-8 text-center">
                  <div className="flex items-center justify-center">
                    <Checkbox
                      checked={isAllSelected}
                      onCheckedChange={(checked) => handleSelectAll(Boolean(checked))}
                      aria-label="Select all posts on this page"
                    />
                  </div>
                </th>
                <th className="py-2.5 px-3">Title</th>
                <th className="py-2.5 px-3 w-40">Author</th>
                <th className="py-2.5 px-3 w-48">Categories</th>
                <th className="py-2.5 px-3 w-40">Date</th>
                <th className="py-2.5 px-3 w-28 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-4 px-3 text-center">
                      <div className="h-4 w-4 bg-muted rounded mx-auto" />
                    </td>
                    <td className="py-4 px-3">
                      <div className="h-4 bg-muted rounded w-3/4 mb-1.5" />
                      <div className="h-3 bg-muted/60 rounded w-1/3" />
                    </td>
                    <td className="py-4 px-3">
                      <div className="h-3.5 bg-muted rounded w-24" />
                    </td>
                    <td className="py-4 px-3">
                      <div className="h-3.5 bg-muted rounded w-20" />
                    </td>
                    <td className="py-4 px-3">
                      <div className="h-3.5 bg-muted rounded w-28" />
                    </td>
                    <td className="py-4 px-3 text-right">
                      <div className="h-4 bg-muted rounded w-16 ml-auto" />
                    </td>
                  </tr>
                ))
              ) : entries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <div className="h-12 w-12 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-3">
                      <FileText className="h-6 w-6 text-muted-foreground/40" />
                    </div>
                    <p className="text-sm font-semibold text-foreground">
                      {isTrashView ? 'Trash is empty' : 'No posts found'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {isTrashView
                        ? 'There are currently no items in the Trash.'
                        : hasActiveFilters
                        ? 'Try clearing or modifying your filter criteria.'
                        : 'Create your first post to populate this section.'}
                    </p>
                    {hasActiveFilters ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-3.5 text-xs font-medium cursor-pointer"
                        onClick={handleResetFilters}
                      >
                        <RotateCcw className="h-3.5 w-3.5 mr-1" /> Reset All Filters
                      </Button>
                    ) : !isTrashView && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-3.5 text-xs font-medium cursor-pointer"
                        onClick={() => router.push(`/admin/content/${contentType}/new`)}
                      >
                        <Plus className="h-3.5 w-3.5 mr-1 text-primary" /> Add New {contentType === 'articles' ? 'Post' : 'Entry'}
                      </Button>
                    )}
                  </td>
                </tr>
              ) : (
                entries.map((entry) => {
                  const isSelected = selectedIds.has(entry.id);
                  const isQuickEditing = quickEditId === entry.id;

                  return (
                    <React.Fragment key={entry.id}>
                      <tr
                        className={cn(
                          'group transition-colors',
                          isSelected ? 'bg-primary/5' : 'hover:bg-muted/30',
                          isQuickEditing && 'bg-muted/40 font-medium'
                        )}
                      >
                        {/* Shadcn Checkbox */}
                        <td className="py-3 px-3 text-center align-top pt-3.5">
                          <div className="flex items-center justify-center">
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => handleToggleSelectRow(entry.id)}
                              aria-label={`Select ${entry.title}`}
                            />
                          </div>
                        </td>

                        {/* Title & WordPress Quick Action Hover Row */}
                        <td className="py-3 px-3 align-top">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <Link
                                href={`/admin/content/${entry.contentType}/${entry.id}`}
                                className="font-semibold text-foreground hover:text-primary transition-colors text-xs"
                              >
                                {entry.title}
                              </Link>
                              {entry.status !== 'PUBLISHED' && (
                                <span className="text-[11px] text-muted-foreground font-normal">
                                  — {entry.status === 'DRAFT' ? 'Draft' : entry.status === 'SCHEDULED' ? 'Scheduled' : entry.status === 'TRASH' ? 'Trash' : entry.status}
                                </span>
                              )}
                            </div>

                            {/* Slug permalink */}
                            <div className="text-[11px] text-muted-foreground font-mono truncate max-w-xl">
                              /{entry.slug}
                            </div>

                            {/* WordPress Row Action Links */}
                            <div className="flex items-center gap-1 text-[11px] opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity pt-1 text-muted-foreground">
                              {isTrashView ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleRestoreSingle(entry.id, entry.title)}
                                    className="text-primary hover:underline font-medium inline-flex items-center gap-0.5 cursor-pointer"
                                  >
                                    <RestoreIcon className="h-2.5 w-2.5 inline" /> Restore
                                  </button>
                                  <span>|</span>
                                  <button
                                    type="button"
                                    onClick={() => handleDeletePermanentlySingle(entry.id, entry.title)}
                                    className="text-destructive hover:underline font-medium cursor-pointer"
                                  >
                                    Delete Permanently
                                  </button>
                                </>
                              ) : (
                                <>
                                  <Link
                                    href={`/admin/content/${entry.contentType}/${entry.id}`}
                                    className="text-primary hover:underline font-medium"
                                  >
                                    Edit
                                  </Link>
                                  <span>|</span>
                                  <button
                                    type="button"
                                    onClick={() => handleStartQuickEdit(entry)}
                                    className="text-primary hover:underline font-medium cursor-pointer"
                                  >
                                    Quick Edit
                                  </button>
                                  <span>|</span>
                                  <button
                                    type="button"
                                    onClick={() => handleTrashSingle(entry.id, entry.title)}
                                    className="text-destructive hover:underline font-medium cursor-pointer"
                                  >
                                    Trash
                                  </button>
                                  <span>|</span>
                                  <a
                                    href={`/api/v1/preview?id=${encodeURIComponent(entry.id)}&slug=${encodeURIComponent(entry.slug)}&type=${encodeURIComponent(entry.contentType || 'articles')}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-primary hover:underline font-medium inline-flex items-center gap-0.5"
                                    title={entry.status === 'PUBLISHED' ? 'View live article' : 'Preview unpublished draft (logged-in admin)'}
                                  >
                                    {entry.status === 'PUBLISHED' ? 'View' : 'Preview'} <ExternalLink className="h-2.5 w-2.5 inline" />
                                  </a>
                                  <span>|</span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyLink(entry.slug, entry.id, entry.contentType)}
                                    className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    {copiedId === entry.id ? (
                                      <>
                                        <Check className="h-3 w-3 text-emerald-600" />
                                        <span className="text-emerald-600 font-semibold">Copied!</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-2.5 w-2.5" />
                                        <span>Copy Link</span>
                                      </>
                                    )}
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Author Column */}
                        <td className="py-3 px-3 align-top pt-3.5">
                          <button
                            type="button"
                            onClick={() => {
                              if (entry.author?.id) {
                                setSelectedAuthor(entry.author.id);
                                setCurrentPage(1);
                              }
                            }}
                            className="text-xs text-muted-foreground hover:text-primary transition-colors text-left truncate max-w-[140px] block cursor-pointer"
                            title={`Filter by ${entry.author?.name || 'author'}`}
                          >
                            {entry.author?.name || 'Team MediaBird'}
                          </button>
                        </td>

                        {/* Categories Column */}
                        <td className="py-3 px-3 align-top pt-3.5">
                          <div className="flex flex-wrap gap-1">
                            {entry.taxonomies && entry.taxonomies.length > 0 ? (
                              entry.taxonomies.map((cat) => (
                                <button
                                  key={cat.id || cat.slug}
                                  type="button"
                                  onClick={() => {
                                    setSelectedCategory(cat.slug);
                                    setCurrentPage(1);
                                  }}
                                  className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-muted hover:bg-primary/10 hover:text-primary transition-colors text-foreground cursor-pointer"
                                  title={`Filter by ${cat.name}`}
                                >
                                  {cat.name}
                                </button>
                              ))
                            ) : (
                              <span className="text-muted-foreground text-[11px]">—</span>
                            )}
                          </div>
                        </td>

                        {/* Date Column */}
                        <td className="py-3 px-3 align-top pt-3.5 text-xs text-muted-foreground">
                          <div>
                            <span className="font-medium text-foreground">
                              {entry.status === 'PUBLISHED' ? 'Published' : entry.status === 'TRASH' ? 'Trashed' : 'Last Modified'}
                            </span>
                            <div className="text-[11px] text-muted-foreground mt-0.5">
                              {formatDate(entry.publishedAt || entry.updatedAt)}
                            </div>
                          </div>
                        </td>

                        {/* Status Column */}
                        <td className="py-3 px-3 align-top pt-3.5 text-right">
                          <StatusBadge status={entry.status} />
                        </td>
                      </tr>

                      {/* WordPress Inline Quick Edit Panel with Shadcn Select and CalendarPicker */}
                      {isQuickEditing && (
                        <tr className="bg-muted/30 border-y-2 border-primary/40">
                          <td colSpan={6} className="p-4">
                            <form onSubmit={handleSaveQuickEdit} className="space-y-3">
                              <div className="flex items-center justify-between pb-2 border-b border-border/80">
                                <span className="font-bold text-xs uppercase tracking-wider text-primary flex items-center gap-1.5">
                                  <Edit3 className="h-3.5 w-3.5" /> Quick Edit Post
                                </span>
                                <span className="text-[11px] text-muted-foreground font-mono">
                                  ID: {entry.id}
                                </span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Left Column: Title, Slug, Shadcn CalendarPicker */}
                                <div className="space-y-2.5">
                                  <div>
                                    <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                                      Title
                                    </label>
                                    <Input
                                      value={quickEditForm.title}
                                      onChange={(e) =>
                                        setQuickEditForm({ ...quickEditForm, title: e.target.value })
                                      }
                                      required
                                      className="h-8 text-xs bg-background"
                                    />
                                  </div>

                                  <div>
                                    <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                                      Slug (URL)
                                    </label>
                                    <Input
                                      value={quickEditForm.slug}
                                      onChange={(e) =>
                                        setQuickEditForm({ ...quickEditForm, slug: e.target.value })
                                      }
                                      required
                                      className="h-8 text-xs font-mono bg-background"
                                    />
                                  </div>

                                  <div>
                                    <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                                      Published Date & Time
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

                                {/* Right Column: Shadcn Category, Status, Author */}
                                <div className="space-y-2.5">
                                  <div>
                                    <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                                      Category
                                    </label>
                                    <Select
                                      value={quickEditForm.categorySlug}
                                      onValueChange={(val) =>
                                        setQuickEditForm({ ...quickEditForm, categorySlug: val })
                                      }
                                    >
                                      <SelectTrigger className="h-8 text-xs">
                                        <SelectValue placeholder="Select Category" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="">Select Category</SelectItem>
                                        {meta.availableCategories.map((c) => (
                                          <SelectItem key={c.slug} value={c.slug}>
                                            {c.name}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>

                                  <div>
                                    <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                                      Status
                                    </label>
                                    <Select
                                      value={quickEditForm.status}
                                      onValueChange={(val) =>
                                        setQuickEditForm({ ...quickEditForm, status: val })
                                      }
                                    >
                                      <SelectTrigger className="h-8 text-xs">
                                        <SelectValue placeholder="Status" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="PUBLISHED">Published</SelectItem>
                                        <SelectItem value="DRAFT">Draft</SelectItem>
                                        <SelectItem value="IN_REVIEW">In Review</SelectItem>
                                        <SelectItem value="SCHEDULED">Scheduled</SelectItem>
                                        <SelectItem value="TRASH">Trash</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>

                                  {meta.availableAuthors.length > 0 && (
                                    <div>
                                      <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                                        Author
                                      </label>
                                      <Select
                                        value={quickEditForm.authorId}
                                        onValueChange={(val) =>
                                          setQuickEditForm({ ...quickEditForm, authorId: val })
                                        }
                                      >
                                        <SelectTrigger className="h-8 text-xs">
                                          <SelectValue placeholder="Author" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {meta.availableAuthors.map((a) => (
                                            <SelectItem key={a.id} value={a.id}>
                                              {a.name}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Quick Edit Buttons */}
                              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/80">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 text-xs cursor-pointer"
                                  onClick={() => setQuickEditId(null)}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  type="submit"
                                  size="sm"
                                  className="h-7 text-xs font-semibold cursor-pointer"
                                  disabled={quickEditSaving}
                                >
                                  {quickEditSaving ? 'Updating...' : 'Update'}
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
      </div>

      {/* WordPress Table Navigation Bar (BOTTOM MIRROR) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1 pb-4">
        {/* Left: Bulk Actions */}
        <div className="flex items-center gap-2">
          <div className="w-44">
            <Select value={bulkAction} onValueChange={setBulkAction}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="Bulk actions" />
              </SelectTrigger>
              <SelectContent>
                {isTrashView ? (
                  <>
                    <SelectItem value="restore">Restore</SelectItem>
                    <SelectItem value="delete_permanently">Delete Permanently</SelectItem>
                  </>
                ) : (
                  <>
                    <SelectItem value="publish">Mark as Published</SelectItem>
                    <SelectItem value="draft">Mark as Draft</SelectItem>
                    <SelectItem value="trash">Move to Trash</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>

          <Button
            size="sm"
            variant="outline"
            className="h-8 px-2.5 text-xs font-medium cursor-pointer"
            onClick={handleApplyBulkAction}
            disabled={!bulkAction || selectedIds.size === 0}
          >
            Apply
          </Button>

          {isTrashView && meta.statusCounts.TRASH > 0 && (
            <Button
              size="sm"
              variant="outline"
              className="h-8 px-2.5 text-xs text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive cursor-pointer"
              onClick={handleEmptyTrash}
            >
              <Trash2 className="h-3.5 w-3.5 mr-1" /> Empty Trash
            </Button>
          )}

          {selectedIds.size > 0 && (
            <span className="text-xs text-primary font-medium ml-1">
              {selectedIds.size} selected
            </span>
          )}
        </div>

        {/* Right: Items Count & Bottom Pagination */}
        <div className="flex items-center gap-3 self-end md:self-auto text-xs text-muted-foreground">
          <span>
            <strong className="font-semibold text-foreground">{meta.total}</strong> items
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={() => goToPage(1)}
              disabled={meta.page <= 1}
              className="h-7 w-7 rounded border border-border flex items-center justify-center hover:bg-muted disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              title="First page"
            >
              <ChevronsLeft className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => goToPage(meta.page - 1)}
              disabled={meta.page <= 1}
              className="h-7 w-7 rounded border border-border flex items-center justify-center hover:bg-muted disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              title="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            <span className="px-2 text-xs">
              <span className="font-semibold text-foreground">{meta.page}</span> of{' '}
              <span className="font-semibold text-foreground">{meta.totalPages}</span>
            </span>

            <button
              onClick={() => goToPage(meta.page + 1)}
              disabled={meta.page >= meta.totalPages}
              className="h-7 w-7 rounded border border-border flex items-center justify-center hover:bg-muted disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              title="Next page"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => goToPage(meta.totalPages)}
              disabled={meta.page >= meta.totalPages}
              className="h-7 w-7 rounded border border-border flex items-center justify-center hover:bg-muted disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              title="Last page"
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
    <Suspense fallback={<div className="p-8 text-center text-xs text-muted-foreground">Loading posts...</div>}>
      <ContentListPageContent />
    </Suspense>
  );
}
