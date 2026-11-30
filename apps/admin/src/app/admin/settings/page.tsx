'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useAuth } from '@/components/auth-context';
import {
  Globe, BarChart3, Download, Upload, Save, CheckCircle2,
  ChevronRight, Settings, Palette, Bell, Shield, Database,
  Image as ImageIcon, Trash2, ExternalLink, RefreshCw, AlertCircle,
  Sparkles, Check, Folder,
} from 'lucide-react';
import { MediaPickerModal } from '@/components/media-picker-modal';

type Section = 'general' | 'seo' | 'notifications' | 'security' | 'migration';

const NAV: { key: Section; label: string; icon: React.ElementType; desc: string }[] = [
  { key: 'general', label: 'General & Branding', icon: Settings, desc: 'Site identity, logo & favicon' },
  { key: 'seo', label: 'SEO & Analytics', icon: BarChart3, desc: 'Meta defaults & tracking' },
  { key: 'notifications', label: 'Notifications', icon: Bell, desc: 'Email & webhook alerts' },
  { key: 'security', label: 'Security & Access', icon: Shield, desc: 'Auth & IP restrictions' },
  { key: 'migration', label: 'Import / Export', icon: Database, desc: 'Data migration & backup' },
];

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-4 md:gap-6 items-start py-5 border-b last:border-0">
      <div>
        <div className="text-sm font-medium text-foreground">{label}</div>
        {hint && <div className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{hint}</div>}
      </div>
      <div>{children}</div>
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={onChange}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          checked ? 'bg-primary' : 'bg-muted-foreground/30 dark:bg-slate-700'
        )}
      >
        <span
          className={cn(
            'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out',
            checked ? 'translate-x-[20px]' : 'translate-x-[0px]'
          )}
        />
      </button>
      <span
        className={cn(
          'text-xs font-semibold select-none transition-colors',
          checked ? 'text-primary' : 'text-muted-foreground'
        )}
      >
        {checked ? 'Enabled' : 'Disabled'}
      </span>
    </div>
  );
}

export default function SettingsPage() {
  const [section, setSection] = useState<Section>('general');
  const [loading, setLoading] = useState(true);

  // General & Branding
  const [siteName, setSiteName] = useState('Media Bird Magazine');
  const [domain, setDomain] = useState('http://localhost:3000');
  const [siteTagline, setSiteTagline] = useState('Telling It Slow, Saying It Right!');
  const [logoUrl, setLogoUrl] = useState('');
  const [faviconUrl, setFaviconUrl] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#3b82f6');
  const [aiFashionEnabled, setAiFashionEnabled] = useState(false);

  // Logo upload state
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isUploadingFooterLogo, setIsUploadingFooterLogo] = useState(false);
  const [isUploadingFavicon, setIsUploadingFavicon] = useState(false);
  const [isHeaderLogoPickerOpen, setIsHeaderLogoPickerOpen] = useState(false);
  const [isFooterLogoPickerOpen, setIsFooterLogoPickerOpen] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [footerUploadError, setFooterUploadError] = useState<string | null>(null);
  const [previewFallback, setPreviewFallback] = useState(false);
  const [footerPreviewFallback, setFooterPreviewFallback] = useState(false);
  const [previewTheme, setPreviewTheme] = useState<'crimson' | 'dark' | 'checker' | 'light'>('crimson');
  const [footerPreviewTheme, setFooterPreviewTheme] = useState<'light' | 'dark' | 'checker'>('light');
  const logoInputRef = useRef<HTMLInputElement>(null);
  const footerLogoInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);
  const [footerLogoUrl, setFooterLogoUrl] = useState('');

  const effectiveLogoPreview = useMemo(() => {
    if (!logoUrl) return '';
    if (previewFallback) {
      if (logoUrl.includes('/branding/')) {
        const filename = logoUrl.split('/branding/').pop();
        return `/uploads/branding/${filename}`;
      }
      if (logoUrl.includes('media.mediabirdmag.com')) {
        const filename = logoUrl.split('/').pop();
        return `/uploads/branding/${filename}`;
      }
    }
    return logoUrl;
  }, [logoUrl, previewFallback]);

  const effectiveFooterLogoPreview = useMemo(() => {
    if (!footerLogoUrl) return '';
    if (footerPreviewFallback) {
      if (footerLogoUrl.includes('/branding/')) {
        const filename = footerLogoUrl.split('/branding/').pop();
        return `/uploads/branding/${filename}`;
      }
      if (footerLogoUrl.includes('media.mediabirdmag.com')) {
        const filename = footerLogoUrl.split('/').pop();
        return `/uploads/branding/${filename}`;
      }
    }
    return footerLogoUrl;
  }, [footerLogoUrl, footerPreviewFallback]);

  // SEO & Analytics
  const [metaDesc, setMetaDesc] = useState('Enterprise API-first headless content management system.');
  const [analyticsId, setAnalyticsId] = useState('G-MARKUP2026');
  const [robotsDirective, setRobotsDirective] = useState('index, follow');

  // Notifications
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [publishNotifs, setPublishNotifs] = useState(true);
  const [notificationEmail, setNotificationEmail] = useState('mediabirdmag@gmail.com');
  const [webhookUrl, setWebhookUrl] = useState('http://localhost:3000/api/v1/webhooks/mock-consumer');

  // Security
  const [twoFactor, setTwoFactor] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState('60');
  const [allowedIps, setAllowedIps] = useState('');

  // Status
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Admin user display profile
  const [adminDisplayName, setAdminDisplayName] = useState('Ankita Mishra');
  const [savingAdminName, setSavingAdminName] = useState(false);
  const [adminNameSaved, setAdminNameSaved] = useState(false);
  const [siteNameSaved, setSiteNameSaved] = useState(false);

  const handleSaveAdminName = async () => {
    if (!adminDisplayName.trim()) return;
    try {
      setSavingAdminName(true);
      if (typeof window !== 'undefined') {
        localStorage.setItem('cms_admin_display_name', adminDisplayName.trim());
        window.dispatchEvent(
          new CustomEvent('cms-admin-profile-updated', {
            detail: { name: adminDisplayName.trim() },
          })
        );
      }
      setAdminNameSaved(true);
      setTimeout(() => setAdminNameSaved(false), 3000);
    } finally {
      setSavingAdminName(false);
    }
  };

  // Migration
  const importRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  // Load settings on mount
  useEffect(() => {
    fetch('/api/v1/settings')
      .then((r) => r.json())
      .then((data) => {
        if (data.site) {
          if (data.site.name) setSiteName(data.site.name);
          if (data.site.domain) setDomain(data.site.domain);
          if (data.site.branding) {
            if (data.site.branding.logoUrl) setLogoUrl(data.site.branding.logoUrl);
            if (data.site.branding.footerLogoUrl) setFooterLogoUrl(data.site.branding.footerLogoUrl);
            if (data.site.branding.faviconUrl) setFaviconUrl(data.site.branding.faviconUrl);
            if (data.site.branding.primaryColor) setPrimaryColor(data.site.branding.primaryColor);
          }
        }
        if (data.settings) {
          if (data.settings.site_tagline) setSiteTagline(String(data.settings.site_tagline));
          if (data.settings.site_logo && !logoUrl) setLogoUrl(String(data.settings.site_logo));
          if (data.settings.site_footer_logo && !footerLogoUrl) setFooterLogoUrl(String(data.settings.site_footer_logo));
          if (data.settings.site_favicon && !faviconUrl) setFaviconUrl(String(data.settings.site_favicon));
          if (data.settings.meta_description) setMetaDesc(String(data.settings.meta_description));
          if (data.settings.analytics_id) setAnalyticsId(String(data.settings.analytics_id));
          if (data.settings.robots) setRobotsDirective(String(data.settings.robots));
          if (data.settings.email_notifications !== undefined) setEmailNotifs(Boolean(data.settings.email_notifications));
          if (data.settings.publish_alerts !== undefined) setPublishNotifs(Boolean(data.settings.publish_alerts));
          if (data.settings.notification_email) setNotificationEmail(String(data.settings.notification_email));
          if (data.settings.webhook_url) setWebhookUrl(String(data.settings.webhook_url));
          if (data.settings.two_factor_required !== undefined) setTwoFactor(Boolean(data.settings.two_factor_required));
          if (data.settings.session_timeout) setSessionTimeout(String(data.settings.session_timeout));
          if (data.settings.allowed_ips) setAllowedIps(String(data.settings.allowed_ips));
          if (data.settings.ai_fashion_enabled !== undefined) setAiFashionEnabled(Boolean(data.settings.ai_fashion_enabled));
        }
      })
      .catch((err) => console.error('Error loading settings:', err))
      .finally(() => setLoading(false));
  }, []);

  // Broadcast branding update to Sidebar and other components
  const broadcastBranding = (name: string, logo: string, favicon: string, footerLogo?: string) => {
    const detail = {
      name,
      logoUrl: logo,
      footerLogoUrl: footerLogo !== undefined ? footerLogo : footerLogoUrl,
      faviconUrl: favicon,
      primaryColor,
    };
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('cms-settings-updated', { detail }));
      localStorage.setItem('cms_site_branding', JSON.stringify(detail));
    }
  };

  // Auto-persist branding immediately to backend
  const autoSaveBranding = async (
    name: string,
    logo: string,
    favicon: string,
    footerLogo?: string
  ) => {
    try {
      await fetch('/api/v1/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          domain,
          branding: {
            logoUrl: logo,
            footerLogoUrl: footerLogo !== undefined ? footerLogo : footerLogoUrl,
            faviconUrl: favicon,
            primaryColor,
          },
          settings: {
            site_title: name,
            site_logo: logo,
            site_footer_logo: footerLogo !== undefined ? footerLogo : footerLogoUrl,
            site_favicon: favicon,
          },
        }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error('Failed to auto-save branding:', err);
    }
  };

  const autoSaveToggle = async (key: string, value: boolean) => {
    try {
      await fetch('/api/v1/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: { [key]: value } }),
      });
    } catch (err) {
      console.error(`Failed to auto-save ${key}:`, err);
    }
  };

  // Handle Logo Upload
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingLogo(true);
    setUploadError(null);
    setPreviewFallback(false);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/v1/settings/logo', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload logo');
      }

      const uploadedUrl = data.logoUrl;
      if (uploadedUrl) {
        setLogoUrl(uploadedUrl);
        broadcastBranding(siteName, uploadedUrl, faviconUrl, footerLogoUrl);
        await autoSaveBranding(siteName, uploadedUrl, faviconUrl, footerLogoUrl);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } else {
        throw new Error('No logo URL returned from server');
      }
    } catch (err: any) {
      console.error('Logo upload error:', err);
      setUploadError(err.message || 'Logo upload failed');
    } finally {
      setIsUploadingLogo(false);
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

  // Handle Footer Logo Upload
  const handleFooterLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingFooterLogo(true);
    setFooterUploadError(null);
    setFooterPreviewFallback(false);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('target', 'footer');

      const res = await fetch('/api/v1/settings/logo', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload footer logo');
      }

      const uploadedUrl = data.footerLogoUrl || data.logoUrl;
      if (uploadedUrl) {
        setFooterLogoUrl(uploadedUrl);
        broadcastBranding(siteName, logoUrl, faviconUrl, uploadedUrl);
        await autoSaveBranding(siteName, logoUrl, faviconUrl, uploadedUrl);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } else {
        throw new Error('No footer logo URL returned from server');
      }
    } catch (err: any) {
      console.error('Footer logo upload error:', err);
      setFooterUploadError(err.message || 'Footer logo upload failed');
    } finally {
      setIsUploadingFooterLogo(false);
      if (footerLogoInputRef.current) footerLogoInputRef.current.value = '';
    }
  };

  // Handle Favicon Upload
  const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingFavicon(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('seoName', 'favicon');

      const res = await fetch('/api/v1/media/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload favicon');
      }

      const uploadedUrl = data.assets?.[0]?.publicUrl || data.assets?.[0]?.variants?.[0]?.publicUrl;
      if (uploadedUrl) {
        setFaviconUrl(uploadedUrl);
        broadcastBranding(siteName, logoUrl, uploadedUrl);
        await autoSaveBranding(siteName, logoUrl, uploadedUrl);
      }
    } catch (err: any) {
      console.error('Favicon upload error:', err);
      setUploadError(err.message || 'Favicon upload failed');
    } finally {
      setIsUploadingFavicon(false);
      if (faviconInputRef.current) faviconInputRef.current.value = '';
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);

    try {
      const payload = {
        name: siteName,
        domain,
        branding: {
          logoUrl,
          footerLogoUrl,
          faviconUrl,
          primaryColor,
        },
        settings: {
          site_title: siteName,
          site_tagline: siteTagline,
          site_logo: logoUrl,
          site_footer_logo: footerLogoUrl,
          site_favicon: faviconUrl,
          meta_description: metaDesc,
          analytics_id: analyticsId,
          robots: robotsDirective,
          email_notifications: emailNotifs,
          publish_alerts: publishNotifs,
          notification_email: notificationEmail,
          webhook_url: webhookUrl,
          two_factor_required: twoFactor,
          session_timeout: sessionTimeout,
          allowed_ips: allowedIps,
          ai_fashion_enabled: aiFashionEnabled,
        },
      };

      const res = await fetch('/api/v1/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSaved(true);
        broadcastBranding(siteName, logoUrl, faviconUrl, footerLogoUrl);
        setTimeout(() => setSaved(false), 3500);
      }
    } catch (err) {
      console.error('Failed to save settings:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportStatus(null);
    try {
      const bundle = JSON.parse(await file.text());
      const res = await fetch('/api/v1/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bundle),
      });
      const data = await res.json();
      if (res.ok) {
        setImportStatus({
          type: 'success',
          msg: `Imported ${data.report?.entriesToImport ?? 0} entries and ${data.report?.contentTypesToImport ?? 0} models.`,
        });
      } else {
        setImportStatus({ type: 'error', msg: data.error || 'Import failed' });
      }
    } catch {
      setImportStatus({ type: 'error', msg: 'Failed to parse JSON file' });
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Left nav */}
      <div className="w-full lg:w-56 shrink-0">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50 px-2 mb-2">
          Configuration
        </p>
        <nav className="space-y-1">
          {NAV.map(({ key, label, icon: Icon, desc }) => (
            <button
              key={key}
              onClick={() => setSection(key)}
              className={cn(
                'w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all cursor-pointer',
                section === key
                  ? 'bg-card border border-primary/20 shadow-xs'
                  : 'hover:bg-card/70 hover:border-border border border-transparent'
              )}
            >
              <div
                className={cn(
                  'h-7 w-7 rounded-lg flex items-center justify-center shrink-0',
                  section === key ? 'bg-primary/10' : 'bg-muted'
                )}
              >
                <Icon className={cn('h-3.5 w-3.5', section === key ? 'text-primary' : 'text-muted-foreground')} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-foreground">{label}</div>
                <div className="text-[10px] text-muted-foreground truncate">{desc}</div>
              </div>
              {section === key && <ChevronRight className="h-3 w-3 text-muted-foreground/50 shrink-0" />}
            </button>
          ))}
        </nav>
      </div>

      {/* Right content */}
      <div className="flex-1 min-w-0">
        {saved && (
          <div className="mb-4 flex items-center gap-2 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-medium animate-in fade-in-50">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Settings and branding saved successfully. Changes are live across the platform.</span>
          </div>
        )}

        {uploadError && (
          <div className="mb-4 flex items-center gap-2 p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium animate-in fade-in-50">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {footerUploadError && (
          <div className="mb-4 flex items-center gap-2 p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium animate-in fade-in-50">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{footerUploadError}</span>
          </div>
        )}

        <form onSubmit={save}>
          <div className="bg-card border rounded-xl overflow-hidden shadow-2xs">
            {/* Section header */}
            <div className="px-6 py-4 border-b bg-muted/20">
              {(() => {
                const s = NAV.find((n) => n.key === section)!;
                const Icon = s.icon;
                return (
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-foreground">{s.label}</h2>
                      <p className="text-xs text-muted-foreground">{s.desc}</p>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Hidden File Inputs for Logo, Footer Logo, and Favicon */}
            <input
              type="file"
              ref={logoInputRef}
              accept="image/png,image/jpeg,image/svg+xml,image/webp,image/gif"
              onChange={handleLogoUpload}
              className="hidden"
            />
            <input
              type="file"
              ref={footerLogoInputRef}
              accept="image/png,image/jpeg,image/svg+xml,image/webp,image/gif"
              onChange={handleFooterLogoUpload}
              className="hidden"
            />
            <input
              type="file"
              ref={faviconInputRef}
              accept="image/png,image/x-icon,image/svg+xml"
              onChange={handleFaviconUpload}
              className="hidden"
            />

            {/* Fields */}
            <div className="px-6">
              {section === 'general' && (
                <>
                  <Field label="Administrator Display Name" hint="The administrative user name displayed across navigation, audit logs, and editorial publishing attribution.">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                      <Input
                        value={adminDisplayName}
                        onChange={(e) => setAdminDisplayName(e.target.value)}
                        placeholder="Alex Morgan"
                        className="h-9 text-sm max-w-sm"
                      />
                      <Button
                        type="button"
                        size="sm"
                        disabled={savingAdminName || !adminDisplayName.trim()}
                        onClick={handleSaveAdminName}
                        className="h-9 text-xs gap-1.5 font-semibold bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer"
                      >
                        {adminNameSaved ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Save className="h-3.5 w-3.5" />}
                        <span>{adminNameSaved ? 'Name Saved' : 'Update Admin Name'}</span>
                      </Button>
                    </div>
                  </Field>

                  <Field label="Site Name" hint="The public name of your site, used in browser titles, headers, and outgoing emails.">
                    <div className="flex items-center gap-2 max-w-xl">
                      <Input
                        value={siteName}
                        onChange={(e) => setSiteName(e.target.value)}
                        placeholder="MediaBird Magazine"
                        className="h-9 text-sm flex-1"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={async () => {
                          await autoSaveBranding(siteName, logoUrl, faviconUrl, footerLogoUrl);
                          broadcastBranding(siteName, logoUrl, faviconUrl, footerLogoUrl);
                          setSiteNameSaved(true);
                          setTimeout(() => setSiteNameSaved(false), 2500);
                        }}
                        disabled={!siteName.trim()}
                        className="h-9 px-3 gap-1.5 shrink-0 text-xs font-semibold"
                      >
                        {siteNameSaved ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Save className="h-3.5 w-3.5" />}
                        <span>{siteNameSaved ? 'Site Name Saved' : 'Update Site Name'}</span>
                      </Button>
                    </div>
                  </Field>

                  <Field label="Primary Domain" hint="The canonical root URL for your site. Used in sitemap, canonical links, and API delivery.">
                    <Input
                      value={domain}
                      onChange={(e) => setDomain(e.target.value)}
                      placeholder="http://localhost:3000"
                      className="h-9 text-sm font-mono"
                    />
                  </Field>

                  <Field label="Tagline" hint="A short description shown in meta tags and dashboard previews.">
                    <Input
                      value={siteTagline}
                      onChange={(e) => setSiteTagline(e.target.value)}
                      placeholder="Enterprise Universal Content Operating System"
                      className="h-9 text-sm"
                    />
                  </Field>

                  {/* FRONTEND HEADER LOGO */}
                  <Field
                    label="Header Logo (Masthead)"
                    hint="Upload or configure the logo image displayed on the top magazine masthead. Recommended: Light/white text or transparent SVG/PNG for optimal contrast on the crimson masthead."
                  >
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        {/* Logo Preview Container with Background Switcher */}
                        <div className="flex flex-col gap-1.5">
                          <div
                            className={cn(
                              'h-16 w-64 sm:w-72 rounded-xl border border-dashed flex items-center justify-center overflow-hidden shrink-0 shadow-2xs relative transition-colors duration-200 p-2.5',
                              previewTheme === 'crimson' && 'bg-[#931b1c] border-red-900 text-white',
                              previewTheme === 'dark' && 'bg-[#1C1917] border-stone-800 text-white',
                              previewTheme === 'checker' && 'bg-[radial-gradient(#475569_1px,transparent_1px)] [background-size:10px_10px] bg-slate-900 border-slate-700 text-white',
                              previewTheme === 'light' && 'bg-slate-100 border-border text-foreground'
                            )}
                          >
                            {effectiveLogoPreview ? (
                              <img
                                src={effectiveLogoPreview}
                                alt="Header Site Logo"
                                className="h-full w-full object-contain"
                                onLoad={() => setUploadError(null)}
                                onError={() => {
                                  if (!previewFallback && logoUrl.includes('media.mediabirdmag.com')) {
                                    console.warn(`[LogoPreview] media.mediabirdmag.com not resolving locally, switching to server storage preview`);
                                    setPreviewFallback(true);
                                    setUploadError(null);
                                  } else {
                                    console.warn(`[LogoPreview] Image failed to render from URL: ${effectiveLogoPreview}`);
                                    setUploadError(`Failed to display logo preview from URL: ${effectiveLogoPreview}`);
                                  }
                                }}
                              />
                            ) : (
                              <div className="flex items-center gap-2 opacity-60">
                                <ImageIcon className="h-5 w-5" />
                                <span className="text-xs font-semibold tracking-wide">No logo uploaded</span>
                              </div>
                            )}
                          </div>

                          {/* Preview Background Switcher Pills */}
                          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                            <span className="text-[10px] uppercase font-semibold text-muted-foreground/70">Preview on:</span>
                            <button
                              type="button"
                              onClick={() => setPreviewTheme('crimson')}
                              className={cn(
                                'px-2 py-0.5 rounded text-[10px] font-medium transition-all cursor-pointer',
                                previewTheme === 'crimson'
                                  ? 'bg-[#931b1c] text-white shadow-2xs font-semibold ring-1 ring-[#931b1c]'
                                  : 'bg-muted hover:bg-muted/80 text-foreground'
                              )}
                            >
                              Header Red
                            </button>
                            <button
                              type="button"
                              onClick={() => setPreviewTheme('dark')}
                              className={cn(
                                'px-2 py-0.5 rounded text-[10px] font-medium transition-all cursor-pointer',
                                previewTheme === 'dark'
                                  ? 'bg-[#1C1917] text-white shadow-2xs font-semibold ring-1 ring-stone-700'
                                  : 'bg-muted hover:bg-muted/80 text-foreground'
                              )}
                            >
                              Dark
                            </button>
                            <button
                              type="button"
                              onClick={() => setPreviewTheme('checker')}
                              className={cn(
                                'px-2 py-0.5 rounded text-[10px] font-medium transition-all cursor-pointer',
                                previewTheme === 'checker'
                                  ? 'bg-slate-800 text-white shadow-2xs font-semibold ring-1 ring-slate-600'
                                  : 'bg-muted hover:bg-muted/80 text-foreground'
                              )}
                            >
                              Checkerboard
                            </button>
                            <button
                              type="button"
                              onClick={() => setPreviewTheme('light')}
                              className={cn(
                                'px-2 py-0.5 rounded text-[10px] font-medium transition-all cursor-pointer',
                                previewTheme === 'light'
                                  ? 'bg-card border border-border shadow-2xs font-semibold text-foreground ring-1 ring-primary/30'
                                  : 'bg-muted hover:bg-muted/80 text-foreground'
                              )}
                            >
                              Light
                            </button>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col gap-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isUploadingLogo}
                              onClick={() => logoInputRef.current?.click()}
                              className="text-xs gap-1.5 h-8 font-medium cursor-pointer"
                            >
                              <Upload className={cn('h-3.5 w-3.5', isUploadingLogo ? 'animate-spin' : '')} />
                              <span>{isUploadingLogo ? 'Uploading...' : logoUrl ? 'Change Header Logo' : 'Upload Header Logo'}</span>
                            </Button>

                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setIsHeaderLogoPickerOpen(true)}
                              className="text-xs gap-1.5 h-8 font-medium cursor-pointer"
                            >
                              <Folder className="h-3.5 w-3.5 text-amber-500" />
                              <span>Choose from Library</span>
                            </Button>

                            {logoUrl && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={async () => {
                                  try {
                                    await fetch('/api/v1/settings/logo', { method: 'DELETE' });
                                  } catch {}
                                  setLogoUrl('');
                                  broadcastBranding(siteName, '', faviconUrl, footerLogoUrl);
                                  await autoSaveBranding(siteName, '', faviconUrl, footerLogoUrl);
                                  setSaved(true);
                                  setTimeout(() => setSaved(false), 3000);
                                }}
                                className="text-xs text-destructive hover:bg-destructive/10 gap-1.5 h-8 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Remove</span>
                              </Button>
                            )}

                            <Badge variant="outline" className="text-[10px] bg-primary/5 text-primary border-primary/20">
                              Live on Header
                            </Badge>
                          </div>

                          <p className="text-[11px] text-muted-foreground leading-normal max-w-sm">
                            Recommended: Transparent PNG or SVG with white or light text, 600×120px, for optimal display on the magazine&apos;s crimson masthead.
                          </p>
                        </div>
                      </div>

                      {/* Storage & CDN Deployment Status */}
                      {logoUrl && (
                        <div className="p-3.5 rounded-xl border bg-muted/20 space-y-2">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                              <span className="text-xs font-semibold text-foreground">
                                Storage & CDN Deployment
                              </span>
                              <Badge variant="secondary" className="text-[10px] bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                                Cloudflare R2 Active
                              </Badge>
                            </div>

                            <div className="flex items-center gap-1.5">
                              {logoUrl.includes('media.mediabirdmag.com') ? (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    const filename = logoUrl.split('/').pop();
                                    if (filename) {
                                      const serverUrl = `https://api.mediabirdmag.com/uploads/branding/${filename}`;
                                      setLogoUrl(serverUrl);
                                      setPreviewFallback(false);
                                      broadcastBranding(siteName, serverUrl, faviconUrl, footerLogoUrl);
                                    }
                                  }}
                                  className="h-6 text-[11px] px-2 text-muted-foreground hover:text-foreground cursor-pointer"
                                >
                                  Use Origin Server URL
                                </Button>
                              ) : logoUrl.includes('/uploads/branding/') ? (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    const filename = logoUrl.split('/').pop();
                                    if (filename) {
                                      const cdnUrl = `https://media.mediabirdmag.com/branding/${filename}`;
                                      setLogoUrl(cdnUrl);
                                      setPreviewFallback(false);
                                      broadcastBranding(siteName, cdnUrl, faviconUrl, footerLogoUrl);
                                    }
                                  }}
                                  className="h-6 text-[11px] px-2 text-primary hover:text-primary/80 cursor-pointer"
                                >
                                  Use Cloudflare CDN URL
                                </Button>
                              ) : null}

                              {previewFallback && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setPreviewFallback(false);
                                    setUploadError(null);
                                  }}
                                  className="h-6 text-[11px] px-2 font-medium cursor-pointer"
                                >
                                  <RefreshCw className="h-3 w-3 mr-1" />
                                  Retry CDN Preview
                                </Button>
                              )}
                            </div>
                          </div>

                          <p className="text-[11px] text-muted-foreground leading-relaxed">
                            {previewFallback ? (
                              <span>
                                ℹ️ <strong>Previewing via server storage fallback.</strong> Your logo is deployed to Cloudflare R2 and synced to origin storage. If your local router/ISP DNS is still refreshing its local cache for <code>media.mediabirdmag.com</code>, the origin server fallback guarantees no broken images anywhere.
                              </span>
                            ) : (
                              <span>
                                Serving directly from global Cloudflare R2 CDN (<code>media.mediabirdmag.com</code>) with automated origin server fallback for uninterrupted delivery worldwide.
                              </span>
                            )}
                          </p>
                        </div>
                      )}

                      {/* Direct Logo URL Option */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-muted-foreground">Or Direct URL / CDN Path for Header Logo</label>
                        <Input
                          value={logoUrl}
                          onChange={(e) => {
                            setUploadError(null);
                            setPreviewFallback(false);
                            setLogoUrl(e.target.value);
                            broadcastBranding(siteName, e.target.value, faviconUrl, footerLogoUrl);
                            autoSaveBranding(siteName, e.target.value, faviconUrl, footerLogoUrl);
                          }}
                          placeholder="https://cdn.example.com/logo.svg or /uploads/..."
                          className="h-8 text-xs font-mono"
                        />
                      </div>
                    </div>
                  </Field>

                  {/* FRONTEND FOOTER LOGO */}
                  <Field
                    label="Footer Logo"
                    hint="Upload a dedicated logo for the site footer. Since the footer is white in light mode and dark slate in dark mode, this allows you to provide a logo with custom colors distinct from the crimson header."
                  >
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        {/* Footer Logo Preview Container with Background Switcher */}
                        <div className="flex flex-col gap-1.5">
                          <div
                            className={cn(
                              'h-16 w-64 sm:w-72 rounded-xl border border-dashed flex items-center justify-center overflow-hidden shrink-0 shadow-2xs relative transition-colors duration-200 p-2.5',
                              footerPreviewTheme === 'light' && 'bg-white border-stone-200 text-stone-900',
                              footerPreviewTheme === 'dark' && 'bg-[#070b14] border-slate-800 text-white',
                              footerPreviewTheme === 'checker' && 'bg-[radial-gradient(#475569_1px,transparent_1px)] [background-size:10px_10px] bg-slate-900 border-slate-700 text-white'
                            )}
                          >
                            {effectiveFooterLogoPreview ? (
                              <img
                                src={effectiveFooterLogoPreview}
                                alt="Footer Site Logo"
                                className="h-full w-full object-contain"
                                onLoad={() => setFooterUploadError(null)}
                                onError={() => {
                                  if (!footerPreviewFallback && footerLogoUrl.includes('media.mediabirdmag.com')) {
                                    setFooterPreviewFallback(true);
                                    setFooterUploadError(null);
                                  } else {
                                    setFooterUploadError(`Failed to display footer logo preview from URL: ${effectiveFooterLogoPreview}`);
                                  }
                                }}
                              />
                            ) : (
                              <div className="flex items-center gap-2 opacity-60">
                                <ImageIcon className="h-5 w-5" />
                                <span className="text-xs font-semibold tracking-wide">
                                  {logoUrl ? 'Using Header Logo as fallback' : 'No footer logo uploaded'}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Preview Background Switcher Pills */}
                          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                            <span className="text-[10px] uppercase font-semibold text-muted-foreground/70">Preview on:</span>
                            <button
                              type="button"
                              onClick={() => setFooterPreviewTheme('light')}
                              className={cn(
                                'px-2 py-0.5 rounded text-[10px] font-medium transition-all cursor-pointer',
                                footerPreviewTheme === 'light'
                                  ? 'bg-card border border-border shadow-2xs font-semibold text-foreground ring-1 ring-primary/30'
                                  : 'bg-muted hover:bg-muted/80 text-foreground'
                              )}
                            >
                              Light Footer (White)
                            </button>
                            <button
                              type="button"
                              onClick={() => setFooterPreviewTheme('dark')}
                              className={cn(
                                'px-2 py-0.5 rounded text-[10px] font-medium transition-all cursor-pointer',
                                footerPreviewTheme === 'dark'
                                  ? 'bg-[#070b14] text-white shadow-2xs font-semibold ring-1 ring-slate-700'
                                  : 'bg-muted hover:bg-muted/80 text-foreground'
                              )}
                            >
                              Dark Footer
                            </button>
                            <button
                              type="button"
                              onClick={() => setFooterPreviewTheme('checker')}
                              className={cn(
                                'px-2 py-0.5 rounded text-[10px] font-medium transition-all cursor-pointer',
                                footerPreviewTheme === 'checker'
                                  ? 'bg-slate-800 text-white shadow-2xs font-semibold ring-1 ring-slate-600'
                                  : 'bg-muted hover:bg-muted/80 text-foreground'
                              )}
                            >
                              Checkerboard
                            </button>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col gap-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isUploadingFooterLogo}
                              onClick={() => footerLogoInputRef.current?.click()}
                              className="text-xs gap-1.5 h-8 font-medium cursor-pointer"
                            >
                              <Upload className={cn('h-3.5 w-3.5', isUploadingFooterLogo ? 'animate-spin' : '')} />
                              <span>{isUploadingFooterLogo ? 'Uploading...' : footerLogoUrl ? 'Change Footer Logo' : 'Upload Footer Logo'}</span>
                            </Button>

                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setIsFooterLogoPickerOpen(true)}
                              className="text-xs gap-1.5 h-8 font-medium cursor-pointer"
                            >
                              <Folder className="h-3.5 w-3.5 text-amber-500" />
                              <span>Choose from Library</span>
                            </Button>

                            {footerLogoUrl && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={async () => {
                                  try {
                                    await fetch('/api/v1/settings/logo?target=footer', { method: 'DELETE' });
                                  } catch {}
                                  setFooterLogoUrl('');
                                  broadcastBranding(siteName, logoUrl, faviconUrl, '');
                                  await autoSaveBranding(siteName, logoUrl, faviconUrl, '');
                                  setSaved(true);
                                  setTimeout(() => setSaved(false), 3000);
                                }}
                                className="text-xs text-destructive hover:bg-destructive/10 gap-1.5 h-8 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Remove</span>
                              </Button>
                            )}

                            <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30">
                              Live on Footer
                            </Badge>
                          </div>

                          <p className="text-[11px] text-muted-foreground leading-normal max-w-sm">
                            Recommended: High-resolution PNG or SVG with contrasting colors (e.g. dark text or crimson accent) suited for the white/dark footer background.
                          </p>
                        </div>
                      </div>

                      {/* Storage & CDN Deployment Status for Footer Logo */}
                      {footerLogoUrl && (
                        <div className="p-3.5 rounded-xl border bg-muted/20 space-y-2">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                              <span className="text-xs font-semibold text-foreground">
                                Footer Logo CDN Deployment
                              </span>
                              <Badge variant="secondary" className="text-[10px] bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                                Cloudflare R2 Active
                              </Badge>
                            </div>

                            <div className="flex items-center gap-1.5">
                              {footerLogoUrl.includes('media.mediabirdmag.com') ? (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    const filename = footerLogoUrl.split('/').pop();
                                    if (filename) {
                                      const serverUrl = `https://api.mediabirdmag.com/uploads/branding/${filename}`;
                                      setFooterLogoUrl(serverUrl);
                                      setFooterPreviewFallback(false);
                                      broadcastBranding(siteName, logoUrl, faviconUrl, serverUrl);
                                    }
                                  }}
                                  className="h-6 text-[11px] px-2 text-muted-foreground hover:text-foreground cursor-pointer"
                                >
                                  Use Origin Server URL
                                </Button>
                              ) : footerLogoUrl.includes('/uploads/branding/') ? (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    const filename = footerLogoUrl.split('/').pop();
                                    if (filename) {
                                      const cdnUrl = `https://media.mediabirdmag.com/branding/${filename}`;
                                      setFooterLogoUrl(cdnUrl);
                                      setFooterPreviewFallback(false);
                                      broadcastBranding(siteName, logoUrl, faviconUrl, cdnUrl);
                                    }
                                  }}
                                  className="h-6 text-[11px] px-2 text-primary hover:text-primary/80 cursor-pointer"
                                >
                                  Use Cloudflare CDN URL
                                </Button>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Direct Footer Logo URL Option */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-muted-foreground">Or Direct URL / CDN Path for Footer Logo</label>
                        <Input
                          value={footerLogoUrl}
                          onChange={(e) => {
                            setFooterUploadError(null);
                            setFooterPreviewFallback(false);
                            setFooterLogoUrl(e.target.value);
                            broadcastBranding(siteName, logoUrl, faviconUrl, e.target.value);
                            autoSaveBranding(siteName, logoUrl, faviconUrl, e.target.value);
                          }}
                          placeholder="https://cdn.example.com/footer-logo.svg or /uploads/..."
                          className="h-8 text-xs font-mono"
                        />
                      </div>
                    </div>
                  </Field>

                  {/* SITE FAVICON UPLOAD */}
                  <Field label="Site Favicon" hint="Upload a 32x32 or 64x64 icon for browser tabs and mobile bookmarks.">
                    <div className="space-y-3">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-lg border border-dashed border-border bg-muted/40 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                          {faviconUrl ? (
                            <img src={faviconUrl} alt="Favicon" className="h-6 w-6 object-contain" />
                          ) : (
                            <Sparkles className="h-4 w-4 text-muted-foreground/60" />
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isUploadingFavicon}
                            onClick={() => faviconInputRef.current?.click()}
                            className="text-xs gap-1.5 h-8 cursor-pointer"
                          >
                            <Upload className={cn('h-3.5 w-3.5', isUploadingFavicon ? 'animate-spin' : '')} />
                            <span>{isUploadingFavicon ? 'Uploading...' : faviconUrl ? 'Change Favicon' : 'Upload Favicon'}</span>
                          </Button>

                          {faviconUrl && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={async () => {
                                setFaviconUrl('');
                                broadcastBranding(siteName, logoUrl, '');
                                await autoSaveBranding(siteName, logoUrl, '');
                              }}
                              className="text-xs text-destructive hover:bg-destructive/10 gap-1.5 h-8 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Remove</span>
                            </Button>
                          )}
                        </div>
                      </div>

                      <Input
                        value={faviconUrl}
                        onChange={(e) => {
                          setFaviconUrl(e.target.value);
                          broadcastBranding(siteName, logoUrl, e.target.value);
                        }}
                        placeholder="Favicon URL (e.g. /favicon.ico)"
                        className="h-8 text-xs font-mono"
                      />
                    </div>
                  </Field>

                  {/* BRAND ACCENT COLOR */}
                  <Field label="Brand Accent Color" hint="Primary theme color used in dashboard accents and client components.">
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="h-9 w-12 rounded-lg border border-border cursor-pointer bg-background p-1"
                      />
                      <Input
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="h-9 w-32 font-mono text-sm"
                        placeholder="#3b82f6"
                      />
                      <div
                        className="h-6 w-6 rounded-full border shadow-2xs"
                        style={{ backgroundColor: primaryColor }}
                      />
                    </div>
                  </Field>

                  {/* AI FASHION VISIBILITY TOGGLE */}
                  <Field
                    label="AI Fashion Gallery & Virtual Try-On"
                    hint="Enable or disable the AI Fashion Gallery and Virtual Try-On feature on the public website. When disabled, the navigation tab and footer links are removed, and /fashion routes return 404 until you make it online."
                  >
                    <div className="flex items-center gap-3">
                      <Toggle
                        checked={aiFashionEnabled}
                        onChange={() => {
                          const next = !aiFashionEnabled;
                          setAiFashionEnabled(next);
                          autoSaveToggle('ai_fashion_enabled', next);
                          fetch('/api/v1/modules', {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ moduleId: 'fashion_gallery', enabled: next }),
                          }).catch(() => {});
                          window.dispatchEvent(
                            new CustomEvent('cms-settings-updated', {
                              detail: { settings: { ai_fashion_enabled: next } },
                            })
                          );
                        }}
                      />
                      <span className="text-xs font-medium text-muted-foreground">
                        {aiFashionEnabled ? 'Active (Visible to Visitors)' : 'Disabled (Hidden from Public)'}
                      </span>
                    </div>
                  </Field>
                </>
              )}

              {section === 'seo' && (
                <>
                  <Field label="Default Meta Description" hint="Used when no specific meta description is set on an entry.">
                    <textarea
                      rows={3}
                      value={metaDesc}
                      onChange={(e) => setMetaDesc(e.target.value)}
                      className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                      placeholder="Enterprise-grade headless content management system."
                    />
                    <p className="text-[10px] text-muted-foreground mt-1">{metaDesc.length}/160 characters</p>
                  </Field>

                  <Field label="Google Analytics / GTM ID" hint="Your GA4 Measurement ID or Google Tag Manager container ID.">
                    <Input
                      value={analyticsId}
                      onChange={(e) => setAnalyticsId(e.target.value)}
                      placeholder="G-XXXXXXXXXX or GTM-XXXXXXX"
                      className="h-9 text-sm font-mono"
                    />
                  </Field>

                  <Field label="Robots.txt Directive" hint="Control how search engines index your content by default.">
                    <div className="flex flex-wrap items-center gap-4">
                      {['index, follow', 'noindex, nofollow', 'noindex, follow'].map((v) => (
                        <label key={v} className="flex items-center gap-2 text-xs cursor-pointer">
                          <input
                            type="radio"
                            name="robots"
                            checked={robotsDirective === v}
                            onChange={() => setRobotsDirective(v)}
                            className="accent-primary cursor-pointer"
                          />
                          <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{v}</code>
                        </label>
                      ))}
                    </div>
                  </Field>
                </>
              )}

              {section === 'notifications' && (
                <>
                  <Field label="Email Notifications" hint="Send email alerts when content is submitted for review or published.">
                    <Toggle
                      checked={emailNotifs}
                      onChange={() => {
                        const next = !emailNotifs;
                        setEmailNotifs(next);
                        autoSaveToggle('email_notifications', next);
                      }}
                    />
                  </Field>

                  <Field label="Publish Alerts" hint="Notify editors via email when scheduled content goes live.">
                    <Toggle
                      checked={publishNotifs}
                      onChange={() => {
                        const next = !publishNotifs;
                        setPublishNotifs(next);
                        autoSaveToggle('publish_alerts', next);
                      }}
                    />
                  </Field>

                  <Field label="Notification Email" hint="The primary inbox address that receives administrative and operational alerts.">
                    <Input
                      type="email"
                      value={notificationEmail}
                      onChange={(e) => setNotificationEmail(e.target.value)}
                      placeholder="mediabirdmag@gmail.com"
                      className="h-9 text-sm"
                    />
                  </Field>

                  <Field label="Default Webhook Dispatch URL" hint="POST a JSON payload to this endpoint on content mutation events.">
                    <Input
                      value={webhookUrl}
                      onChange={(e) => setWebhookUrl(e.target.value)}
                      placeholder="http://localhost:3000/api/v1/webhooks/mock-consumer"
                      className="h-9 text-sm font-mono"
                    />
                  </Field>
                </>
              )}

              {section === 'security' && (
                <>
                  <Field label="Two-Factor Authentication" hint="Enforce 2FA for all administrative accounts upon login.">
                    <Toggle checked={twoFactor} onChange={() => setTwoFactor((p) => !p)} />
                  </Field>

                  <Field label="Session Timeout" hint="Automatically invalidate and log out idle admin sessions after inactivity.">
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={sessionTimeout}
                        onChange={(e) => setSessionTimeout(e.target.value)}
                        className="h-9 text-sm w-28"
                        min="5"
                        max="1440"
                      />
                      <span className="text-xs text-muted-foreground font-medium">minutes</span>
                    </div>
                  </Field>

                  <Field label="Allowed IP Ranges" hint="Restrict admin login to specific CIDR addresses. Leave empty to allow all IP addresses.">
                    <Input
                      value={allowedIps}
                      onChange={(e) => setAllowedIps(e.target.value)}
                      placeholder="192.168.1.0/24, 10.0.0.0/8"
                      className="h-9 text-sm font-mono"
                    />
                    <p className="text-[10px] text-muted-foreground mt-1">Comma-separated IPv4 or IPv6 CIDR blocks</p>
                  </Field>
                </>
              )}

              {section === 'migration' && (
                <div className="py-5 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl border bg-muted/20 space-y-3">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                          <Download className="h-4 w-4 text-blue-500" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold">Export Platform Data</div>
                          <div className="text-[11px] text-muted-foreground">Download portable JSON bundle</div>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Exports all content models, entries, taxonomies, media records, and site configurations into a standardized JSON snapshot.
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="w-full text-xs gap-1.5 cursor-pointer"
                        onClick={() => window.open('/api/v1/export', '_blank')}
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Export Site JSON</span>
                      </Button>
                    </div>

                    <div className="p-4 rounded-xl border bg-muted/20 space-y-3">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                          <Upload className="h-4 w-4 text-emerald-500" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold">Import Migration Bundle</div>
                          <div className="text-[11px] text-muted-foreground">Restore from JSON backup</div>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Imports content models and entries from a previous snapshot. Existing records and IDs are safely preserved.
                      </p>
                      <input type="file" accept=".json" ref={importRef} className="hidden" onChange={handleImport} />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="w-full text-xs gap-1.5 cursor-pointer"
                        onClick={() => importRef.current?.click()}
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Import JSON Bundle</span>
                      </Button>
                    </div>
                  </div>

                  {importStatus && (
                    <div
                      className={cn(
                        'p-3.5 rounded-xl border text-xs font-medium',
                        importStatus.type === 'success'
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                          : 'bg-destructive/10 border-destructive/20 text-destructive'
                      )}
                    >
                      {importStatus.type === 'success' ? <CheckCircle2 className="inline h-3.5 w-3.5 mr-1.5" /> : null}
                      {importStatus.msg}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            {section !== 'migration' && (
              <div className="px-6 py-4 border-t bg-muted/10 flex items-center justify-between">
                <p className="text-xs text-muted-foreground">Changes are applied immediately after saving.</p>
                <Button type="submit" disabled={saving} size="sm" className="gap-1.5 text-xs cursor-pointer shadow-xs">
                  <Save className="h-3.5 w-3.5" />
                  <span>{saving ? 'Saving…' : 'Save Changes'}</span>
                </Button>
              </div>
            )}
          </div>
        </form>

        {/* Media Library Selection Dialogs for Header and Footer Logos */}
        <MediaPickerModal
          open={isHeaderLogoPickerOpen}
          onOpenChange={setIsHeaderLogoPickerOpen}
          title="Select Header Logo from Media Library"
          description="Choose an existing logo asset or upload a new one to use in the crimson masthead."
          filterFolder="fld_branding"
          onSelect={async (media) => {
            setUploadError(null);
            setPreviewFallback(false);
            setLogoUrl(media.url);
            broadcastBranding(siteName, media.url, faviconUrl, footerLogoUrl);
            await autoSaveBranding(siteName, media.url, faviconUrl, footerLogoUrl);
            setIsHeaderLogoPickerOpen(false);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
          }}
        />

        <MediaPickerModal
          open={isFooterLogoPickerOpen}
          onOpenChange={setIsFooterLogoPickerOpen}
          title="Select Footer Logo from Media Library"
          description="Choose a dedicated footer logo asset with suitable colors for light and dark backgrounds."
          filterFolder="fld_branding"
          onSelect={async (media) => {
            setFooterUploadError(null);
            setFooterPreviewFallback(false);
            setFooterLogoUrl(media.url);
            broadcastBranding(siteName, logoUrl, faviconUrl, media.url);
            await autoSaveBranding(siteName, logoUrl, faviconUrl, media.url);
            setIsFooterLogoPickerOpen(false);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
          }}
        />
      </div>
    </div>
  );
}
