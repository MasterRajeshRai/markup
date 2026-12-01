'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Compass,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  HelpCircle,
  Save,
  Sparkles,
  Link2,
  ExternalLink,
  ShieldAlert,
  Play,
  RotateCcw,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { ModuleGuard } from '@/components/module-guard';

function RedirectFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('id');

  const [sourceUrl, setSourceUrl] = useState('');
  const [destinationUrl, setDestinationUrl] = useState('');
  const [statusCode, setStatusCode] = useState('301');
  const [matchType, setMatchType] = useState<'EXACT' | 'PREFIX' | 'REGEX'>('EXACT');
  const [preserveQuery, setPreserveQuery] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [category, setCategory] = useState('SEO & Organic Search');
  const [notes, setNotes] = useState('');

  const [simTestUrl, setSimTestUrl] = useState('/old-culture-archives?ref=newsletter');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // If editing an existing redirect, load its data
  useEffect(() => {
    if (!editId) return;
    fetch(`/api/v1/redirects/${editId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.data) {
          const r = data.data;
          setSourceUrl(r.sourceUrl || '');
          setDestinationUrl(r.destinationUrl || '');
          setStatusCode(String(r.statusCode || '301'));
          if (r.matchType && ['EXACT', 'PREFIX', 'REGEX'].includes(r.matchType)) {
            setMatchType(r.matchType);
          }
          if (typeof r.preserveQuery === 'boolean') {
            setPreserveQuery(r.preserveQuery);
          }
          if (typeof r.isActive === 'boolean') {
            setIsActive(r.isActive);
          }
          setNotes(r.notes || '');
          if (r.sourceUrl) {
            setSimTestUrl(r.sourceUrl + '?ref=newsletter');
          }
        }
      })
      .catch((e) => console.error('Failed to load redirect:', e));
  }, [editId]);

  // Update simulator default when source URL changes
  const handleSourceChange = (val: string) => {
    setSourceUrl(val);
    if (!editId && val.startsWith('/')) {
      setSimTestUrl(val + '?ref=test');
    }
  };

  // Loop & Cycle Detection
  const hasSelfLoop =
    sourceUrl.trim().length > 0 &&
    destinationUrl.trim().length > 0 &&
    sourceUrl.trim().toLowerCase() === destinationUrl.trim().toLowerCase();

  // Redirection Simulation Output
  const computeSimulation = () => {
    if (!sourceUrl.trim()) return { matches: false, result: 'Enter a source URL to test' };
    const cleanSource = sourceUrl.trim();
    const cleanDest = destinationUrl.trim() || '/';

    const testPath = simTestUrl.split('?')[0];
    const testQuery = simTestUrl.includes('?') ? simTestUrl.split('?')[1] : '';

    let matched = false;
    let finalDest = cleanDest;

    if (matchType === 'EXACT') {
      matched = testPath === cleanSource;
    } else if (matchType === 'PREFIX') {
      matched = testPath.startsWith(cleanSource);
      if (matched) {
        const remainder = testPath.slice(cleanSource.length);
        finalDest = cleanDest.replace(/\/$/, '') + remainder;
      }
    } else if (matchType === 'REGEX') {
      try {
        const rx = new RegExp(cleanSource);
        matched = rx.test(testPath);
        if (matched) {
          finalDest = testPath.replace(rx, cleanDest);
        }
      } catch {
        return { matches: false, result: 'Invalid Regular Expression syntax' };
      }
    }

    if (!matched) {
      return { matches: false, result: `No match: "${testPath}" does not match rule` };
    }

    if (preserveQuery && testQuery) {
      finalDest += (finalDest.includes('?') ? '&' : '?') + testQuery;
    }

    return { matches: true, result: finalDest };
  };

  const simulation = computeSimulation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!sourceUrl.trim()) {
      setError('Source URL is required.');
      return;
    }
    if (!destinationUrl.trim()) {
      setError('Destination URL is required.');
      return;
    }
    if (hasSelfLoop) {
      setError('Loop detected! Source URL cannot be identical to Destination URL.');
      return;
    }

    setIsSubmitting(true);

    try {
      const isEdit = Boolean(editId);
      const endpoint = isEdit ? `/api/v1/redirects/${editId}` : '/api/v1/redirects';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceUrl: sourceUrl.trim(),
          destinationUrl: destinationUrl.trim(),
          statusCode: parseInt(statusCode, 10),
          matchType,
          preserveQuery,
          isActive,
          notes: notes.trim()
            ? `[${category}] ${notes.trim()}`
            : `[${category}] Created via Redirect Admin Studio`,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save redirect rule');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/admin/redirects');
      }, 700);
    } catch (err: any) {
      setError(err.message || 'An error occurred while saving redirect.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* ── Top Navigation & Breadcrumbs ─────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link
              href="/admin/redirects"
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Redirects</span>
            </Link>
            <span>/</span>
            <span className="text-foreground font-medium">
              {editId ? 'Edit Redirect Rule' : 'New Redirect Rule'}
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Compass className="h-6 w-6 text-primary" />
            <span>{editId ? 'Edit Redirect Rule' : 'Create New Redirect Rule'}</span>
          </h1>
          <p className="text-xs text-muted-foreground">
            Configure search-engine-safe URL redirections, wildcard routing, and cycle-free navigation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/admin/redirects">
            <Button variant="outline" size="sm" className="h-9 gap-1.5 text-xs">
              Cancel
            </Button>
          </Link>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || Boolean(hasSelfLoop)}
            size="sm"
            className="h-9 gap-1.5 text-xs shadow-sm bg-primary hover:bg-primary/90"
          >
            <Save className="h-4 w-4" />
            <span>{isSubmitting ? 'Saving...' : editId ? 'Update Redirect' : 'Publish Redirect Rule'}</span>
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-center gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {success && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 text-xs flex items-center gap-2.5">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span className="font-medium">Redirect rule successfully registered! Redirecting to index...</span>
        </div>
      )}

      {/* ── Main 2-Column Grid ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Form Fields (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card 1: URL Rule Configuration */}
          <Card className="shadow-xs">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Link2 className="h-4 w-4 text-primary" />
                  <span>Rule Routing Essentials</span>
                </CardTitle>
                <Badge variant="outline" className="text-[10px] font-mono">
                  {statusCode} Redirect
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Specify the incoming source pattern and target destination URL.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Source Path */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-foreground">
                    Source Path / Request URL <span className="text-red-500">*</span>
                  </Label>
                  <span className="text-[10px] text-muted-foreground font-mono">Relative or absolute</span>
                </div>
                <Input
                  required
                  value={sourceUrl}
                  onChange={(e) => handleSourceChange(e.target.value)}
                  placeholder="/old-category/article-slug"
                  className="font-mono text-xs h-9 bg-background"
                />
                <p className="text-[11px] text-muted-foreground">
                  The incoming URL pattern visitors or web crawlers request (e.g.{' '}
                  <code className="text-primary font-mono text-[10px]">/culture/2022-archives</code>).
                </p>
              </div>

              {/* Destination Path */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-foreground">
                    Target Destination URL <span className="text-red-500">*</span>
                  </Label>
                  <span className="text-[10px] text-muted-foreground font-mono">Internal or external</span>
                </div>
                <Input
                  required
                  value={destinationUrl}
                  onChange={(e) => setDestinationUrl(e.target.value)}
                  placeholder="/category/culture"
                  className="font-mono text-xs h-9 bg-background"
                />
                <p className="text-[11px] text-muted-foreground">
                  Where the visitor will land. Can be an internal path (e.g.{' '}
                  <code className="text-primary font-mono text-[10px]">/culture</code>) or external URL (
                  <code className="text-primary font-mono text-[10px]">https://partner.com</code>).
                </p>
              </div>

              {hasSelfLoop && (
                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>
                    <strong>Self-Loop Warning:</strong> The source URL and destination URL are identical. This will cause an infinite redirect cycle!
                  </span>
                </div>
              )}

              {/* HTTP Status Code Select */}
              <div className="space-y-2 pt-2 border-t">
                <Label className="text-xs font-semibold text-foreground">
                  HTTP Status Code & SEO Treatment
                </Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    {
                      code: '301',
                      title: '301 Moved Permanently',
                      desc: 'Passes 95%+ PageRank equity. Cached permanently by browsers and CDNs.',
                      recommended: true,
                    },
                    {
                      code: '302',
                      title: '302 Found / Temporary',
                      desc: 'Preserves original URL in Google index. Ideal for temporary campaigns.',
                      recommended: false,
                    },
                    {
                      code: '307',
                      title: '307 Temporary (Strict)',
                      desc: 'Guarantees request method (POST/PUT) and body payload remain unchanged.',
                      recommended: false,
                    },
                    {
                      code: '308',
                      title: '308 Permanent (Strict)',
                      desc: 'Permanent redirect preserving HTTP request methods across REST clients.',
                      recommended: false,
                    },
                  ].map((item) => (
                    <div
                      key={item.code}
                      onClick={() => setStatusCode(item.code)}
                      className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                        statusCode === item.code
                          ? 'border-primary bg-primary/5 ring-1 ring-primary/40'
                          : 'border-border/80 hover:border-border hover:bg-muted/30'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-foreground font-mono">{item.title}</span>
                        {item.recommended && (
                          <Badge className="text-[9px] uppercase px-1.5 py-0 h-4 bg-emerald-600 text-white">
                            SEO Best
                          </Badge>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-normal">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Advanced Matching & Query Parameters */}
          <Card className="shadow-xs">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <span>Advanced Routing Logic & Parameters</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Control pattern matching algorithms and query string preservation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Match Type */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Match Strategy</Label>
                  <Select value={matchType} onValueChange={(val: any) => setMatchType(val)}>
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="Select Match Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EXACT">Exact Match (Strict path equality)</SelectItem>
                      <SelectItem value="PREFIX">Prefix / Wildcard (Match path and sub-paths)</SelectItem>
                      <SelectItem value="REGEX">Regular Expression (Advanced regex pattern)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-[11px] text-muted-foreground">
                    {matchType === 'EXACT' && 'Matches exact incoming path only.'}
                    {matchType === 'PREFIX' && 'Redirects `/path` and any sub-path like `/path/sub-item`.'}
                    {matchType === 'REGEX' && 'Allows capture groups and regular expression evaluations.'}
                  </p>
                </div>

                {/* Query Params */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Query Parameter Handling</Label>
                  <Select
                    value={preserveQuery ? 'PRESERVE' : 'STRIP'}
                    onValueChange={(val) => setPreserveQuery(val === 'PRESERVE')}
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PRESERVE">Preserve Query Parameters (Pass UTM & tags)</SelectItem>
                      <SelectItem value="STRIP">Strip Query Parameters (Clean canonical destination)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-[11px] text-muted-foreground">
                    {preserveQuery
                      ? 'Appends incoming query strings (e.g. ?utm_source=facebook) to target URL.'
                      : 'Removes all query arguments upon redirection.'}
                  </p>
                </div>
              </div>

              {/* Category & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Purpose & Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SEO & Organic Search">SEO & Organic Search Migration</SelectItem>
                      <SelectItem value="Editorial Taxonomy">Editorial Taxonomy Reorganization</SelectItem>
                      <SelectItem value="Brand Partnership">Brand Partnership / Campaign Vanity</SelectItem>
                      <SelectItem value="Broken Link Correction">404 Broken Link Correction</SelectItem>
                      <SelectItem value="Infrastructure & CDN">Infrastructure & CDN Route</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Rule Activation State</Label>
                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      type="button"
                      variant={isActive ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setIsActive(true)}
                      className="h-8 text-xs flex-1"
                    >
                      Active (Live)
                    </Button>
                    <Button
                      type="button"
                      variant={!isActive ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setIsActive(false)}
                      className="h-8 text-xs flex-1"
                    >
                      Draft / Inactive
                    </Button>
                  </div>
                </div>
              </div>

              {/* Administrative Notes */}
              <div className="space-y-1.5 pt-2 border-t">
                <Label className="text-xs font-semibold">Operational Notes & Context</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Requested by Editorial team during 2026 taxonomy reorganization to preserve backlinks from The Atlantic and NYTimes."
                  className="text-xs min-h-[70px] resize-y"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Live Simulator & Best Practices (1 Col) */}
        <div className="space-y-6">
          {/* Live Simulator Card */}
          <Card className="border-primary/40 bg-gradient-to-b from-card to-primary/5 shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-bold flex items-center gap-1.5">
                  <Play className="h-4 w-4 text-emerald-500 fill-emerald-500" />
                  <span>Real-Time Simulator</span>
                </CardTitle>
                <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-600 bg-emerald-500/10">
                  Interactive Test
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Test how the edge router evaluates an incoming request URL.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5">
              <div className="space-y-1">
                <Label className="text-[11px] font-semibold text-muted-foreground">Test Request URL:</Label>
                <Input
                  value={simTestUrl}
                  onChange={(e) => setSimTestUrl(e.target.value)}
                  placeholder="/test-path?utm=campaign"
                  className="font-mono text-xs h-8 bg-background"
                />
              </div>

              {/* Output Visualization */}
              <div className="p-3 rounded-xl bg-background/80 border border-border/70 space-y-2 text-xs">
                <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                  <span>Routing Result:</span>
                  <Badge variant={simulation.matches ? 'default' : 'secondary'} className="text-[9px]">
                    {simulation.matches ? `${statusCode} Matched` : 'Rule Missed'}
                  </Badge>
                </div>

                <div className="font-mono text-xs">
                  {simulation.matches ? (
                    <div className="space-y-1.5">
                      <div className="text-muted-foreground line-through opacity-70 truncate">{simTestUrl}</div>
                      <div className="flex items-center gap-1.5 text-primary font-bold">
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{simulation.result}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-muted-foreground text-[11px]">{simulation.result}</div>
                  )}
                </div>
              </div>

              <div className="text-[11px] text-muted-foreground pt-1 flex items-center justify-between">
                <span>Preserve Query: <strong>{preserveQuery ? 'Yes' : 'No'}</strong></span>
                <span>Type: <strong>{matchType}</strong></span>
              </div>
            </CardContent>
          </Card>

          {/* Guidelines & Advice Card */}
          <Card className="shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold flex items-center gap-1.5">
                <HelpCircle className="h-4 w-4 text-primary" />
                <span>SEO Redirect Rules of Thumb</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground space-y-3">
              <div className="space-y-1">
                <strong className="text-foreground block text-[11px]">Always Use 301 for Renamed Slugs:</strong>
                <p className="text-[11px] leading-relaxed">
                  When migrating an article or category permalink, a 301 status ensures search engines transfer organic ranking signals without ranking decay.
                </p>
              </div>

              <div className="space-y-1 border-t pt-2">
                <strong className="text-foreground block text-[11px]">Avoid Redirect Chains:</strong>
                <p className="text-[11px] leading-relaxed">
                  Always point directly to the final canonical URL. Chains (A → B → C) degrade mobile crawl budgets and add 200ms+ latency.
                </p>
              </div>

              <div className="space-y-1 border-t pt-2">
                <strong className="text-foreground block text-[11px]">Loop Prevention:</strong>
                <p className="text-[11px] leading-relaxed">
                  Antigravity CMS monitors redirects on deploy to block cycles before edge routing tables update.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function NewRedirectPage() {
  return (
    <ModuleGuard moduleId="redirects">
      <Suspense fallback={<div className="p-8 text-center text-xs text-muted-foreground">Loading redirect designer...</div>}>
        <RedirectFormContent />
      </Suspense>
    </ModuleGuard>
  );
}
