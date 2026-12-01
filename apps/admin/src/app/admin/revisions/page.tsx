'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import {
  History,
  Search,
  RotateCcw,
  Eye,
  Clock,
  User,
  GitCommit,
  Lock,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ArrowUpRight,
  FileText,
  RefreshCw,
} from 'lucide-react';
import { ModuleGuard } from '@/components/module-guard';
import { useAuth } from '@/components/auth-context';

interface RevisionSummary {
  id: string;
  version: number;
  entryTitle: string;
  entryId: string;
  contentType: string;
  authorName: string;
  authorId?: string | null;
  createdAt: string;
  changeSummary?: string;
  status: string;
}

interface RevampSuggestion {
  entryId: string;
  slug: string;
  title: string;
  contentType: string;
  authorName: string;
  updatedAt: string;
  currentVersion: number;
  wordCount: number;
  daysSinceUpdate: number;
  revampScore: number;
  severity: 'critical' | 'warning' | 'info';
  reasons: string[];
  categories: Array<'decay' | 'seo' | 'depth'>;
}

interface EntryRevisionDetail {
  id: string;
  version: number;
  changeSummary?: string;
  changedFields?: string[];
  createdAt: string;
  author?: { id?: string; name?: string } | null;
  data?: Record<string, unknown>;
  blocks?: unknown[];
  seo?: Record<string, unknown>;
}

export default function RevisionsHistoryPage() {
  const { user, canViewAllRevisions } = useAuth();
  const [activeTab, setActiveTab] = useState<'suggestions' | 'history'>('suggestions');
  const [revisions, setRevisions] = useState<RevisionSummary[]>([]);
  const [suggestions, setSuggestions] = useState<RevampSuggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [scopeFilter, setScopeFilter] = useState<'all' | 'mine'>('all');
  const [suggestionFilter, setSuggestionFilter] = useState<'all' | 'critical' | 'decay' | 'seo'>('all');
  const [banner, setBanner] = useState<string | null>(null);

  // Inspect & Restore Modal state
  const [inspectTarget, setInspectTarget] = useState<RevisionSummary | null>(null);
  const [entryRevisions, setEntryRevisions] = useState<EntryRevisionDetail[]>([]);
  const [selectedVersion, setSelectedVersion] = useState<number | null>(null);
  const [loadingInspect, setLoadingInspect] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const fetchRevisionsAndSuggestions = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (!canViewAllRevisions || scopeFilter === 'mine') {
      params.set('author', 'me');
    }
    if (search.trim()) {
      params.set('q', search.trim());
    }

    fetch(`/api/v1/revisions?${params.toString()}`)
      .then((r) => r.json())
      .then((res) => {
        if (Array.isArray(res.data)) setRevisions(res.data);
        if (Array.isArray(res.suggestions)) setSuggestions(res.suggestions);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [canViewAllRevisions, scopeFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRevisionsAndSuggestions();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchRevisionsAndSuggestions]);

  const openInspectModal = async (rev: RevisionSummary) => {
    setInspectTarget(rev);
    setSelectedVersion(rev.version);
    setEntryRevisions([]);
    setLoadingInspect(true);
    try {
      const res = await fetch(`/api/v1/content/${rev.entryId}/revisions`);
      const json = await res.json();
      if (Array.isArray(json.data)) {
        setEntryRevisions(json.data);
      }
    } finally {
      setLoadingInspect(false);
    }
  };

  const handleRestoreVersion = async (entryId: string, version: number) => {
    if (!confirm(`Restore version v${version}? A new revision snapshot will be created preserving full history.`)) {
      return;
    }
    setRestoring(true);
    try {
      const res = await fetch(`/api/v1/content/${entryId}/revisions/${version}/restore`, {
        method: 'POST',
      });
      const json = await res.json();
      if (res.ok) {
        setBanner(`Restored v${version} as new version v${json.version}!`);
        setInspectTarget(null);
        fetchRevisionsAndSuggestions();
      } else {
        alert(json.error || 'Failed to restore revision');
      }
    } catch {
      alert('Failed to restore revision');
    } finally {
      setRestoring(false);
    }
  };

  const filteredSuggestions = suggestions.filter((s) => {
    if (suggestionFilter === 'critical') return s.severity === 'critical';
    if (suggestionFilter === 'decay') return s.categories.includes('decay');
    if (suggestionFilter === 'seo') return s.categories.includes('seo');
    return true;
  });

  const latestRevision = entryRevisions[0];
  const inspectedRevision =
    entryRevisions.find((r) => r.version === selectedVersion) || entryRevisions[0];

  const comparisonKeys = Array.from(
    new Set([
      ...Object.keys(latestRevision?.data || {}),
      ...Object.keys(inspectedRevision?.data || {}),
    ])
  ).slice(0, 12);

  return (
    <ModuleGuard moduleId="revisions">
      <div className="w-full space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Content Revisions &amp; Smart Revamp
              </h1>
              <Badge variant="secondary" className="text-xs font-mono">
                {suggestions.length} Opportunities
              </Badge>
              {!canViewAllRevisions && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-500 border border-amber-500/20">
                  <Lock className="h-3 w-3" />
                  Your Work Only
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Discover stale or under-optimized published content to revamp, and inspect or restore historical snapshots.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {canViewAllRevisions && (
              <div className="flex items-center rounded-lg border border-border bg-muted/40 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setScopeFilter('all')}
                  className={cn(
                    'px-3 py-1 rounded-md font-medium transition-colors cursor-pointer',
                    scopeFilter === 'all'
                      ? 'bg-background text-foreground shadow-2xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  Site-Wide
                </button>
                <button
                  type="button"
                  onClick={() => setScopeFilter('mine')}
                  className={cn(
                    'px-3 py-1 rounded-md font-medium transition-colors cursor-pointer',
                    scopeFilter === 'mine'
                      ? 'bg-background text-foreground shadow-2xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  My Work
                </button>
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={fetchRevisionsAndSuggestions}
              className="gap-1.5 text-xs cursor-pointer"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
              <span>Refresh</span>
            </Button>
          </div>
        </div>

        {banner && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              {banner}
            </span>
            <button onClick={() => setBanner(null)} className="text-[11px] underline">
              Dismiss
            </button>
          </div>
        )}

        {!canViewAllRevisions && user && (
          <div className="flex items-center justify-between p-3 rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <Lock className="h-4 w-4 shrink-0 text-amber-500" />
              <span className="font-medium truncate">
                Authorship Scoped: Showing revamp suggestions and revisions for content authored by{' '}
                <strong className="font-semibold text-foreground">{user.name}</strong>.
              </span>
            </div>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-amber-500/20 text-amber-600 dark:text-amber-300 font-mono text-[10px] shrink-0 font-semibold">
              RBAC PROTECTED
            </span>
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-2">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={activeTab === 'suggestions' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('suggestions')}
              className="text-xs h-8 gap-1.5 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Revamp &amp; Revision Suggestions</span>
              <Badge variant="secondary" className="ml-1 text-[10px] px-1.5 py-0">
                {suggestions.length}
              </Badge>
            </Button>
            <Button
              size="sm"
              variant={activeTab === 'history' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('history')}
              className="text-xs h-8 gap-1.5 cursor-pointer"
            >
              <History className="h-3.5 w-3.5" />
              <span>Revision History</span>
              <Badge variant="secondary" className="ml-1 text-[10px] px-1.5 py-0">
                {revisions.length}
              </Badge>
            </Button>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search by title, slug, or author..."
              className="pl-8 h-8 text-xs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {activeTab === 'suggestions' ? (
          <div className="space-y-4">
            {/* Severity & Category Filters */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: 'all', label: `All Opportunities (${suggestions.length})` },
                {
                  key: 'critical',
                  label: `Critical (${suggestions.filter((s) => s.severity === 'critical').length})`,
                },
                {
                  key: 'decay',
                  label: `Needs Refresh (${suggestions.filter((s) => s.categories.includes('decay')).length})`,
                },
                {
                  key: 'seo',
                  label: `SEO Gaps (${suggestions.filter((s) => s.categories.includes('seo')).length})`,
                },
              ].map((f) => (
                <Button
                  key={f.key}
                  size="sm"
                  variant={suggestionFilter === f.key ? 'secondary' : 'outline'}
                  onClick={() => setSuggestionFilter(f.key as any)}
                  className="h-7.5 text-xs cursor-pointer"
                >
                  {f.label}
                </Button>
              ))}
            </div>

            {loading ? (
              <div className="py-12 text-center text-xs text-muted-foreground">
                Analyzing published content for decay, SEO gaps, and depth opportunities...
              </div>
            ) : filteredSuggestions.length === 0 ? (
              <Card className="p-12 text-center shadow-sm">
                <CheckCircle2 className="h-10 w-10 text-emerald-500/60 mx-auto mb-3" />
                <p className="text-sm font-semibold text-foreground">All caught up!</p>
                <p className="text-xs text-muted-foreground mt-1">
                  No published articles match this revamp filter right now.
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredSuggestions.map((item) => (
                  <Card
                    key={item.entryId}
                    className="p-4 flex flex-col justify-between gap-4 hover:border-primary/40 transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={cn(
                                'px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border',
                                item.severity === 'critical'
                                  ? 'bg-rose-500/15 text-rose-600 border-rose-500/30'
                                  : item.severity === 'warning'
                                  ? 'bg-amber-500/15 text-amber-600 border-amber-500/30'
                                  : 'bg-blue-500/15 text-blue-600 border-blue-500/30'
                              )}
                            >
                              {item.severity} • Priority {item.revampScore}/100
                            </span>
                            <Badge variant="outline" className="text-[10px] font-mono uppercase">
                              {item.contentType}
                            </Badge>
                          </div>
                          <h3 className="font-bold text-sm text-foreground leading-snug">{item.title}</h3>
                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                            <span>By {item.authorName}</span>
                            <span>•</span>
                            <span>{item.wordCount} words</span>
                            <span>•</span>
                            <span>Updated {item.daysSinceUpdate}d ago (v{item.currentVersion})</span>
                          </div>
                        </div>
                      </div>

                      <ul className="space-y-1.5 bg-muted/30 rounded-lg p-3 border text-xs">
                        {item.reasons.map((reason, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-foreground/90">
                            <AlertTriangle
                              className={cn(
                                'h-3.5 w-3.5 mt-0.5 shrink-0',
                                item.severity === 'critical'
                                  ? 'text-rose-500'
                                  : item.severity === 'warning'
                                  ? 'text-amber-500'
                                  : 'text-blue-500'
                              )}
                            />
                            <span>{reason}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t">
                      <span className="text-[11px] font-mono text-muted-foreground truncate max-w-[200px]">
                        /{item.slug}
                      </span>
                      <Link href={`/admin/content/${item.contentType}/${item.entryId}`}>
                        <Button size="sm" className="h-8 text-xs gap-1.5 cursor-pointer">
                          <span>Revamp in Editor</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Revision History Tab */
          <div className="space-y-3">
            {loading ? (
              <div className="py-12 text-center text-xs text-muted-foreground">
                Loading revision ledger...
              </div>
            ) : revisions.length === 0 ? (
              <Card className="p-12 text-center shadow-sm">
                <History className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-sm font-medium text-foreground">No content revisions found</p>
                <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                  Revisions are automatically captured in PostgreSQL whenever content entries are created, updated, or published.
                </p>
              </Card>
            ) : (
              revisions.map((rev) => (
                <Card key={rev.id} className="p-4 shadow-sm hover:border-primary/40 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                        <GitCommit className="h-4.5 w-4.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link
                            href={`/admin/content/${rev.contentType}/${rev.entryId}`}
                            className="font-semibold text-sm text-foreground hover:underline truncate"
                          >
                            {rev.entryTitle}
                          </Link>
                          <Badge variant="outline" className="text-[10px] font-mono">
                            v{rev.version}
                          </Badge>
                          <Badge variant="secondary" className="text-[10px] uppercase font-mono">
                            {rev.contentType}
                          </Badge>
                          <span
                            className={cn(
                              'text-[10px] font-semibold px-2 py-0.5 rounded-full border',
                              rev.status === 'PUBLISHED'
                                ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                                : rev.status === 'CREATE'
                                ? 'bg-blue-500/10 text-blue-500 border-blue-500/20'
                                : 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'
                            )}
                          >
                            {rev.status}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 truncate">{rev.changeSummary}</p>
                        <div className="flex items-center gap-4 mt-2 text-[11px] text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {rev.authorName}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(rev.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openInspectModal(rev)}
                        className="h-8 gap-1.5 text-xs cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Inspect &amp; Restore</span>
                      </Button>
                      <Link href={`/admin/content/${rev.contentType}/${rev.entryId}`}>
                        <Button variant="ghost" size="sm" className="h-8 gap-1 text-xs cursor-pointer">
                          <FileText className="h-3.5 w-3.5" />
                          <span>Editor</span>
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {/* Inspect & Restore Revision Modal */}
        <Dialog open={!!inspectTarget} onOpenChange={(open) => !open && setInspectTarget(null)}>
          <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-base font-bold flex items-center gap-2">
                <History className="h-4 w-4 text-primary" />
                <span>Inspect &amp; Restore — {inspectTarget?.entryTitle}</span>
              </DialogTitle>
              <DialogDescription className="text-xs">
                Compare historical snapshot fields side-by-side against the latest version and restore if needed.
              </DialogDescription>
            </DialogHeader>

            {loadingInspect ? (
              <div className="py-12 text-center text-xs text-muted-foreground">
                Loading entry revision snapshots...
              </div>
            ) : entryRevisions.length === 0 ? (
              <div className="py-12 text-center text-xs text-muted-foreground">
                No revision snapshots available for this entry.
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                {/* Version Selector Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {entryRevisions.map((r) => (
                    <Button
                      key={r.id}
                      size="sm"
                      variant={selectedVersion === r.version ? 'default' : 'outline'}
                      onClick={() => setSelectedVersion(r.version)}
                      className="h-7 text-xs font-mono cursor-pointer"
                    >
                      v{r.version}
                      {r.version === latestRevision?.version ? ' (Latest)' : ''}
                    </Button>
                  ))}
                </div>

                {/* Metadata */}
                {inspectedRevision && (
                  <div className="p-3 rounded-lg bg-muted/40 border flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold">Selected Snapshot: v{inspectedRevision.version}</span>
                      <span className="text-muted-foreground ml-2">
                        {inspectedRevision.changeSummary || 'Saved snapshot'}
                      </span>
                    </div>
                    <span className="text-muted-foreground">
                      {new Date(inspectedRevision.createdAt).toLocaleString()} •{' '}
                      {inspectedRevision.author?.name || 'Editor'}
                    </span>
                  </div>
                )}

                {/* Side-by-Side Field Comparison */}
                <div className="rounded-lg border overflow-hidden">
                  <div className="grid grid-cols-12 bg-muted/60 font-semibold px-3 py-2 border-b text-[11px]">
                    <div className="col-span-2">Field</div>
                    <div className="col-span-5">Selected (v{inspectedRevision?.version})</div>
                    <div className="col-span-5">Current Latest (v{latestRevision?.version})</div>
                  </div>
                  <div className="divide-y max-h-[340px] overflow-y-auto">
                    {comparisonKeys.length === 0 ? (
                      <div className="p-4 text-center text-muted-foreground">
                        No structured field data recorded in this snapshot.
                      </div>
                    ) : (
                      comparisonKeys.map((key) => {
                        const oldVal = JSON.stringify(inspectedRevision?.data?.[key] ?? '—');
                        const curVal = JSON.stringify(latestRevision?.data?.[key] ?? '—');
                        const changed = oldVal !== curVal;
                        return (
                          <div
                            key={key}
                            className={cn(
                              'grid grid-cols-12 px-3 py-2 gap-2 text-[11px]',
                              changed && 'bg-amber-500/5'
                            )}
                          >
                            <div className="col-span-2 font-mono font-semibold truncate">{key}</div>
                            <div className="col-span-5 font-mono text-muted-foreground break-words line-clamp-4">
                              {oldVal.slice(0, 260)}
                            </div>
                            <div className="col-span-5 font-mono text-foreground break-words line-clamp-4">
                              {curVal.slice(0, 260)}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            )}

            <DialogFooter className="flex items-center justify-between sm:justify-between gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setInspectTarget(null)}>
                Close
              </Button>
              {inspectTarget &&
                inspectedRevision &&
                inspectedRevision.version !== latestRevision?.version && (
                  <Button
                    size="sm"
                    onClick={() => handleRestoreVersion(inspectTarget.entryId, inspectedRevision.version)}
                    disabled={restoring}
                    className="gap-1.5 text-xs cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{restoring ? 'Restoring...' : `Restore v${inspectedRevision.version}`}</span>
                  </Button>
                )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </ModuleGuard>
  );
}
