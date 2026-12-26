'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
  Key,
  Globe,
  Clock,
  Save,
  Lock,
} from 'lucide-react';
import { AmazonAffiliateConfig } from '@/lib/affiliate/types';
import { MARKETPLACE_LIST } from '@/lib/affiliate/geo';

export default function AmazonAffiliateSettingsPage() {
  const [partnerTag, setPartnerTag] = useState('mediabird-21');
  const [marketplace, setMarketplace] = useState<string>('IN');
  const [autoGeoRedirect, setAutoGeoRedirect] = useState(true);
  const [partnerTagsByRegion, setPartnerTagsByRegion] = useState<Record<string, string>>({});
  const [commissionRate, setCommissionRate] = useState(4.5);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(true);
  const [syncFrequencyHours, setSyncFrequencyHours] = useState(6);
  const [complianceDisclaimer, setComplianceDisclaimer] = useState('');
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [hasSavedSecret, setHasSavedSecret] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/v1/affiliate/settings')
      .then((res) => res.json())
      .then((json) => {
        if (json.data?.config) {
          const cfg: AmazonAffiliateConfig = json.data.config;
          setPartnerTag(cfg.partnerTag || 'mediabird-21');
          setMarketplace(cfg.marketplace || 'IN');
          setAutoGeoRedirect(cfg.autoGeoRedirect !== false);
          setPartnerTagsByRegion(cfg.partnerTagsByRegion || {});
          setCommissionRate(cfg.commissionRate ?? 4.5);
          setAutoSyncEnabled(cfg.autoSyncEnabled !== false);
          setSyncFrequencyHours(cfg.syncFrequencyHours || 6);
          setClientId(cfg.creatorsApiClientId || cfg.clientId || '');
          setHasSavedSecret(Boolean(cfg.hasClientSecret));
          setComplianceDisclaimer(
            cfg.complianceDisclaimer ||
              'As an Amazon Associate, Media Bird Magazine earns from qualifying purchases. Prices and availability are subject to change.'
          );
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMessage(null);

    try {
      const payload: Record<string, unknown> = {
        partnerTag: partnerTag.trim(),
        marketplace,
        autoGeoRedirect,
        partnerTagsByRegion,
        commissionRate: Number(commissionRate) || 0,
        autoSyncEnabled,
        syncFrequencyHours,
        complianceDisclaimer: complianceDisclaimer.trim(),
        creatorsApiClientId: clientId.trim(),
      };
      if (clientSecret.trim()) {
        payload.creatorsApiClientSecret = clientSecret.trim();
      }

      const res = await fetch('/api/v1/affiliate/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (res.ok) {
        setStatusMessage('Amazon Affiliate settings saved to database successfully!');
        setHasSavedSecret(Boolean(json.data?.hasClientSecret));
        setClientSecret('');
      } else {
        setStatusMessage(json.error || 'Failed to save settings');
      }
    } catch (err: any) {
      setStatusMessage(err.message || 'Error saving settings');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-stone-800">
        <div>
          <div className="flex items-center space-x-2 text-xs text-stone-500 mb-1">
            <Link
              href="/admin/affiliate"
              className="hover:text-stone-900 dark:hover:text-white flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Affiliate Overview</span>
            </Link>
            <span>/</span>
            <span className="text-stone-900 dark:text-white font-medium">Amazon Settings</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white flex items-center gap-2">
            <RefreshCw className="w-6 h-6 text-blue-500" />
            <span>Amazon Integration & Associates Settings</span>
          </h1>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
          <ShieldCheck className="w-4 h-4" />
          <span>Active Associates Tag: {partnerTag}</span>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-xs font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>{statusMessage}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-stone-400 hover:text-stone-600">
            ✕
          </button>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* Card 1: Associates Partner Tag */}
        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 pb-3 border-b border-stone-100 dark:border-stone-800">
            <Globe className="w-4 h-4 text-amber-500" />
            <h3 className="font-bold text-sm text-stone-900 dark:text-white">
              Amazon Associates Store Configuration
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                Associates Tracking ID / Partner Tag *
              </label>
              <input
                type="text"
                required
                value={partnerTag}
                onChange={(e) => setPartnerTag(e.target.value)}
                placeholder="mediabird-21"
                className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white font-mono"
              />
              <p className="text-[11px] text-stone-400 mt-1">
                Automatically injected into every generated affiliate link.
              </p>
            </div>

            <div>
              <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                Primary Amazon Marketplace *
              </label>
              <select
                value={marketplace}
                onChange={(e) => setMarketplace(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
              >
                {MARKETPLACE_LIST.map((m) => (
                  <option key={m.code} value={m.code}>
                    {m.flag} {m.name} ({m.domain.replace(/^www\./, '')})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-stone-400 mt-1">
                Default domain for ASIN links and currency formatting.
              </p>
            </div>

            <div>
              <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                Average Commission Rate (%)
              </label>
              <input
                type="number"
                min="0"
                max="50"
                step="0.1"
                value={commissionRate}
                onChange={(e) => setCommissionRate(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
              />
              <p className="text-[11px] text-stone-400 mt-1">
                Used to calculate real estimated commission on the overview dashboard.
              </p>
            </div>
          </div>
        </div>

        {/* Card 2: Automatic Geo-Detection & Regional Associate Tags */}
        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-500" />
              <h3 className="font-bold text-sm text-stone-900 dark:text-white">
                Country / Region Detection &amp; Regional Tracking IDs
              </h3>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-stone-700 dark:text-stone-300">
              <input
                type="checkbox"
                checked={autoGeoRedirect}
                onChange={(e) => setAutoGeoRedirect(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded"
              />
              <span>Auto-detect visitor region</span>
            </label>
          </div>
          <p className="text-[11px] text-stone-500 dark:text-stone-400">
            Visitors are automatically routed to their local Amazon store (using Cloudflare GeoIP, Accept-Language, and browser timezone) and only see products available in their region or marked Global. Unverified/cross-region ASINs automatically open a safe Amazon search link on the visitor&apos;s store instead of a 404 page.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {MARKETPLACE_LIST.slice(0, 9).map((m) => (
              <div key={m.code} className="space-y-1">
                <label className="font-semibold text-stone-700 dark:text-stone-300 block">
                  {m.flag} {m.shortLabel}{' '}
                  <span className="font-normal text-stone-400">({m.domain.replace(/^www\./, '')})</span>
                </label>
                <input
                  type="text"
                  value={partnerTagsByRegion[m.code] || ''}
                  onChange={(e) =>
                    setPartnerTagsByRegion((prev) => ({ ...prev, [m.code]: e.target.value.trim() }))
                  }
                  placeholder={`Fallback: ${partnerTag || 'primary tag'}`}
                  className="w-full px-3 py-1.5 rounded-lg bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white font-mono text-[11px]"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Card 3: Automatic Synchronization Schedule */}
        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 pb-3 border-b border-stone-100 dark:border-stone-800">
            <Clock className="w-4 h-4 text-blue-500" />
            <h3 className="font-bold text-sm text-stone-900 dark:text-white">
              Price Auto-Refresh & Synchronization Engine
            </h3>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200/60 dark:border-stone-800">
            <div>
              <h4 className="font-bold text-stone-900 dark:text-white text-xs">
                Enable Automated Price & Stock Refresh
              </h4>
              <p className="text-[11px] text-stone-400">
                Periodically refreshes live pricing, discounts, and Prime badges to maintain compliance.
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoSyncEnabled}
              onChange={(e) => setAutoSyncEnabled(e.target.checked)}
              className="w-4 h-4 text-emerald-600 rounded"
            />
          </div>

          <div className="w-full sm:w-64">
            <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
              Sync Frequency
            </label>
            <select
              value={syncFrequencyHours}
              onChange={(e) => setSyncFrequencyHours(parseInt(e.target.value, 10))}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
            >
              <option value="4">Every 4 Hours</option>
              <option value="6">Every 6 Hours (Recommended)</option>
              <option value="12">Every 12 Hours</option>
              <option value="24">Every 24 Hours</option>
            </select>
          </div>
        </div>

        {/* Card 3: Amazon Creators / PA-API Credentials */}
        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-violet-500" />
              <h3 className="font-bold text-sm text-stone-900 dark:text-white">
                Official Amazon Creators / PA-API Credentials
              </h3>
            </div>
            {hasSavedSecret && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold">
                <Lock className="w-3 h-3" />
                Secret stored securely
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                Creators / PA-API Client ID (Optional)
              </label>
              <input
                type="text"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                placeholder="amzn1.application-oa2-client..."
                className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white font-mono"
              />
            </div>

            <div>
              <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                Creators / PA-API Client Secret (Optional)
              </label>
              <input
                type="password"
                value={clientSecret}
                onChange={(e) => setClientSecret(e.target.value)}
                placeholder={
                  hasSavedSecret
                    ? '•••••••••••• (leave blank to keep existing secret)'
                    : 'Enter client secret'
                }
                className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
              />
            </div>
          </div>
          <p className="text-[11px] text-stone-400">
            Credentials are persisted in PostgreSQL (`amazon_affiliate_config`) and masked on retrieval so existing secrets are never overwritten.
          </p>
        </div>

        {/* Card 4: Compliance & Legal Disclaimer */}
        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 pb-3 border-b border-stone-100 dark:border-stone-800">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <h3 className="font-bold text-sm text-stone-900 dark:text-white">
              Required Legal Compliance & Affiliate Disclosure
            </h3>
          </div>

          <div>
            <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
              Affiliate Disclosure Statement *
            </label>
            <textarea
              rows={3}
              required
              value={complianceDisclaimer}
              onChange={(e) => setComplianceDisclaimer(e.target.value)}
              className="w-full p-3 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
            />
            <p className="text-[11px] text-stone-400 mt-1">
              Mandatory under section 5 of the Amazon Associates Operating Agreement. Rendered automatically on all widget footers.
            </p>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex items-center justify-end gap-3 pt-3">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-stone-950 font-bold text-xs shadow-md transition-transform active:scale-95 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : 'Save Configuration'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
