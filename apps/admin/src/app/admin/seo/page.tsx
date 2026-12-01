'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Zap,
  Sparkles,
  Search,
  Globe,
  Share2,
  Code2,
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Smartphone,
  Monitor,
  Copy,
  Check,
  Award,
  Star,
  RefreshCw,
  Plus,
  X,
  BookOpen,
  Settings,
  Save,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ModuleGuard } from '@/components/module-guard';
import {
  analyzeMultiKeyword,
  fleschReadingEase,
  fleschLabel,
  generateSchema,
  ScoreRing,
  type MultiKeywordSEOResult,
} from '@/components/seo-analyzer';

interface GlobalSeoSettings {
  metaTitleTemplate: string;
  defaultMetaTitle: string;
  defaultMetaDescription: string;
  canonicalDomain: string;
  defaultOgImage: string;
  twitterCardType: string;
  robotsIndexing: string;
  googleSiteVerification: string;
  bingSiteVerification: string;
}

interface AuditEntry {
  id: string;
  title: string;
  slug: string;
  status: string;
  contentType: string;
  contentTypeSlug: string;
  authorName: string;
  publishedAt: string | null;
  updatedAt: string;
  wordCount: number;
  score: number;
  missingFields: string[];
  coverImage: string;
  bodyText: string;
  seo: {
    metaTitle: string;
    metaDescription: string;
    focusKeyword: string;
    keywords: string[];
    canonicalUrl: string;
    robots: string;
    ogImage: string;
  };
}

interface AuditSummary {
  totalArticles: number;
  avgScore: number;
  optimizedCount: number;
  needsAttentionCount: number;
}

const EMPTY_GLOBAL_SEO: GlobalSeoSettings = {
  metaTitleTemplate: '%s | MediaBird Magazine',
  defaultMetaTitle: 'MediaBird Magazine — Independent Culture, Leisure & Journalism',
  defaultMetaDescription:
    'MediaBird Magazine is an independent digital publication covering culture, leisure, technology, travel odysseys, and thoughtful essays.',
  canonicalDomain: 'https://www.mediabirdmag.com',
  defaultOgImage: '',
  twitterCardType: 'summary_large_image',
  robotsIndexing: 'index, follow',
  googleSiteVerification: '',
  bingSiteVerification: '',
};

export default function SEOPage() {
  const [activeTab, setActiveTab] = useState<'audit' | 'analysis' | 'serp' | 'schema' | 'global'>('audit');

  // Data loading states
  const [loading, setLoading] = useState(true);
  const [globalSeo, setGlobalSeo] = useState<GlobalSeoSettings>(EMPTY_GLOBAL_SEO);
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const [auditSummary, setAuditSummary] = useState<AuditSummary>({
    totalArticles: 0,
    avgScore: 0,
    optimizedCount: 0,
    needsAttentionCount: 0,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PUBLISHED' | 'DRAFT' | 'NEEDS_WORK'>('ALL');

  // Active article being inspected/edited
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [selectedArticleTitle, setSelectedArticleTitle] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [content, setContent] = useState('');
  const [keywords, setKeywords] = useState<string[]>([]);
  const [activeKeywordIdx, setActiveKeywordIdx] = useState(0);
  const [newKeywordInput, setNewKeywordInput] = useState('');
  const [canonicalUrl, setCanonicalUrl] = useState('');
  const [robots, setRobots] = useState('index, follow');
  const [ogImage, setOgImage] = useState('');
  const [authorName, setAuthorName] = useState('MediaBird Editorial');

  // Save states & toast banner
  const [savingGlobal, setSavingGlobal] = useState(false);
  const [savingArticle, setSavingArticle] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // SERP & Schema preview controls
  const [serpDevice, setSerpDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [socialPlatform, setSocialPlatform] = useState<'facebook' | 'twitter'>('facebook');
  const [schemaType, setSchemaType] = useState<'NewsArticle' | 'Article' | 'BlogPosting'>('NewsArticle');
  const [copiedSchema, setCopiedSchema] = useState(false);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const loadEntryIntoEditor = useCallback((entry: AuditEntry) => {
    setSelectedEntryId(entry.id);
    setSelectedArticleTitle(entry.title);
    setMetaTitle(entry.seo.metaTitle || entry.title);
    setSlug(entry.slug);
    setMetaDescription(entry.seo.metaDescription || '');
    setContent(entry.bodyText || '');
    const kws =
      entry.seo.keywords && entry.seo.keywords.length > 0
        ? entry.seo.keywords
        : entry.seo.focusKeyword
        ? [entry.seo.focusKeyword]
        : [];
    setKeywords(kws);
    setActiveKeywordIdx(0);
    setCanonicalUrl(entry.seo.canonicalUrl || '');
    setRobots(entry.seo.robots || 'index, follow');
    setOgImage(entry.seo.ogImage || entry.coverImage || '');
    setAuthorName(entry.authorName || 'MediaBird Editorial');
  }, []);

  const fetchSeoData = useCallback(
    async (preserveSelection = false) => {
      setLoading(true);
      try {
        const res = await fetch('/api/v1/seo?includeAudit=true', { cache: 'no-store' });
        if (!res.ok) throw new Error('Failed to load SEO data');
        const data = await res.json();

        if (data.seo) {
          setGlobalSeo({ ...EMPTY_GLOBAL_SEO, ...data.seo });
        }

        const list: AuditEntry[] = Array.isArray(data.audit) ? data.audit : [];
        setAuditEntries(list);
        if (data.auditSummary) {
          setAuditSummary(data.auditSummary);
        }

        if (list.length > 0) {
          if (preserveSelection && selectedEntryId) {
            const match = list.find((e) => e.id === selectedEntryId);
            if (match) loadEntryIntoEditor(match);
          } else if (!selectedEntryId) {
            loadEntryIntoEditor(list[0]);
          }
        }
      } catch (err: any) {
        showToast('error', err?.message || 'Unable to fetch SEO audit data');
      } finally {
        setLoading(false);
      }
    },
    [loadEntryIntoEditor, selectedEntryId]
  );

  useEffect(() => {
    fetchSeoData(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSaveGlobalSeo = async () => {
    setSavingGlobal(true);
    try {
      const res = await fetch('/api/v1/seo', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seo: globalSeo }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save global SEO settings');
      if (data.seo) setGlobalSeo({ ...EMPTY_GLOBAL_SEO, ...data.seo });
      showToast('success', 'Global SEO & Site Verification settings saved to database.');
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to save global SEO settings');
    } finally {
      setSavingGlobal(false);
    }
  };

  const handleSaveArticleSeo = async () => {
    if (!selectedEntryId) {
      showToast('error', 'Select an article from the Content Audit library first.');
      return;
    }
    setSavingArticle(true);
    try {
      const res = await fetch('/api/v1/seo', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entryId: selectedEntryId,
          seo: {
            metaTitle,
            metaDescription,
            focusKeyword: keywords[0] || '',
            keywords,
            canonicalUrl,
            robots,
            ogImage,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save article SEO');
      showToast('success', `Saved SEO metadata to "${selectedArticleTitle}".`);
      await fetchSeoData(true);
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to save article SEO');
    } finally {
      setSavingArticle(false);
    }
  };

  // Run live SEO analyzer on currently selected article
  const seoResult: MultiKeywordSEOResult = useMemo(() => {
    return analyzeMultiKeyword({
      keywords: keywords.length > 0 ? keywords : [''],
      activeKeywordIndex: activeKeywordIdx,
      title: metaTitle,
      metaDescription,
      slug,
      content,
      isPillarContent: false,
    });
  }, [keywords, activeKeywordIdx, metaTitle, metaDescription, slug, content]);

  const activeKeywordAnalysis = useMemo(() => {
    const kw = keywords[activeKeywordIdx] || keywords[0] || '';
    return seoResult.keywordAnalyses[kw] || Object.values(seoResult.keywordAnalyses)[0];
  }, [seoResult, keywords, activeKeywordIdx]);

  const flesch = useMemo(() => {
    const score = fleschReadingEase(content || '');
    return { score, ...fleschLabel(score) };
  }, [content]);

  const cleanDomain = (globalSeo.canonicalDomain || 'https://www.mediabirdmag.com').replace(/\/+$/, '');

  const jsonLdSchema = useMemo(() => {
    return generateSchema(schemaType, {
      title: metaTitle || selectedArticleTitle || globalSeo.defaultMetaTitle,
      description: metaDescription || globalSeo.defaultMetaDescription,
      slug,
      content,
      authorName,
      siteName: cleanDomain.replace(/^https?:\/\//, ''),
    });
  }, [metaTitle, selectedArticleTitle, globalSeo, metaDescription, slug, content, authorName, schemaType, cleanDomain]);

  const handleAddKeyword = () => {
    const clean = newKeywordInput.trim().toLowerCase();
    if (!clean || keywords.includes(clean) || keywords.length >= 5) return;
    setKeywords([...keywords, clean]);
    setNewKeywordInput('');
  };

  const handleRemoveKeyword = (index: number) => {
    const next = keywords.filter((_, i) => i !== index);
    setKeywords(next);
    if (activeKeywordIdx >= next.length) setActiveKeywordIdx(0);
  };

  const handleCopySchema = () => {
    navigator.clipboard.writeText(JSON.stringify(jsonLdSchema, null, 2));
    setCopiedSchema(true);
    setTimeout(() => setCopiedSchema(false), 2000);
  };

  const filteredAudit = useMemo(() => {
    return auditEntries.filter((item) => {
      if (statusFilter === 'PUBLISHED' && item.status !== 'PUBLISHED') return false;
      if (statusFilter === 'DRAFT' && item.status !== 'DRAFT') return false;
      if (statusFilter === 'NEEDS_WORK' && item.score >= 75) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        item.seo.focusKeyword.toLowerCase().includes(q)
      );
    });
  }, [auditEntries, searchQuery, statusFilter]);

  return (
    <ModuleGuard moduleId="seo">
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* ── Toast Notification ──────────────────────────────────────────── */}
        {toast && (
          <div
            className={`flex items-center justify-between px-4 py-3 rounded-xl border text-xs font-medium shadow-sm ${
              toast.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
            <button onClick={() => setToast(null)} className="opacity-70 hover:opacity-100">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* ── Top Header Bar ──────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/70 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
                <Zap className="h-5 w-5 fill-amber-500" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Rank Markup SEO Command Center
              </h1>
              <Badge
                variant="outline"
                className="border-emerald-500/40 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 text-[10px] font-bold"
              >
                Live Database Sync
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Real-time SEO auditing across all MediaBird Magazine entries, global metadata templates, SERP simulation, and JSON-LD schema.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchSeoData(true)}
              disabled={loading}
              className="h-8 gap-1.5 text-xs cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Audit</span>
            </Button>
          </div>
        </div>

        {/* ── Executive KPI Row (100% Real Data) ─────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 space-y-1">
            <div className="text-xs text-muted-foreground font-medium">Sitewide Avg SEO Score</div>
            <div className="flex items-baseline gap-2">
              <span
                className={`text-2xl font-bold ${
                  auditSummary.avgScore >= 80
                    ? 'text-emerald-600'
                    : auditSummary.avgScore >= 60
                    ? 'text-amber-600'
                    : 'text-red-500'
                }`}
              >
                {auditSummary.avgScore}/100
              </span>
              <span className="text-[11px] font-medium text-muted-foreground">
                {auditSummary.totalArticles} entries
              </span>
            </div>
            <div className="text-[10px] text-muted-foreground font-mono">
              Computed from PostgreSQL
            </div>
          </Card>

          <Card className="p-4 space-y-1">
            <div className="text-xs text-muted-foreground font-medium">Well Optimized (80+)</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-emerald-600">{auditSummary.optimizedCount}</span>
              <span className="text-[11px] font-medium text-emerald-600">articles</span>
            </div>
            <div className="text-[10px] text-muted-foreground">
              Ready for organic search ranking
            </div>
          </Card>

          <Card className="p-4 space-y-1">
            <div className="text-xs text-muted-foreground font-medium">Needs Attention (&lt;70)</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-amber-600">{auditSummary.needsAttentionCount}</span>
              <span className="text-[11px] font-medium text-amber-600">missing metadata</span>
            </div>
            <div className="text-[10px] text-muted-foreground">
              Click Inspect &amp; Optimize to fix
            </div>
          </Card>

          <Card className="p-4 space-y-1">
            <div className="text-xs text-muted-foreground font-medium">Canonical &amp; Indexing</div>
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-bold text-foreground truncate">
                {cleanDomain.replace(/^https?:\/\//, '')}
              </span>
            </div>
            <div className="text-[10px] text-muted-foreground font-mono">
              Robots: {globalSeo.robotsIndexing}
            </div>
          </Card>
        </div>

        {/* ── Nav Tabs ────────────────────────────────────────────────────── */}
        <div className="flex items-center gap-1.5 border-b border-border/70 pb-px overflow-x-auto text-xs font-medium">
          {[
            { id: 'audit', label: `Content Audit & Library (${auditEntries.length})`, icon: BookOpen },
            { id: 'analysis', label: 'Article SEO Optimizer', icon: Sparkles },
            { id: 'global', label: 'Global SEO & Site Verification', icon: Settings },
            { id: 'serp', label: 'SERP & Social Previews', icon: Globe },
            { id: 'schema', label: 'Structured Schema (JSON-LD)', icon: Code2 },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-primary text-primary font-bold'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ── TAB 1: Real Content Audit & Library ─────────────────────────── */}
        {activeTab === 'audit' && (
          <Card className="shadow-xs">
            <CardHeader className="pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-primary" />
                    <span>Editorial Content SEO Library Audit</span>
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Live SEO scores computed from your published and draft entries in PostgreSQL.
                  </CardDescription>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter articles or keywords..."
                      className="h-8 pl-8 text-xs w-56"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={(v: any) => setStatusFilter(v)}>
                    <SelectTrigger className="h-8 text-xs w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Entries</SelectItem>
                      <SelectItem value="PUBLISHED">Published Only</SelectItem>
                      <SelectItem value="DRAFT">Drafts Only</SelectItem>
                      <SelectItem value="NEEDS_WORK">Score &lt; 75</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-12 text-xs text-muted-foreground gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Auditing articles from PostgreSQL...</span>
                </div>
              ) : filteredAudit.length === 0 ? (
                <div className="text-center py-12 text-xs text-muted-foreground">
                  No articles match your current filter. Create or publish content entries to run SEO audits.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b bg-muted/40 text-muted-foreground uppercase text-[10px] font-semibold tracking-wider">
                      <tr>
                        <th className="py-3 px-4">Article</th>
                        <th className="py-3 px-4">Focus Keyword</th>
                        <th className="py-3 px-4">Words</th>
                        <th className="py-3 px-4">SEO Score</th>
                        <th className="py-3 px-4">Missing / Issues</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredAudit.map((row) => (
                        <tr key={row.id} className="hover:bg-muted/20 transition-colors">
                          <td className="py-3 px-4 max-w-xs">
                            <div className="font-semibold text-foreground truncate">{row.title}</div>
                            <div className="text-[10px] text-muted-foreground font-mono truncate flex items-center gap-1.5 mt-0.5">
                              <Badge variant="outline" className="text-[9px] px-1 py-0 h-4">
                                {row.status}
                              </Badge>
                              <span>/{row.slug}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono text-muted-foreground">
                            {row.seo.focusKeyword || <span className="italic opacity-60">Not set</span>}
                          </td>
                          <td className="py-3 px-4 font-mono">{row.wordCount.toLocaleString()}</td>
                          <td className="py-3 px-4">
                            <Badge
                              variant="outline"
                              className={`text-[10px] font-mono ${
                                row.score >= 80
                                  ? 'border-emerald-500/30 text-emerald-600 bg-emerald-500/10'
                                  : row.score >= 60
                                  ? 'border-amber-500/30 text-amber-600 bg-amber-500/10'
                                  : 'border-red-500/30 text-red-600 bg-red-500/10'
                              }`}
                            >
                              {row.score}/100
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            {row.missingFields.length === 0 ? (
                              <span className="text-emerald-600 text-[11px] font-medium flex items-center gap-1">
                                <CheckCircle2 className="h-3.5 w-3.5" /> Complete
                              </span>
                            ) : (
                              <div className="flex flex-wrap gap-1">
                                {row.missingFields.slice(0, 3).map((field) => (
                                  <Badge
                                    key={field}
                                    variant="secondary"
                                    className="text-[9px] px-1.5 py-0 h-4 bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20"
                                  >
                                    {field}
                                  </Badge>
                                ))}
                                {row.missingFields.length > 3 && (
                                  <span className="text-[10px] text-muted-foreground">
                                    +{row.missingFields.length - 3}
                                  </span>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                loadEntryIntoEditor(row);
                                setActiveTab('analysis');
                              }}
                              className="h-7 text-xs cursor-pointer"
                            >
                              Inspect &amp; Optimize
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* ── TAB 2: Article SEO Optimizer ────────────────────────────────── */}
        {activeTab === 'analysis' && (
          <div className="space-y-4">
            {/* Article Selector & Save Bar */}
            <Card className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-muted/20">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <Label className="text-xs font-semibold whitespace-nowrap">Editing Article:</Label>
                <Select
                  value={selectedEntryId || ''}
                  onValueChange={(id) => {
                    const found = auditEntries.find((e) => e.id === id);
                    if (found) loadEntryIntoEditor(found);
                  }}
                >
                  <SelectTrigger className="h-8 text-xs max-w-md">
                    <SelectValue placeholder="Select an article from library..." />
                  </SelectTrigger>
                  <SelectContent>
                    {auditEntries.map((entry) => (
                      <SelectItem key={entry.id} value={entry.id}>
                        [{entry.score}/100] {entry.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                size="sm"
                onClick={handleSaveArticleSeo}
                disabled={savingArticle || !selectedEntryId}
                className="h-8 gap-1.5 text-xs cursor-pointer"
              >
                {savingArticle ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                <span>Save SEO to Article</span>
              </Button>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Form & Inputs */}
              <div className="lg:col-span-2 space-y-6">
                <Card className="shadow-xs">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-bold flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-amber-500" />
                        <span>Focus Keywords ({keywords.length}/5)</span>
                      </CardTitle>
                      <span className="text-[11px] text-muted-foreground">First keyword is the primary focus keyword</span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {keywords.map((kw, idx) => {
                        const analysis = seoResult.keywordAnalyses[kw];
                        const isSelected = activeKeywordIdx === idx;
                        return (
                          <div
                            key={kw}
                            onClick={() => setActiveKeywordIdx(idx)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                              isSelected
                                ? 'border-primary bg-primary/10 text-primary ring-1 ring-primary/40 font-bold'
                                : 'border-border/80 bg-muted/40 hover:bg-muted text-foreground'
                            }`}
                          >
                            {idx === 0 && <Star className="h-3 w-3 text-amber-500 fill-amber-500 shrink-0" />}
                            <span>{kw}</span>
                            {analysis && (
                              <span
                                className={`ml-1 text-[10px] font-mono px-1 rounded ${
                                  analysis.score >= 80
                                    ? 'bg-emerald-500/20 text-emerald-600'
                                    : 'bg-amber-500/20 text-amber-600'
                                }`}
                              >
                                {analysis.score}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveKeyword(idx);
                              }}
                              className="ml-1 hover:text-red-500 p-0.5 rounded"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        );
                      })}

                      {keywords.length < 5 && (
                        <div className="flex items-center gap-1.5">
                          <Input
                            value={newKeywordInput}
                            onChange={(e) => setNewKeywordInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddKeyword())}
                            placeholder="+ Add focus keyword"
                            className="h-8 text-xs w-48"
                          />
                          <Button size="sm" variant="ghost" onClick={handleAddKeyword} className="h-8 px-2 text-xs">
                            <Plus className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-xs">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-bold flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      <span>Per-Article SEO Metadata</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs font-semibold">Meta Title</Label>
                        <span
                          className={`text-[10px] font-mono ${
                            metaTitle.length > 60 ? 'text-amber-500 font-bold' : 'text-muted-foreground'
                          }`}
                        >
                          {metaTitle.length}/60 characters {metaTitle.length <= 60 ? '(Optimal)' : '(May Truncate)'}
                        </span>
                      </div>
                      <Input
                        value={metaTitle}
                        onChange={(e) => setMetaTitle(e.target.value)}
                        placeholder="SEO title for search results..."
                        className="text-xs h-9 font-medium"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs font-semibold">Meta Description</Label>
                        <span
                          className={`text-[10px] font-mono ${
                            metaDescription.length > 160 ? 'text-amber-500 font-bold' : 'text-muted-foreground'
                          }`}
                        >
                          {metaDescription.length}/155 characters{' '}
                          {metaDescription.length >= 110 && metaDescription.length <= 160
                            ? '(Optimal)'
                            : metaDescription.length > 160
                            ? '(Too Long)'
                            : '(Short)'}
                        </span>
                      </div>
                      <Textarea
                        value={metaDescription}
                        onChange={(e) => setMetaDescription(e.target.value)}
                        placeholder="Compelling 120–155 character summary for Google Search..."
                        className="text-xs min-h-[75px] resize-y"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <Label className="text-xs font-semibold">Canonical URL (optional)</Label>
                        <Input
                          value={canonicalUrl}
                          onChange={(e) => setCanonicalUrl(e.target.value)}
                          placeholder={`${cleanDomain}/article/${slug}`}
                          className="text-xs h-9 font-mono"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs font-semibold">Robots Directive</Label>
                        <Select value={robots} onValueChange={setRobots}>
                          <SelectTrigger className="h-9 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="index, follow">index, follow (Default)</SelectItem>
                            <SelectItem value="noindex, follow">noindex, follow</SelectItem>
                            <SelectItem value="index, nofollow">index, nofollow</SelectItem>
                            <SelectItem value="noindex, nofollow">noindex, nofollow</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-xs font-semibold">Open Graph / Social Image URL</Label>
                      <Input
                        value={ogImage}
                        onChange={(e) => setOgImage(e.target.value)}
                        placeholder="https://..."
                        className="text-xs h-9 font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs font-semibold">Extracted Article Body (Read-Only Analysis)</Label>
                        <span className="text-[10px] text-muted-foreground font-mono">
                          {seoResult.stats.wordCount} words • ~{seoResult.stats.readingTimeMin} min read
                        </span>
                      </div>
                      <Textarea
                        value={content}
                        readOnly
                        className="text-xs min-h-[120px] bg-muted/30 text-muted-foreground leading-relaxed"
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right Column: Live Score & Checklist */}
              <div className="space-y-6">
                <Card className="shadow-xs">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold">Live Rank Scoring</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-around py-3 border-b">
                      <ScoreRing score={seoResult.overallScore} label="Overall SEO" size={84} />
                      <ScoreRing score={flesch.score} label="Readability" size={84} />
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Focus Keyword:</span>
                        <strong className="text-foreground">{keywords[activeKeywordIdx] || 'None'}</strong>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Keyword Density:</span>
                        <span className="font-mono font-bold">
                          {activeKeywordAnalysis ? `${activeKeywordAnalysis.density}%` : '0%'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Reading Level:</span>
                        <span className="font-bold text-emerald-600">{flesch.label}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-xs">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold flex items-center gap-1.5">
                      <Award className="h-4 w-4 text-emerald-500" />
                      <span>Optimization Checklist</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs">
                    {activeKeywordAnalysis && keywords.length > 0 ? (
                      activeKeywordAnalysis.checks.map((chk, i) => (
                        <div
                          key={chk.id || i}
                          className="flex items-start gap-2 p-2 rounded-lg bg-muted/30 border border-border/60"
                        >
                          {chk.status === 'good' ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                          ) : chk.status === 'ok' ? (
                            <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                          )}
                          <div className="space-y-0.5">
                            <span className="font-semibold text-foreground text-[11px] block">{chk.label}</span>
                            <p className="text-[10px] text-muted-foreground leading-normal">{chk.message}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-muted-foreground text-center py-4 text-xs">
                        Add a focus keyword above to run keyword-specific checks.
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 3: Global SEO & Site Verification ───────────────────────── */}
        {activeTab === 'global' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 shadow-xs">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Globe className="h-4 w-4 text-primary" />
                  <span>Global Meta Templates &amp; Canonical Defaults</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Sitewide defaults persisted to PostgreSQL for all MediaBird Magazine pages.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Meta Title Template</Label>
                    <Input
                      value={globalSeo.metaTitleTemplate}
                      onChange={(e) => setGlobalSeo({ ...globalSeo, metaTitleTemplate: e.target.value })}
                      placeholder="%s | MediaBird Magazine"
                      className="text-xs h-9"
                    />
                    <p className="text-[10px] text-muted-foreground">Use %s as the page title placeholder.</p>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Canonical Domain</Label>
                    <Input
                      value={globalSeo.canonicalDomain}
                      onChange={(e) => setGlobalSeo({ ...globalSeo, canonicalDomain: e.target.value })}
                      placeholder="https://www.mediabirdmag.com"
                      className="text-xs h-9 font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Default Meta Title</Label>
                  <Input
                    value={globalSeo.defaultMetaTitle}
                    onChange={(e) => setGlobalSeo({ ...globalSeo, defaultMetaTitle: e.target.value })}
                    className="text-xs h-9"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Default Meta Description</Label>
                  <Textarea
                    value={globalSeo.defaultMetaDescription}
                    onChange={(e) => setGlobalSeo({ ...globalSeo, defaultMetaDescription: e.target.value })}
                    className="text-xs min-h-[80px]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Default OG Image URL</Label>
                    <Input
                      value={globalSeo.defaultOgImage}
                      onChange={(e) => setGlobalSeo({ ...globalSeo, defaultOgImage: e.target.value })}
                      placeholder="https://www.mediabirdmag.com/og-default.jpg"
                      className="text-xs h-9 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Twitter / X Card Type</Label>
                    <Select
                      value={globalSeo.twitterCardType}
                      onValueChange={(v) => setGlobalSeo({ ...globalSeo, twitterCardType: v })}
                    >
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="summary_large_image">summary_large_image</SelectItem>
                        <SelectItem value="summary">summary</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Default Robots Indexing</Label>
                  <Select
                    value={globalSeo.robotsIndexing}
                    onValueChange={(v) => setGlobalSeo({ ...globalSeo, robotsIndexing: v })}
                  >
                    <SelectTrigger className="h-9 text-xs max-w-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="index, follow">index, follow (Public Production)</SelectItem>
                      <SelectItem value="noindex, nofollow">noindex, nofollow (Staging / Private)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="pt-2">
                  <Button
                    onClick={handleSaveGlobalSeo}
                    disabled={savingGlobal}
                    className="gap-1.5 text-xs cursor-pointer"
                  >
                    {savingGlobal ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                    <span>Save Global SEO Settings</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-xs h-fit">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  <span>Search Engine Verification</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Add meta verification tokens for Google Search Console and Bing Webmaster Tools.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Google Site Verification Code</Label>
                  <Input
                    value={globalSeo.googleSiteVerification}
                    onChange={(e) => setGlobalSeo({ ...globalSeo, googleSiteVerification: e.target.value })}
                    placeholder="google-site-verification token..."
                    className="text-xs h-9 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Bing Webmaster Verification Code</Label>
                  <Input
                    value={globalSeo.bingSiteVerification}
                    onChange={(e) => setGlobalSeo({ ...globalSeo, bingSiteVerification: e.target.value })}
                    placeholder="msvalidate.01 token..."
                    className="text-xs h-9 font-mono"
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={handleSaveGlobalSeo}
                  disabled={savingGlobal}
                  className="w-full gap-1.5 text-xs cursor-pointer"
                >
                  {savingGlobal ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                  <span>Save Verification Codes</span>
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ── TAB 4: SERP & Social Previews ───────────────────────────────── */}
        {activeTab === 'serp' && (
          <div className="space-y-6">
            <Card className="shadow-xs">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <Globe className="h-4 w-4 text-blue-500" />
                    <span>Google Search Engine Result Page (SERP) Preview</span>
                  </CardTitle>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant={serpDevice === 'desktop' ? 'default' : 'outline'}
                      onClick={() => setSerpDevice('desktop')}
                      className="h-7 text-xs gap-1"
                    >
                      <Monitor className="h-3 w-3" /> Desktop
                    </Button>
                    <Button
                      size="sm"
                      variant={serpDevice === 'mobile' ? 'default' : 'outline'}
                      onClick={() => setSerpDevice('mobile')}
                      className="h-7 text-xs gap-1"
                    >
                      <Smartphone className="h-3 w-3" /> Mobile
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div
                  className={`p-6 rounded-2xl bg-white dark:bg-[#121620] border border-stone-200 dark:border-slate-800 ${
                    serpDevice === 'mobile' ? 'max-w-sm' : 'max-w-2xl'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-stone-600 dark:text-slate-400">
                      <div className="w-5 h-5 rounded-full bg-red-600 flex items-center justify-center text-white text-[10px] font-bold">
                        MB
                      </div>
                      <div className="truncate">
                        <span className="font-semibold text-stone-800 dark:text-slate-200 block text-[11px]">
                          MediaBird Magazine
                        </span>
                        <span className="font-mono text-[10px] text-stone-500 dark:text-slate-400 block truncate">
                          {cleanDomain} › article › {slug || 'slug'}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-blue-700 dark:text-blue-400 font-medium text-lg leading-snug">
                      {metaTitle || globalSeo.defaultMetaTitle}
                    </h3>

                    <p className="text-xs text-stone-600 dark:text-slate-300 leading-relaxed">
                      {metaDescription || globalSeo.defaultMetaDescription}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-xs">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <Share2 className="h-4 w-4 text-purple-500" />
                    <span>Social Media Open Graph &amp; X Card Preview</span>
                  </CardTitle>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant={socialPlatform === 'facebook' ? 'default' : 'outline'}
                      onClick={() => setSocialPlatform('facebook')}
                      className="h-7 text-xs"
                    >
                      Facebook / LinkedIn
                    </Button>
                    <Button
                      size="sm"
                      variant={socialPlatform === 'twitter' ? 'default' : 'outline'}
                      onClick={() => setSocialPlatform('twitter')}
                      className="h-7 text-xs"
                    >
                      X / Twitter
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-2xl bg-muted/40 border max-w-xl space-y-3">
                  <div className="aspect-[1.91/1] w-full bg-slate-900 rounded-xl flex items-center justify-center text-slate-500 text-xs relative overflow-hidden">
                    {ogImage || globalSeo.defaultOgImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={ogImage || globalSeo.defaultOgImage}
                        alt={metaTitle}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-tr from-[#931b1c] to-[#052c54] opacity-80" />
                        <div className="relative text-center p-6 text-white space-y-1">
                          <span className="text-[10px] uppercase font-bold tracking-widest opacity-80">
                            MediaBird Magazine
                          </span>
                          <h4 className="font-bold text-base line-clamp-2">
                            {metaTitle || globalSeo.defaultMetaTitle}
                          </h4>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="space-y-1 px-1">
                    <span className="text-[10px] uppercase font-mono text-muted-foreground">
                      {cleanDomain.replace(/^https?:\/\//, '').toUpperCase()}
                    </span>
                    <h4 className="font-bold text-sm text-foreground leading-snug line-clamp-2">
                      {metaTitle || globalSeo.defaultMetaTitle}
                    </h4>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {metaDescription || globalSeo.defaultMetaDescription}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ── TAB 5: Structured Schema (JSON-LD) ─────────────────────────── */}
        {activeTab === 'schema' && (
          <Card className="shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Code2 className="h-4 w-4 text-emerald-500" />
                  <span>Google Rich Snippets JSON-LD Schema</span>
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Select value={schemaType} onValueChange={(val: any) => setSchemaType(val)}>
                    <SelectTrigger className="h-8 text-xs w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NewsArticle">NewsArticle</SelectItem>
                      <SelectItem value="Article">Article</SelectItem>
                      <SelectItem value="BlogPosting">BlogPosting</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button size="sm" variant="outline" onClick={handleCopySchema} className="h-8 text-xs gap-1.5">
                    {copiedSchema ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedSchema ? 'Copied' : 'Copy JSON-LD'}</span>
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-muted/40 border text-xs">
                <div>
                  <span className="text-[10px] text-muted-foreground block font-mono">@type</span>
                  <strong className="text-foreground">{schemaType}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block font-mono">author</span>
                  <strong className="text-foreground">{authorName}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block font-mono">publisher.name</span>
                  <strong className="text-foreground">MediaBird Magazine</strong>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block font-mono">robots</span>
                  <strong className="text-emerald-600">{robots}</strong>
                </div>
              </div>

              <pre className="p-4 rounded-xl bg-stone-900 text-stone-100 font-mono text-xs overflow-x-auto max-h-[380px] leading-relaxed">
                {JSON.stringify(jsonLdSchema, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}
      </div>
    </ModuleGuard>
  );
}
