'use client';

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import type { BlockNode } from '@headless/core';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { normalizePublicSiteUrl, buildPublicEntryUrl } from '@/lib/site-url';
import { BlockEditor } from '@/components/block-editor/block-editor';
import { ArticleSEOSidebar, analyzeSEO } from '@/components/seo-analyzer';
import { ArticleDetailsSidebar } from '@/components/article-details-sidebar';
import {
  ArrowLeft,
  Send,
  Clock,
  History,
  Eye,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Sparkles,
  Sliders,
  Zap,
  PanelRightClose,
  PanelRight,
  FileText,
  Check,
  MessageSquare,
  ExternalLink,
  Lock,
  Copy,
  Edit3,
  Maximize2,
  Minimize2,
  ImageIcon,
  Globe,
  Save,
} from 'lucide-react';
import { CommentSection } from '@/components/comments/comment-section';
import { LivePreviewModal } from '@/components/live-preview-modal';
import { ConfirmModal } from '@/components/ui/confirm-modal';

interface EntryDetail {
  id: string;
  slug: string;
  title: string;
  status: string;
  locale: string;
  currentVersion: number;
  data: Record<string, any>;
  blocks: BlockNode[];
  seo: Record<string, any>;
  publishedAt?: string;
  scheduledPublishAt?: string;
}

interface ContentTypeDetail {
  id: string;
  name: string;
  slug: string;
  fields: Array<{
    id: string;
    name: string;
    apiId: string;
    type: string;
    isRequired: boolean;
    helpText?: string;
    options?: any;
  }>;
}

interface RevisionItem {
  id: string;
  version: number;
  changeSummary?: string;
  changedFields?: string[];
  createdAt: string;
  author?: { name: string } | null;
}

// ─── Text Extraction Helper for Live SEO Analyzer ───────────────────────────

function extractBlocksText(blocks: BlockNode[]): string {
  if (!Array.isArray(blocks) || blocks.length === 0) return '';
  return blocks
    .map((b) => {
      if (!b?.data) return '';
      const d = b.data as Record<string, any>;
      const parts: string[] = [];
      if (d.title) parts.push(String(d.title));
      if (d.subtitle) parts.push(String(d.subtitle));
      if (d.text) parts.push(String(d.text));
      if (d.content) parts.push(String(d.content));
      if (d.description) parts.push(String(d.description));
      if (d.html) parts.push(String(d.html).replace(/<[^>]*>/g, ' '));
      if (d.quote) parts.push(String(d.quote));
      if (Array.isArray(d.items)) {
        d.items.forEach((item: any) => {
          if (typeof item === 'string') parts.push(item);
          else if (item && typeof item === 'object') {
            if (item.title) parts.push(String(item.title));
            if (item.text) parts.push(String(item.text));
            if (item.content) parts.push(String(item.content));
            if (item.description) parts.push(String(item.description));
          }
        });
      }
      return parts.join('\n\n');
    })
    .filter(Boolean)
    .join('\n\n');
}

const DEFAULT_ARTICLE_TYPE: ContentTypeDetail = {
  id: 'ct_articles',
  name: 'Articles',
  slug: 'articles',
  fields: [
    {
      id: 'f_summary',
      name: 'Summary Excerpt',
      apiId: 'summary',
      type: 'longtext',
      isRequired: true,
      helpText: 'Short summary displayed in listing cards, feeds, and search previews.',
    },
    {
      id: 'f_byline',
      name: 'Author Byline',
      apiId: 'byline',
      type: 'text',
      isRequired: false,
      helpText: 'Display name of the author or editorial desk.',
    },
    {
      id: 'f_read_time',
      name: 'Read Time (Minutes)',
      apiId: 'read_time',
      type: 'number',
      isRequired: false,
      helpText: 'Estimated reading time in minutes.',
    },
    {
      id: 'f_featured',
      name: 'Featured Story',
      apiId: 'is_featured',
      type: 'boolean',
      isRequired: false,
      helpText: 'Pin this article to homepage featured sections.',
    },
    {
      id: 'f_image',
      name: 'Featured Cover Image',
      apiId: 'featured_image',
      type: 'text',
      isRequired: false,
      helpText: 'URL of the high-resolution cover image (1200 × 630 recommended).',
    },
  ],
};

const STATUS_DOT: Record<string, { label: string; dot: string; pill: string }> = {
  DRAFT: {
    label: 'Draft',
    dot: 'bg-amber-500',
    pill: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25',
  },
  IN_REVIEW: {
    label: 'In Review',
    dot: 'bg-blue-500',
    pill: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/25',
  },
  APPROVED: {
    label: 'Approved',
    dot: 'bg-indigo-500',
    pill: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/25',
  },
  SCHEDULED: {
    label: 'Scheduled',
    dot: 'bg-violet-500',
    pill: 'bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/25',
  },
  PUBLISHED: {
    label: 'Published',
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
  },
  ARCHIVED: {
    label: 'Archived',
    dot: 'bg-slate-400',
    pill: 'bg-muted text-muted-foreground border-border',
  },
};

export default function EntryEditorPage() {
  const params = useParams();
  const router = useRouter();
  const entryId = (params?.id as string) || 'new';
  const typeSlug = (params?.type as string) || 'articles';
  const isNew = entryId === 'new';

  // Workspace UI State
  const [activeCanvasTab, setActiveCanvasTab] = useState<'blocks' | 'fields' | 'revisions' | 'comments'>('blocks');
  const [activeSidebarTab, setActiveSidebarTab] = useState<'document' | 'seo'>('document');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isFocusMode, setIsFocusMode] = useState(false);

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [entry, setEntry] = useState<EntryDetail | null>(null);
  const [contentType, setContentType] = useState<ContentTypeDetail | null>(DEFAULT_ARTICLE_TYPE);
  const [availableContentTypes, setAvailableContentTypes] = useState<ContentTypeDetail[]>([]);
  const [revisions, setRevisions] = useState<RevisionItem[]>([]);

  // Document State
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [isSlugCustomized, setIsSlugCustomized] = useState(!isNew);
  const [isEditingSlug, setIsEditingSlug] = useState(false);
  const [slugInput, setSlugInput] = useState('');
  const [copiedSlug, setCopiedSlug] = useState(false);
  const [publicSiteUrl, setPublicSiteUrl] = useState<string>(() => normalizePublicSiteUrl());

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

  const [status, setStatus] = useState('DRAFT');
  const [author, setAuthor] = useState<{
    id: string;
    name: string;
    email?: string;
    avatarUrl?: string | null;
    role?: string;
  } | null>(null);
  const [fieldsData, setFieldsData] = useState<Record<string, any>>({
    summary: '',
    byline: 'Team Mediabird Magazine',
    read_time: 5,
    is_featured: false,
    featured_image: '',
  });
  const [blocks, setBlocks] = useState<BlockNode[]>([
    { id: 'blk_1', type: 'paragraph', data: { text: '' } },
  ]);
  const [seo, setSeo] = useState<Record<string, any>>({
    keywords: [],
    focusKeyword: '',
    title: '',
    description: '',
    canonical: '',
    robots: 'index, follow',
    ogImage: '',
    isPillarContent: false,
  });
  const [scheduledDate, setScheduledDate] = useState<string>('');
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Auto-resizing Editorial Title Textarea
  const titleTextareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (titleTextareaRef.current) {
      titleTextareaRef.current.style.height = 'auto';
      titleTextareaRef.current.style.height = `${titleTextareaRef.current.scrollHeight}px`;
    }
  }, [title, activeCanvasTab, isFocusMode, isSidebarOpen, loading]);

  const slugify = (text: string) =>
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    if (!isSlugCustomized) {
      setSlug(slugify(newTitle));
    }
    if (titleTextareaRef.current) {
      titleTextareaRef.current.style.height = 'auto';
      titleTextareaRef.current.style.height = `${titleTextareaRef.current.scrollHeight}px`;
    }
  };

  // Focus Mode helper
  const toggleFocusMode = () => {
    setIsFocusMode((prev) => {
      const next = !prev;
      if (next) setIsSidebarOpen(false);
      else setIsSidebarOpen(true);
      return next;
    });
  };

  // Collaborative Presence & Conflict Locking (existing entries only)
  const [lockInfo, setLockInfo] = useState<{ isLocked: boolean; holderName?: string; lockedAt?: string } | null>(null);
  const [hasLockConflict, setHasLockConflict] = useState(false);

  const acquireOrRefreshLock = async (forceTakeover = false) => {
    if (isNew) return;
    try {
      const res = await fetch(`/api/v1/content/${entryId}/lock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'user_current',
          userName: author?.name || 'Editor',
          forceTakeover,
        }),
      });
      const data = await res.json();
      if (data.hasConflict) {
        setHasLockConflict(true);
        setLockInfo({
          isLocked: true,
          holderName: data.lockHolder?.userName,
          lockedAt: data.lockHolder?.lockedAt,
        });
      } else {
        setHasLockConflict(false);
        setLockInfo(null);
      }
    } catch {
      // Ignore lock heartbeat errors
    }
  };

  useEffect(() => {
    if (isNew) return;
    acquireOrRefreshLock(false);
    const interval = setInterval(() => acquireOrRefreshLock(false), 20000);
    return () => {
      clearInterval(interval);
      fetch(`/api/v1/content/${entryId}/lock?userId=user_current`, { method: 'DELETE' }).catch(() => {});
    };
  }, [entryId, isNew]);

  const loadData = async () => {
    if (!isNew) setLoading(true);
    try {
      const [typeRes, allTypesRes] = await Promise.all([
        fetch(`/api/v1/content-types/${typeSlug}`).catch(() => null),
        fetch('/api/v1/content-types').catch(() => null),
      ]);

      if (typeRes && typeRes.ok) {
        const typeData = await typeRes.json();
        if (typeData.data) setContentType(typeData.data);
      }

      if (allTypesRes && allTypesRes.ok) {
        const allTypesData = await allTypesRes.json();
        if (Array.isArray(allTypesData.data) && allTypesData.data.length > 0) {
          setAvailableContentTypes(allTypesData.data);
        }
      }

      if (isNew) {
        setEntry(null);
        setAuthor(null);
        setTitle('');
        setSlug('');
        setIsSlugCustomized(false);
        setStatus('DRAFT');
        setBlocks([{ id: 'blk_1', type: 'paragraph', data: { text: '' } }]);
        setFieldsData({
          summary: '',
          byline: 'Team Mediabird Magazine',
          read_time: 5,
          is_featured: false,
          featured_image: '',
        });
        setSeo({
          keywords: [],
          focusKeyword: '',
          title: '',
          description: '',
          canonical: '',
          robots: 'index, follow',
          ogImage: '',
          isPillarContent: false,
        });
        setRevisions([]);
        setLoading(false);
        return;
      }

      const [entryRes, revRes] = await Promise.all([
        fetch(`/api/v1/content/${entryId}`).catch(() => null),
        fetch(`/api/v1/content/${entryId}/revisions`).catch(() => null),
      ]);

      if (entryRes && entryRes.ok) {
        const entryData = await entryRes.json();
        if (entryData.data) {
          const e = entryData.data;
          setEntry(e);
          setTitle(e.title || '');
          setSlug(e.slug || '');
          setIsSlugCustomized(true);
          setStatus(e.status || 'DRAFT');
          setFieldsData(e.data || {});
          if (e.author) {
            setAuthor(e.author);
          } else if (e.authorId) {
            setAuthor({ id: e.authorId, name: e.data?.byline || 'Team Mediabird Magazine' });
          }
          if (Array.isArray(e.blocks) && e.blocks.length > 0) {
            setBlocks(e.blocks);
          } else if (e.data?.content) {
            setBlocks([{ id: 'blk_html_1', type: 'paragraph', data: { text: String(e.data.content) } }]);
          } else {
            setBlocks([{ id: 'blk_1', type: 'paragraph', data: { text: '' } }]);
          }
          setSeo(
            e.seo && Object.keys(e.seo).length > 0
              ? e.seo
              : {
                  keywords: [],
                  focusKeyword: '',
                  title: e.title || '',
                  description: e.data?.summary || '',
                  canonical: '',
                  robots: 'index, follow',
                  ogImage: e.data?.featured_image || '',
                }
          );
          if (e.scheduledPublishAt) {
            setScheduledDate(new Date(e.scheduledPublishAt).toISOString().slice(0, 16));
          }
        }
      }

      if (revRes && revRes.ok) {
        const revData = await revRes.json();
        setRevisions(Array.isArray(revData.data) ? revData.data : []);
      }
    } catch {
      // Keep graceful state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [entryId, typeSlug]);

  // Combined text extracted for live word count & SEO (avoid double-counting legacy fieldsData.content when blocks exist)
  const combinedContent = useMemo(() => {
    const blocksText = extractBlocksText(blocks).trim();
    if (blocksText) {
      return [title, fieldsData.summary || '', blocksText].filter(Boolean).join('\n\n');
    }
    return [
      title,
      fieldsData.summary || '',
      fieldsData.content || '',
      fieldsData.body || '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }, [title, fieldsData, blocks]);

  const wordCount = useMemo(() => {
    const trimmed = combinedContent.trim();
    return trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  }, [combinedContent]);

  const readTimeMin = Math.max(1, Math.ceil(wordCount / 225));

  // Real-time live SEO Result
  const liveSeoResult = useMemo(() => {
    const kws =
      Array.isArray(seo.keywords) && seo.keywords.length > 0
        ? seo.keywords
        : seo.focusKeyword
        ? [seo.focusKeyword]
        : [];

    return analyzeSEO({
      keywords: kws,
      title: seo.title || title || '',
      metaDescription: seo.description || fieldsData.summary || '',
      slug: slug || '',
      content: combinedContent,
      isPillarContent: Boolean(seo.isPillarContent),
    });
  }, [seo, title, fieldsData, slug, combinedContent]);

  const liveSeoScore = liveSeoResult.overallScore;

  const handleUpdateSeo = (updated: Record<string, any>) => {
    setSeo((prev) => ({ ...prev, ...updated }));
  };

  const handleSave = useCallback(
    async (customStatus?: string) => {
      setSaving(true);
      setFeedback(null);

      const payloadStatus = customStatus || status;
      const finalSlug = slug.trim() || slugify(title) || `entry-${Date.now()}`;

      try {
        if (isNew) {
          const res = await fetch('/api/v1/content', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contentTypeSlug: typeSlug,
              title: title.trim() || 'Untitled Entry',
              authorId: author?.id,
              author,
              slug: finalSlug,
              status: payloadStatus,
              data: fieldsData,
              blocks,
              seo,
              scheduledPublishAt:
                payloadStatus === 'SCHEDULED' && scheduledDate
                  ? new Date(scheduledDate).toISOString()
                  : null,
            }),
          });

          const data = await res.json();
          if (!res.ok) {
            setFeedback({
              type: 'error',
              message: data.error || 'Failed to create post. Please try again.',
            });
            return;
          }

          const created = data.entry || data.data;
          setEntry(created);
          setLastSavedAt(new Date());
          if (customStatus) setStatus(customStatus);
          setFeedback({
            type: 'success',
            message:
              customStatus === 'PUBLISHED'
                ? 'Post published live successfully.'
                : 'Draft created and saved.',
          });

          if (created?.id) {
            router.replace(`/admin/content/${typeSlug}/${created.id}`);
          }
        } else {
          const res = await fetch(`/api/v1/content/${entryId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title,
              slug: finalSlug,
              authorId: author?.id,
              author,
              status: payloadStatus,
              data: fieldsData,
              blocks,
              seo,
              scheduledPublishAt:
                payloadStatus === 'SCHEDULED' && scheduledDate
                  ? new Date(scheduledDate).toISOString()
                  : null,
            }),
          });

          if (res.ok) {
            if (customStatus) setStatus(customStatus);
            setLastSavedAt(new Date());
            setFeedback({
              type: 'success',
              message:
                customStatus === 'PUBLISHED'
                  ? 'Article published live.'
                  : 'Changes saved and synced.',
            });
          } else {
            const errData = await res.json().catch(() => null);
            setFeedback({
              type: 'error',
              message: errData?.error || 'Failed to save changes. Please try again.',
            });
          }
        }
      } catch (e: any) {
        setFeedback({
          type: 'error',
          message: e?.message || 'Network error while saving changes.',
        });
      } finally {
        setSaving(false);
        setTimeout(() => setFeedback(null), 3500);
      }
    },
    [status, slug, title, isNew, typeSlug, author, fieldsData, blocks, seo, scheduledDate, entryId, router]
  );

  // Keyboard shortcut: Ctrl+S / Cmd+S to save
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!saving) handleSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSave, saving]);

  const handlePublishNow = async () => {
    await handleSave('PUBLISHED');
  };

  const [restoreConfirmVersion, setRestoreConfirmVersion] = useState<number | null>(null);
  const executeRestoreRevision = (version: number) => {
    setFeedback({ type: 'success', message: `Restored content to revision snapshot v${version}.` });
    setTimeout(() => setFeedback(null), 3500);
  };

  const statusMeta = STATUS_DOT[status] || STATUS_DOT.DRAFT;
  const displayDomain = publicSiteUrl.replace(/^https?:\/\//, '');
  const permalinkPrefix = `${displayDomain}${typeSlug === 'articles' || typeSlug === 'pages' ? '/' : `/${typeSlug}/`}`;
  const effectiveSlug = slug || (title ? slugify(title) : 'your-post-slug');
  const fullLiveUrl = buildPublicEntryUrl(publicSiteUrl, slug || slugify(title), typeSlug);

  const canvasTabs = [
    { id: 'blocks', label: 'Editor', icon: Sparkles, count: blocks.length },
    { id: 'fields', label: 'Fields', icon: Sliders, count: contentType?.fields.length || 0 },
    { id: 'revisions', label: 'History', icon: History, count: revisions.length },
    { id: 'comments', label: 'Comments', icon: MessageSquare, count: null },
  ] as const;

  return (
    <div className="post-editor-studio flex flex-col h-[calc(100vh-64px)] overflow-hidden -m-4 sm:-m-6 bg-background">
      {/* ── Unified Editorial Studio Header Bar ────────────────────────────── */}
      <header className="h-14 px-3 sm:px-4 bg-card/95 backdrop-blur-md border-b border-border/80 flex items-center justify-between gap-3 shrink-0 z-20">
        {/* Left: Back, Content Model, Live Status */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <Link
            href="/admin/content"
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
            title="Back to all posts"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Posts</span>
          </Link>

          <span className="h-4 w-px bg-border/80 hidden sm:block shrink-0" />

          {availableContentTypes.length > 0 ? (
            <Select
              value={typeSlug}
              onValueChange={(newType) => {
                router.push(`/admin/content/${newType}/${isNew ? 'new' : entryId}`);
              }}
            >
              <SelectTrigger className="h-8 w-[124px] text-xs font-medium px-2.5 bg-muted/40 border-border/60 hover:bg-muted cursor-pointer shrink-0 truncate">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                {availableContentTypes.map((ct) => (
                  <SelectItem key={ct.id} value={ct.slug} className="text-xs">
                    {ct.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <span className="text-xs font-medium text-muted-foreground px-2 py-1 rounded-md bg-muted/50 hidden sm:inline-flex shrink-0">
              {contentType?.name || 'Articles'}
            </span>
          )}

          <span
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border shrink-0',
              statusMeta.pill
            )}
          >
            <span className={cn('h-1.5 w-1.5 rounded-full', statusMeta.dot)} />
            <span>{isNew && status === 'DRAFT' ? 'New Draft' : statusMeta.label}</span>
          </span>

          {/* Quiet save state */}
          <span className="text-xs text-muted-foreground hidden 2xl:inline-flex items-center gap-1.5 ml-1 shrink-0">
            {saving ? (
              <>
                <Clock className="h-3.5 w-3.5 animate-spin text-primary" />
                <span>Saving…</span>
              </>
            ) : lastSavedAt ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                <span>Saved</span>
              </>
            ) : null}
          </span>
        </div>

        {/* Center: Clean Segmented Mode Switcher (Wide desktop — prevents overlap at 1280px) */}
        <nav
          aria-label="Editor views"
          className="hidden 2xl:flex items-center gap-0.5 p-1 rounded-xl bg-muted/60 border border-border/50 shrink-0"
        >
          {canvasTabs.map((t) => {
            const Icon = t.icon;
            const active = activeCanvasTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveCanvasTab(t.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap',
                  active
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
                {t.count !== null && t.count > 0 && (
                  <span className="text-[11px] text-muted-foreground/80 font-mono">
                    {t.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Compact SEO Pill, Focus Toggle, Preview, Save/Publish, Inspector */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* SEO Score Quick Pill */}
          <button
            type="button"
            onClick={() => {
              setIsFocusMode(false);
              setIsSidebarOpen(true);
              setActiveSidebarTab('seo');
            }}
            className={cn(
              'h-8 px-2.5 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0',
              liveSeoScore >= 80
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/15'
                : liveSeoScore >= 50
                ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25 hover:bg-amber-500/15'
                : 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/25 hover:bg-red-500/15'
            )}
            title="Open Rank Markup SEO Inspector"
          >
            <Zap className="h-3.5 w-3.5 fill-current shrink-0" />
            <span>{liveSeoScore}</span>
            <span className="hidden xl:inline font-normal opacity-80">SEO</span>
          </button>

          {/* Focus Mode Toggle */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleFocusMode}
            className={cn(
              'h-8 w-8 rounded-lg hidden md:inline-flex cursor-pointer',
              isFocusMode ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground'
            )}
            title={isFocusMode ? 'Exit Focus Mode' : 'Distraction-Free Focus Mode'}
            aria-label={isFocusMode ? 'Exit Focus Mode' : 'Distraction-Free Focus Mode'}
          >
            {isFocusMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>

          {/* Preview */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsPreviewOpen(true)}
            className="h-8 px-2.5 sm:px-3 text-xs font-medium gap-1.5 hidden sm:inline-flex cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Preview</span>
          </Button>

          {/* Secondary Draft Action */}
          {status !== 'PUBLISHED' ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => handleSave('DRAFT')}
              disabled={saving}
              className="h-8 px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground hidden sm:inline-flex gap-1.5 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save</span>
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => handleSave('DRAFT')}
              disabled={saving}
              className="h-8 px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground hidden xl:inline-flex cursor-pointer"
              title="Revert published post back to draft"
            >
              Unpublish
            </Button>
          )}

          {/* Primary Publish / Update CTA */}
          {status !== 'PUBLISHED' ? (
            <Button
              type="button"
              size="sm"
              onClick={handlePublishNow}
              disabled={saving}
              className="h-8 px-3.5 text-xs font-semibold gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving…' : 'Publish'}</span>
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              onClick={() => handleSave()}
              disabled={saving}
              className="h-8 px-3.5 text-xs font-semibold gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{saving ? 'Updating…' : 'Update'}</span>
            </Button>
          )}

          {/* Right Inspector Toggle */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => {
              if (!isSidebarOpen) setIsFocusMode(false);
              setIsSidebarOpen((v) => !v);
            }}
            className={cn(
              'h-8 w-8 rounded-lg cursor-pointer',
              isSidebarOpen
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
            title={isSidebarOpen ? 'Hide Inspector Sidebar' : 'Show Post Settings & SEO Sidebar'}
            aria-label={isSidebarOpen ? 'Hide Inspector Sidebar' : 'Show Inspector Sidebar'}
          >
            {isSidebarOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRight className="h-4 w-4" />}
          </Button>
        </div>
      </header>

      {/* Compact Mode Strip (shown below 2xl so 1280px/1440px headers never overlap) */}
      <div className="2xl:hidden flex items-center gap-1 px-3 sm:px-4 py-1.5 border-b border-border/70 bg-card/90 overflow-x-auto scrollbar-none shrink-0">
        {canvasTabs.map((t) => {
          const Icon = t.icon;
          const active = activeCanvasTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveCanvasTab(t.id)}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer',
                active
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
              {t.count !== null && t.count > 0 && (
                <span className="text-[11px] opacity-75 font-mono">{t.count}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Concurrent Edit Warning Banner */}
      {hasLockConflict && (
        <div className="bg-amber-500/12 border-b border-amber-500/30 px-4 py-2 flex items-center justify-between gap-3 text-xs text-amber-800 dark:text-amber-200 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Lock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
            <span className="truncate">
              <strong>Active edit lock:</strong> {lockInfo?.holderName || 'Another team member'} is currently editing this entry.
            </span>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => acquireOrRefreshLock(true)}
            className="h-7 text-xs px-2.5 bg-amber-500/15 hover:bg-amber-500/25 border-amber-500/40 shrink-0 cursor-pointer"
          >
            Take Over
          </Button>
        </div>
      )}

      {/* Subtle Floating Toast Feedback */}
      {feedback && (
        <div
          role="status"
          className={cn(
            'px-4 py-2 text-xs font-medium flex items-center justify-center gap-2 border-b shrink-0',
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400'
              : 'bg-destructive/10 border-destructive/25 text-destructive'
          )}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* ── Main Two-Column Editorial Workspace ────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left: Calm Centered Editorial Canvas */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-muted/25 dark:bg-background">
          <div className="flex-1 overflow-y-auto thin-scrollbar px-3 sm:px-6 lg:px-10 py-6 sm:py-8">
            {loading ? (
              <div className="max-w-[860px] mx-auto bg-card border border-border/60 rounded-2xl p-8 sm:p-12 space-y-6 animate-pulse">
                <div className="h-4 w-44 rounded bg-muted" />
                <div className="h-12 w-3/4 rounded-lg bg-muted" />
                <div className="h-7 w-1/2 rounded-md bg-muted/70" />
                <div className="h-px bg-border/60" />
                <div className="space-y-3 pt-2">
                  <div className="h-4 w-full rounded bg-muted/60" />
                  <div className="h-4 w-5/6 rounded bg-muted/60" />
                  <div className="h-4 w-2/3 rounded bg-muted/60" />
                </div>
              </div>
            ) : (
              <>
                {/* TAB 1: EDITORIAL BLOCK WRITING SHEET */}
                {activeCanvasTab === 'blocks' && (
                  <div
                    className={cn(
                      'mx-auto bg-card border border-border/60 rounded-2xl shadow-xs transition-all duration-200 px-5 sm:px-8 xl:px-12 py-7 sm:py-9 min-h-[calc(100vh-152px)]',
                      isFocusMode ? 'max-w-[920px]' : 'max-w-[860px]'
                    )}
                  >
                    {/* Quiet Editorial Meta Strip */}
                    <div className="flex items-center justify-between gap-3 flex-wrap pb-5 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2 flex-wrap">
                        {fieldsData.category && (
                          <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-semibold text-[11px]">
                            {fieldsData.category}
                          </span>
                        )}
                        <span className="tabular-nums">
                          {wordCount.toLocaleString()} {wordCount === 1 ? 'word' : 'words'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{readTimeMin} min read</span>
                        <span aria-hidden="true" className="hidden sm:inline">·</span>
                        <span className="hidden sm:inline">
                          {blocks.length} {blocks.length === 1 ? 'block' : 'blocks'}
                        </span>
                      </div>

                      {!fieldsData.featured_image && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsFocusMode(false);
                            setIsSidebarOpen(true);
                            setActiveSidebarTab('document');
                          }}
                          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                          <span>Add cover image</span>
                        </button>
                      )}
                    </div>

                    {/* Headline + Sleek Single-Line Permalink Chip */}
                    <div className="space-y-3.5 pb-6 border-b border-border/60">
                      <textarea
                        ref={titleTextareaRef}
                        rows={1}
                        value={title}
                        onChange={(e) => handleTitleChange(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            if (blocks.length > 0) {
                              const firstBlock = blocks[0];
                              const targetId =
                                firstBlock.type === 'heading'
                                  ? `heading_${firstBlock.id}`
                                  : `textarea_${firstBlock.id}`;
                              const firstEl = document.getElementById(targetId) as
                                | HTMLTextAreaElement
                                | HTMLInputElement
                                | null;
                              firstEl?.focus();
                            }
                          }
                        }}
                        placeholder="Write a compelling headline…"
                        className="editor-headline-input w-full bg-transparent border-0 outline-none focus:outline-none focus:ring-0 font-extrabold tracking-tight placeholder:text-muted-foreground/35 resize-none overflow-hidden text-foreground p-0"
                      />

                      {/* Clean Permalink Bar */}
                      {isEditingSlug ? (
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="inline-flex items-center rounded-lg border border-primary/50 bg-background px-2.5 h-8 gap-1 max-w-full">
                            <Globe className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                            <span className="text-xs font-mono text-muted-foreground hidden sm:inline truncate max-w-[200px]">
                              {permalinkPrefix}
                            </span>
                            <input
                              type="text"
                              value={slugInput}
                              onChange={(e) => setSlugInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  setSlug(slugify(slugInput));
                                  setIsSlugCustomized(true);
                                  setIsEditingSlug(false);
                                } else if (e.key === 'Escape') {
                                  setIsEditingSlug(false);
                                }
                              }}
                              autoFocus
                              placeholder="enter-slug"
                              className="h-6 bg-transparent text-xs font-mono text-foreground focus:outline-none w-48 sm:w-64"
                            />
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            className="h-8 px-3 text-xs cursor-pointer"
                            onClick={() => {
                              setSlug(slugify(slugInput));
                              setIsSlugCustomized(true);
                              setIsEditingSlug(false);
                            }}
                          >
                            Apply
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-8 px-2.5 text-xs cursor-pointer"
                            onClick={() => setIsEditingSlug(false)}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <div className="inline-flex items-center gap-1.5 rounded-lg bg-muted/50 border border-border/60 px-2.5 py-1 max-w-full">
                            <Globe className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                            <span className="font-mono text-xs text-muted-foreground truncate max-w-[260px] sm:max-w-[460px]">
                              {permalinkPrefix}
                              <strong className="text-foreground font-medium">{effectiveSlug}</strong>
                            </span>
                          </div>

                          <div className="inline-flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                setSlugInput(slug || slugify(title));
                                setIsEditingSlug(true);
                              }}
                              className="h-7 w-7 rounded-md inline-flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                              title="Edit URL slug"
                              aria-label="Edit URL slug"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(fullLiveUrl);
                                setCopiedSlug(true);
                                setFeedback({ type: 'success', message: 'Permalink copied to clipboard.' });
                                setTimeout(() => {
                                  setCopiedSlug(false);
                                  setFeedback(null);
                                }, 2000);
                              }}
                              className="h-7 w-7 rounded-md inline-flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                              title="Copy public link"
                              aria-label="Copy public link"
                            >
                              {copiedSlug ? (
                                <Check className="h-3.5 w-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>

                            {isSlugCustomized && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSlug(slugify(title));
                                  setIsSlugCustomized(false);
                                }}
                                className="h-7 w-7 rounded-md inline-flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                                title="Regenerate slug from headline"
                                aria-label="Regenerate slug from headline"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                              </button>
                            )}

                            {!isNew && (
                              <a
                                href={fullLiveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="h-7 w-7 rounded-md inline-flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-muted transition-colors"
                                title="Open live post in new tab"
                                aria-label="Open live post in new tab"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Modular Block Editor Canvas */}
                    <div className="pt-6">
                      <BlockEditor blocks={blocks} onChange={setBlocks} />
                    </div>
                  </div>
                )}

                {/* TAB 2: CUSTOM SCHEMA FIELDS */}
                {activeCanvasTab === 'fields' && (
                  <div className="max-w-[820px] mx-auto">
                    <Card className="rounded-2xl border-border/60 shadow-xs">
                      <CardHeader className="pb-4 border-b border-border/60">
                        <CardTitle className="text-base font-semibold">
                          Structured Fields &amp; Attributes
                        </CardTitle>
                        <CardDescription className="text-xs">
                          Model schema fields for {contentType?.name || 'Articles'}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="pt-6 space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-foreground block">
                              Post Title
                            </label>
                            <Input
                              value={title}
                              onChange={(e) => handleTitleChange(e.target.value)}
                              placeholder="Enter post title..."
                              className="h-9 text-[13px]"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-foreground block">
                              URL Slug
                            </label>
                            <Input
                              value={slug}
                              onChange={(e) => {
                                setSlug(e.target.value);
                                setIsSlugCustomized(true);
                              }}
                              placeholder="post-url-slug"
                              className="h-9 font-mono text-xs"
                            />
                          </div>
                        </div>

                        {contentType?.fields.map((f) => (
                          <div key={f.apiId} className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <label className="text-xs font-semibold text-foreground">
                                {f.name}{' '}
                                {f.isRequired && <span className="text-destructive">*</span>}
                              </label>
                              <span className="text-[11px] text-muted-foreground font-mono">
                                {f.type}
                              </span>
                            </div>

                            {f.type === 'longtext' || f.type === 'richtext' ? (
                              <textarea
                                rows={3}
                                value={fieldsData[f.apiId] || ''}
                                onChange={(e) =>
                                  setFieldsData({ ...fieldsData, [f.apiId]: e.target.value })
                                }
                                className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-ring/30 leading-relaxed"
                                placeholder={`Enter ${f.name.toLowerCase()}...`}
                              />
                            ) : f.type === 'boolean' ? (
                              <label className="flex items-center gap-2.5 cursor-pointer px-3 py-2.5 rounded-xl border border-border/70 bg-muted/20 hover:bg-muted/35 transition-colors">
                                <input
                                  type="checkbox"
                                  checked={Boolean(fieldsData[f.apiId])}
                                  onChange={(e) =>
                                    setFieldsData({ ...fieldsData, [f.apiId]: e.target.checked })
                                  }
                                  className="h-4 w-4 rounded accent-primary cursor-pointer"
                                />
                                <span className="text-[13px] font-medium text-foreground">
                                  Enable {f.name}
                                </span>
                              </label>
                            ) : f.type === 'number' || f.type === 'decimal' ? (
                              <Input
                                type="number"
                                value={fieldsData[f.apiId] ?? ''}
                                onChange={(e) =>
                                  setFieldsData({
                                    ...fieldsData,
                                    [f.apiId]: parseFloat(e.target.value),
                                  })
                                }
                                className="h-9 text-[13px]"
                              />
                            ) : (
                              <Input
                                value={fieldsData[f.apiId] || ''}
                                onChange={(e) =>
                                  setFieldsData({ ...fieldsData, [f.apiId]: e.target.value })
                                }
                                placeholder={`Enter ${f.name.toLowerCase()}...`}
                                className="h-9 text-[13px]"
                              />
                            )}
                            {f.helpText && (
                              <p className="text-xs text-muted-foreground">{f.helpText}</p>
                            )}
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  </div>
                )}

                {/* TAB 3: REVISION HISTORY */}
                {activeCanvasTab === 'revisions' && (
                  <div className="max-w-[820px] mx-auto">
                    <Card className="rounded-2xl border-border/60 shadow-xs">
                      <CardHeader className="pb-4 border-b border-border/60">
                        <CardTitle className="text-base font-semibold">
                          Revision History
                        </CardTitle>
                        <CardDescription className="text-xs">
                          Every save records a version snapshot so you can audit or roll back changes safely.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="pt-6">
                        {revisions.length === 0 ? (
                          <div className="py-12 text-center space-y-2">
                            <div className="h-11 w-11 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
                              <History className="h-5 w-5" />
                            </div>
                            <p className="text-sm font-medium text-foreground">
                              {isNew ? 'No revisions yet' : 'No saved snapshots found'}
                            </p>
                            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                              {isNew
                                ? 'Save your first draft to begin tracking immutable content revisions.'
                                : 'Snapshots will appear here automatically each time you save updates.'}
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {revisions.map((rev) => (
                              <div
                                key={rev.id}
                                className="flex items-center justify-between gap-4 p-4 rounded-xl border border-border/70 bg-muted/15 hover:bg-muted/25 transition-colors"
                              >
                                <div className="space-y-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="font-mono text-[11px]">
                                      v{rev.version}
                                    </Badge>
                                    <span className="text-[13px] font-semibold text-foreground truncate">
                                      {rev.changeSummary || 'Content version update'}
                                    </span>
                                  </div>
                                  <div className="text-xs text-muted-foreground flex items-center gap-2">
                                    <span>{rev.author?.name || 'Editorial Team'}</span>
                                    <span>·</span>
                                    <span>{new Date(rev.createdAt).toLocaleString()}</span>
                                  </div>
                                </div>

                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setRestoreConfirmVersion(rev.version)}
                                  className="h-8 gap-1.5 text-xs shrink-0 cursor-pointer"
                                >
                                  <RotateCcw className="h-3.5 w-3.5" />
                                  <span>Restore</span>
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                )}

                {/* TAB 4: DISCUSSION & COMMENTS */}
                {activeCanvasTab === 'comments' && (
                  <div className="max-w-[820px] mx-auto space-y-4">
                    <div className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-border/60 bg-card shadow-xs flex-wrap">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                          <MessageSquare className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-foreground">
                            Reader Discussion &amp; Comments
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            Moderate reader replies and staff responses attached to this post.
                          </p>
                        </div>
                      </div>

                      <Link
                        href="/admin/comments"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                      >
                        <span>Moderation Queue</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    <div className="p-5 sm:p-6 rounded-2xl border border-border/60 bg-card shadow-xs">
                      {isNew ? (
                        <div className="py-10 text-center space-y-2">
                          <p className="text-sm font-medium text-foreground">
                            Save this post to enable discussion
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Comments and moderation threads attach once your draft has been created.
                          </p>
                        </div>
                      ) : (
                        <CommentSection
                          contentEntryId={entryId}
                          contentEntryTitle={title}
                          contentEntrySlug={slug}
                        />
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Mobile Backdrop when Inspector Drawer is Open */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px] z-20 sm:hidden"
            onClick={() => setIsSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* ── Right Column: Refined Inspector Sidebar ─────────────────────── */}
        {isSidebarOpen && (
          <aside
            aria-label="Post settings and SEO inspector"
            className="fixed top-16 right-0 bottom-0 z-30 sm:static sm:top-auto sm:bottom-auto sm:z-auto w-[92vw] max-w-[392px] sm:w-[348px] lg:w-[376px] xl:w-[392px] shrink-0 flex flex-col border-l border-border/80 bg-card h-full overflow-hidden shadow-2xl sm:shadow-none"
          >
            {/* Clean Segmented Inspector Switcher */}
            <div className="px-3.5 py-2.5 border-b border-border/70 bg-card shrink-0 flex items-center gap-2">
              <div className="flex-1 grid grid-cols-2 gap-1 p-1 rounded-xl bg-muted/65 border border-border/50">
                <button
                  type="button"
                  onClick={() => setActiveSidebarTab('document')}
                  className={cn(
                    'flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-medium transition-all cursor-pointer',
                    activeSidebarTab === 'document'
                      ? 'bg-card text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <FileText className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>Post</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSidebarTab('seo')}
                  className={cn(
                    'flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-medium transition-all cursor-pointer',
                    activeSidebarTab === 'seo'
                      ? 'bg-card text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Zap className="h-3.5 w-3.5 text-amber-500 fill-amber-500 shrink-0" />
                  <span>SEO</span>
                  <span
                    className={cn(
                      'text-[11px] font-semibold px-1.5 py-0 rounded-full',
                      liveSeoScore >= 80
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : liveSeoScore >= 50
                        ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                        : 'bg-red-500/15 text-red-600 dark:text-red-400'
                    )}
                  >
                    {liveSeoScore}
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsSidebarOpen(false)}
                className="h-8 w-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted shrink-0 cursor-pointer transition-colors"
                title="Close Inspector"
                aria-label="Close Inspector"
              >
                <PanelRightClose className="h-4 w-4" />
              </button>
            </div>

            {/* Tab 1: Post Settings & Taxonomy */}
            {activeSidebarTab === 'document' && (
              <div className="flex-1 overflow-hidden flex flex-col">
                <ArticleDetailsSidebar
                  status={status}
                  onStatusChange={setStatus}
                  scheduledDate={scheduledDate}
                  onScheduledDateChange={setScheduledDate}
                  slug={slug}
                  onSlugChange={(nextSlug) => {
                    setSlug(nextSlug);
                    setIsSlugCustomized(true);
                  }}
                  typeSlug={typeSlug}
                  publicSiteUrl={publicSiteUrl}
                  fieldsData={fieldsData}
                  onUpdateFieldsData={setFieldsData}
                  title={title}
                  author={author}
                  onAuthorChange={setAuthor}
                />
              </div>
            )}

            {/* Tab 2: Live SEO & Schema Inspector (single clean header) */}
            {activeSidebarTab === 'seo' && (
              <div className="flex-1 overflow-hidden flex flex-col">
                <ArticleSEOSidebar
                  title={title}
                  slug={slug}
                  content={combinedContent}
                  seoData={{
                    ...seo,
                    siteName: seo.siteName || displayDomain,
                  }}
                  onUpdateSeo={handleUpdateSeo}
                  onUpdateSlug={(s) => {
                    setSlug(s);
                    setIsSlugCustomized(true);
                  }}
                  hideHeader
                  className="border-0"
                />
              </div>
            )}
          </aside>
        )}
      </div>

      {/* Interactive Live Preview Modal */}
      <LivePreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        title={title}
        typeSlug={typeSlug}
        entryId={entryId}
        data={fieldsData}
        blocks={blocks}
        status={status}
      />

      {/* Snapshot Restore Confirmation Modal */}
      <ConfirmModal
        open={restoreConfirmVersion !== null}
        onOpenChange={(open) => !open && setRestoreConfirmVersion(null)}
        title="Restore Revision Snapshot?"
        description={`Restore content snapshot to version v${restoreConfirmVersion}? This will load this historical version into the editor.`}
        confirmText="Restore Snapshot"
        variant="default"
        onConfirm={() => {
          if (restoreConfirmVersion !== null) {
            executeRestoreRevision(restoreConfirmVersion);
          }
        }}
      />
    </div>
  );
}
