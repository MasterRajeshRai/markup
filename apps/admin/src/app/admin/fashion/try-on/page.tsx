'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Wand2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Cpu,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function TryOnManagementPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/v1/admin/fashion/try-ons', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        setJobs(json.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-semibold text-xs tracking-wider uppercase mb-1">
            <Wand2 className="h-4 w-4" />
            Neural Engine Activity
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
            Virtual Try-On Job Queue & History ({jobs.length})
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Inspect AI try-on generations, provider latencies, output quality, and cost accounting.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchJobs} className="gap-2">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Queue
        </Button>
      </div>

      <Card className="border-border/60 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-xs uppercase tracking-wider border-b border-border/50">
              <tr>
                <th className="py-3 px-4">Before / After Preview</th>
                <th className="py-3 px-4">Selected Dress</th>
                <th className="py-3 px-4">AI Provider</th>
                <th className="py-3 px-4">Performance</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {jobs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted-foreground">
                    No Virtual Try-On jobs recorded yet.
                  </td>
                </tr>
              ) : (
                jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-muted/20">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        {job.beforeImageUrl ? (
                          <img
                            src={job.beforeImageUrl}
                            alt="Original"
                            className="w-10 h-14 object-cover rounded border border-border"
                            title="Original user photograph"
                          />
                        ) : (
                          <div className="w-10 h-14 bg-muted rounded border border-border flex items-center justify-center text-[10px] text-muted-foreground">
                            Input
                          </div>
                        )}
                        <span className="text-muted-foreground">→</span>
                        {job.resultImageUrl ? (
                          <img
                            src={job.resultImageUrl}
                            alt="Try-on Result"
                            className="w-10 h-14 object-cover rounded border border-rose-500/40 shadow-xs"
                            title="AI Generated output"
                          />
                        ) : (
                          <div className="w-10 h-14 bg-muted rounded border border-border flex items-center justify-center text-[10px] text-muted-foreground">
                            Pending
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-foreground text-xs line-clamp-1 max-w-[260px]">
                        {job.product?.title || 'Selected Garment'}
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">
                        {job.product?.brand || 'Brand'} • {job.product?.formattedPrice}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap text-xs">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-mono text-[11px] bg-muted text-foreground">
                        <Cpu className="h-3 w-3 text-violet-500" />
                        {job.provider}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap text-xs text-muted-foreground">
                      <div>{job.latencyMs ? `${job.latencyMs}ms` : '—'}</div>
                      <div className="text-[10px]">${(job.generationCost || 0).toFixed(3)} cost</div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          job.status === 'COMPLETED'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : job.status === 'PROCESSING' || job.status === 'QUEUED'
                            ? 'bg-blue-500/10 text-blue-500'
                            : 'bg-destructive/10 text-destructive'
                        }`}
                      >
                        {job.status === 'COMPLETED' && <CheckCircle2 className="h-3 w-3" />}
                        {job.status === 'FAILED' && <AlertCircle className="h-3 w-3" />}
                        {job.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(job.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
