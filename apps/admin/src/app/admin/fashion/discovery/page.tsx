'use client';

import React, { useState, useEffect } from 'react';
import {
  Compass,
  Search,
  RefreshCw,
  Sparkles,
  ShoppingBag,
  CheckCircle2,
  Sliders,
  Check,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function ProductDiscoveryPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('womens-dresses');
  const [keyword, setKeyword] = useState('women designer maxi dress');
  const [maxProducts, setMaxProducts] = useState(25);
  const [autoPublish, setAutoPublish] = useState(true);
  const [discovering, setDiscovering] = useState(false);
  const [discoveryResult, setDiscoveryResult] = useState<any>(null);
  const [discoveredItems, setDiscoveredItems] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/v1/fashion/categories')
      .then((r) => r.json())
      .then((d) => setCategories(d.data || []))
      .catch(() => {});
  }, []);

  const handleDiscover = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setDiscovering(true);
      setError(null);
      setDiscoveryResult(null);

      const res = await fetch('/api/v1/admin/fashion/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categorySlug: selectedCategory,
          keyword,
          maxProducts,
          autoPublish,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Discovery failed');

      setDiscoveryResult(json.data);

      // Fetch the newly synced items from this category
      const prodRes = await fetch(`/api/v1/admin/fashion/products?category=${selectedCategory}&limit=${maxProducts}`);
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setDiscoveredItems(prodData.data || []);
      }
    } catch (err: any) {
      setError(err.message || 'Discovery error');
    } finally {
      setDiscovering(false);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="border-b border-border/60 pb-6">
        <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-semibold text-xs tracking-wider uppercase mb-1">
          <Compass className="h-4 w-4" />
          Autonomous Catalog Discovery
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
          Amazon Product Discovery
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Search Amazon Creators API for high-performing dresses, extract permitted imagery, and ingest with Partner Tag attribution.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Discovery Configuration Form (1 col) */}
        <Card className="border-border/60 shadow-sm h-fit">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Discovery Parameters</CardTitle>
            <CardDescription className="text-xs">
              Configure browse-nodes, search terms, and ingestion filters
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleDiscover} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                  Amazon Category / Browse-Node
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="mt-1 w-full text-sm rounded-lg border border-input bg-background px-3 py-2 text-foreground"
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                  Discovery Keywords
                </label>
                <Input
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="e.g. party slip dress satin cowl"
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Max Ingestion
                  </label>
                  <Input
                    type="number"
                    min={5}
                    max={100}
                    value={maxProducts}
                    onChange={(e) => setMaxProducts(parseInt(e.target.value, 10) || 20)}
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Marketplace
                  </label>
                  <Input disabled value="India (amazon.in)" className="mt-1 bg-muted text-muted-foreground" />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-foreground">
                  <input
                    type="checkbox"
                    checked={autoPublish}
                    onChange={(e) => setAutoPublish(e.target.checked)}
                    className="rounded border-input text-rose-600 focus:ring-rose-500"
                  />
                  <span>Auto-publish discovered items</span>
                </label>
                <p className="text-xs text-muted-foreground mt-1 ml-5">
                  When disabled, imported dresses are stored as drafts for manual review.
                </p>
              </div>

              <Button
                type="submit"
                disabled={discovering}
                className="w-full bg-rose-600 hover:bg-rose-700 text-white gap-2 shadow-sm mt-4"
              >
                <RefreshCw className={`h-4 w-4 ${discovering ? 'animate-spin' : ''}`} />
                {discovering ? 'Querying Creators API...' : 'Run Discovery Now'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Discovery Status & Live Feed (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {error && (
            <div className="p-4 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          )}

          {discoveryResult && (
            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <div className="font-semibold">Discovery Execution Succeeded</div>
                  <div className="text-xs mt-0.5">
                    Found {discoveryResult.productsDiscovered} items • Added {discoveryResult.productsAdded} new • Updated {discoveryResult.productsUpdated} • In {discoveryResult.durationMs}ms
                  </div>
                </div>
              </div>
            </div>
          )}

          <Card className="border-border/60 shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="text-base font-semibold">Discovered Products Preview</CardTitle>
              <CardDescription className="text-xs">
                {discoveredItems.length > 0
                  ? `Showing ${discoveredItems.length} items from ${selectedCategory}`
                  : 'Run discovery above to preview eligible Amazon fashion items'}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4">
              {discoveredItems.length === 0 ? (
                <div className="py-16 text-center text-muted-foreground">
                  <ShoppingBag className="h-8 w-8 mx-auto mb-2 text-muted-foreground/60" />
                  <p className="text-sm font-medium">No discovery run active</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Select parameters and click &ldquo;Run Discovery Now&rdquo; to fetch fashion items.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {discoveredItems.map((item) => (
                    <div
                      key={item.id}
                      className="group rounded-lg border border-border/60 bg-card overflow-hidden hover:shadow-md transition-shadow flex flex-col justify-between"
                    >
                      <div className="relative aspect-3/4 overflow-hidden bg-muted">
                        <img
                          src={item.primaryImageUrl}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                        />
                        <div className="absolute top-2 right-2 bg-black/70 backdrop-blur text-white text-[10px] font-mono px-2 py-0.5 rounded">
                          {item.asin}
                        </div>
                      </div>

                      <div className="p-3">
                        <div className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                          {item.brand || 'Boutique Brand'}
                        </div>
                        <h4 className="text-xs font-semibold text-foreground line-clamp-2 mt-0.5">
                          {item.title}
                        </h4>

                        <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/40">
                          <span className="text-xs font-bold text-foreground">
                            {item.formattedPrice || `₹${item.price?.toLocaleString('en-IN')}`}
                          </span>

                          <a
                            href={item.affiliateUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-medium text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1"
                          >
                            Amazon View <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
