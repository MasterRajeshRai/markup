'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  MousePointerClick,
  ShoppingBag,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  Eye,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function AffiliateAnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/v1/admin/fashion/overview', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        setData(json.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-[1600px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-semibold text-xs tracking-wider uppercase mb-1">
            <TrendingUp className="h-4 w-4" />
            Monetization & Conversion
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
            Affiliate Analytics & Revenue Funnel
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            First-party impression tracking, try-on conversion velocity, and Amazon outbound attribution.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchMetrics} className="gap-2">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-muted-foreground font-semibold">Total Product Views</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {data?.totalProductImpressions?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Gallery impressions logged</p>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-muted-foreground font-semibold">Affiliate Clicks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {data?.totalAffiliateClicks?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Amazon product redirects</p>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-muted-foreground font-semibold">Try-On Conversion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-rose-600 dark:text-rose-400">
              {data?.tryOnConversionRate || 0}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">Visitors trying on who clicked Amazon</p>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-muted-foreground font-semibold">CTR of Gallery</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {data?.clickThroughRate || 0}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">Impression to affiliate click</p>
          </CardContent>
        </Card>
      </div>

      {/* Top Affiliate Performers Table */}
      <Card className="border-border/60 shadow-sm">
        <CardHeader className="border-b border-border/50 pb-4">
          <CardTitle className="text-base font-semibold">Top Converting Amazon Fashion Products</CardTitle>
          <CardDescription className="text-xs">
            Dresses driving the highest volume of qualified clicks to Amazon.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-0">
          <div className="divide-y divide-border/40">
            {(data?.topDresses || []).map((dress: any) => (
              <div key={dress.id} className="p-4 flex items-center justify-between hover:bg-muted/20">
                <div className="flex items-center gap-4">
                  <img
                    src={dress.imageUrl}
                    alt={dress.title}
                    className="w-12 h-16 object-cover rounded border border-border"
                  />
                  <div>
                    <h4 className="font-semibold text-sm text-foreground line-clamp-1">{dress.title}</h4>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      ASIN: <span className="font-mono">{dress.asin}</span> • Price: ₹{dress.price?.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 text-right">
                  <div>
                    <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{dress.clicks} clicks</div>
                    <div className="text-[10px] text-muted-foreground uppercase">{dress.tryOns} try-ons</div>
                  </div>
                  <Button variant="ghost" size="icon" asChild className="h-8 w-8 text-muted-foreground hover:text-foreground">
                    <Link href={`/fashion/dresses/${dress.id}`} target="_blank">
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Compliance Box */}
      <div className="p-5 rounded-xl border border-amber-500/20 bg-amber-500/5 text-amber-900 dark:text-amber-200 text-xs space-y-2">
        <div className="flex items-center gap-2 font-semibold text-amber-700 dark:text-amber-400">
          <ShieldCheck className="h-4 w-4" />
          Amazon Associates Operating Agreement Compliance Notice
        </div>
        <p>
          First-party analytics strictly records onsite user engagement and outbound clicks. Under Amazon Associates
          Operating Agreement Section 10, final commission attribution, conversion validation, and item cancellations are
          managed within the official Amazon Associates Central reporting suite.
        </p>
      </div>
    </div>
  );
}
