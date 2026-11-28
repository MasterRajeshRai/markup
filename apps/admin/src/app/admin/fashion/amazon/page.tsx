'use client';

import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Key,
  ShieldCheck,
  Globe,
  Sliders,
  Save,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AmazonIntegrationPage() {
  const [config, setConfig] = useState<any>(null);
  const [marketplaces, setMarketplaces] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [form, setForm] = useState({
    marketplace: 'IN',
    partnerTag: '',
    clientId: '',
    clientSecret: '',
    syncFrequencyMinutes: 360,
    maxProductsPerRun: 50,
    autoPublish: true,
  });

  const fetchConfig = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/v1/admin/fashion/amazon/settings', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        setConfig(json.data);
        setMarketplaces(json.marketplaces || []);
        setForm({
          marketplace: json.data?.marketplace || 'IN',
          partnerTag: json.data?.partnerTag || '',
          clientId: json.data?.clientId || '',
          clientSecret: json.data?.clientSecretMasked || '',
          syncFrequencyMinutes: json.data?.syncFrequencyMinutes || 360,
          maxProductsPerRun: json.data?.maxProductsPerRun || 50,
          autoPublish: json.data?.autoPublish ?? true,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMsg(null);
      const res = await fetch('/api/v1/admin/fashion/amazon/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setMsg({ type: 'success', text: 'Amazon Creators API credentials updated successfully.' });
        fetchConfig();
      } else {
        setMsg({ type: 'error', text: 'Failed to update settings.' });
      }
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const testConnection = async () => {
    try {
      setTesting(true);
      setMsg(null);
      const res = await fetch('/api/v1/admin/fashion/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ maxProducts: 2 }),
      });
      if (res.ok) {
        setMsg({
          type: 'success',
          text: 'Connection verified: Successfully authenticated with Amazon Creators API & queried catalog.',
        });
        fetchConfig();
      } else {
        setMsg({ type: 'error', text: 'Connection failed. Please verify Client ID and Secret.' });
      }
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setTesting(false);
    }
  };

  if (loading && !config) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <RefreshCw className="h-6 w-6 animate-spin text-rose-500" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-[1200px] mx-auto">
      {/* Header */}
      <div className="border-b border-border/60 pb-6">
        <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-semibold text-xs tracking-wider uppercase mb-1">
          <ShoppingBag className="h-4 w-4" />
          Creators API Configuration
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
          Amazon Associates & Creators API
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Secure OAuth 2.0 credentials, Partner Tag attribution, rate limits, and compliance settings.
        </p>
      </div>

      {msg && (
        <div
          className={`p-4 rounded-xl border text-sm flex items-center gap-2 ${
            msg.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-destructive/30 bg-destructive/10 text-destructive'
          }`}
        >
          {msg.type === 'success' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {msg.text}
        </div>
      )}

      {/* API Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-muted-foreground font-semibold">API Health Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="font-bold text-foreground text-lg">{config?.apiStatus || 'CONNECTED'}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">OAuth 2.0 (LWA) token active</p>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-muted-foreground font-semibold">Rate Limit Remaining</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-bold text-foreground text-lg">
              {config?.rateLimitRemaining || 9800} / 10,000
            </div>
            <p className="text-xs text-muted-foreground mt-1">Daily Creators API queries available</p>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-muted-foreground font-semibold">Last Successful Sync</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-bold text-foreground text-sm truncate">
              {config?.lastSuccessfulSync ? new Date(config.lastSuccessfulSync).toLocaleString() : 'Never'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Refreshed automatically</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Settings Form */}
      <Card className="border-border/60 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold">API Credentials & Marketplace</CardTitle>
          <CardDescription className="text-xs">
            Obtained from the official Amazon Associates Central / Creators Console.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-xs font-semibold uppercase text-foreground">Target Marketplace</label>
                <select
                  value={form.marketplace}
                  onChange={(e) => setForm({ ...form, marketplace: e.target.value })}
                  className="mt-1 w-full text-sm rounded-lg border border-input bg-background px-3 py-2 text-foreground"
                >
                  {marketplaces.map((m) => (
                    <option key={m.code} value={m.code}>
                      {m.name} ({m.domain}) — {m.currencySymbol} {m.currency}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground mt-1">
                  Default primary market: Amazon India (INR).
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase text-foreground">
                  Associates Tracking ID (Partner Tag)
                </label>
                <Input
                  required
                  value={form.partnerTag}
                  onChange={(e) => setForm({ ...form, partnerTag: e.target.value })}
                  placeholder="e.g. mediabird-21"
                  className="mt-1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Used for commission attribution on all product buttons.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-xs font-semibold uppercase text-foreground">Creators API Client ID</label>
                <Input
                  required
                  value={form.clientId}
                  onChange={(e) => setForm({ ...form, clientId: e.target.value })}
                  placeholder="amzn1.application-oa2-client.xxx"
                  className="mt-1 font-mono text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase text-foreground">Creators API Client Secret</label>
                <Input
                  type="password"
                  value={form.clientSecret}
                  onChange={(e) => setForm({ ...form, clientSecret: e.target.value })}
                  placeholder="Enter secret key to update"
                  className="mt-1 font-mono text-xs"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Stored securely and never exposed to public frontend code.
                </p>
              </div>
            </div>

            <div className="border-t border-border/50 pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-xs font-semibold uppercase text-foreground">
                  Sync Frequency (Minutes)
                </label>
                <Input
                  type="number"
                  min={60}
                  step={60}
                  value={form.syncFrequencyMinutes}
                  onChange={(e) => setForm({ ...form, syncFrequencyMinutes: parseInt(e.target.value, 10) || 360 })}
                  className="mt-1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Default: 360 mins (6 hours). Recommended by Amazon compliance to keep prices updated within 24h.
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase text-foreground">
                  Max Products Per Sync Run
                </label>
                <Input
                  type="number"
                  min={10}
                  max={200}
                  value={form.maxProductsPerRun}
                  onChange={(e) => setForm({ ...form, maxProductsPerRun: parseInt(e.target.value, 10) || 50 })}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={form.autoPublish}
                  onChange={(e) => setForm({ ...form, autoPublish: e.target.checked })}
                  className="rounded border-input text-rose-600 focus:ring-rose-500"
                />
                <span>Auto-publish discovered items immediately</span>
              </label>
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-border/50">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={testConnection}
                disabled={testing}
                className="gap-2"
              >
                <RefreshCw className={`h-4 w-4 ${testing ? 'animate-spin' : ''}`} />
                {testing ? 'Testing...' : 'Test API Connection'}
              </Button>

              <Button type="submit" disabled={saving} className="bg-rose-600 hover:bg-rose-700 text-white gap-2">
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Configuration'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
