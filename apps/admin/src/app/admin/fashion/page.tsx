'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ShoppingBag,
  TrendingUp,
  Shirt,
  Wand2,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  Eye,
  MousePointerClick,
  Plus,
  Cpu,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function FashionOverviewPage() {
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [data, setData] = useState<any>(null);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/v1/admin/fashion/overview', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        setData(json.data);
      }
    } catch (err) {
      console.error('Error fetching fashion overview:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const triggerSync = async () => {
    try {
      setSyncing(true);
      setSyncMsg(null);
      const res = await fetch('/api/v1/admin/fashion/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ maxProducts: 20 }),
      });
      const json = await res.json();
      if (res.ok) {
        setSyncMsg(`Sync completed: ${json.data?.productsAdded || 0} added, ${json.data?.productsUpdated || 0} updated!`);
        fetchOverview();
      } else {
        setSyncMsg(`Sync error: ${json.error || 'Failed'}`);
      }
    } catch (err: any) {
      setSyncMsg(`Sync failed: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <RefreshCw className="h-6 w-6 animate-spin text-rose-500" />
          <p className="text-sm font-medium">Loading Fashion Platform Analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-[1600px] mx-auto">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-semibold text-xs tracking-wider uppercase mb-1">
            <Sparkles className="h-4 w-4" />
            AI Fashion Commerce Suite
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
            Fashion Gallery & Virtual Try-On
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Amazon Creators API catalog synchronization, AI garment try-on engine, and affiliate revenue metrics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={triggerSync}
            disabled={syncing}
            className="gap-2 border-rose-500/30 hover:border-rose-500/60 text-foreground"
          >
            <RefreshCw className={`h-4 w-4 text-rose-500 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing Amazon...' : 'Sync Creators API'}
          </Button>

          <Button
            asChild
            size="sm"
            className="bg-rose-600 hover:bg-rose-700 text-white gap-2 shadow-sm"
          >
            <Link href="/fashion" target="_blank">
              <ExternalLink className="h-4 w-4" />
              Open Live Gallery
            </Link>
          </Button>
        </div>
      </div>

      {syncMsg && (
        <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>{syncMsg}</span>
          </div>
          <button onClick={() => setSyncMsg(null)} className="text-xs hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        <Card className="border-border/60 shadow-sm bg-card/60 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Total Dresses
            </CardTitle>
            <Shirt className="h-4 w-4 text-pink-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl md:text-3xl font-extrabold text-foreground">
              {data?.totalImportedProducts || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <span className="text-emerald-500 font-semibold">{data?.publishedDresses || 0}</span> published & available
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm bg-card/60 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Virtual Try-Ons
            </CardTitle>
            <Wand2 className="h-4 w-4 text-violet-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl md:text-3xl font-extrabold text-foreground">
              {data?.totalTryOnRequests || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <span className="text-emerald-500 font-semibold">{data?.successfulGenerations || 0}</span> rendered successfully
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm bg-card/60 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Affiliate Clicks
            </CardTitle>
            <MousePointerClick className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl md:text-3xl font-extrabold text-foreground">
              {data?.totalAffiliateClicks || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              CTR: <span className="text-emerald-500 font-semibold">{data?.clickThroughRate || 0}%</span> of impressions
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm bg-card/60 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Try-On Conversion
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl md:text-3xl font-extrabold text-foreground">
              {data?.tryOnConversionRate || 0}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Try-on users navigating to Amazon to buy
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Top Performing Dresses + Category Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Top Performing Dresses (2 cols) */}
        <Card className="lg:col-span-2 border-border/60 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 pb-4">
            <div>
              <CardTitle className="text-base font-semibold">Top Performing Dresses</CardTitle>
              <CardDescription className="text-xs">Highest try-on engagements and Amazon affiliate clicks</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild className="text-xs text-rose-500 hover:text-rose-600 gap-1">
              <Link href="/admin/fashion/dresses">
                View All Dresses <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border/40">
              {(data?.topDresses || []).map((dress: any) => (
                <div key={dress.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={dress.imageUrl}
                      alt={dress.title}
                      className="w-12 h-16 object-cover rounded-md border border-border/60 shadow-xs shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-foreground truncate max-w-[280px] sm:max-w-md">
                        {dress.title}
                      </h4>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                        <span>{dress.brand || 'Boutique'}</span>
                        <span>•</span>
                        <span className="font-medium text-foreground">₹{dress.price?.toLocaleString('en-IN')}</span>
                        <span>•</span>
                        <span className="font-mono text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground">
                          {dress.asin}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 shrink-0 text-right">
                    <div>
                      <div className="text-xs font-bold text-foreground">{dress.tryOns || 0}</div>
                      <div className="text-[10px] text-muted-foreground uppercase">Try-Ons</div>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{dress.clicks || 0}</div>
                      <div className="text-[10px] text-muted-foreground uppercase">Clicks</div>
                    </div>
                    <Button variant="ghost" size="icon" asChild className="h-8 w-8 text-muted-foreground hover:text-foreground">
                      <Link href={`/fashion/dresses/${dress.id}`} target="_blank" title="View in live gallery">
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Categories & AI Providers (1 col) */}
        <div className="space-y-6">
          {/* Categories */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="text-base font-semibold">Popular Categories</CardTitle>
              <CardDescription className="text-xs">Product volume & click share</CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {(data?.popularCategories || []).slice(0, 6).map((cat: any) => (
                <div key={cat.slug} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    <span className="font-medium text-foreground">{cat.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{cat.productCount} items</span>
                    <span>•</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">{cat.clicks} clicks</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* AI Providers */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold">AI Try-On Providers</CardTitle>
                  <CardDescription className="text-xs">Engine configurations & usage</CardDescription>
                </div>
                <Button variant="ghost" size="sm" asChild className="text-xs text-rose-500 hover:text-rose-600">
                  <Link href="/admin/fashion/settings">Configure</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {(data?.aiProviderUsage || []).map((prov: any, idx: number) => (
                <div key={idx} className="p-3 rounded-lg border border-border/50 bg-muted/20 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Cpu className="h-4 w-4 text-violet-500" />
                    <div>
                      <div className="text-xs font-semibold text-foreground">{prov.provider}</div>
                      <div className="text-[11px] text-muted-foreground">{prov.count} generations processed</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-mono font-semibold text-foreground">${prov.estimatedCostUsd.toFixed(2)}</div>
                    <div className="text-[10px] text-muted-foreground">est. spend</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
