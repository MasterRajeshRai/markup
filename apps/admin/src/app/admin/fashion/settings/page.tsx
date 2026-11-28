'use client';

import React, { useState, useEffect } from 'react';
import {
  Settings,
  Cpu,
  Save,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Key,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function FashionSettingsPage() {
  const [providers, setProviders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isFashionEnabled, setIsFashionEnabled] = useState(false);
  const [isTogglingVisibility, setIsTogglingVisibility] = useState(false);

  const fetchProviders = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/v1/admin/fashion/ai-providers', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        setProviders(json.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchVisibility = async () => {
    try {
      const res = await fetch('/api/v1/settings', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.settings?.ai_fashion_enabled !== undefined) {
          setIsFashionEnabled(Boolean(json.settings.ai_fashion_enabled));
        }
      }
    } catch {}
  };

  useEffect(() => {
    fetchProviders();
    fetchVisibility();
  }, []);

  const handleToggleFeature = async (checked: boolean) => {
    setIsTogglingVisibility(true);
    try {
      setIsFashionEnabled(checked);
      await fetch('/api/v1/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: { ai_fashion_enabled: checked } }),
      });
      await fetch('/api/v1/modules', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moduleId: 'fashion_gallery', enabled: checked }),
      }).catch(() => {});

      window.dispatchEvent(
        new CustomEvent('cms-settings-updated', {
          detail: { settings: { ai_fashion_enabled: checked } },
        })
      );

      setMsg({
        type: 'success',
        text: checked
          ? 'AI Fashion & Virtual Try-On is now ONLINE and visible on the public website.'
          : 'AI Fashion & Virtual Try-On has been DEACTIVATED. It is now hidden from the public website.',
      });
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message || 'Failed to update visibility.' });
    } finally {
      setIsTogglingVisibility(false);
    }
  };

  const handleUpdate = async (provider: any) => {
    try {
      setSavingKey(provider.provider);
      setMsg(null);
      const res = await fetch('/api/v1/admin/fashion/ai-providers', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(provider),
      });
      if (res.ok) {
        setMsg({ type: 'success', text: `Provider ${provider.name} settings saved.` });
        fetchProviders();
      } else {
        setMsg({ type: 'error', text: 'Failed to update provider settings.' });
      }
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-[1200px] mx-auto">
      <div className="border-b border-border/60 pb-6">
        <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-semibold text-xs tracking-wider uppercase mb-1">
          <Settings className="h-4 w-4" />
          Engine Configuration
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
          AI Try-On Providers & Platform Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure API credentials, model endpoints, timeouts, and fallback policies for virtual try-on engines.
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

      {/* Feature Online / Offline Toggle Card */}
      <Card className="border-border/60 shadow-xs overflow-hidden">
        <CardHeader className="bg-muted/15 border-b border-border/40 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-rose-500" />
              <CardTitle className="text-base font-semibold text-foreground">
                Public Website Visibility & Activation
              </CardTitle>
              {isFashionEnabled ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live Online
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  Disabled (Offline / Hidden from Public)
                </span>
              )}
            </div>
            <CardDescription className="text-xs text-muted-foreground mt-1">
              Control whether the AI Fashion Gallery and Virtual Try-On feature is visible to public visitors.
            </CardDescription>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-muted-foreground">
              {isFashionEnabled ? 'Online (Active)' : 'Offline (Disabled)'}
            </span>
            <Switch
              checked={isFashionEnabled}
              disabled={isTogglingVisibility}
              onCheckedChange={handleToggleFeature}
            />
          </div>
        </CardHeader>
        <CardContent className="pt-4 text-xs text-muted-foreground leading-relaxed space-y-2">
          <p>
            {isFashionEnabled ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                ✓ Feature is currently active on the public website.
              </span>
            ) : (
              <span className="text-amber-600 dark:text-amber-400 font-medium">
                ✗ Feature is currently hidden from the public website.
              </span>
            )}{' '}
            When disabled, the <strong>AI FASHION [TRY-ON]</strong> navigation tab is hidden from the header and mobile menu, footer studio links are removed, and any direct visits to <code className="px-1.5 py-0.5 bg-muted rounded font-mono text-[11px]">/fashion/*</code> return a 404 Not Found error. You can continue testing and managing dresses here in the admin panel until you are ready to make it online!
          </p>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {providers.map((prov) => (
          <Card key={prov.id} className="border-border/60 shadow-xs">
            <CardHeader className="border-b border-border/40 pb-4 flex flex-row items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Cpu className="h-5 w-5 text-violet-500" />
                  <CardTitle className="text-base font-semibold text-foreground">{prov.name}</CardTitle>
                </div>
                <CardDescription className="text-xs mt-1">
                  Provider key: <span className="font-mono">{prov.provider}</span> • Health: <span className="font-semibold text-emerald-500">{prov.healthStatus}</span>
                </CardDescription>
              </div>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={prov.isActive}
                  onChange={(e) => {
                    const updated = { ...prov, isActive: e.target.checked };
                    setProviders((prev) => prev.map((p) => (p.provider === prov.provider ? updated : p)));
                  }}
                  className="rounded border-input text-rose-600 focus:ring-rose-500"
                />
                <span>Active Provider</span>
              </label>
            </CardHeader>

            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold uppercase text-foreground">API Endpoint</label>
                  <Input
                    value={prov.apiEndpoint || ''}
                    onChange={(e) => {
                      const updated = { ...prov, apiEndpoint: e.target.value };
                      setProviders((prev) => prev.map((p) => (p.provider === prov.provider ? updated : p)));
                    }}
                    placeholder="https://..."
                    className="mt-1 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase text-foreground">Model Identifier / Version</label>
                  <Input
                    value={prov.modelIdentifier || ''}
                    onChange={(e) => {
                      const updated = { ...prov, modelIdentifier: e.target.value };
                      setProviders((prev) => prev.map((p) => (p.provider === prov.provider ? updated : p)));
                    }}
                    placeholder="e.g. fashn-tryon-v1.5"
                    className="mt-1 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="text-xs font-semibold uppercase text-foreground">API Key / Token</label>
                  <Input
                    type="password"
                    value={prov.apiKey || prov.apiKeyMasked || ''}
                    onChange={(e) => {
                      const updated = { ...prov, apiKey: e.target.value };
                      setProviders((prev) => prev.map((p) => (p.provider === prov.provider ? updated : p)));
                    }}
                    placeholder="Enter API token"
                    className="mt-1 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase text-foreground">Cost per Generation (USD)</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={prov.costPerGeneration || 0}
                    onChange={(e) => {
                      const updated = { ...prov, costPerGeneration: parseFloat(e.target.value) || 0 };
                      setProviders((prev) => prev.map((p) => (p.provider === prov.provider ? updated : p)));
                    }}
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  size="sm"
                  onClick={() => handleUpdate(prov)}
                  disabled={savingKey === prov.provider}
                  className="bg-rose-600 hover:bg-rose-700 text-white gap-2"
                >
                  <Save className="h-4 w-4" />
                  {savingKey === prov.provider ? 'Saving...' : 'Update Provider'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
