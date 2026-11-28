'use client';

import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  List,
  FileText,
  Filter,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function SyncHistoryPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'jobs' | 'logs'>('jobs');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [jobRes, logRes] = await Promise.all([
        fetch('/api/v1/admin/fashion/sync-history', { cache: 'no-store' }),
        fetch('/api/v1/admin/fashion/sync-logs', { cache: 'no-store' }),
      ]);
      if (jobRes.ok) {
        const j = await jobRes.json();
        setJobs(j.data || []);
      }
      if (logRes.ok) {
        const l = await logRes.json();
        setLogs(l.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-semibold text-xs tracking-wider uppercase mb-1">
            <RefreshCw className="h-4 w-4" />
            Audit & Synchronization
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
            Synchronization History & Logs
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Execution logs, API call timings, rate-limit health, and error checkpoints.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={fetchData} className="gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-border">
        <button
          onClick={() => setActiveTab('jobs')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'jobs'
              ? 'border-rose-600 text-rose-600 dark:text-rose-400'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <List className="h-4 w-4" />
          Sync Jobs ({jobs.length})
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'logs'
              ? 'border-rose-600 text-rose-600 dark:text-rose-400'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <FileText className="h-4 w-4" />
          Structured System Logs ({logs.length})
        </button>
      </div>

      {activeTab === 'jobs' ? (
        <Card className="border-border/60 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/40 text-muted-foreground text-xs uppercase tracking-wider border-b border-border/50">
                <tr>
                  <th className="py-3 px-4">Job ID</th>
                  <th className="py-3 px-4">Category / Keyword</th>
                  <th className="py-3 px-4">Marketplace</th>
                  <th className="py-3 px-4">Found / Added / Updated</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-muted/20">
                    <td className="py-3 px-4 font-mono text-xs text-foreground font-semibold">
                      {job.id}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <div className="font-medium text-foreground">{job.categorySlug || 'All Categories'}</div>
                      {job.keyword && <div className="text-muted-foreground">&ldquo;{job.keyword}&rdquo;</div>}
                    </td>
                    <td className="py-3 px-4 text-xs font-medium">
                      {job.marketplace}
                    </td>
                    <td className="py-3 px-4 text-xs text-muted-foreground">
                      <strong className="text-foreground">{job.productsDiscovered}</strong> found • <strong className="text-emerald-500">{job.productsAdded}</strong> added • <strong className="text-blue-500">{job.productsUpdated}</strong> updated
                    </td>
                    <td className="py-3 px-4 text-xs text-muted-foreground">
                      {job.durationMs ? `${job.durationMs}ms` : '—'}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          job.status === 'COMPLETED'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : job.status === 'RUNNING'
                            ? 'bg-blue-500/10 text-blue-500 animate-pulse'
                            : 'bg-destructive/10 text-destructive'
                        }`}
                      >
                        {job.status === 'COMPLETED' && <CheckCircle2 className="h-3.5 w-3.5" />}
                        {job.status === 'FAILED' && <AlertCircle className="h-3.5 w-3.5" />}
                        {job.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(job.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card className="border-border/60 shadow-xs overflow-hidden">
          <div className="divide-y divide-border/40 font-mono text-xs">
            {logs.map((log) => (
              <div key={log.id} className="p-3.5 flex items-start justify-between gap-4 hover:bg-muted/20">
                <div className="flex items-start gap-3">
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                      log.level === 'ERROR'
                        ? 'bg-destructive/20 text-destructive'
                        : log.level === 'WARN'
                        ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                        : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {log.level}
                  </span>
                  <span className="text-foreground">{log.message}</span>
                </div>
                <span className="text-muted-foreground shrink-0 text-[11px]">
                  {new Date(log.createdAt).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
