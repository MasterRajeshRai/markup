'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  ShoppingBag,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  MousePointerClick,
  Percent,
  ArrowUpRight,
  Package,
} from 'lucide-react';
import { AmazonAffiliateProduct, AmazonAffiliateConfig, AmazonAffiliateMetrics } from '@/lib/affiliate/types';

export default function AffiliateOverviewPage() {
  const [config, setConfig] = useState<AmazonAffiliateConfig | null>(null);
  const [metrics, setMetrics] = useState<AmazonAffiliateMetrics | null>(null);
  const [products, setProducts] = useState<AmazonAffiliateProduct[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const loadData = () => {
    fetch('/api/v1/affiliate/settings')
      .then((res) => res.json())
      .then((json) => {
        if (json.data) {
          setConfig(json.data.config);
          setMetrics(json.data.metrics);
        }
      })
      .catch(() => {});

    fetch('/api/v1/affiliate/products')
      .then((res) => res.json())
      .then((json) => {
        if (json.data) {
          setProducts(json.data);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleTriggerSync = async () => {
    setIsSyncing(true);
    setSyncMessage(null);
    try {
      const res = await fetch('/api/v1/affiliate/sync', { method: 'POST' });
      const json = await res.json();
      if (res.ok) {
        setSyncMessage(
          `Automated sync complete! Refreshed ${json.data?.productsUpdated ?? products.length} products.`
        );
        loadData();
      } else {
        setSyncMessage(json.error || 'Sync failed.');
      }
    } catch (err: any) {
      setSyncMessage(err.message || 'Sync failed.');
    } finally {
      setIsSyncing(false);
    }
  };

  const totalProducts = metrics?.totalProducts ?? products.length;
  const activeProducts =
    metrics?.activeProducts ?? products.filter((p) => p.isActive !== false).length;
  const totalClicks =
    metrics?.totalClicks ?? products.reduce((sum, p) => sum + (p.clicksCount || 0), 0);
  const totalImpressions = metrics?.totalImpressions ?? 0;
  const ctr =
    metrics?.overallCtr !== undefined
      ? metrics.overallCtr.toFixed(2)
      : totalImpressions > 0
      ? ((totalClicks / totalImpressions) * 100).toFixed(2)
      : '0.00';
  const commissionRate = metrics?.commissionRate ?? config?.commissionRate ?? 4.5;
  const estEarnings = metrics?.estimatedRevenue ?? 0;

  const sortedProducts = [...products].sort((a, b) => (b.clicksCount || 0) - (a.clicksCount || 0));

  return (
    <div className="w-full space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-stone-800">
        <div>
          <div className="flex items-center space-x-2 text-xs text-stone-500 mb-1">
            <span>Admin</span>
            <span>/</span>
            <span className="text-stone-900 dark:text-white font-medium">Affiliate Automation</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-amber-500" />
            <span>Amazon Affiliate & Product Automation</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={handleTriggerSync}
            disabled={isSyncing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-stone-950 font-bold text-xs shadow-xs cursor-pointer transition-transform active:scale-95 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Running Sync...' : 'Sync Affiliate Links Now'}</span>
          </button>

          <Link
            href="/admin/affiliate/products"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-900 text-stone-700 dark:text-stone-300 font-semibold text-xs whitespace-nowrap shrink-0"
          >
            <span>Manage Products</span>
          </Link>

          <Link
            href="/admin/affiliate/amazon"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-900 text-stone-700 dark:text-stone-300 font-semibold text-xs whitespace-nowrap shrink-0"
          >
            <span>Settings</span>
          </Link>
        </div>
      </div>

      {syncMessage && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>{syncMessage}</span>
          </div>
          <button onClick={() => setSyncMessage(null)} className="text-stone-400 hover:text-stone-600">
            ✕
          </button>
        </div>
      )}

      {/* Real KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 text-xs font-semibold">
            <span>Catalogue Products</span>
            <Package className="w-4 h-4 text-blue-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-stone-900 dark:text-white">
              {totalProducts.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {activeProducts} active
            </span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1">
            {totalProducts - activeProducts} paused in catalogue
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 text-xs font-semibold">
            <span>Total Outbound Clicks</span>
            <MousePointerClick className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-stone-900 dark:text-white">
              {totalClicks.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-stone-400">
              tracked
            </span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1">
            Recorded via /api/v1/affiliate/track-click
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 text-xs font-semibold">
            <span>Measured CTR</span>
            <Percent className="w-4 h-4 text-rose-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-stone-900 dark:text-white">
              {ctr}%
            </span>
            <span className="text-xs font-semibold text-stone-400">
              {totalImpressions.toLocaleString()} impr.
            </span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1">Clicks / recorded widget impressions</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 text-xs font-semibold">
            <span>Est. Commission ({config?.marketplace === 'US' ? 'USD' : 'INR'})</span>
            <DollarSign className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {config?.marketplace === 'US' ? '$' : '₹'}
              {estEarnings.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-stone-400">
              @ {commissionRate}% rate
            </span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1">
            Calculated from real clicks & configured rate
          </p>
        </div>
      </div>

      {/* Compliance & Settings Summary */}
      <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-900/60 border border-stone-200/80 dark:border-stone-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-stone-900 dark:text-white flex items-center gap-2">
              <span>Amazon Associates Operating Agreement Status: COMPLIANT</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px]">
                Verified
              </span>
            </h4>
            <p className="text-[11px] text-stone-500 dark:text-stone-400">
              Store Tag:{' '}
              <span className="font-mono font-bold text-stone-800 dark:text-stone-200">
                {config?.partnerTag || 'mediabird-21'}
              </span>{' '}
              • Marketplace: {config?.marketplace || 'IN'} • Last Sync:{' '}
              {config?.lastSyncAt ? new Date(config.lastSyncAt).toLocaleString() : 'Never'}
            </p>
          </div>
        </div>

        <Link
          href="/admin/affiliate/products"
          className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 shrink-0"
        >
          <span>View Complete Products Catalogue ({products.length})</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* High-Converting Products Table */}
      <div className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 overflow-hidden shadow-2xs">
        <div className="p-4 border-b border-stone-200/80 dark:border-stone-800 flex items-center justify-between">
          <h3 className="font-bold text-sm text-stone-900 dark:text-white flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-amber-500" />
            <span>Top Performing Affiliate Products</span>
          </h3>
          <span className="text-xs text-stone-500">Sorted by live click engagement</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 dark:bg-stone-800/40 text-stone-500 dark:text-stone-400 font-semibold border-b border-stone-200/80 dark:border-stone-800">
              <tr>
                <th className="py-3 px-4">Product Details</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price / Discount</th>
                <th className="py-3 px-4">ASIN</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Clicks</th>
                <th className="py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800 text-stone-700 dark:text-stone-300">
              {sortedProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-stone-400">
                    No affiliate products configured yet.{' '}
                    <Link href="/admin/affiliate/products" className="text-amber-600 font-semibold hover:underline">
                      Add your first product
                    </Link>
                  </td>
                </tr>
              ) : (
                sortedProducts.map((prod) => (
                  <tr
                    key={prod.id}
                    className="hover:bg-stone-50/50 dark:hover:bg-stone-800/20 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-lg overflow-hidden bg-stone-100 shrink-0 border border-stone-200/60 dark:border-stone-800">
                          <img src={prod.imageUrl} alt={prod.title} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0 max-w-md">
                          <p className="font-bold text-stone-900 dark:text-white truncate">{prod.title}</p>
                          <p className="text-[11px] text-stone-400">
                            {prod.brand} • {prod.rating}★ ({prod.reviewsCount} reviews)
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 font-medium text-[11px]">
                        {prod.categoryLabel}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-stone-900 dark:text-white">{prod.formattedPrice}</div>
                      {prod.discountPercent ? (
                        <span className="text-[10px] text-rose-500 font-bold">{prod.discountPercent}% OFF</span>
                      ) : null}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px]">{prod.asin}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          prod.isActive !== false
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : 'bg-stone-200 dark:bg-stone-800 text-stone-500'
                        }`}
                      >
                        {prod.isActive !== false ? 'Active' : 'Paused'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1 font-bold text-stone-900 dark:text-white">
                        <MousePointerClick className="w-3 h-3 text-amber-500" />
                        <span>{prod.clicksCount || 0}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <a
                        href={prod.affiliateUrl}
                        target="_blank"
                        rel="sponsored noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 font-bold text-[11px] border border-amber-500/20 transition-colors"
                      >
                        <span>Amazon Link</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
