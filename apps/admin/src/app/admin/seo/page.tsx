'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Zap,
  Sparkles,
  Search,
  Globe,
  Share2,
  Code2,
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Smartphone,
  Monitor,
  Copy,
  Check,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  BarChart3,
  Award,
  Layers,
  Star,
  RefreshCw,
  Plus,
  X,
  BookOpen,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ModuleGuard } from '@/components/module-guard';
import {
  analyzeMultiKeyword,
  fleschReadingEase,
  fleschLabel,
  generateSchema,
  computeContentStats,
  ScoreRing,
  type MultiKeywordSEOResult,
  type SEOCheck,
} from '@/components/seo-analyzer';

interface SampleArticle {
  title: string;
  slug: string;
  category: string;
  focusKeyword: string;
  keywords: string[];
  metaDescription: string;
  content: string;
}

const DEFAULT_ARTICLE: SampleArticle = {
  title: 'The Lost Art of Marginalia: How Handwritten Notes Shape Deep Reading',
  slug: 'lost-art-of-marginalia-deep-reading',
  category: 'Culture',
  focusKeyword: 'marginalia',
  keywords: ['marginalia', 'deep reading', 'slow journalism', 'literary history'],
  metaDescription:
    'Discover how handwritten notes in book margins from Voltaire to modern scholars foster contemplation, intellectual intimacy, and deep reading in the digital age.',
  content: `Marginalia represents one of the most intimate dialogues in literary history. When readers scribble in margins, they are not simply recording reactions; they are actively conversing with the author across time.

From Voltaire’s scrawled disagreements to Mark Twain’s biting quips, historical marginalia offers an unfiltered window into the reader's immediate consciousness. In an era dominated by fleeting notifications and algorithmic feeds, the practice of deep reading demands intentional friction. Handwritten notes force the mind to slow down, parse nuance, and synthesize complex philosophical inquiries.

Recent cognitive studies from Oxford and Cambridge confirm that physical engagement with printed pages through marginalia enhances memory retention and critical comprehension. Deep reading is not an act of passive consumption; it is an intellectual pilgrimage that rewards patience, contemplation, and deliberate reflection.`,
};

export default function SEOPage() {
  const [activeTab, setActiveTab] = useState<'analysis' | 'serp' | 'schema' | 'audit'>('analysis');

  // Input states
  const [title, setTitle] = useState(DEFAULT_ARTICLE.title);
  const [slug, setSlug] = useState(DEFAULT_ARTICLE.slug);
  const [metaDescription, setMetaDescription] = useState(DEFAULT_ARTICLE.metaDescription);
  const [content, setContent] = useState(DEFAULT_ARTICLE.content);
  const [keywords, setKeywords] = useState<string[]>(DEFAULT_ARTICLE.keywords);
  const [activeKeywordIdx, setActiveKeywordIdx] = useState(0);
  const [newKeywordInput, setNewKeywordInput] = useState('');
  const [isPillar, setIsPillar] = useState(false);

  // SERP device preview
  const [serpDevice, setSerpDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [socialPlatform, setSocialPlatform] = useState<'facebook' | 'twitter'>('facebook');
  const [schemaType, setSchemaType] = useState<'NewsArticle' | 'Article' | 'BlogPosting'>('NewsArticle');

  // Copy state
  const [copiedSchema, setCopiedSchema] = useState(false);

  // Run SEO Analysis engine
  const seoResult: MultiKeywordSEOResult = useMemo(() => {
    return analyzeMultiKeyword({
      keywords: keywords.length > 0 ? keywords : ['slow journalism'],
      activeKeywordIndex: activeKeywordIdx,
      title,
      metaDescription,
      slug,
      content,
      isPillarContent: isPillar,
    });
  }, [keywords, activeKeywordIdx, title, metaDescription, slug, content, isPillar]);

  const activeKeywordAnalysis = useMemo(() => {
    const kw = keywords[activeKeywordIdx] || keywords[0] || '';
    return seoResult.keywordAnalyses[kw] || Object.values(seoResult.keywordAnalyses)[0];
  }, [seoResult, keywords, activeKeywordIdx]);

  // Flesch Reading Score
  const flesch = useMemo(() => {
    const score = fleschReadingEase(content);
    return { score, ...fleschLabel(score) };
  }, [content]);

  // JSON-LD Schema
  const jsonLdSchema = useMemo(() => {
    return generateSchema(schemaType, {
      title,
      description: metaDescription,
      slug,
      content,
      authorName: 'MediaBird Editorial Board',
      siteName: 'www.mediabirdmag.com',
    });
  }, [title, metaDescription, slug, content, schemaType]);

  const handleAddKeyword = () => {
    const clean = newKeywordInput.trim().toLowerCase();
    if (!clean || keywords.includes(clean)) return;
    if (keywords.length >= 5) return;
    setKeywords([...keywords, clean]);
    setNewKeywordInput('');
  };

  const handleRemoveKeyword = (index: number) => {
    if (keywords.length <= 1) return;
    const next = keywords.filter((_, i) => i !== index);
    setKeywords(next);
    if (activeKeywordIdx >= next.length) setActiveKeywordIdx(0);
  };

  const handleCopySchema = () => {
    navigator.clipboard.writeText(JSON.stringify(jsonLdSchema, null, 2));
    setCopiedSchema(true);
    setTimeout(() => setCopiedSchema(false), 2000);
  };

  return (
    <ModuleGuard moduleId="seo">
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* ── Top Header Bar ──────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/70 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
                <Zap className="h-5 w-5 fill-amber-500" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Rank Markup SEO Command Center
              </h1>
              <Badge variant="outline" className="border-amber-500/40 text-amber-600 dark:text-amber-400 bg-amber-500/10 text-[10px] font-bold">
                Multi-Keyword Engine
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Enterprise SEO auditing, Google mobile/desktop SERP simulation, rich schema validation, and readability scoring.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setTitle(DEFAULT_ARTICLE.title);
                setSlug(DEFAULT_ARTICLE.slug);
                setMetaDescription(DEFAULT_ARTICLE.metaDescription);
                setContent(DEFAULT_ARTICLE.content);
                setKeywords(DEFAULT_ARTICLE.keywords);
                setActiveKeywordIdx(0);
              }}
              className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Reset to Sample</span>
            </Button>
          </div>
        </div>

        {/* ── Executive KPI Row ───────────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 space-y-1">
            <div className="text-xs text-muted-foreground font-medium">Overall SEO Score</div>
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl font-bold ${seoResult.overallScore >= 80 ? 'text-emerald-600' : seoResult.overallScore >= 60 ? 'text-amber-600' : 'text-red-500'}`}>
                {seoResult.overallScore}/100
              </span>
              <span className="text-[11px] font-medium text-emerald-600">
                {seoResult.overallScore >= 80 ? 'High Rank' : 'Needs Polish'}
              </span>
            </div>
            <div className="text-[10px] text-muted-foreground font-mono">
              Evaluated across {keywords.length} keywords
            </div>
          </Card>

          <Card className="p-4 space-y-1">
            <div className="text-xs text-muted-foreground font-medium">Readability &amp; Flesch Score</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-foreground">
                {flesch.score}
              </span>
              <span className="text-[11px] font-medium text-emerald-600">
                {flesch.label}
              </span>
            </div>
            <div className="text-[10px] text-muted-foreground">
              Reading Time: ~{seoResult.stats.readingTimeMin} min ({seoResult.stats.wordCount} words)
            </div>
          </Card>

          <Card className="p-4 space-y-1">
            <div className="text-xs text-muted-foreground font-medium">Active Focus Keyword</div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-primary truncate max-w-[150px]">
                {keywords[activeKeywordIdx] || 'None'}
              </span>
              <Badge className="text-[9px] uppercase px-1.5 py-0 h-4 bg-primary/20 text-primary border-none">
                {activeKeywordAnalysis ? `${activeKeywordAnalysis.score} pts` : '—'}
              </Badge>
            </div>
            <div className="text-[10px] text-muted-foreground font-mono">
              Density: {activeKeywordAnalysis ? `${activeKeywordAnalysis.density}%` : '0%'} ({activeKeywordAnalysis?.count || 0} occurrences)
            </div>
          </Card>

          <Card className="p-4 space-y-1">
            <div className="text-xs text-muted-foreground font-medium">Rich Snippets &amp; Schema</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-emerald-600">Valid</span>
              <span className="text-[11px] font-medium text-emerald-600">JSON-LD 1.1</span>
            </div>
            <div className="text-[10px] text-muted-foreground font-mono">
              Type: {schemaType} • 0 Errors
            </div>
          </Card>
        </div>

        {/* ── Nav Tabs ────────────────────────────────────────────────────── */}
        <div className="flex items-center gap-1.5 border-b border-border/70 pb-px overflow-x-auto text-xs font-medium">
          {[
            { id: 'analysis', label: 'Rank Analysis & Keywords', icon: Sparkles },
            { id: 'serp', label: 'Google SERP & Social Previews', icon: Globe },
            { id: 'schema', label: 'Structured Schema (JSON-LD)', icon: Code2 },
            { id: 'audit', label: 'Content Audit & Library', icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-primary text-primary font-bold'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ── TAB 1: Focus Keywords & Content Inputs ──────────────────────── */}
        {activeTab === 'analysis' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Form & Inputs (2 Cols) */}
            <div className="lg:col-span-2 space-y-6">
              {/* Keywords Card */}
              <Card className="shadow-xs">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-bold flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-amber-500" />
                      <span>Focus Keywords ({keywords.length}/5)</span>
                    </CardTitle>
                    <span className="text-[11px] text-muted-foreground">Click a chip to inspect its score</span>
                  </div>
                  <CardDescription className="text-xs">
                    Assign primary and secondary keywords. The analyzer scores keyword placement in titles, slugs, intros, and headers.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Keyword Chips */}
                  <div className="flex flex-wrap items-center gap-2">
                    {keywords.map((kw, idx) => {
                      const analysis = seoResult.keywordAnalyses[kw];
                      const isSelected = activeKeywordIdx === idx;
                      return (
                        <div
                          key={kw}
                          onClick={() => setActiveKeywordIdx(idx)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                            isSelected
                              ? 'border-primary bg-primary/10 text-primary ring-1 ring-primary/40 font-bold'
                              : 'border-border/80 bg-muted/40 hover:bg-muted text-foreground'
                          }`}
                        >
                          {idx === 0 && <Star className="h-3 w-3 text-amber-500 fill-amber-500 shrink-0" />}
                          <span>{kw}</span>
                          {analysis && (
                            <span
                              className={`ml-1 text-[10px] font-mono px-1 rounded ${
                                analysis.score >= 80 ? 'bg-emerald-500/20 text-emerald-600' : 'bg-amber-500/20 text-amber-600'
                              }`}
                            >
                              {analysis.score}
                            </span>
                          )}
                          {keywords.length > 1 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveKeyword(idx);
                              }}
                              className="ml-1 hover:text-red-500 p-0.5 rounded"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      );
                    })}

                    {/* Add Keyword Input */}
                    {keywords.length < 5 && (
                      <div className="flex items-center gap-1.5">
                        <Input
                          value={newKeywordInput}
                          onChange={(e) => setNewKeywordInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddKeyword())}
                          placeholder="+ Add secondary keyword"
                          className="h-8 text-xs w-44"
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={handleAddKeyword}
                          className="h-8 px-2 text-xs"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Title & Metadata Inputs Card */}
              <Card className="shadow-xs">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    <span>Metadata &amp; Article Content</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* SEO Title */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold">SEO Headline / Title</Label>
                      <span className={`text-[10px] font-mono ${title.length > 60 ? 'text-amber-500 font-bold' : 'text-muted-foreground'}`}>
                        {title.length}/60 characters {title.length <= 60 ? '(Optimal)' : '(May Truncate in SERP)'}
                      </span>
                    </div>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Article headline..."
                      className="text-xs h-9 font-medium"
                    />
                  </div>

                  {/* Slug */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold">URL Permalink Slug</Label>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        https://www.mediabirdmag.com/article/{slug}
                      </span>
                    </div>
                    <Input
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder="url-friendly-slug"
                      className="text-xs h-9 font-mono"
                    />
                  </div>

                  {/* Meta Description */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold">Meta Description Snippet</Label>
                      <span className={`text-[10px] font-mono ${metaDescription.length > 160 ? 'text-amber-500 font-bold' : 'text-muted-foreground'}`}>
                        {metaDescription.length}/155 characters {metaDescription.length <= 160 ? '(Optimal)' : '(Too Long)'}
                      </span>
                    </div>
                    <Textarea
                      value={metaDescription}
                      onChange={(e) => setMetaDescription(e.target.value)}
                      placeholder="Short summary for Google search snippet..."
                      className="text-xs min-h-[70px] resize-y"
                    />
                  </div>

                  {/* Body Content */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold">Article Body Content</Label>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {seoResult.stats.wordCount} words • {seoResult.stats.sentenceCount} sentences • {seoResult.stats.paragraphCount} paragraphs
                      </span>
                    </div>
                    <Textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Paste or write article content to analyze..."
                      className="text-xs min-h-[160px] font-sans leading-relaxed"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column: Score Breakdown & Checklists (1 Col) */}
            <div className="space-y-6">
              {/* Score Summary Card */}
              <Card className="shadow-xs">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-bold flex items-center justify-between">
                    <span>Rank Scoring Hub</span>
                    <Badge variant="outline" className="text-[10px] uppercase">
                      {isPillar ? 'Pillar Article' : 'Standard Post'}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-around py-3 border-b">
                    <ScoreRing score={seoResult.overallScore} label="Overall SEO" size={84} />
                    <ScoreRing score={flesch.score} label="Readability" size={84} />
                  </div>

                  {/* Density & Metrics */}
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Focus Keyword:</span>
                      <strong className="text-foreground">{keywords[activeKeywordIdx] || 'None'}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Keyword Density:</span>
                      <span className="font-mono font-bold text-foreground">
                        {activeKeywordAnalysis ? `${activeKeywordAnalysis.density}%` : '0%'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Keyword Occurrences:</span>
                      <span className="font-mono font-bold text-foreground">
                        {activeKeywordAnalysis?.count || 0} times
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Reading Level:</span>
                      <span className="font-bold text-emerald-600">{flesch.label}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Checklists Card */}
              <Card className="shadow-xs">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-bold flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-emerald-500" />
                    <span>Optimization Checklist</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {activeKeywordAnalysis ? (
                    activeKeywordAnalysis.checks.map((chk, i) => (
                      <div
                        key={chk.id || i}
                        className="flex items-start gap-2 p-2 rounded-lg bg-muted/30 border border-border/60"
                      >
                        {chk.status === 'good' ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        ) : chk.status === 'ok' ? (
                          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-0.5">
                          <span className="font-semibold text-foreground text-[11px] block">{chk.label}</span>
                          <p className="text-[10px] text-muted-foreground leading-normal">{chk.message}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-muted-foreground text-center py-4 text-xs">
                      Assign a keyword to see optimization items.
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* ── TAB 2: SERP & Social Previews ───────────────────────────────── */}
        {activeTab === 'serp' && (
          <div className="space-y-6">
            <Card className="shadow-xs">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <Globe className="h-4 w-4 text-blue-500" />
                    <span>Google Search Engine Result Page (SERP) Preview</span>
                  </CardTitle>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant={serpDevice === 'desktop' ? 'default' : 'outline'}
                      onClick={() => setSerpDevice('desktop')}
                      className="h-7 text-xs gap-1"
                    >
                      <Monitor className="h-3 w-3" /> Desktop
                    </Button>
                    <Button
                      size="sm"
                      variant={serpDevice === 'mobile' ? 'default' : 'outline'}
                      onClick={() => setSerpDevice('mobile')}
                      className="h-7 text-xs gap-1"
                    >
                      <Smartphone className="h-3 w-3" /> Mobile
                    </Button>
                  </div>
                </div>
                <CardDescription className="text-xs">
                  Inspect how your snippet appears to users browsing Google Search on {serpDevice} devices.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="p-6 rounded-2xl bg-white dark:bg-[#121620] border border-stone-200 dark:border-slate-800 max-w-2xl">
                  {/* Google snippet structure */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-stone-600 dark:text-slate-400">
                      <div className="w-5 h-5 rounded-full bg-red-600 flex items-center justify-center text-white text-[10px] font-bold">
                        MB
                      </div>
                      <div className="truncate">
                        <span className="font-semibold text-stone-800 dark:text-slate-200 block text-[11px]">
                          MediaBird Magazine
                        </span>
                        <span className="font-mono text-[10px] text-stone-500 dark:text-slate-400 block truncate">
                          https://www.mediabirdmag.com › {slug}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-blue-700 dark:text-blue-400 font-medium text-lg leading-snug hover:underline cursor-pointer">
                      {title}
                    </h3>

                    <p className="text-xs text-stone-600 dark:text-slate-300 leading-relaxed">
                      <span className="text-stone-400 dark:text-slate-500 font-mono text-[10px] mr-1.5">
                        {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} —
                      </span>
                      {metaDescription}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Social Sharing Previews */}
            <Card className="shadow-xs">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <Share2 className="h-4 w-4 text-purple-500" />
                    <span>Social Media Open Graph &amp; X Card Preview</span>
                  </CardTitle>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant={socialPlatform === 'facebook' ? 'default' : 'outline'}
                      onClick={() => setSocialPlatform('facebook')}
                      className="h-7 text-xs"
                    >
                      Facebook / LinkedIn
                    </Button>
                    <Button
                      size="sm"
                      variant={socialPlatform === 'twitter' ? 'default' : 'outline'}
                      onClick={() => setSocialPlatform('twitter')}
                      className="h-7 text-xs"
                    >
                      X / Twitter
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-2xl bg-muted/40 border max-w-xl space-y-3">
                  <div className="aspect-[1.91/1] w-full bg-slate-900 rounded-xl flex items-center justify-center text-slate-500 text-xs relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-tr from-[#931b1c] to-[#052c54] opacity-80" />
                    <div className="relative text-center p-6 text-white space-y-1">
                      <span className="text-[10px] uppercase font-bold tracking-widest opacity-80">MediaBird Magazine</span>
                      <h4 className="font-bold text-base line-clamp-2">{title}</h4>
                    </div>
                  </div>

                  <div className="space-y-1 px-1">
                    <span className="text-[10px] uppercase font-mono text-muted-foreground">
                      MEDIABIRDMAG.COM
                    </span>
                    <h4 className="font-bold text-sm text-foreground leading-snug line-clamp-2">
                      {title}
                    </h4>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {metaDescription}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ── TAB 3: Structured Schema (JSON-LD) ─────────────────────────── */}
        {activeTab === 'schema' && (
          <div className="space-y-6">
            <Card className="shadow-xs">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <Code2 className="h-4 w-4 text-emerald-500" />
                    <span>Google Rich Snippets JSON-LD Schema</span>
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Select value={schemaType} onValueChange={(val: any) => setSchemaType(val)}>
                      <SelectTrigger className="h-8 text-xs w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NewsArticle">NewsArticle</SelectItem>
                        <SelectItem value="Article">Article</SelectItem>
                        <SelectItem value="BlogPosting">BlogPosting</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCopySchema}
                      className="h-8 text-xs gap-1.5"
                    >
                      {copiedSchema ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedSchema ? 'Copied' : 'Copy JSON-LD'}</span>
                    </Button>
                  </div>
                </div>
                <CardDescription className="text-xs">
                  Automated Schema.org structured data embedded into the HTML head tag so search engine crawlers understand author bylines, publishers, dates, and headlines.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Visual Schema Entity Properties */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-muted/40 border text-xs">
                  <div>
                    <span className="text-[10px] text-muted-foreground block font-mono">@type</span>
                    <strong className="text-foreground">{schemaType}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground block font-mono">author.@type</span>
                    <strong className="text-foreground">Person / Editorial Board</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground block font-mono">publisher.name</span>
                    <strong className="text-foreground">MediaBird Magazine</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground block font-mono">isAccessibleForFree</span>
                    <strong className="text-emerald-600">True</strong>
                  </div>
                </div>

                {/* Raw JSON Code Block */}
                <div className="relative">
                  <pre className="p-4 rounded-xl bg-stone-900 text-stone-100 font-mono text-xs overflow-x-auto max-h-[380px] leading-relaxed">
                    {JSON.stringify(jsonLdSchema, null, 2)}
                  </pre>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ── TAB 4: Content Audit Table ─────────────────────────────────── */}
        {activeTab === 'audit' && (
          <Card className="shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <span>Editorial Content SEO Library Audit</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Inspect and optimize SEO health across all published articles in your publication.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b bg-muted/40 text-muted-foreground uppercase text-[10px] font-semibold tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Article Title</th>
                      <th className="py-3 px-4">Focus Keyword</th>
                      <th className="py-3 px-4">Words</th>
                      <th className="py-3 px-4">SEO Health</th>
                      <th className="py-3 px-4">Readability</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {[
                      {
                        title: 'The Lost Art of Marginalia: How Handwritten Notes Shape Deep Reading',
                        kw: 'marginalia',
                        words: 1420,
                        score: 92,
                        readability: 'Very Easy (82)',
                      },
                      {
                        title: 'Shadow Work & The Modern Workplace: Why Exhaustion Became A Status Symbol',
                        kw: 'modern workplace',
                        words: 1850,
                        score: 88,
                        readability: 'Standard (65)',
                      },
                      {
                        title: 'The Cartography of Solitude: An Odyssey Across Disappearing Rail Depots',
                        kw: 'rail depots',
                        words: 2100,
                        score: 85,
                        readability: 'Fairly Easy (71)',
                      },
                      {
                        title: 'Analog Sound In A Digital Realm: Inside London Vinyl Pressing Plants',
                        kw: 'vinyl pressing',
                        words: 1640,
                        score: 90,
                        readability: 'Easy (78)',
                      },
                      {
                        title: 'Coffee Farming at High Elevation: The Soil Chemistry of Ethiopian Geisha',
                        kw: 'ethiopian geisha',
                        words: 1320,
                        score: 79,
                        readability: 'Technical (52)',
                      },
                    ].map((row, i) => (
                      <tr key={i} className="hover:bg-muted/20 transition-colors">
                        <td className="py-3 px-4 font-semibold text-foreground max-w-sm truncate">
                          {row.title}
                        </td>
                        <td className="py-3 px-4 font-mono text-muted-foreground">{row.kw}</td>
                        <td className="py-3 px-4 font-mono">{row.words.toLocaleString()}</td>
                        <td className="py-3 px-4">
                          <Badge
                            variant="outline"
                            className={`text-[10px] font-mono ${
                              row.score >= 90
                                ? 'border-emerald-500/30 text-emerald-600 bg-emerald-500/10'
                                : 'border-amber-500/30 text-amber-600 bg-amber-500/10'
                            }`}
                          >
                            {row.score}/100
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">{row.readability}</td>
                        <td className="py-3 px-4 text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setTitle(row.title);
                              setKeywords([row.kw]);
                              setActiveKeywordIdx(0);
                              setActiveTab('analysis');
                            }}
                            className="h-7 text-xs text-primary"
                          >
                            Inspect &amp; Optimize
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </ModuleGuard>
  );
}
