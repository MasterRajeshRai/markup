'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Compass,
  Plus,
  Trash2,
  ArrowRight,
  Edit,
  Play,
  Upload,
  Download,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Power,
} from 'lucide-react';
import { ModuleGuard } from '@/components/module-guard';
import { ConfirmModal } from '@/components/ui/confirm-modal';

interface RedirectItem {
  id: string;
  sourceUrl: string;
  destinationUrl: string;
  statusCode: number;
  matchType: 'EXACT' | 'PREFIX' | 'REGEX';
  preserveQuery: boolean;
  isActive: boolean;
  hitCount: number;
  lastUsedAt?: string | null;
  notes?: string | null;
  createdAt: string;
}

function evaluateRuleAgainstUrl(testInput: string, rules: RedirectItem[]) {
  const trimmed = testInput.trim();
  if (!trimmed) return null;

  const [rawPath, rawQuery = ''] = trimmed.split('?');
  const pathname = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;

  const activeRules = rules.filter((r) => r.isActive);
  const ordered = [
    ...activeRules.filter((r) => (r.matchType || 'EXACT') === 'EXACT'),
    ...activeRules.filter((r) => r.matchType === 'PREFIX'),
    ...activeRules.filter((r) => r.matchType === 'REGEX'),
  ];

  for (const rule of ordered) {
    let matched = false;
    let dest = rule.destinationUrl;

    if ((rule.matchType || 'EXACT') === 'EXACT') {
      const src = rule.sourceUrl.length > 1 ? rule.sourceUrl.replace(/\/+$/, '') : rule.sourceUrl;
      matched = normalizedPath === src;
    } else if (rule.matchType === 'PREFIX') {
      const src = rule.sourceUrl.length > 1 ? rule.sourceUrl.replace(/\/+$/, '') : rule.sourceUrl;
      if (normalizedPath === src || normalizedPath.startsWith(src + '/')) {
        matched = true;
        const remainder = normalizedPath.slice(src.length);
        dest = `${rule.destinationUrl.replace(/\/+$/, '')}${remainder}` || '/';
      }
    } else if (rule.matchType === 'REGEX') {
      try {
        const rx = new RegExp(rule.sourceUrl);
        if (rx.test(pathname)) {
          matched = true;
          dest = pathname.replace(rx, rule.destinationUrl);
        }
      } catch {
        // ignore invalid regex
      }
    }

    if (matched) {
      if (rule.preserveQuery && rawQuery) {
        dest += (dest.includes('?') ? '&' : '?') + rawQuery;
      }
      return { rule, destination: dest };
    }
  }

  return null;
}

export default function RedirectsPage() {
  const [redirects, setRedirects] = useState<RedirectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Test-a-URL checker
  const [testUrlInput, setTestUrlInput] = useState('');

  // Edit modal
  const [editingRule, setEditingRule] = useState<RedirectItem | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Bulk CSV Import modal
  const [importOpen, setImportOpen] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [importing, setImporting] = useState(false);

  // Delete confirm
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; id: string; source: string }>({
    open: false,
    id: '',
    source: '',
  });

  const notify = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchRedirects = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/redirects', { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data.data)) setRedirects(data.data);
    } catch {
      notify('error', 'Failed to load redirects.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRedirects();
  }, []);

  const handleToggleActive = async (rule: RedirectItem) => {
    const nextState = !rule.isActive;
    setRedirects((prev) => prev.map((r) => (r.id === rule.id ? { ...r, isActive: nextState } : r)));
    try {
      const res = await fetch(`/api/v1/redirects/${rule.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: nextState }),
      });
      if (!res.ok) throw new Error('Update failed');
      notify('success', `Rule "${rule.sourceUrl}" is now ${nextState ? 'Active' : 'Paused'}.`);
    } catch {
      fetchRedirects();
      notify('error', 'Failed to update rule status.');
    }
  };

  const handleSaveEdit = async () => {
    if (!editingRule) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/v1/redirects/${editingRule.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceUrl: editingRule.sourceUrl,
          destinationUrl: editingRule.destinationUrl,
          statusCode: editingRule.statusCode,
          matchType: editingRule.matchType,
          preserveQuery: editingRule.preserveQuery,
          isActive: editingRule.isActive,
          notes: editingRule.notes || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update redirect');
      setEditingRule(null);
      notify('success', 'Redirect rule updated.');
      fetchRedirects();
    } catch (err: any) {
      notify('error', err?.message || 'Failed to update redirect.');
    } finally {
      setSavingEdit(false);
    }
  };

  const executeDelete = async () => {
    if (!deleteConfirm.id) return;
    try {
      const res = await fetch(`/api/v1/redirects/${deleteConfirm.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      notify('success', `Deleted redirect for "${deleteConfirm.source}".`);
      setDeleteConfirm({ open: false, id: '', source: '' });
      fetchRedirects();
    } catch {
      notify('error', 'Failed to delete redirect.');
    }
  };

  const handleExportCsv = () => {
    const header = 'sourceUrl,destinationUrl,statusCode,matchType,preserveQuery,isActive,notes';
    const rows = redirects.map((r) =>
      [
        r.sourceUrl,
        r.destinationUrl,
        r.statusCode,
        r.matchType || 'EXACT',
        r.preserveQuery ? 'true' : 'false',
        r.isActive ? 'true' : 'false',
        `"${String(r.notes || '').replace(/"/g, '""')}"`,
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mediabird-redirects.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBulkImport = async () => {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const bulk: any[] = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (i === 0 && line.toLowerCase().startsWith('sourceurl,')) continue;
      const parts = line.split(',').map((p) => p.trim().replace(/^"|"$/g, ''));
      if (parts.length < 2) continue;
      bulk.push({
        sourceUrl: parts[0],
        destinationUrl: parts[1],
        statusCode: parts[2] ? parseInt(parts[2], 10) : 301,
        matchType: parts[3] || 'EXACT',
        preserveQuery: parts[4] ? parts[4].toLowerCase() !== 'false' : true,
        isActive: parts[5] ? parts[5].toLowerCase() !== 'false' : true,
        notes: parts[6] || '',
      });
    }

    if (bulk.length === 0) {
      notify('error', 'No valid CSV rows found.');
      return;
    }

    setImporting(true);
    try {
      const res = await fetch('/api/v1/redirects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bulk }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Import failed');
      notify(
        'success',
        `Imported ${data.importedCount} redirect(s)${data.skippedCount ? `, skipped ${data.skippedCount}` : ''}.`
      );
      setImportOpen(false);
      setCsvText('');
      fetchRedirects();
    } catch (err: any) {
      notify('error', err?.message || 'Bulk CSV import failed.');
    } finally {
      setImporting(false);
    }
  };

  const testMatch = useMemo(() => evaluateRuleAgainstUrl(testUrlInput, redirects), [testUrlInput, redirects]);

  const filteredRedirects = useMemo(() => {
    if (!searchQuery.trim()) return redirects;
    const q = searchQuery.toLowerCase();
    return redirects.filter(
      (r) =>
        r.sourceUrl.toLowerCase().includes(q) ||
        r.destinationUrl.toLowerCase().includes(q) ||
        (r.notes || '').toLowerCase().includes(q)
    );
  }, [redirects, searchQuery]);

  const activeCount = redirects.filter((r) => r.isActive).length;
  const totalHits = redirects.reduce((acc, r) => acc + (r.hitCount || 0), 0);

  return (
    <ModuleGuard moduleId="redirects">
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        <ConfirmModal
          open={deleteConfirm.open}
          onOpenChange={(open) => setDeleteConfirm((prev) => ({ ...prev, open }))}
          title="Delete Redirect Rule?"
          description={
            <span>
              Are you sure you want to delete redirect for{' '}
              <strong className="text-foreground">{deleteConfirm.source}</strong>?
            </span>
          }
          confirmText="Delete Redirect"
          variant="destructive"
          onConfirm={executeDelete}
        />

        {toast && (
          <div
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-xs font-medium ${
              toast.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/70 pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Redirect Manager</h1>
            <p className="text-xs text-muted-foreground mt-1">
              Manage 301/302/307/308 redirects enforced live in MediaBird frontend middleware with loop detection and hit tracking.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="outline" size="sm" onClick={() => setImportOpen(true)} className="h-9 gap-1.5 text-xs">
              <Upload className="h-3.5 w-3.5" />
              Import CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCsv}
              disabled={redirects.length === 0}
              className="h-9 gap-1.5 text-xs"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
            <Link href="/admin/redirects/new">
              <Button size="sm" className="h-9 gap-1.5 shadow-sm bg-primary hover:bg-primary/90 text-xs">
                <Plus className="h-4 w-4" />
                <span>New Redirect</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 space-y-1">
            <div className="text-xs text-muted-foreground font-medium">Active Rules</div>
            <div className="text-2xl font-bold text-foreground">
              {activeCount} <span className="text-sm font-normal text-muted-foreground">/ {redirects.length}</span>
            </div>
            <div className="text-[11px] text-emerald-600 font-medium">Live in edge middleware</div>
          </Card>
          <Card className="p-4 space-y-1">
            <div className="text-xs text-muted-foreground font-medium">Total Forwarded Hits</div>
            <div className="text-2xl font-bold text-foreground">{totalHits.toLocaleString()}</div>
            <div className="text-[11px] text-muted-foreground">Real recorded forwards</div>
          </Card>
          <Card className="p-4 space-y-1">
            <div className="text-xs text-muted-foreground font-medium">301 Permanent</div>
            <div className="text-2xl font-bold text-blue-600">
              {redirects.filter((r) => r.statusCode === 301).length}
            </div>
            <div className="text-[11px] text-blue-500 font-medium">SEO link equity passing</div>
          </Card>
          <Card className="p-4 space-y-1">
            <div className="text-xs text-muted-foreground font-medium">Pattern Rules</div>
            <div className="text-2xl font-bold text-foreground">
              {redirects.filter((r) => r.matchType === 'PREFIX' || r.matchType === 'REGEX').length}
            </div>
            <div className="text-[11px] text-muted-foreground">Prefix &amp; Regex matchers</div>
          </Card>
        </div>

        {/* Test-a-URL Live Checker */}
        <Card className="bg-muted/20">
          <CardContent className="p-4 flex flex-col md:flex-row md:items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold whitespace-nowrap">
              <Play className="h-3.5 w-3.5 text-emerald-500 fill-emerald-500" />
              <span>Test a URL:</span>
            </div>
            <Input
              value={testUrlInput}
              onChange={(e) => setTestUrlInput(e.target.value)}
              placeholder="/old-article-slug?utm_source=newsletter"
              className="h-8 text-xs font-mono max-w-md bg-background"
            />
            <div className="text-xs flex-1 min-w-0">
              {!testUrlInput.trim() ? (
                <span className="text-muted-foreground">Enter any path to verify which active rule matches.</span>
              ) : testMatch ? (
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className="bg-emerald-600 text-white text-[10px] font-mono">
                    {testMatch.rule.statusCode} ({testMatch.rule.matchType})
                  </Badge>
                  <span className="font-mono text-primary font-semibold truncate">{testMatch.destination}</span>
                </div>
              ) : (
                <span className="text-muted-foreground">No active redirect matches this path (passes through normally).</span>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Redirects Table */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <CardTitle className="text-sm font-bold">Configured Redirect Rules</CardTitle>
              <div className="relative w-full sm:w-64">
                <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter source or destination..."
                  className="h-8 pl-8 text-xs"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-y bg-muted/40 text-muted-foreground uppercase text-[10px] font-semibold tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Source URL</th>
                    <th className="py-3 px-2"></th>
                    <th className="py-3 px-4">Destination URL</th>
                    <th className="py-3 px-4">Type / Code</th>
                    <th className="py-3 px-4">Hits &amp; Last Used</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-muted-foreground">
                        Loading redirects...
                      </td>
                    </tr>
                  ) : filteredRedirects.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-muted-foreground">
                        <Compass className="mx-auto h-8 w-8 text-muted-foreground/40 mb-2" />
                        <p className="font-semibold text-foreground">No redirect rules found</p>
                        <p className="text-[11px] mt-0.5">Create a new redirect rule or import via CSV.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredRedirects.map((r) => (
                      <tr key={r.id} className="hover:bg-muted/20 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-mono font-medium text-foreground">{r.sourceUrl}</div>
                          {r.notes && (
                            <div className="text-[10px] text-muted-foreground truncate max-w-xs mt-0.5">
                              {r.notes}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-2 text-muted-foreground">
                          <ArrowRight className="h-3.5 w-3.5" />
                        </td>
                        <td className="py-3 px-4 font-mono text-primary">{r.destinationUrl}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <Badge
                              variant="outline"
                              className={`font-mono text-[10px] ${
                                r.statusCode === 301 || r.statusCode === 308
                                  ? 'border-emerald-500/30 text-emerald-600 bg-emerald-500/10'
                                  : 'border-blue-500/30 text-blue-600 bg-blue-500/10'
                              }`}
                            >
                              {r.statusCode}
                            </Badge>
                            <Badge variant="secondary" className="font-mono text-[9px]">
                              {r.matchType || 'EXACT'}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-mono font-medium">{(r.hitCount || 0).toLocaleString()}</div>
                          <div className="text-[10px] text-muted-foreground">
                            {r.lastUsedAt ? new Date(r.lastUsedAt).toLocaleDateString() : 'Never'}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => handleToggleActive(r)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                              r.isActive
                                ? 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20'
                                : 'bg-muted text-muted-foreground hover:bg-muted/80'
                            }`}
                          >
                            <Power className="h-2.5 w-2.5" />
                            {r.isActive ? 'Active' : 'Paused'}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setEditingRule({ ...r })}
                              className="h-7 w-7 text-muted-foreground hover:text-foreground cursor-pointer"
                              title="Quick Edit Redirect"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setDeleteConfirm({ open: true, id: r.id, source: r.sourceUrl })}
                              className="h-7 w-7 text-destructive hover:bg-destructive/10 cursor-pointer"
                              title="Delete Redirect"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Quick Edit Modal */}
        <Dialog open={Boolean(editingRule)} onOpenChange={(open) => !open && setEditingRule(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-base">Edit Redirect Rule</DialogTitle>
              <DialogDescription className="text-xs">
                Changes take effect in MediaBird frontend middleware within 30 seconds.
              </DialogDescription>
            </DialogHeader>
            {editingRule && (
              <div className="space-y-4 py-2">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Source URL</Label>
                  <Input
                    value={editingRule.sourceUrl}
                    onChange={(e) => setEditingRule({ ...editingRule, sourceUrl: e.target.value })}
                    className="font-mono text-xs h-9"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Destination URL</Label>
                  <Input
                    value={editingRule.destinationUrl}
                    onChange={(e) => setEditingRule({ ...editingRule, destinationUrl: e.target.value })}
                    className="font-mono text-xs h-9"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Status Code</Label>
                    <Select
                      value={String(editingRule.statusCode)}
                      onValueChange={(v) => setEditingRule({ ...editingRule, statusCode: parseInt(v, 10) })}
                    >
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="301">301 Permanent</SelectItem>
                        <SelectItem value="302">302 Temporary</SelectItem>
                        <SelectItem value="307">307 Temporary (Strict)</SelectItem>
                        <SelectItem value="308">308 Permanent (Strict)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Match Type</Label>
                    <Select
                      value={editingRule.matchType || 'EXACT'}
                      onValueChange={(v: any) => setEditingRule({ ...editingRule, matchType: v })}
                    >
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="EXACT">EXACT</SelectItem>
                        <SelectItem value="PREFIX">PREFIX</SelectItem>
                        <SelectItem value="REGEX">REGEX</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingRule.preserveQuery}
                      onChange={(e) => setEditingRule({ ...editingRule, preserveQuery: e.target.checked })}
                    />
                    Preserve Query String
                  </label>
                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingRule.isActive}
                      onChange={(e) => setEditingRule({ ...editingRule, isActive: e.target.checked })}
                    />
                    Active
                  </label>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Notes</Label>
                  <Input
                    value={editingRule.notes || ''}
                    onChange={(e) => setEditingRule({ ...editingRule, notes: e.target.value })}
                    className="text-xs h-9"
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" size="sm" onClick={() => setEditingRule(null)}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleSaveEdit} disabled={savingEdit} className="gap-1.5">
                {savingEdit && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Bulk CSV Import Modal */}
        <Dialog open={importOpen} onOpenChange={setImportOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-base">Bulk CSV Redirect Import</DialogTitle>
              <DialogDescription className="text-xs">
                Paste CSV rows: <code className="font-mono">sourceUrl,destinationUrl,statusCode,matchType,preserveQuery,isActive,notes</code>
              </DialogDescription>
            </DialogHeader>
            <Textarea
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={'/old-page,/new-page,301,EXACT,true,true,Migration\n/blog,/articles,301,PREFIX,true,true,Blog move'}
              className="font-mono text-xs min-h-[160px]"
            />
            <DialogFooter>
              <Button variant="outline" size="sm" onClick={() => setImportOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleBulkImport} disabled={importing || !csvText.trim()} className="gap-1.5">
                {importing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Import Rules
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </ModuleGuard>
  );
}
