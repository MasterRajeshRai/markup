'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Play,
  Archive,
  RefreshCw,
  ArrowRight,
  Search,
  RotateCcw,
  XCircle,
  MessageSquareWarning,
  Send,
  FileEdit,
} from 'lucide-react';
import Link from 'next/link';

interface PublishingEntry {
  id: string;
  title: string;
  slug: string;
  status: string;
  publishedAt?: string;
  scheduledPublishAt?: string;
  scheduledUnpublishAt?: string;
  expiresAt?: string;
  updatedAt: string;
  contentType: { name: string; slug: string };
  author?: { name: string; email: string };
}

function toDatetimeLocalValue(iso?: string): string {
  const d = iso ? new Date(iso) : new Date(Date.now() + 24 * 60 * 60 * 1000);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function PublishingPage() {
  const [data, setData] = useState<{
    scheduled: PublishingEntry[];
    pendingReview: PublishingEntry[];
    expiring: PublishingEntry[];
    archived: PublishingEntry[];
    counts: { scheduled: number; pendingReview: number; expiring: number; archived: number };
  }>({
    scheduled: [],
    pendingReview: [],
    expiring: [],
    archived: [],
    counts: { scheduled: 0, pendingReview: 0, expiring: 0, archived: 0 },
  });

  const [activeTab, setActiveTab] = useState<'scheduled' | 'review' | 'expiring' | 'archived'>('scheduled');
  const [searchQuery, setSearchQuery] = useState('');
  const [contentTypeFilter, setContentTypeFilter] = useState('ALL');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastSchedulerRun, setLastSchedulerRun] = useState<{
    ranAt: string;
    publishedCount: number;
    unpublishedCount: number;
  } | null>(null);

  // Reschedule modal
  const [rescheduleTarget, setRescheduleTarget] = useState<PublishingEntry | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');

  // Reject / Request changes modal
  const [rejectTarget, setRejectTarget] = useState<PublishingEntry | null>(null);
  const [rejectFeedback, setRejectFeedback] = useState('');

  const fetchPublishingQueue = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/v1/publishing');
      const json = await res.json();
      if (res.ok) {
        setData(json);
      } else {
        setErrorMsg(json.error || 'Failed to load publishing queue');
      }
    } catch (e: any) {
      setErrorMsg(e.message || 'Failed to load publishing queue');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPublishingQueue();
  }, [fetchPublishingQueue]);

  useEffect(() => {
    setSelectedIds([]);
  }, [activeTab]);

  const runAction = async (
    action: string,
    entryIds: string[],
    extra?: Record<string, unknown>,
    successMsg?: string
  ) => {
    setActionLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/v1/publishing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, entryIds, ...extra }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || 'Action failed');
        return false;
      }
      setMessage(successMsg || `Updated ${json.count ?? entryIds.length} entry(s).`);
      setSelectedIds([]);
      await fetchPublishingQueue();
      return true;
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error');
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  const handleTriggerScheduler = async () => {
    setActionLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/v1/publishing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'trigger_scheduler' }),
      });
      const json = await res.json();
      if (res.ok) {
        const pub = json.result?.publishedCount || 0;
        const unpub = json.result?.unpublishedCount || 0;
        setLastSchedulerRun({
          ranAt: json.ranAt || new Date().toISOString(),
          publishedCount: pub,
          unpublishedCount: unpub,
        });
        setMessage(`Scheduler completed: ${pub} published, ${unpub} archived/unpublished.`);
        await fetchPublishingQueue();
      } else {
        setErrorMsg(json.error || 'Failed to run scheduler');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to run scheduler');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget || !rescheduleDate) return;
    const ok = await runAction(
      'reschedule',
      [rescheduleTarget.id],
      { scheduledPublishAt: new Date(rescheduleDate).toISOString() },
      `Rescheduled "${rescheduleTarget.title}" to ${new Date(rescheduleDate).toLocaleString()}.`
    );
    if (ok) setRescheduleTarget(null);
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    const ok = await runAction(
      'reject_to_draft',
      [rejectTarget.id],
      { feedback: rejectFeedback },
      `Sent "${rejectTarget.title}" back to Draft with editorial feedback.`
    );
    if (ok) {
      setRejectTarget(null);
      setRejectFeedback('');
    }
  };

  const allEntries = [...data.scheduled, ...data.pendingReview, ...data.expiring, ...data.archived];
  const contentTypeOptions = Array.from(
    new Map(allEntries.map((e) => [e.contentType.slug, e.contentType.name])).entries()
  );

  const rawList =
    activeTab === 'scheduled'
      ? data.scheduled
      : activeTab === 'review'
      ? data.pendingReview
      : activeTab === 'expiring'
      ? data.expiring
      : data.archived;

  const currentList = rawList.filter((entry) => {
    const matchesType = contentTypeFilter === 'ALL' || entry.contentType.slug === contentTypeFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      entry.title.toLowerCase().includes(q) ||
      entry.slug.toLowerCase().includes(q) ||
      (entry.author?.name || '').toLowerCase().includes(q);
    return matchesType && matchesSearch;
  });

  const allVisibleSelected =
    currentList.length > 0 && currentList.every((item) => selectedIds.includes(item.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(currentList.map((i) => i.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="w-full space-y-6 pb-16">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Publishing &amp; Scheduling</h1>
            <Badge variant="outline" className="text-xs font-mono border-primary/40 text-primary">
              Live Queue
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Manage scheduled publications, editorial approvals, expiration dates, batch actions, and scheduler runs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={fetchPublishingQueue}
            disabled={loading}
            className="text-xs gap-1.5 h-8 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>

          <Button
            size="sm"
            onClick={handleTriggerScheduler}
            disabled={actionLoading}
            className="text-xs gap-1.5 h-8 font-semibold shadow-sm cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Run Scheduler Worker</span>
          </Button>
        </div>
      </div>

      {/* Live Scheduler Run Summary */}
      {lastSchedulerRun && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Last scheduler run at <strong>{new Date(lastSchedulerRun.ranAt).toLocaleTimeString()}</strong> —{' '}
              Published: <strong>{lastSchedulerRun.publishedCount}</strong>, Archived:{' '}
              <strong>{lastSchedulerRun.unpublishedCount}</strong>
            </span>
          </div>
          <button onClick={() => setLastSchedulerRun(null)} className="text-[11px] underline">
            Hide
          </button>
        </div>
      )}

      {message && (
        <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 text-primary text-xs flex items-center justify-between">
          <span>{message}</span>
          <Button variant="ghost" size="sm" onClick={() => setMessage(null)} className="h-6 px-2 text-[10px]">
            Dismiss
          </Button>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center justify-between">
          <span>{errorMsg}</span>
          <Button variant="ghost" size="sm" onClick={() => setErrorMsg(null)} className="h-6 px-2 text-[10px]">
            Dismiss
          </Button>
        </div>
      )}

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card
          onClick={() => setActiveTab('scheduled')}
          className={`cursor-pointer transition-all ${
            activeTab === 'scheduled' ? 'border-primary ring-1 ring-primary/50' : 'hover:border-border'
          }`}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Scheduled Release</p>
              <h3 className="text-2xl font-bold text-foreground mt-1">{data.counts.scheduled}</h3>
            </div>
            <div className="h-9 w-9 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <Clock className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card
          onClick={() => setActiveTab('review')}
          className={`cursor-pointer transition-all ${
            activeTab === 'review' ? 'border-primary ring-1 ring-primary/50' : 'hover:border-border'
          }`}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Pending Review</p>
              <h3 className="text-2xl font-bold text-foreground mt-1">{data.counts.pendingReview}</h3>
            </div>
            <div className="h-9 w-9 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <AlertCircle className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card
          onClick={() => setActiveTab('expiring')}
          className={`cursor-pointer transition-all ${
            activeTab === 'expiring' ? 'border-primary ring-1 ring-primary/50' : 'hover:border-border'
          }`}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Expiring Soon</p>
              <h3 className="text-2xl font-bold text-foreground mt-1">{data.counts.expiring}</h3>
            </div>
            <div className="h-9 w-9 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <Calendar className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card
          onClick={() => setActiveTab('archived')}
          className={`cursor-pointer transition-all ${
            activeTab === 'archived' ? 'border-primary ring-1 ring-primary/50' : 'hover:border-border'
          }`}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Archived Content</p>
              <h3 className="text-2xl font-bold text-foreground mt-1">{data.counts.archived}</h3>
            </div>
            <div className="h-9 w-9 rounded-lg bg-slate-500/10 text-slate-500 flex items-center justify-center">
              <Archive className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search & Content Type Filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-card border rounded-xl">
        <div className="relative w-full sm:w-96">
          <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search queue by title, slug, or author..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border bg-background"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-muted-foreground shrink-0">Content Type:</span>
          <select
            value={contentTypeFilter}
            onChange={(e) => setContentTypeFilter(e.target.value)}
            className="text-xs px-3 py-1.5 rounded-lg border bg-background"
          >
            <option value="ALL">All Types</option>
            {contentTypeOptions.map(([slug, name]) => (
              <option key={slug} value={slug}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Tab Queue List */}
      <Card>
        <CardHeader className="p-4 pb-3 border-b">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {currentList.length > 0 && (
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAll}
                  className="h-4 w-4 rounded cursor-pointer"
                  title="Select all visible"
                />
              )}
              <div>
                <CardTitle className="text-base capitalize">
                  {activeTab === 'scheduled'
                    ? 'Scheduled Publishing Queue'
                    : activeTab === 'review'
                    ? 'Pending Editorial Review'
                    : activeTab === 'expiring'
                    ? 'Content with Scheduled Expiration'
                    : 'Archived Entries'}
                </CardTitle>
                <CardDescription className="text-xs">
                  {currentList.length} items in current view
                  {selectedIds.length > 0 ? ` • ${selectedIds.length} selected` : ''}
                </CardDescription>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {loading ? (
            <div className="py-12 text-center text-xs text-muted-foreground">Loading queue entries...</div>
          ) : currentList.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground space-y-1">
              <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-500/50 mb-1" />
              <p className="font-semibold text-foreground">No entries in this queue</p>
              <p className="text-[11px]">All scheduled jobs and workflows are up to date.</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {currentList.map((entry) => {
                const isSelected = selectedIds.includes(entry.id);
                return (
                  <div
                    key={entry.id}
                    className={`p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${
                      isSelected ? 'bg-primary/5' : 'hover:bg-muted/20'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectOne(entry.id)}
                        className="h-4 w-4 rounded mt-1 cursor-pointer shrink-0"
                      />
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-sm text-foreground truncate">{entry.title}</span>
                          <Badge variant="secondary" className="text-[10px] font-mono">
                            {entry.contentType.name}
                          </Badge>
                          <Badge
                            variant="outline"
                            className={`text-[10px] uppercase font-mono ${
                              entry.status === 'PUBLISHED'
                                ? 'text-emerald-500 border-emerald-500/30'
                                : entry.status === 'SCHEDULED'
                                ? 'text-blue-500 border-blue-500/30'
                                : entry.status === 'IN_REVIEW'
                                ? 'text-amber-500 border-amber-500/30'
                                : 'text-slate-500 border-slate-500/30'
                            }`}
                          >
                            {entry.status}
                          </Badge>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                          <span>
                            Slug: <code className="font-mono text-foreground">{entry.slug}</code>
                          </span>
                          {entry.author && <span>Author: {entry.author.name}</span>}
                          {entry.scheduledPublishAt && (
                            <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400 font-medium">
                              <Clock className="h-3 w-3" />
                              <span>Publishes: {new Date(entry.scheduledPublishAt).toLocaleString()}</span>
                            </span>
                          )}
                          {(entry.scheduledUnpublishAt || entry.expiresAt) && (
                            <span className="flex items-center gap-1 text-purple-600 dark:text-purple-400 font-medium">
                              <Calendar className="h-3 w-3" />
                              <span>
                                Expires:{' '}
                                {new Date(entry.scheduledUnpublishAt || entry.expiresAt!).toLocaleString()}
                              </span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0 self-end lg:self-center">
                      {activeTab === 'scheduled' && (
                        <>
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() =>
                              runAction('batch_publish', [entry.id], undefined, `Published "${entry.title}".`)
                            }
                            disabled={actionLoading}
                            className="text-xs h-7.5 gap-1 cursor-pointer"
                          >
                            <Send className="h-3 w-3" />
                            <span>Publish Now</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setRescheduleTarget(entry);
                              setRescheduleDate(toDatetimeLocalValue(entry.scheduledPublishAt));
                            }}
                            disabled={actionLoading}
                            className="text-xs h-7.5 gap-1 cursor-pointer"
                          >
                            <Clock className="h-3 w-3" />
                            <span>Reschedule</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              runAction(
                                'cancel_schedule',
                                [entry.id],
                                undefined,
                                `Cancelled schedule for "${entry.title}" and moved to Draft.`
                              )
                            }
                            disabled={actionLoading}
                            className="text-xs h-7.5 gap-1 text-rose-500 hover:text-rose-600 cursor-pointer"
                          >
                            <XCircle className="h-3 w-3" />
                            <span>Cancel</span>
                          </Button>
                        </>
                      )}

                      {activeTab === 'review' && (
                        <>
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() =>
                              runAction(
                                'batch_publish',
                                [entry.id],
                                undefined,
                                `Approved & published "${entry.title}".`
                              )
                            }
                            disabled={actionLoading}
                            className="text-xs h-7.5 gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Approve &amp; Publish</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setRejectTarget(entry);
                              setRejectFeedback('');
                            }}
                            disabled={actionLoading}
                            className="text-xs h-7.5 gap-1 text-amber-600 border-amber-500/30 hover:bg-amber-500/10 cursor-pointer"
                          >
                            <MessageSquareWarning className="h-3.5 w-3.5" />
                            <span>Request Changes</span>
                          </Button>
                        </>
                      )}

                      {activeTab === 'expiring' && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              runAction(
                                'batch_unpublish',
                                [entry.id],
                                undefined,
                                `Unpublished "${entry.title}" to Draft.`
                              )
                            }
                            disabled={actionLoading}
                            className="text-xs h-7.5 gap-1 cursor-pointer"
                          >
                            <FileEdit className="h-3 w-3" />
                            <span>Unpublish</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              runAction('batch_archive', [entry.id], undefined, `Archived "${entry.title}".`)
                            }
                            disabled={actionLoading}
                            className="text-xs h-7.5 gap-1 cursor-pointer"
                          >
                            <Archive className="h-3 w-3" />
                            <span>Archive</span>
                          </Button>
                        </>
                      )}

                      {activeTab === 'archived' && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              runAction(
                                'batch_restore_draft',
                                [entry.id],
                                undefined,
                                `Restored "${entry.title}" to Draft.`
                              )
                            }
                            disabled={actionLoading}
                            className="text-xs h-7.5 gap-1 cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Restore to Draft</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() =>
                              runAction('batch_publish', [entry.id], undefined, `Republished "${entry.title}".`)
                            }
                            disabled={actionLoading}
                            className="text-xs h-7.5 gap-1 cursor-pointer"
                          >
                            <Send className="h-3 w-3" />
                            <span>Publish</span>
                          </Button>
                        </>
                      )}

                      <Link href={`/admin/content/${entry.contentType.slug}/${entry.id}`}>
                        <Button size="sm" variant="ghost" className="h-7.5 px-2.5 text-xs gap-1">
                          <span>Edit</span>
                          <ArrowRight className="h-3 w-3" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Floating Batch Actions Bar */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 bg-stone-950 text-white dark:bg-stone-900 border border-stone-700 rounded-2xl px-4 py-2.5 shadow-2xl flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold px-2">{selectedIds.length} selected</span>
          <div className="h-4 w-px bg-stone-700" />
          <Button
            size="sm"
            onClick={() => runAction('batch_publish', selectedIds, undefined, `Published ${selectedIds.length} entries.`)}
            disabled={actionLoading}
            className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
          >
            Publish Selected
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              runAction('batch_unpublish', selectedIds, undefined, `Unpublished ${selectedIds.length} entries.`)
            }
            disabled={actionLoading}
            className="h-7 text-xs cursor-pointer"
          >
            Unpublish
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              runAction('batch_restore_draft', selectedIds, undefined, `Moved ${selectedIds.length} entries to Draft.`)
            }
            disabled={actionLoading}
            className="h-7 text-xs cursor-pointer"
          >
            Move to Draft
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => runAction('batch_archive', selectedIds, undefined, `Archived ${selectedIds.length} entries.`)}
            disabled={actionLoading}
            className="h-7 text-xs cursor-pointer"
          >
            Archive Selected
          </Button>
          <button
            type="button"
            onClick={() => setSelectedIds([])}
            className="text-stone-400 hover:text-white px-2 text-xs"
          >
            Clear
          </button>
        </div>
      )}

      {/* Reschedule Modal */}
      <Dialog open={!!rescheduleTarget} onOpenChange={(open) => !open && setRescheduleTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Reschedule Publication</DialogTitle>
            <DialogDescription className="text-xs">
              Update scheduled publish date and time for &ldquo;{rescheduleTarget?.title}&rdquo;.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRescheduleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-semibold block mb-1">New Publish Date &amp; Time *</label>
              <input
                type="datetime-local"
                required
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border bg-background"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" size="sm" onClick={() => setRescheduleTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={actionLoading}>
                {actionLoading ? 'Saving...' : 'Save Schedule'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Reject / Request Changes Modal */}
      <Dialog open={!!rejectTarget} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Request Changes &amp; Return to Draft</DialogTitle>
            <DialogDescription className="text-xs">
              Provide editorial feedback for &ldquo;{rejectTarget?.title}&rdquo;. Notes are logged in the Audit Trail.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRejectSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-semibold block mb-1">Editorial Feedback</label>
              <textarea
                rows={4}
                placeholder="Explain what needs to be revised before publishing..."
                value={rejectFeedback}
                onChange={(e) => setRejectFeedback(e.target.value)}
                className="w-full p-2.5 rounded-lg border bg-background"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" size="sm" onClick={() => setRejectTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" variant="destructive" disabled={actionLoading}>
                {actionLoading ? 'Sending...' : 'Send Back to Draft'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
