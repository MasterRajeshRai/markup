'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  X,
  Briefcase,
  BookOpen,
  HelpCircle,
  Compass,
  CornerDownLeft,
  CalendarClock,
  Calculator,
  Phone,
  ArrowRight,
} from 'lucide-react';
import { FALLBACK_SERVICES, FALLBACK_ARTICLES } from '@/lib/cms-client';

export interface SearchableEntry {
  id: string;
  type: 'Service' | 'Insight' | 'FAQ' | 'Page';
  title: string;
  subtitle: string;
  url: string;
  keywords?: string;
}

export interface SearchSeedData {
  services?: { slug: string; title: string; category: string; shortDescription: string; faqs?: { question: string; answer: string }[] }[];
  articles?: { slug: string; title: string; category: string; summary: string }[];
}

const STATIC_PAGES: SearchableEntry[] = [
  { id: 'pg-home', type: 'Page', title: 'Home', subtitle: 'Deevars Chartered Accountants overview', url: '/', keywords: 'home main landing' },
  { id: 'pg-services', type: 'Page', title: 'All Practice Services', subtitle: 'Explore all 9 CA & CS practice areas', url: '/services', keywords: 'services practice areas directory' },
  { id: 'pg-calendar', type: 'Page', title: 'Statutory Compliance Calendar', subtitle: 'Full-year GST, TDS, Advance Tax, Income Tax & ROC due dates', url: '/compliance-calendar', keywords: 'due dates deadlines calendar ics gst tds roc advance tax' },
  { id: 'pg-tools', type: 'Page', title: 'Tax Calculators & Document Checklists', subtitle: 'Old vs. New Tax Regime, Advance Tax & ITR/GST checklists', url: '/tools', keywords: 'calculator regime 115bac old new advance tax checklist' },
  { id: 'pg-faqs', type: 'Page', title: 'FAQs & Knowledge Base', subtitle: 'Searchable answers across all practice areas', url: '/faqs', keywords: 'faq questions help answers' },
  { id: 'pg-insights', type: 'Page', title: 'Insights & Regulatory Updates', subtitle: 'Statutory explainers, circulars, and guides', url: '/insights', keywords: 'articles blog insights circulars guides' },
  { id: 'pg-about', type: 'Page', title: 'About Firm & Leadership', subtitle: 'CA Deepesh Varshney, CS Kavita Parmar & team', url: '/about', keywords: 'about firm partners deepesh kavita team sectors' },
  { id: 'pg-careers', type: 'Page', title: 'Careers & CA Articleship', subtitle: 'Openings for articles, executives, and CS trainees', url: '/careers', keywords: 'careers jobs articleship trainee hiring resume' },
  { id: 'pg-contact', type: 'Page', title: 'Contact & Book a Consultation', subtitle: 'New Delhi & Faridabad offices, direct partner line', url: '/contact', keywords: 'contact phone whatsapp address map consultation delhi faridabad' },
  { id: 'pg-privacy', type: 'Page', title: 'Privacy & Client Confidentiality Policy', subtitle: 'DPDP Act & ICAI professional secrecy', url: '/privacy', keywords: 'privacy confidentiality dpdp data security' },
  { id: 'pg-terms', type: 'Page', title: 'Terms of Use & Engagement Guidelines', subtitle: 'Website usage and formal engagement scope', url: '/terms', keywords: 'terms conditions engagement guidelines' },
  { id: 'pg-disclaimer', type: 'Page', title: 'ICAI Regulatory Disclaimer', subtitle: 'Non-solicitation & voluntary access notice', url: '/disclaimer', keywords: 'disclaimer icai regulatory notice frn' },
];

const QUICK_LINKS = [
  { label: 'Compliance Calendar', url: '/compliance-calendar', icon: CalendarClock },
  { label: 'Tax Regime Calculator', url: '/tools', icon: Calculator },
  { label: 'Income Tax & Advisory', url: '/services/income-tax-advisory', icon: Briefcase },
  { label: 'GST Compliance', url: '/services/gst-compliance', icon: Briefcase },
  { label: 'Book a Consultation', url: '/contact', icon: Phone },
];

const TYPE_FILTERS: ('All' | SearchableEntry['type'])[] = ['All', 'Service', 'Insight', 'FAQ', 'Page'];

const TYPE_ICON: Record<SearchableEntry['type'], React.ElementType> = {
  Service: Briefcase,
  Insight: BookOpen,
  FAQ: HelpCircle,
  Page: Compass,
};

export function SearchModal({
  open,
  onClose,
  seedData,
}: {
  open: boolean;
  onClose: () => void;
  seedData?: SearchSeedData;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | SearchableEntry['type']>('All');
  const [activeIndex, setActiveIndex] = useState(0);

  const index = useMemo<SearchableEntry[]>(() => {
    const services = seedData?.services?.length ? seedData.services : FALLBACK_SERVICES;
    const articles = seedData?.articles?.length ? seedData.articles : FALLBACK_ARTICLES;

    const entries: SearchableEntry[] = [];

    for (const s of services) {
      entries.push({
        id: `srv-${s.slug}`,
        type: 'Service',
        title: s.title,
        subtitle: s.shortDescription,
        url: `/services/${s.slug}`,
        keywords: s.category,
      });
      if (Array.isArray(s.faqs)) {
        s.faqs.forEach((f, idx) => {
          entries.push({
            id: `faq-${s.slug}-${idx}`,
            type: 'FAQ',
            title: f.question,
            subtitle: `${s.title} · ${f.answer}`,
            url: `/services/${s.slug}#faq`,
            keywords: s.category,
          });
        });
      }
    }

    for (const a of articles) {
      entries.push({
        id: `art-${a.slug}`,
        type: 'Insight',
        title: a.title,
        subtitle: a.summary,
        url: `/insights/${a.slug}`,
        keywords: a.category,
      });
    }

    entries.push(...STATIC_PAGES);
    return entries;
  }, [seedData]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filteredByType = typeFilter === 'All' ? index : index.filter((item) => item.type === typeFilter);

    if (!q) {
      // When query is empty, show curated services & pages (hide raw FAQ flood until searching)
      const base = typeFilter === 'All' ? filteredByType.filter((i) => i.type !== 'FAQ') : filteredByType;
      return base.slice(0, 10);
    }

    const tokens = q.split(/\s+/).filter(Boolean);
    const scored: { entry: SearchableEntry; score: number }[] = [];

    for (const entry of filteredByType) {
      const titleL = entry.title.toLowerCase();
      const subL = entry.subtitle.toLowerCase();
      const kwL = (entry.keywords || '').toLowerCase();
      const haystack = `${titleL} ${subL} ${kwL}`;

      if (!tokens.every((t) => haystack.includes(t))) continue;

      let score = 0;
      if (titleL.includes(q)) score += 12;
      if (titleL.startsWith(tokens[0])) score += 8;
      if (kwL.includes(q)) score += 5;
      if (entry.type === 'Service') score += 4;
      if (entry.type === 'Page') score += 3;
      if (entry.type === 'Insight') score += 2;
      scored.push({ entry, score });
    }

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 16)
      .map((x) => x.entry);
  }, [index, query, typeFilter]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, typeFilter, open]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const navigateTo = useCallback(
    (url: string) => {
      onClose();
      setQuery('');
      router.push(url);
    },
    [onClose, router]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        navigateTo(results[activeIndex].url);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, results, activeIndex, onClose, navigateTo]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] sm:pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search Deevars"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#040e23]/55 dark:bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Panel */}
      <div className="relative z-10 w-full max-w-2xl rounded-2xl sm:rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/15 dark:border-white/12 shadow-[0_32px_90px_-20px_rgba(4,14,35,0.45)] dark:shadow-[0_32px_90px_-20px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[76vh]">
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[#00296b]/10 dark:border-white/10">
          <Search className="h-5 w-5 text-[#003f88] dark:text-blue-200 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services, GST, ITR, calculators, FAQs, insights..."
            className="flex-1 bg-transparent text-sm sm:text-[15px] text-[#00296b] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1.5 rounded-lg text-slate-400 hover:text-[#00296b] dark:hover:text-white hover:bg-[#F6F8FC] dark:hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Clear search query"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[#00296b]/12 dark:border-white/15 text-[10.5px] font-mono font-semibold text-slate-500 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white transition-colors cursor-pointer"
            aria-label="Close search"
          >
            Esc
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 px-4 sm:px-5 py-2.5 border-b border-[#00296b]/8 dark:border-white/8 bg-[#F6F8FC]/70 dark:bg-white/[0.02] overflow-x-auto">
          {TYPE_FILTERS.map((f) => {
            const active = f === typeFilter;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setTypeFilter(f)}
                className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#00296b] text-white dark:bg-white dark:text-[#00296b]'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white hover:bg-white dark:hover:bg-white/[0.06]'
                }`}
              >
                {f === 'All' ? 'All Results' : `${f}s`}
              </button>
            );
          })}
        </div>

        {/* Results Area */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
          {!query.trim() && typeFilter === 'All' && (
            <div className="space-y-2 pb-2 border-b border-[#00296b]/8 dark:border-white/8">
              <p className="px-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                Quick Links
              </p>
              <div className="flex flex-wrap gap-1.5 px-1">
                {QUICK_LINKS.map((ql) => {
                  const Icon = ql.icon;
                  return (
                    <button
                      key={ql.url}
                      type="button"
                      onClick={() => navigateTo(ql.url)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F6F8FC] dark:bg-white/[0.05] hover:bg-[#E8EFF7] dark:hover:bg-white/10 border border-[#00296b]/10 dark:border-white/10 text-xs font-semibold text-[#00296b] dark:text-slate-200 transition-colors cursor-pointer"
                    >
                      <Icon className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200" />
                      <span>{ql.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {results.length === 0 ? (
            <div className="py-12 px-4 text-center space-y-2">
              <p className="text-sm font-bold text-[#00296b] dark:text-white font-display">
                No matches for &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Try searching for &ldquo;GST&rdquo;, &ldquo;ITR&rdquo;, &ldquo;audit&rdquo;, &ldquo;DIR-3 KYC&rdquo;, or &ldquo;calculator&rdquo;.
              </p>
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((entry, idx) => {
                const Icon = TYPE_ICON[entry.type];
                const isSelected = idx === activeIndex;
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => navigateTo(entry.url)}
                      className={`w-full text-left flex items-start gap-3 px-3 py-2.5 rounded-xl transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#E8EFF7] dark:bg-white/[0.09]'
                          : 'hover:bg-[#F6F8FC] dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 h-8 w-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-[#00296b] text-white dark:bg-white dark:text-[#00296b]'
                            : 'bg-[#F6F8FC] dark:bg-white/[0.06] text-[#003f88] dark:text-blue-200'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs sm:text-[13.5px] font-bold text-[#00296b] dark:text-white truncate font-display">
                            {entry.title}
                          </span>
                          <span className="shrink-0 text-[9.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white dark:bg-white/[0.06] border border-[#00296b]/10 dark:border-white/10 text-[#003f88] dark:text-slate-300">
                            {entry.type}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {entry.subtitle}
                        </p>
                      </div>

                      {isSelected && (
                        <ArrowRight className="h-4 w-4 text-[#00296b] dark:text-white shrink-0 self-center" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Keyboard Shortcut Footer */}
        <div className="px-4 sm:px-5 py-2.5 border-t border-[#00296b]/10 dark:border-white/10 bg-[#F6F8FC]/70 dark:bg-white/[0.02] flex items-center justify-between text-[10.5px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded border border-[#00296b]/12 dark:border-white/15 bg-white dark:bg-[#0d0e11] font-mono text-[10px]">↑↓</kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded border border-[#00296b]/12 dark:border-white/15 bg-white dark:bg-[#0d0e11] font-mono text-[10px]">
                <CornerDownLeft className="h-2.5 w-2.5" />
              </kbd>
              Open
            </span>
            <span className="hidden sm:inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded border border-[#00296b]/12 dark:border-white/15 bg-white dark:bg-[#0d0e11] font-mono text-[10px]">Esc</kbd>
              Close
            </span>
          </div>
          <span className="font-mono tabular-nums">{results.length} shown</span>
        </div>
      </div>
    </div>
  );
}
