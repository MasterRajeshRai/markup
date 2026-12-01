'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  GitMerge,
  ArrowRight,
  Shield,
  Plus,
  RefreshCw,
  Layers,
  Trash2,
  CheckCircle2,
  Workflow,
  Edit2,
  ClipboardCheck,
  MessageSquareWarning,
  ExternalLink,
  Clock,
} from 'lucide-react';
import { ModuleGuard } from '@/components/module-guard';
import { ConfirmModal } from '@/components/ui/confirm-modal';

interface WorkflowState {
  id: string;
  name: string;
  slug: string;
  color: string;
  isInitial?: boolean;
  isPublished?: boolean;
  isArchived?: boolean;
  order: number;
}

interface WorkflowTransition {
  id: string;
  name: string;
  fromStateId?: string;
  toStateId?: string;
  fromStateSlug?: string;
  toStateSlug?: string;
  requiredPermission?: string;
  notifyRoles?: string[];
  fromState?: WorkflowState;
  toState?: WorkflowState;
}

interface WorkflowItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  isDefault: boolean;
  states: WorkflowState[];
  transitions: WorkflowTransition[];
}

interface PendingApprovalEntry {
  id: string;
  title: string;
  slug: string;
  status: string;
  updatedAt: string;
  contentType: { name: string; slug: string };
  author?: { id: string; name: string; email: string } | null;
}

export default function WorkflowsPage() {
  const [activeTab, setActiveTab] = useState<'approvals' | 'pipelines'>('approvals');
  const [workflows, setWorkflows] = useState<WorkflowItem[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<PendingApprovalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  // Create Workflow Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newWorkflowName, setNewWorkflowName] = useState('');
  const [newWorkflowDesc, setNewWorkflowDesc] = useState('');
  const [saving, setSaving] = useState(false);

  // Edit Workflow Modal
  const [editTarget, setEditTarget] = useState<WorkflowItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editIsDefault, setEditIsDefault] = useState(false);
  const [editStates, setEditStates] = useState<WorkflowState[]>([]);
  const [editTransitions, setEditTransitions] = useState<
    Array<{
      id: string;
      name: string;
      fromStateSlug: string;
      toStateSlug: string;
      requiredPermission: string;
    }>
  >([]);

  // Revision Request Modal for Approval Queue
  const [revisionTarget, setRevisionTarget] = useState<PendingApprovalEntry | null>(null);
  const [revisionNote, setRevisionNote] = useState('');
  const [approvalBusy, setApprovalBusy] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [alertInfo, setAlertInfo] = useState<{ title: string; message: string } | null>(null);

  const fetchWorkflows = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/workflows?includeApprovals=true');
      const data = await res.json();
      if (res.ok) {
        setWorkflows(data.workflows || []);
        setPendingApprovals(data.pendingApprovals || []);
      }
    } catch (e) {
      console.error('Failed to load workflows:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWorkflows();
  }, [fetchWorkflows]);

  const handleCreateWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkflowName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/v1/workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newWorkflowName,
          description: newWorkflowDesc,
        }),
      });
      if (res.ok) {
        setIsModalOpen(false);
        setNewWorkflowName('');
        setNewWorkflowDesc('');
        setFeedbackBanner('Workflow created and saved to PostgreSQL.');
        await fetchWorkflows();
      } else {
        const json = await res.json();
        setAlertInfo({ title: 'Error', message: json.error || 'Failed to create workflow' });
      }
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (wf: WorkflowItem) => {
    setEditTarget(wf);
    setEditName(wf.name);
    setEditDesc(wf.description || '');
    setEditIsDefault(wf.isDefault);
    const statesCopy = (wf.states || []).map((s, idx) => ({ ...s, order: idx }));
    setEditStates(statesCopy);
    const idToSlug = new Map(statesCopy.map((s) => [s.id, s.slug]));
    setEditTransitions(
      (wf.transitions || []).map((t) => ({
        id: t.id,
        name: t.name,
        fromStateSlug: t.fromState?.slug || idToSlug.get(t.fromStateId || '') || statesCopy[0]?.slug || 'draft',
        toStateSlug: t.toState?.slug || idToSlug.get(t.toStateId || '') || statesCopy[1]?.slug || 'in_review',
        requiredPermission: t.requiredPermission || 'content.publish',
      }))
    );
  };

  const handleAddState = () => {
    const n = editStates.length + 1;
    setEditStates((prev) => [
      ...prev,
      {
        id: `new_st_${Date.now()}`,
        name: `Stage ${n}`,
        slug: `stage_${n}`,
        color: '#6366f1',
        isInitial: false,
        isPublished: false,
        isArchived: false,
        order: prev.length,
      },
    ]);
  };

  const handleRemoveState = (idx: number) => {
    if (editStates.length <= 2) return;
    const removedSlug = editStates[idx].slug;
    setEditStates((prev) => prev.filter((_, i) => i !== idx));
    setEditTransitions((prev) =>
      prev.filter((t) => t.fromStateSlug !== removedSlug && t.toStateSlug !== removedSlug)
    );
  };

  const handleAddTransition = () => {
    if (editStates.length < 2) return;
    setEditTransitions((prev) => [
      ...prev,
      {
        id: `new_tr_${Date.now()}`,
        name: 'Move Stage',
        fromStateSlug: editStates[0].slug,
        toStateSlug: editStates[1].slug,
        requiredPermission: 'content.publish',
      },
    ]);
  };

  const handleSaveEditWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget || !editName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/v1/workflows', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editTarget.id,
          name: editName.trim(),
          description: editDesc.trim(),
          isDefault: editIsDefault,
          states: editStates,
          transitions: editTransitions,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAlertInfo({ title: 'Update Failed', message: json.error || 'Could not update workflow' });
        return;
      }
      setEditTarget(null);
      setFeedbackBanner(`Updated workflow "${editName.trim()}".`);
      await fetchWorkflows();
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/v1/workflows?id=${deleteTarget.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        setAlertInfo({ title: 'Cannot Delete Workflow', message: data.error || 'Failed to delete workflow' });
        return;
      }
      setFeedbackBanner(`Deleted workflow "${deleteTarget.name}".`);
      await fetchWorkflows();
    } catch (err: any) {
      setAlertInfo({ title: 'Error', message: err.message || 'Failed to delete workflow' });
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleApproveAndPublish = async (entry: PendingApprovalEntry) => {
    setApprovalBusy(true);
    try {
      const res = await fetch('/api/v1/publishing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'batch_publish', entryIds: [entry.id] }),
      });
      if (res.ok) {
        setFeedbackBanner(`Approved & published "${entry.title}".`);
        await fetchWorkflows();
      } else {
        const json = await res.json();
        setAlertInfo({ title: 'Approval Failed', message: json.error || 'Failed to publish entry' });
      }
    } finally {
      setApprovalBusy(false);
    }
  };

  const handleRequestRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisionTarget) return;
    setApprovalBusy(true);
    try {
      const res = await fetch('/api/v1/publishing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reject_to_draft',
          entryIds: [revisionTarget.id],
          feedback: revisionNote,
        }),
      });
      if (res.ok) {
        setFeedbackBanner(`Sent "${revisionTarget.title}" back to Draft with revision notes.`);
        setRevisionTarget(null);
        setRevisionNote('');
        await fetchWorkflows();
      } else {
        const json = await res.json();
        setAlertInfo({ title: 'Action Failed', message: json.error || 'Failed to send back to draft' });
      }
    } finally {
      setApprovalBusy(false);
    }
  };

  return (
    <ModuleGuard moduleId="workflows">
      <div className="w-full space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <Workflow className="h-6 w-6 text-primary" />
                <span>Editorial Workflows &amp; Approvals</span>
              </h1>
              <Badge variant="outline" className="text-xs font-mono border-primary/40 text-primary">
                {pendingApprovals.length} Pending
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Review pending submissions, manage editorial approval queues, and configure role-gated state pipelines.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={fetchWorkflows}
              disabled={loading}
              className="text-xs gap-1.5 h-8 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </Button>

            <Button
              size="sm"
              onClick={() => setIsModalOpen(true)}
              className="text-xs gap-1.5 h-8 font-semibold shadow-xs cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>New Workflow</span>
            </Button>
          </div>
        </div>

        {feedbackBanner && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              {feedbackBanner}
            </span>
            <button onClick={() => setFeedbackBanner(null)} className="text-[11px] underline">
              Dismiss
            </button>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b pb-2">
          <Button
            size="sm"
            variant={activeTab === 'approvals' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('approvals')}
            className="text-xs h-8 gap-1.5 cursor-pointer"
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            <span>Pending Approvals Queue</span>
            <Badge variant="secondary" className="ml-1 text-[10px] px-1.5 py-0">
              {pendingApprovals.length}
            </Badge>
          </Button>
          <Button
            size="sm"
            variant={activeTab === 'pipelines' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('pipelines')}
            className="text-xs h-8 gap-1.5 cursor-pointer"
          >
            <GitMerge className="h-3.5 w-3.5" />
            <span>Workflow Pipelines ({workflows.length})</span>
          </Button>
        </div>

        {loading ? (
          <div className="py-16 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
            <RefreshCw className="h-4 w-4 animate-spin text-primary" />
            <span>Loading editorial workflows &amp; approval queue...</span>
          </div>
        ) : activeTab === 'approvals' ? (
          /* Pending Approvals Queue Tab */
          <Card>
            <CardHeader className="p-4 border-b">
              <CardTitle className="text-base">Pending Editorial Approvals</CardTitle>
              <CardDescription className="text-xs">
                Articles and pages currently in IN_REVIEW status awaiting editorial sign-off.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {pendingApprovals.length === 0 ? (
                <div className="py-14 text-center text-xs text-muted-foreground space-y-1">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500/60 mb-1" />
                  <p className="font-semibold text-foreground">Approval queue is clear!</p>
                  <p>No entries are currently awaiting editorial review.</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {pendingApprovals.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-muted/20 transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-sm text-foreground">{entry.title}</span>
                          <Badge variant="secondary" className="text-[10px] font-mono">
                            {entry.contentType.name}
                          </Badge>
                          <Badge variant="warning" className="text-[10px] font-mono">
                            IN_REVIEW
                          </Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                          <span>Author: {entry.author?.name || 'Unknown'}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Updated {new Date(entry.updatedAt).toLocaleString()}
                          </span>
                          <span>•</span>
                          <span className="font-mono">/{entry.slug}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <Button
                          size="sm"
                          onClick={() => handleApproveAndPublish(entry)}
                          disabled={approvalBusy}
                          className="h-8 text-xs gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Approve &amp; Publish</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setRevisionTarget(entry);
                            setRevisionNote('');
                          }}
                          disabled={approvalBusy}
                          className="h-8 text-xs gap-1.5 text-amber-600 border-amber-500/30 hover:bg-amber-500/10 cursor-pointer"
                        >
                          <MessageSquareWarning className="h-3.5 w-3.5" />
                          <span>Request Revision</span>
                        </Button>
                        <Link href={`/admin/content/${entry.contentType.slug}/${entry.id}`}>
                          <Button size="sm" variant="ghost" className="h-8 text-xs gap-1">
                            <span>Open Editor</span>
                            <ExternalLink className="h-3 w-3" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ) : workflows.length === 0 ? (
          <Card className="p-12 text-center text-muted-foreground">
            <GitMerge className="mx-auto h-8 w-8 text-muted-foreground/50 mb-2" />
            <p className="font-semibold text-foreground text-sm">No workflows found</p>
            <p className="text-xs mt-0.5">Create your first editorial workflow pipeline.</p>
          </Card>
        ) : (
          <div className="space-y-6">
            {workflows.map((wf) => (
              <Card key={wf.id} className="overflow-hidden border border-border shadow-xs">
                <CardHeader className="p-5 border-b bg-card">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-base font-bold">{wf.name}</CardTitle>
                        {wf.isDefault && (
                          <Badge
                            variant="secondary"
                            className="text-[10px] font-mono bg-primary/10 text-primary border-primary/20"
                          >
                            Active Default
                          </Badge>
                        )}
                      </div>
                      {wf.description && (
                        <CardDescription className="text-xs text-muted-foreground">
                          {wf.description}
                        </CardDescription>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="font-mono text-xs">
                        {wf.states?.length || 0} States • {wf.transitions?.length || 0} Transitions
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditModal(wf)}
                        className="h-7.5 text-xs gap-1 cursor-pointer"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </Button>
                      {!wf.isDefault && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteTarget({ id: wf.id, name: wf.name })}
                          className="h-7.5 w-7.5 text-muted-foreground hover:text-destructive p-0 cursor-pointer"
                          title="Delete Workflow"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-6 space-y-6">
                  <div>
                    <h4 className="text-xs font-semibold text-foreground mb-3 flex items-center gap-2">
                      <Layers className="h-3.5 w-3.5 text-primary" />
                      <span>Editorial States Pipeline</span>
                    </h4>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {wf.states?.map((st, idx) => (
                        <React.Fragment key={st.id || `st_${idx}`}>
                          <div
                            className="px-3.5 py-2 rounded-xl border text-xs font-medium flex items-center gap-2 shadow-2xs"
                            style={{
                              borderColor: `${st.color}50`,
                              backgroundColor: `${st.color}15`,
                            }}
                          >
                            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: st.color }} />
                            <span className="font-semibold text-foreground">{st.name}</span>
                            {st.isInitial && (
                              <span className="text-[9px] uppercase font-mono bg-background/80 px-1.5 py-0.5 rounded text-muted-foreground border">
                                Initial
                              </span>
                            )}
                            {st.isPublished && (
                              <span className="text-[9px] uppercase font-mono bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded font-bold">
                                Live
                              </span>
                            )}
                          </div>
                          {idx < (wf.states?.length || 0) - 1 && (
                            <ArrowRight className="h-4 w-4 text-muted-foreground/60 shrink-0" />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-foreground mb-3 flex items-center gap-2">
                      <Shield className="h-3.5 w-3.5 text-primary" />
                      <span>Authorized State Transitions</span>
                    </h4>

                    {!wf.transitions || wf.transitions.length === 0 ? (
                      <div className="text-xs text-muted-foreground p-3 border rounded-xl bg-muted/10">
                        No transitions configured. Click Edit to add state transitions.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {wf.transitions.map((tr, trIdx) => {
                          const fromName =
                            tr.fromState?.name ||
                            wf.states?.find((s) => s.id === tr.fromStateId)?.name ||
                            'Draft';
                          const toName =
                            tr.toState?.name ||
                            wf.states?.find((s) => s.id === tr.toStateId)?.name ||
                            'Next';

                          return (
                            <div
                              key={tr.id || `tr_${trIdx}`}
                              className="p-3.5 rounded-xl border bg-muted/20 flex items-center justify-between text-xs gap-3"
                            >
                              <div className="space-y-1 min-w-0">
                                <div className="font-semibold text-foreground flex items-center gap-1.5 truncate">
                                  <span>{fromName}</span>
                                  <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
                                  <span className="text-primary font-bold">{toName}</span>
                                </div>
                                <div className="text-[11px] text-muted-foreground truncate">{tr.name}</div>
                              </div>
                              {tr.requiredPermission && (
                                <Badge
                                  variant="outline"
                                  className="text-[9px] font-mono text-primary border-primary/30 shrink-0"
                                >
                                  {tr.requiredPermission}
                                </Badge>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* New Workflow Dialog */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-md sm:rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-base font-bold">Create Editorial Workflow</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Creates a new workflow with default states and transitions in PostgreSQL.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleCreateWorkflow} className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="wfName" className="text-xs font-semibold">
                  Workflow Name
                </Label>
                <Input
                  id="wfName"
                  placeholder="e.g. Investigative Fast-Track Review"
                  value={newWorkflowName}
                  onChange={(e) => setNewWorkflowName(e.target.value)}
                  required
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="wfDesc" className="text-xs font-semibold">
                  Description
                </Label>
                <Input
                  id="wfDesc"
                  placeholder="Optional pipeline purpose & notes..."
                  value={newWorkflowDesc}
                  onChange={(e) => setNewWorkflowDesc(e.target.value)}
                  className="text-xs h-9"
                />
              </div>

              <DialogFooter className="pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={saving || !newWorkflowName.trim()}
                  className="font-semibold cursor-pointer"
                >
                  {saving ? 'Creating...' : 'Create Workflow'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Edit Workflow Modal */}
        <Dialog open={!!editTarget} onOpenChange={(open) => !open && setEditTarget(null)}>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-base font-bold">Edit Workflow Pipeline</DialogTitle>
              <DialogDescription className="text-xs">
                Configure metadata, states, colors, and role-gated transitions.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSaveEditWorkflow} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-semibold">Workflow Name *</Label>
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                    className="h-8.5 text-xs mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold">Description</Label>
                  <Input
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="h-8.5 text-xs mt-1"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={editIsDefault}
                  onChange={(e) => setEditIsDefault(e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                <span>Set as active default workflow for this site</span>
              </label>

              {/* States Editor */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold">States ({editStates.length})</Label>
                  <Button type="button" size="sm" variant="outline" onClick={handleAddState} className="h-7 text-xs">
                    <Plus className="h-3 w-3 mr-1" /> Add State
                  </Button>
                </div>
                <div className="space-y-2">
                  {editStates.map((st, idx) => (
                    <div key={st.id} className="flex items-center gap-2 p-2 rounded-lg border bg-muted/20">
                      <input
                        type="color"
                        value={st.color}
                        onChange={(e) =>
                          setEditStates((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, color: e.target.value } : item))
                          )
                        }
                        className="h-7 w-7 rounded border cursor-pointer shrink-0"
                      />
                      <Input
                        value={st.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditStates((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    name: val,
                                    slug: val.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || item.slug,
                                  }
                                : item
                            )
                          );
                        }}
                        className="h-7.5 text-xs flex-1"
                      />
                      <label className="flex items-center gap-1 text-[11px] shrink-0">
                        <input
                          type="checkbox"
                          checked={Boolean(st.isInitial)}
                          onChange={(e) =>
                            setEditStates((prev) =>
                              prev.map((item, i) => ({ ...item, isInitial: i === idx ? e.target.checked : false }))
                            )
                          }
                        />
                        Init
                      </label>
                      <label className="flex items-center gap-1 text-[11px] shrink-0">
                        <input
                          type="checkbox"
                          checked={Boolean(st.isPublished)}
                          onChange={(e) =>
                            setEditStates((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, isPublished: e.target.checked } : item))
                            )
                          }
                        />
                        Live
                      </label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={editStates.length <= 2}
                        onClick={() => handleRemoveState(idx)}
                        className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Transitions Editor */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold">Transitions ({editTransitions.length})</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleAddTransition}
                    className="h-7 text-xs"
                  >
                    <Plus className="h-3 w-3 mr-1" /> Add Transition
                  </Button>
                </div>
                <div className="space-y-2">
                  {editTransitions.map((tr, idx) => (
                    <div
                      key={tr.id}
                      className="grid grid-cols-12 items-center gap-2 p-2 rounded-lg border bg-muted/20"
                    >
                      <Input
                        value={tr.name}
                        placeholder="Action name"
                        onChange={(e) =>
                          setEditTransitions((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item))
                          )
                        }
                        className="col-span-3 h-7.5 text-xs"
                      />
                      <select
                        value={tr.fromStateSlug}
                        onChange={(e) =>
                          setEditTransitions((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, fromStateSlug: e.target.value } : item))
                          )
                        }
                        className="col-span-3 h-7.5 px-2 rounded border bg-background text-xs"
                      >
                        {editStates.map((s) => (
                          <option key={s.slug} value={s.slug}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={tr.toStateSlug}
                        onChange={(e) =>
                          setEditTransitions((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, toStateSlug: e.target.value } : item))
                          )
                        }
                        className="col-span-3 h-7.5 px-2 rounded border bg-background text-xs"
                      >
                        {editStates.map((s) => (
                          <option key={s.slug} value={s.slug}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                      <Input
                        value={tr.requiredPermission}
                        placeholder="content.publish"
                        onChange={(e) =>
                          setEditTransitions((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, requiredPermission: e.target.value } : item
                            )
                          )
                        }
                        className="col-span-2 h-7.5 text-xs font-mono"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditTransitions((prev) => prev.filter((_, i) => i !== idx))}
                        className="col-span-1 h-7 w-7 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" size="sm" onClick={() => setEditTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Workflow'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Request Revision Modal */}
        <Dialog open={!!revisionTarget} onOpenChange={(open) => !open && setRevisionTarget(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base">Request Revision</DialogTitle>
              <DialogDescription className="text-xs">
                Send &ldquo;{revisionTarget?.title}&rdquo; back to Draft with editorial review notes.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleRequestRevision} className="space-y-4 text-xs">
              <div>
                <Label className="text-xs font-semibold">Review Notes</Label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe requested changes, fact-check notes, or SEO fixes..."
                  value={revisionNote}
                  onChange={(e) => setRevisionNote(e.target.value)}
                  className="w-full p-2.5 mt-1 rounded-lg border bg-background"
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" size="sm" onClick={() => setRevisionTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" variant="destructive" disabled={approvalBusy}>
                  {approvalBusy ? 'Sending...' : 'Send to Draft'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <ConfirmModal
          open={!!deleteTarget}
          onOpenChange={(open) => !open && setDeleteTarget(null)}
          title="Delete Workflow"
          description={`Are you sure you want to delete the workflow "${deleteTarget?.name}"?`}
          confirmText="Delete Workflow"
          variant="destructive"
          onConfirm={handleConfirmDelete}
        />

        <ConfirmModal
          open={!!alertInfo}
          onOpenChange={(open) => !open && setAlertInfo(null)}
          title={alertInfo?.title || 'Notice'}
          description={alertInfo?.message || ''}
          confirmText="OK"
          hideCancel
          variant="default"
        />
      </div>
    </ModuleGuard>
  );
}
