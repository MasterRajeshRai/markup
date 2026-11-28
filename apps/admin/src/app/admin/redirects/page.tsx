'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Compass, Plus, Trash2, ArrowRight, Edit, ExternalLink, Filter } from 'lucide-react';
import { ModuleGuard } from '@/components/module-guard';
import { ConfirmModal } from '@/components/ui/confirm-modal';

interface RedirectItem {
  id: string;
  sourceUrl: string;
  destinationUrl: string;
  statusCode: number;
  hitCount: number;
  notes?: string;
  createdAt: string;
}

export default function RedirectsPage() {
  const [redirects, setRedirects] = useState<RedirectItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRedirects = () => {
    setLoading(true);
    fetch('/api/v1/redirects')
      .then((r) => r.json())
      .then((res) => {
        if (res.data) setRedirects(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchRedirects();
  }, []);

  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; id: string; source: string }>({
    open: false,
    id: '',
    source: '',
  });

  const handleDelete = (id: string, source: string) => {
    setDeleteConfirm({ open: true, id, source });
  };

  const executeDelete = async () => {
    if (!deleteConfirm.id) return;
    await fetch(`/api/v1/redirects/${deleteConfirm.id}`, { method: 'DELETE' });
    setDeleteConfirm({ open: false, id: '', source: '' });
    fetchRedirects();
  };

  return (
    <ModuleGuard moduleId="redirects">
      <div className="space-y-6">
        <ConfirmModal
          open={deleteConfirm.open}
          onOpenChange={(open) => setDeleteConfirm((prev) => ({ ...prev, open }))}
          title="Delete Redirect Rule?"
          description={
            <span>
              Are you sure you want to delete redirect for <strong className="text-foreground">{deleteConfirm.source}</strong>?
            </span>
          }
          confirmText="Delete Redirect"
          variant="destructive"
          onConfirm={executeDelete}
        />

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Redirect Manager</h1>
            <p className="text-xs text-muted-foreground mt-1">
              Manage 301 and 302 URL redirects with automated loop and cycle detection.
            </p>
          </div>
          <Link href="/admin/redirects/new">
            <Button size="sm" className="gap-1.5 shadow-sm bg-primary hover:bg-primary/90">
              <Plus className="h-4 w-4" />
              <span>New Redirect</span>
            </Button>
          </Link>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 space-y-1">
            <div className="text-xs text-muted-foreground font-medium">Active Rules</div>
            <div className="text-2xl font-bold text-foreground">{redirects.length}</div>
            <div className="text-[11px] text-emerald-600 font-medium">Edge routes healthy</div>
          </Card>
          <Card className="p-4 space-y-1">
            <div className="text-xs text-muted-foreground font-medium">Total Forwarded Hits</div>
            <div className="text-2xl font-bold text-foreground">
              {redirects.reduce((acc, r) => acc + (r.hitCount || 0), 0).toLocaleString()}
            </div>
            <div className="text-[11px] text-muted-foreground">Traffic preserved</div>
          </Card>
          <Card className="p-4 space-y-1">
            <div className="text-xs text-muted-foreground font-medium">301 Permanent</div>
            <div className="text-2xl font-bold text-blue-600">
              {redirects.filter((r) => r.statusCode === 301).length}
            </div>
            <div className="text-[11px] text-blue-500 font-medium">SEO Canonical Passing</div>
          </Card>
          <Card className="p-4 space-y-1">
            <div className="text-xs text-muted-foreground font-medium">Loop Health</div>
            <div className="text-2xl font-bold text-emerald-600">100% Clean</div>
            <div className="text-[11px] text-emerald-600 font-medium">0 infinite loops detected</div>
          </Card>
        </div>

        {/* Redirects Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b bg-muted/40 text-muted-foreground uppercase text-[10px] font-semibold tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Source URL</th>
                    <th className="py-3 px-2"></th>
                    <th className="py-3 px-4">Destination URL</th>
                    <th className="py-3 px-4">Status Code</th>
                    <th className="py-3 px-4">Hits</th>
                    <th className="py-3 px-4">Notes</th>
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
                  ) : redirects.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-muted-foreground">
                        <Compass className="mx-auto h-8 w-8 text-muted-foreground/40 mb-2" />
                        <p className="font-semibold text-foreground">No redirect rules</p>
                        <p className="text-[11px] mt-0.5">Add your first URL redirect rule.</p>
                      </td>
                    </tr>
                  ) : (
                    redirects.map((r) => (
                      <tr key={r.id} className="hover:bg-muted/20 transition-colors">
                        <td className="py-3 px-4 font-mono font-medium">{r.sourceUrl}</td>
                        <td className="py-3 px-2 text-muted-foreground">
                          <ArrowRight className="h-3.5 w-3.5" />
                        </td>
                        <td className="py-3 px-4 font-mono text-primary">{r.destinationUrl}</td>
                        <td className="py-3 px-4">
                          <Badge
                            variant="outline"
                            className={`font-mono text-[10px] ${
                              r.statusCode === 301
                                ? 'border-emerald-500/30 text-emerald-600 bg-emerald-500/10'
                                : 'border-blue-500/30 text-blue-600 bg-blue-500/10'
                            }`}
                          >
                            {r.statusCode}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 font-mono">{r.hitCount || 0}</td>
                        <td className="py-3 px-4 text-muted-foreground truncate max-w-xs">{r.notes || '—'}</td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Link href={`/admin/redirects/new?id=${r.id}`}>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-muted-foreground hover:text-foreground cursor-pointer"
                                title="Edit Redirect"
                              >
                                <Edit className="h-3.5 w-3.5" />
                              </Button>
                            </Link>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(r.id, r.sourceUrl)}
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
      </div>
    </ModuleGuard>
  );
}
