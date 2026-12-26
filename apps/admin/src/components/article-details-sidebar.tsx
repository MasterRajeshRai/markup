'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  FileText,
  Calendar,
  User,
  Globe,
  Copy,
  Check,
  ImageIcon,
  Upload,
  Trash2,
  Tag,
  Folder,
  Plus,
  X,
  ChevronDown,
  MessageSquare,
  DollarSign,
  Pin,
  Link2,
  Sliders,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CalendarPicker } from '@/components/ui/calendar-picker';
import { cn } from '@/lib/utils';
import { buildPublicEntryUrl, normalizePublicSiteUrl } from '@/lib/site-url';
import { MediaPickerModal } from '@/components/media-picker-modal';

export interface ArticleAuthor {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string | null;
  role?: string;
  bio?: string;
}

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
}

export const DEFAULT_AUTHORS: ArticleAuthor[] = [
  {
    id: 'author_1',
    name: 'Team Mediabird Magazine',
    email: 'mediabirdmag@gmail.com',
    avatarUrl: 'https://secure.gravatar.com/avatar/77cd1765b14dd4be47388e8199eca445402866cd25420def922d0022df749e33?s=96',
    role: 'Super Administrator',
  },
  {
    id: 'author_2',
    name: 'Ashish Mishra',
    email: 'mishra2698@gmail.com',
    avatarUrl: 'https://secure.gravatar.com/avatar/ade1b58669d8755e4ea03a5c00fd749b?s=96',
    role: 'Staff Author',
  },
  {
    id: 'author_3',
    name: 'Bharadwaj Mishra',
    email: 'bharadwajmishra@yahoo.co.in',
    avatarUrl: 'https://secure.gravatar.com/avatar/619bbf34ac1052165b807d00a7a5ac7c?s=96',
    role: 'Staff Author',
  },
  {
    id: 'author_5',
    name: 'Ankita Mishra',
    email: 'tiasankita@gmail.com',
    avatarUrl: 'https://secure.gravatar.com/avatar/8fc0d2a4b34a8164769c1ea599a8b845?s=96',
    role: 'Staff Author',
  },
  {
    id: 'author_7',
    name: 'Rajesh Rai',
    email: 'techackmaster@gmail.com',
    avatarUrl: 'https://secure.gravatar.com/avatar/aaace2e7b630508e206fade361d4075d?s=96',
    role: 'Staff Author',
  },
  {
    id: 'author_145820',
    name: 'Arvind Yadav',
    email: 'arvindy8687@gmail.com',
    avatarUrl: 'https://secure.gravatar.com/avatar/2e0418108c5b6c2b553480f39bc23217?s=96',
    role: 'Staff Author',
  },
  {
    id: 'author_145979',
    name: 'Dakshesh Paneri',
    email: 'paneridakshesh@gmail.com',
    avatarUrl: 'https://secure.gravatar.com/avatar/1e2db1b220c4748c385b77a21bd2a861?s=96',
    role: 'Staff Author',
  },
];

// MediaBird Magazine primary editorial categories fallback
const MEDIABIRD_CATEGORIES: CategoryItem[] = [
  { id: 'cat_culture', name: 'Culture', slug: 'culture' },
  { id: 'cat_leisure', name: 'Leisure', slug: 'leisure' },
  { id: 'cat_newscast', name: 'Newscast', slug: 'newscast' },
  { id: 'cat_technology', name: 'Technology', slug: 'technology' },
  { id: 'cat_odyssey', name: 'Odyssey', slug: 'odyssey' },
  { id: 'cat_rendezvous', name: 'Rendezvous', slug: 'rendezvous' },
];

const STATUS_META: Record<string, { label: string; dot: string; badge: string }> = {
  DRAFT: {
    label: 'Draft',
    dot: 'bg-amber-500',
    badge: 'bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25',
  },
  IN_REVIEW: {
    label: 'In Review',
    dot: 'bg-blue-500',
    badge: 'bg-blue-500/12 text-blue-600 dark:text-blue-400 border-blue-500/25',
  },
  APPROVED: {
    label: 'Approved',
    dot: 'bg-indigo-500',
    badge: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 border-indigo-500/25',
  },
  SCHEDULED: {
    label: 'Scheduled',
    dot: 'bg-violet-500',
    badge: 'bg-violet-500/12 text-violet-600 dark:text-violet-400 border-violet-500/25',
  },
  PUBLISHED: {
    label: 'Published',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
  },
  ARCHIVED: {
    label: 'Archived',
    dot: 'bg-slate-400',
    badge: 'bg-muted text-muted-foreground border-border',
  },
};

export interface ArticleDetailsSidebarProps {
  status: string;
  onStatusChange: (status: string) => void;
  scheduledDate: string;
  onScheduledDateChange: (date: string) => void;
  slug: string;
  onSlugChange: (slug: string) => void;
  typeSlug: string;
  publicSiteUrl?: string;
  fieldsData: Record<string, any>;
  onUpdateFieldsData: (updated: Record<string, any>) => void;
  title: string;
  className?: string;
  author?: ArticleAuthor | null;
  onAuthorChange?: (author: ArticleAuthor) => void;
}

/** Resilient Author Avatar with automatic initials fallback (prevents broken image icon) */
function AuthorAvatar({ name, avatarUrl }: { name?: string; avatarUrl?: string | null }) {
  const [imgFailed, setImgFailed] = useState(false);
  useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl]);

  const initials = (name || 'TM')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  if (avatarUrl && !imgFailed) {
    return (
      <img
        src={avatarUrl}
        alt={name || 'Author'}
        onError={() => setImgFailed(true)}
        className="h-5 w-5 rounded-full object-cover shrink-0 border border-border/60"
      />
    );
  }

  return (
    <span className="h-5 w-5 rounded-full bg-primary/15 text-primary flex items-center justify-center font-semibold text-[10px] shrink-0">
      {initials || 'TM'}
    </span>
  );
}

/** Accessible pill switch toggle */
function ToggleSwitch({
  id,
  checked,
  onChange,
  label,
  description,
  icon,
  accent = 'primary',
}: {
  id: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  accent?: 'primary' | 'amber';
}) {
  return (
    <div className="flex items-start justify-between gap-3 py-1">
      <label htmlFor={id} className="cursor-pointer flex-1 min-w-0 space-y-0.5 select-none">
        <span className="text-[13px] font-medium text-foreground flex items-center gap-1.5 leading-snug">
          {icon}
          <span>{label}</span>
        </span>
        {description && (
          <span className="text-xs text-muted-foreground block leading-relaxed">
            {description}
          </span>
        )}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors cursor-pointer mt-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1',
          checked
            ? accent === 'amber'
              ? 'bg-amber-500 border-amber-500'
              : 'bg-primary border-primary'
            : 'bg-muted border-border/80'
        )}
      >
        <span
          className={cn(
            'pointer-events-none block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform',
            checked ? 'translate-x-4' : 'translate-x-0.5'
          )}
        />
      </button>
    </div>
  );
}

export function ArticleDetailsSidebar({
  status,
  onStatusChange,
  scheduledDate,
  onScheduledDateChange,
  slug,
  onSlugChange,
  typeSlug,
  publicSiteUrl,
  fieldsData,
  onUpdateFieldsData,
  title,
  className,
  author,
  onAuthorChange,
}: ArticleDetailsSidebarProps) {
  const [authorsList, setAuthorsList] = useState<ArticleAuthor[]>(DEFAULT_AUTHORS);
  const [categoriesList, setCategoriesList] = useState<CategoryItem[]>(MEDIABIRD_CATEGORIES);
  const [categoriesTaxonomyId, setCategoriesTaxonomyId] = useState<string | null>(null);
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);

  // Fetch real users/authors
  useEffect(() => {
    fetch('/api/v1/users')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.data) && data.data.length > 0) {
          const mapped: ArticleAuthor[] = data.data.map((u: any) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            avatarUrl: u.avatarUrl,
            role: u.roles?.[0]?.name || (u.id === 'author_1' ? 'Super Administrator' : 'Staff Author'),
          }));
          const idSet = new Set(mapped.map((m) => m.id));
          setAuthorsList([...mapped, ...DEFAULT_AUTHORS.filter((d) => !idSet.has(d.id))]);
        }
      })
      .catch(() => {});
  }, []);

  // Fetch real MediaBird categories & tags from taxonomies API
  useEffect(() => {
    fetch('/api/v1/taxonomies')
      .then((res) => res.json())
      .then((payload) => {
        const list = Array.isArray(payload?.data) ? payload.data : [];
        const catTax = list.find(
          (t: any) =>
            t.slug === 'categories' ||
            t.slug === 'category' ||
            String(t.name || '').toLowerCase().includes('categor')
        );
        if (catTax) {
          setCategoriesTaxonomyId(catTax.id);
          if (Array.isArray(catTax.terms) && catTax.terms.length > 0) {
            setCategoriesList(
              catTax.terms.map((term: any) => ({
                id: term.id,
                name: term.name,
                slug: term.slug,
              }))
            );
          }
        }
        const tagTax = list.find(
          (t: any) => t.slug === 'tags' || String(t.name || '').toLowerCase() === 'tags'
        );
        if (tagTax && Array.isArray(tagTax.terms) && tagTax.terms.length > 0) {
          setSuggestedTags(tagTax.terms.slice(0, 10).map((t: any) => String(t.name)));
        }
      })
      .catch(() => {});
  }, []);

  const selectedAuthorId =
    author?.id ||
    fieldsData.authorId ||
    authorsList.find((a) => a.name.toLowerCase() === (fieldsData.byline || '').toLowerCase())?.id ||
    'author_1';

  const activeAuthor =
    authorsList.find((a) => a.id === selectedAuthorId) || author || authorsList[0];

  // Real public URL
  const resolvedSiteUrl = useMemo(() => normalizePublicSiteUrl(publicSiteUrl), [publicSiteUrl]);
  const publicUrl = useMemo(
    () => buildPublicEntryUrl(resolvedSiteUrl, slug || 'post-slug', typeSlug),
    [resolvedSiteUrl, slug, typeSlug]
  );

  const [copiedUrl, setCopiedUrl] = useState(false);
  const handleCopyUrl = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(publicUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    }
  };

  // Featured Image state
  const featuredImage = fieldsData.featured_image || '';
  const featuredImageAlt = fieldsData.featured_image_alt || '';
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);

  const handleSetFeaturedImage = (url: string) => {
    const clean = url.trim();
    if (!clean) return;
    onUpdateFieldsData({ ...fieldsData, featured_image: clean });
    setShowUrlInput(false);
    setCustomImageUrl('');
  };

  const handleRemoveFeaturedImage = () => {
    onUpdateFieldsData({ ...fieldsData, featured_image: '', featured_image_alt: '' });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/v1/media/upload', {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        const url = data.assets?.[0]?.publicUrl || data.url || URL.createObjectURL(file);
        handleSetFeaturedImage(url);
      } else {
        handleSetFeaturedImage(URL.createObjectURL(file));
      }
    } catch {
      handleSetFeaturedImage(URL.createObjectURL(file));
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  // Categories selection (matches by id, slug, or name against real MediaBird taxonomies)
  const selectedCategoryIds: string[] = useMemo(() => {
    const rawArr = Array.isArray(fieldsData.categories) ? fieldsData.categories : [];
    const normalized = new Set<string>();

    const matchCategory = (val: string) => {
      const lower = String(val || '').trim().toLowerCase();
      if (!lower) return null;
      return categoriesList.find(
        (c) =>
          c.id.toLowerCase() === lower ||
          c.slug.toLowerCase() === lower ||
          c.name.toLowerCase() === lower
      );
    };

    rawArr.forEach((item: any) => {
      const val = typeof item === 'string' ? item : item?.slug || item?.id || item?.name;
      const found = matchCategory(val);
      if (found) normalized.add(found.id);
    });

    if (normalized.size === 0 && (fieldsData.category_slug || fieldsData.category)) {
      const found = matchCategory(fieldsData.category_slug || fieldsData.category);
      if (found) normalized.add(found.id);
    }

    return Array.from(normalized);
  }, [fieldsData.categories, fieldsData.category, fieldsData.category_slug, categoriesList]);

  const [categorySearch, setCategorySearch] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [showAddCat, setShowAddCat] = useState(false);
  const [creatingCat, setCreatingCat] = useState(false);

  const handleToggleCategory = (cat: CategoryItem) => {
    const exists = selectedCategoryIds.includes(cat.id);
    const nextIds = exists
      ? selectedCategoryIds.filter((id) => id !== cat.id)
      : [...selectedCategoryIds, cat.id];

    const primaryCat = categoriesList.find((c) => c.id === nextIds[0]);
    onUpdateFieldsData({
      ...fieldsData,
      categories: nextIds,
      category: primaryCat?.name || '',
      category_slug: primaryCat?.slug || '',
    });
  };

  const handleAddNewCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCatName.trim();
    if (!trimmed || creatingCat) return;

    const fallbackSlug = trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    let created: CategoryItem = {
      id: `cat_${fallbackSlug || Date.now()}`,
      name: trimmed,
      slug: fallbackSlug || `cat-${Date.now()}`,
    };

    if (categoriesTaxonomyId) {
      setCreatingCat(true);
      try {
        const res = await fetch('/api/v1/taxonomies', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'term',
            taxonomyId: categoriesTaxonomyId,
            name: trimmed,
            slug: fallbackSlug,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.term?.id) {
            created = {
              id: data.term.id,
              name: data.term.name,
              slug: data.term.slug,
            };
          }
        }
      } catch {
        // Fallback to local state if API unavailable
      } finally {
        setCreatingCat(false);
      }
    }

    setCategoriesList((prev) =>
      prev.some((c) => c.slug === created.slug) ? prev : [...prev, created]
    );
    const nextIds = [...selectedCategoryIds, created.id];
    onUpdateFieldsData({
      ...fieldsData,
      categories: nextIds,
      category: fieldsData.category || created.name,
      category_slug: fieldsData.category_slug || created.slug,
    });
    setNewCatName('');
    setShowAddCat(false);
  };

  // Tags state (clean empty default — zero stale mock tags)
  const tagsList: string[] = Array.isArray(fieldsData.tags) ? fieldsData.tags : [];
  const [tagInput, setTagInput] = useState('');

  const handleAddTag = (rawTag: string) => {
    const trimmed = rawTag.trim().replace(/^#/, '');
    if (!trimmed) return;
    if (tagsList.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      setTagInput('');
      return;
    }
    onUpdateFieldsData({ ...fieldsData, tags: [...tagsList, trimmed] });
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    onUpdateFieldsData({
      ...fieldsData,
      tags: tagsList.filter((t) => t !== tagToRemove),
    });
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddTag(tagInput);
    }
  };

  // Summary helpers for accordion badges
  const visibility = fieldsData.visibility || 'public';
  const statusInfo = STATUS_META[status] || STATUS_META.DRAFT;
  const primaryCategoryName =
    categoriesList.find((c) => c.id === selectedCategoryIds[0])?.name ||
    fieldsData.category ||
    'Uncategorized';
  const excerptLength = (fieldsData.summary || '').trim().length;
  const filteredCategories = categoriesList.filter((c) =>
    c.name.toLowerCase().includes(categorySearch.toLowerCase())
  );

  return (
    <div className={cn('flex flex-col h-full bg-card overflow-y-auto thin-scrollbar divide-y divide-border/60', className)}>
      {/* ── 1. PUBLISHING & AUTHOR ─────────────────────────────────────────── */}
      <details open className="editor-accordion group">
        <summary className="flex items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/35 transition-colors">
          <div className="flex items-center gap-2 min-w-0">
            <Calendar className="h-4 w-4 text-primary shrink-0" />
            <span className="text-[13px] font-semibold text-foreground">Publishing</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border',
                statusInfo.badge
              )}
            >
              <span className={cn('h-1.5 w-1.5 rounded-full', statusInfo.dot)} />
              <span>{statusInfo.label}</span>
            </span>
            <ChevronDown className="accordion-chevron h-4 w-4 text-muted-foreground" />
          </div>
        </summary>

        <div className="px-4 pb-4 pt-1 space-y-4">
          {/* Status + Visibility 2-Column Grid */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-muted-foreground block">Status</label>
              <Select value={status} onValueChange={onStatusChange}>
                <SelectTrigger className="w-full h-8.5 text-[13px] bg-muted/25 hover:bg-muted/40 transition-colors">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DRAFT">Draft</SelectItem>
                  <SelectItem value="IN_REVIEW">In Review</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="SCHEDULED">Scheduled</SelectItem>
                  <SelectItem value="PUBLISHED">Published</SelectItem>
                  <SelectItem value="ARCHIVED">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-muted-foreground block">Visibility</label>
              <Select
                value={visibility}
                onValueChange={(val) => onUpdateFieldsData({ ...fieldsData, visibility: val })}
              >
                <SelectTrigger className="w-full h-8.5 text-[13px] bg-muted/25 hover:bg-muted/40 transition-colors">
                  <SelectValue placeholder="Visibility" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                  <SelectItem value="password">Password</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Conditional Scheduled Date Picker */}
          {status === 'SCHEDULED' && (
            <div className="space-y-2 p-3 rounded-xl border bg-violet-500/8 border-violet-500/25">
              <label className="text-xs font-medium text-violet-700 dark:text-violet-300 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                <span>Go-Live Date &amp; Time</span>
              </label>
              <CalendarPicker
                value={scheduledDate}
                onChange={onScheduledDateChange}
                placeholder="Choose publish time"
                className="h-9 text-[13px]"
              />
            </div>
          )}

          {/* Author Selector (with inline avatar — zero duplicate preview box) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-muted-foreground" />
                <span>Author</span>
              </label>
              <Link
                href="/admin/users"
                className="text-[11px] text-primary hover:underline font-medium"
              >
                Manage authors
              </Link>
            </div>
            <Select
              value={selectedAuthorId}
              onValueChange={(val) => {
                const found = authorsList.find((a) => a.id === val);
                if (found) {
                  if (onAuthorChange) onAuthorChange(found);
                  onUpdateFieldsData({
                    ...fieldsData,
                    authorId: found.id,
                    byline: found.name,
                  });
                }
              }}
            >
              <SelectTrigger className="w-full h-8.5 text-[13px] bg-muted/25 hover:bg-muted/40 transition-colors">
                <div className="flex items-center gap-2 min-w-0 truncate">
                  <AuthorAvatar name={activeAuthor?.name} avatarUrl={activeAuthor?.avatarUrl} />
                  <span className="truncate font-medium text-foreground">
                    {activeAuthor?.name || 'Select author'}
                  </span>
                </div>
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {authorsList.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    <div className="flex items-center gap-2">
                      <AuthorAvatar name={a.name} avatarUrl={a.avatarUrl} />
                      <span className="font-medium truncate">{a.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Compact URL Slug + Live Permalink */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                <span>URL Slug</span>
              </label>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline cursor-pointer"
              >
                {copiedUrl ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-500" />
                    <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy link</span>
                  </>
                )}
              </button>
            </div>
            <Input
              value={slug}
              onChange={(e) => onSlugChange(e.target.value)}
              className="h-8.5 text-xs font-mono bg-muted/25 hover:bg-muted/40 focus:bg-background transition-colors"
              placeholder="article-url-slug"
            />
            <p className="text-[11px] text-muted-foreground font-mono truncate" title={publicUrl}>
              {publicUrl}
            </p>
          </div>

          {/* Stick to Top Toggle */}
          <div className="pt-2 border-t border-border/60">
            <ToggleSwitch
              id="isPinned"
              checked={Boolean(fieldsData.is_featured)}
              onChange={(next) => onUpdateFieldsData({ ...fieldsData, is_featured: next })}
              label="Feature on Homepage"
              description="Pin this post to featured slots and top of archives."
              icon={<Pin className="h-3.5 w-3.5 text-amber-500" />}
            />
          </div>
        </div>
      </details>

      {/* ── 2. FEATURED IMAGE ──────────────────────────────────────────────── */}
      <details open className="editor-accordion group">
        <summary className="flex items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/35 transition-colors">
          <div className="flex items-center gap-2 min-w-0">
            <ImageIcon className="h-4 w-4 text-blue-500 shrink-0" />
            <span className="text-[13px] font-semibold text-foreground">Featured Image</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span
              className={cn(
                'px-2 py-0.5 rounded-full text-[11px] font-medium',
                featuredImage
                  ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              {featuredImage ? 'Set' : 'None'}
            </span>
            <ChevronDown className="accordion-chevron h-4 w-4 text-muted-foreground" />
          </div>
        </summary>

        <div className="px-4 pb-4 pt-1 space-y-3">
          {featuredImage ? (
            <div className="space-y-3">
              <div className="relative rounded-xl overflow-hidden border border-border/70 bg-muted/30 aspect-[16/9] group/cover">
                <img
                  src={featuredImage}
                  alt={featuredImageAlt || title || 'Featured cover'}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover/cover:scale-[1.02]"
                />
                <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/75 via-black/40 to-transparent flex items-center justify-between gap-1.5 opacity-95 sm:opacity-0 sm:group-hover/cover:opacity-100 transition-opacity">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsMediaPickerOpen(true)}
                      className="px-2.5 py-1 rounded-md bg-white/95 text-slate-900 font-medium text-xs hover:bg-white cursor-pointer shadow-xs"
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowUrlInput((v) => !v)}
                      className="px-2 py-1 rounded-md bg-white/20 text-white backdrop-blur-xs font-medium text-xs hover:bg-white/30 cursor-pointer"
                    >
                      URL
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveFeaturedImage}
                    className="p-1.5 rounded-md bg-red-600/90 text-white hover:bg-red-600 cursor-pointer"
                    title="Remove featured image"
                    aria-label="Remove featured image"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground block">
                  Alt Text <span className="font-normal opacity-75">(SEO &amp; Accessibility)</span>
                </label>
                <Input
                  value={featuredImageAlt}
                  onChange={(e) =>
                    onUpdateFieldsData({ ...fieldsData, featured_image_alt: e.target.value })
                  }
                  placeholder="Describe the cover image..."
                  className="h-9 text-[13px] bg-background"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <label className="relative border border-dashed border-border/80 hover:border-primary/60 rounded-xl px-3.5 py-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors bg-muted/15 hover:bg-muted/35">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="sr-only"
                  disabled={isUploading}
                />
                <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <Upload className={cn('h-4 w-4', isUploading && 'animate-bounce')} />
                </div>
                <div className="text-center space-y-0.5">
                  <span className="text-xs font-medium text-foreground block">
                    {isUploading ? 'Uploading image...' : 'Upload cover image'}
                  </span>
                  <span className="text-[11px] text-muted-foreground block">
                    1200 × 630 px · WebP, JPG, PNG
                  </span>
                </div>
              </label>

              <div className="grid grid-cols-2 gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsMediaPickerOpen(true)}
                  className="h-8 text-xs gap-1.5 font-medium cursor-pointer"
                >
                  <Folder className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                  <span>Library</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowUrlInput((v) => !v)}
                  className="h-8 text-xs gap-1.5 font-medium cursor-pointer"
                >
                  <Link2 className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>Paste URL</span>
                </Button>
              </div>
            </div>
          )}

          {showUrlInput && (
            <div className="p-2.5 rounded-xl border bg-muted/25 space-y-2">
              <label className="text-xs font-medium text-foreground block">Direct Image URL</label>
              <div className="flex gap-1.5">
                <Input
                  value={customImageUrl}
                  onChange={(e) => setCustomImageUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSetFeaturedImage(customImageUrl);
                    }
                  }}
                  placeholder="https://..."
                  className="h-8 text-xs bg-background flex-1"
                  autoFocus
                />
                <Button
                  type="button"
                  size="sm"
                  className="h-8 text-xs px-3 cursor-pointer"
                  onClick={() => handleSetFeaturedImage(customImageUrl)}
                  disabled={!customImageUrl.trim()}
                >
                  Apply
                </Button>
              </div>
            </div>
          )}
        </div>
      </details>

      {/* ── 3. CATEGORIES & TAGS ───────────────────────────────────────────── */}
      <details open className="editor-accordion group">
        <summary className="flex items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/35 transition-colors">
          <div className="flex items-center gap-2 min-w-0">
            <Folder className="h-4 w-4 text-amber-500 shrink-0" />
            <span className="text-[13px] font-semibold text-foreground">Categories &amp; Tags</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-muted text-muted-foreground max-w-[120px] truncate">
              {primaryCategoryName}
            </span>
            <ChevronDown className="accordion-chevron h-4 w-4 text-muted-foreground" />
          </div>
        </summary>

        <div className="px-4 pb-4 pt-1 space-y-4">
          {/* Categories Pill Grid */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Categories ({selectedCategoryIds.length})
              </span>
              <button
                type="button"
                onClick={() => setShowAddCat((v) => !v)}
                className="text-[11px] text-primary hover:underline font-medium inline-flex items-center gap-0.5 cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                <span>{showAddCat ? 'Close' : 'New'}</span>
              </button>
            </div>

            {categoriesList.length > 8 && (
              <Input
                value={categorySearch}
                onChange={(e) => setCategorySearch(e.target.value)}
                placeholder="Filter categories..."
                className="h-8 text-xs bg-background"
              />
            )}

            <div className="grid grid-cols-2 gap-1.5">
              {filteredCategories.map((cat) => {
                const isSelected = selectedCategoryIds.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleToggleCategory(cat)}
                    className={cn(
                      'flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs font-medium text-left transition-all cursor-pointer truncate',
                      isSelected
                        ? 'bg-primary/10 border-primary/40 text-primary shadow-2xs'
                        : 'bg-background border-border/70 text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    )}
                  >
                    <span
                      className={cn(
                        'h-3.5 w-3.5 rounded-full flex items-center justify-center shrink-0 border transition-colors',
                        isSelected
                          ? 'bg-primary border-primary text-primary-foreground'
                          : 'border-muted-foreground/35 bg-transparent'
                      )}
                    >
                      {isSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </span>
                    <span className="truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>

            {showAddCat && (
              <form onSubmit={handleAddNewCategory} className="flex gap-1.5 pt-1">
                <Input
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Category name..."
                  className="h-8 text-xs bg-background flex-1"
                  autoFocus
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={!newCatName.trim() || creatingCat}
                  className="h-8 text-xs px-3 cursor-pointer"
                >
                  {creatingCat ? '...' : 'Add'}
                </Button>
              </form>
            )}
          </div>

          {/* Tags Sub-section */}
          <div className="space-y-2 pt-3 border-t border-border/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5 text-emerald-500" />
                <span>Tags ({tagsList.length})</span>
              </span>
            </div>

            <div className="flex gap-1.5">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="Type a tag and press Enter..."
                className="h-8 text-xs bg-background flex-1"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 text-xs px-2.5 cursor-pointer"
                onClick={() => handleAddTag(tagInput)}
                disabled={!tagInput.trim()}
              >
                Add
              </Button>
            </div>

            {tagsList.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {tagsList.map((tg) => (
                  <span
                    key={tg}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-muted/80 border border-border/60 text-foreground"
                  >
                    <span>{tg}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tg)}
                      className="text-muted-foreground hover:text-destructive cursor-pointer ml-0.5"
                      aria-label={`Remove tag ${tg}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {suggestedTags.filter((st) => !tagsList.includes(st)).length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {suggestedTags
                  .filter((st) => !tagsList.includes(st))
                  .slice(0, 6)
                  .map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleAddTag(st)}
                      className="text-[11px] px-2 py-0.5 rounded-full border border-dashed border-border hover:border-primary/50 hover:text-primary text-muted-foreground transition-colors cursor-pointer"
                    >
                      + {st}
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>
      </details>

      {/* ── 4. EXCERPT ─────────────────────────────────────────────────────── */}
      <details className="editor-accordion group">
        <summary className="flex items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/35 transition-colors">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="h-4 w-4 text-violet-500 shrink-0" />
            <span className="text-[13px] font-semibold text-foreground">Excerpt</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-muted text-muted-foreground">
              {excerptLength > 0 ? `${excerptLength} chars` : 'Optional'}
            </span>
            <ChevronDown className="accordion-chevron h-4 w-4 text-muted-foreground" />
          </div>
        </summary>

        <div className="px-4 pb-4 pt-1 space-y-2">
          <textarea
            rows={4}
            value={fieldsData.summary || ''}
            onChange={(e) => onUpdateFieldsData({ ...fieldsData, summary: e.target.value })}
            placeholder="Write a concise summary for article cards, feeds, and social previews..."
            className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-[13px] resize-none focus:outline-none focus:ring-2 focus:ring-ring/30 leading-relaxed"
          />
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Shown on cards &amp; RSS feeds</span>
            <span
              className={cn(
                excerptLength >= 120 && excerptLength <= 165
                  ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                  : ''
              )}
            >
              {excerptLength} / 160
            </span>
          </div>
        </div>
      </details>

      {/* ── 5. DISCUSSION & MONETIZATION ───────────────────────────────────── */}
      <details className="editor-accordion group">
        <summary className="flex items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/35 transition-colors">
          <div className="flex items-center gap-2 min-w-0">
            <Sliders className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="text-[13px] font-semibold text-foreground">Discussion &amp; Ads</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-muted text-muted-foreground">
              {fieldsData.disableAds ? 'Ads Off' : 'Standard'}
            </span>
            <ChevronDown className="accordion-chevron h-4 w-4 text-muted-foreground" />
          </div>
        </summary>

        <div className="px-4 pb-4 pt-1 space-y-3">
          <ToggleSwitch
            id="allowComments"
            checked={fieldsData.allowComments !== false}
            onChange={(next) => onUpdateFieldsData({ ...fieldsData, allowComments: next })}
            label="Allow Reader Comments"
            description="Show the discussion thread beneath this post."
            icon={<MessageSquare className="h-3.5 w-3.5 text-blue-500" />}
          />

          <div className="pt-2 border-t border-border/60">
            <ToggleSwitch
              id="disableAds"
              checked={Boolean(fieldsData.disableAds)}
              onChange={(next) => onUpdateFieldsData({ ...fieldsData, disableAds: next })}
              label="Suppress Ads on Post"
              description="Hide in-article AdSense units for sponsored or sensitive stories."
              icon={<DollarSign className="h-3.5 w-3.5 text-amber-500" />}
              accent="amber"
            />
          </div>

          {!fieldsData.disableAds && (
            <div className="pt-2 space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground block">
                In-Article Ad Density
              </label>
              <Select
                value={fieldsData.adInjectionRule || 'default'}
                onValueChange={(val) => onUpdateFieldsData({ ...fieldsData, adInjectionRule: val })}
              >
                <SelectTrigger className="w-full h-9 text-[13px] bg-background">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Global Default (P2, P5, P9)</SelectItem>
                  <SelectItem value="conservative">Conservative (P3 Only)</SelectItem>
                  <SelectItem value="aggressive">High Yield (P1, P3, P5, P7)</SelectItem>
                  <SelectItem value="header_only">Header &amp; Sidebar Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </details>

      <MediaPickerModal
        open={isMediaPickerOpen}
        onOpenChange={setIsMediaPickerOpen}
        title="Select Featured Image"
        description="Choose an asset from your Cloudflare R2 Media Library or upload a new image."
        onSelect={(media) => {
          onUpdateFieldsData({
            ...fieldsData,
            featured_image: media.url,
            featured_image_alt: media.altText || fieldsData.featured_image_alt || '',
          });
          setIsMediaPickerOpen(false);
        }}
      />
    </div>
  );
}
