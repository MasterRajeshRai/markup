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
  ArrowUpRight,
  ChevronRight,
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
  services?: {
    slug: string;
    title: string;
    category: string;
    shortDescription: string;
    faqs?: { question: string; answer: string }[];
  }[];
  articles?: {
    slug: string;
    title: string;
    category: string;
    summary: string;
  }[];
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

const QUICK_ACTIONS = [
  { label: 'Compliance Calendar', sub: 'FY due dates', url: '/compliance-calendar', icon: CalendarClock },
  { label: 'Tax Regime Calculator', sub: 'Old vs. New', url: '/tools', icon: Calculator },
  { label: 'All Practice Services', sub: '9 CA & CS areas', url: '/services', icon: Briefcase },
  { label: 'Book a Consultation', sub: 'Speak to partners', url: '/contact', icon: Phone },
];

const TYPE_FILTERS: { key: 'All' | SearchableEntry['type']; label: string }[] = [
  { key: 'All', label: 'All' },
  { key: 'Service', label: 'Services' },
  { key: 'Insight', label: 'Insights' },
  { key: 'FAQ', label: 'FAQs' },
  { key: 'Page', label: 'Pages' },
];

const TYPE_ORDER: SearchableEntry['type'][] = ['Service', 'Page', 'Insight', 'FAQ'];

const GROUP_LABEL: Record<SearchableEntry['type'], string> = {
  Service: 'Practice Areas',
  Page: 'Pages & Tools',
  Insight: 'Insights',
  FAQ: 'Frequently Asked Questions',
};

const TYPE_ICON: Record<SearchableEntry['type'], React.ElementType> = {
  Service: Briefcase,
  Insight: BookOpen,
  FAQ: HelpCircle,
  Page: Compass,
};

function HighlightText({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'ig'));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark
            key={i}
            className="bg-[#003f88]/12 dark:bg-blue-300/20 text-[#00296b] dark:text-white rounded px-0.5 font-semibold"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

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
  const listRef = useRef<HTMLDivElement>(null);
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

  const counts = useMemo(() => {
    const map: Record<'All' | SearchableEntry['type'], number> = {
      All: 0,
      Service: 0,
      Insight: 0,
      FAQ: 0,
      Page: 0,
    };
    const q = query.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    for (const entry of index) {
      if (tokens.length > 0) {
        const hay = `${entry.title} ${entry.subtitle} ${entry.keywords || ''}`.toLowerCase();
        if (!tokens.every((t) => hay.includes(t))) continue;
      }
      map[entry.type] += 1;
      map.All += 1;
    }
    return map;
  }, [index, query]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filteredByType =
      typeFilter === 'All' ? index : index.filter((item) => item.type === typeFilter);

    if (!q) {
      if (typeFilter === 'All') {
        const services = filteredByType.filter((i) => i.type === 'Service').slice(0, 6);
        const insights = filteredByType.filter((i) => i.type === 'Insight').slice(0, 2);
        return [...services, ...insights];
      }
      return filteredByType.slice(0, 12);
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

  // Group results cleanly by type while keeping flat indices for keyboard navigation
  const grouped = useMemo(() => {
    const buckets: { type: SearchableEntry['type']; label: string; items: { entry: SearchableEntry; flatIdx: number }[] }[] = [];
    for (const t of TYPE_ORDER) {
      const items = results
        .map((entry, idx) => ({ entry, origIdx: idx }))
        .filter((x) => x.entry.type === t);
      if (items.length > 0) {
        buckets.push({
          type: t,
          label: GROUP_LABEL[t],
          items: items.map((x) => ({ entry: x.entry, flatIdx: 0 })),
        });
      }
    }
    let cursor = 0;
    const flat: SearchableEntry[] = [];
    for (const b of buckets) {
      for (const item of b.items) {
        item.flatIdx = cursor++;
        flat.push(item.entry);
      }
    }
    return { buckets, flat };
  }, [results]);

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

  useEffect(() => {
    if (!open) return;
    const activeEl = listRef.current?.querySelector(`[data-search-idx="${activeIndex}"]`) as HTMLElement | null;
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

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
      const total = grouped.flat.length;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (total > 0 ? (prev + 1) % total : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (total > 0 ? (prev - 1 + total) % total : 0));
      } else if (e.key === 'Enter' && grouped.flat[activeIndex]) {
        e.preventDefault();
        navigateTo(grouped.flat[activeIndex].url);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, grouped.flat, activeIndex, onClose, navigateTo]);

  if (!open) return null;

  const isDefaultView = !query.trim() && typeFilter === 'All';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[8vh] sm:pt-[11vh] px-3 sm:px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search Deevars"
    >
      {/* Calm Frosted Backdrop */}
      <div
        className="absolute inset-0 bg-[#040e23]/45 dark:bg-black/65 backdrop-blur-[6px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sleek Command Palette Panel */}
      <div className="relative z-10 w-full max-w-[620px] rounded-2xl bg-white dark:bg-[#13151a] border border-[#00296b]/12 dark:border-white/12 shadow-[0_32px_90px_-24px_rgba(4,14,35,0.4)] dark:shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col max-h-[78vh] anim-mega-in">
        {/* Search Input Row */}
        <div className="flex items-center gap-3 px-4 sm:px-5 h-14 sm:h-[60px] border-b border-[#00296b]/[0.08] dark:border-white/[0.08] shrink-0">
          <Search className="h-[18px] w-[18px] text-[#003f88] dark:text-blue-200 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services, GST, ITR, calculators, FAQs..."
            className="flex-1 min-w-0 bg-transparent text-[14.5px] sm:text-[15px] text-[#00296b] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="h-7 w-7 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-[#00296b] dark:hover:text-white hover:bg-[#F6F8FC] dark:hover:bg-white/[0.08] transition-colors cursor-pointer shrink-0"
              aria-label="Clear search query"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="hidden sm:inline-flex items-center px-2 py-1 rounded-md border border-[#00296b]/12 dark:border-white/12 bg-[#F6F8FC] dark:bg-white/[0.04] text-[10px] font-mono font-medium text-slate-500 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Close search"
          >
            Esc
          </button>
          <button
            type="button"
            onClick={onClose}
            className="sm:hidden h-8 w-8 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-[#F6F8FC] dark:hover:bg-white/[0.08] cursor-pointer shrink-0"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Whisper-Quiet Inline Filter Strip */}
        <div className="flex items-center gap-1 px-3 sm:px-4 h-11 border-b border-[#00296b]/[0.06] dark:border-white/[0.06] overflow-x-auto no-scrollbar shrink-0">
          {TYPE_FILTERS.map((f) => {
            const active = f.key === typeFilter;
            const count = counts[f.key];
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setTypeFilter(f.key)}
                className={`relative shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#00296b]/[0.07] dark:bg-white/[0.1] text-[#00296b] dark:text-white font-semibold'
                    : 'text-slate-500 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white hover:bg-[#F6F8FC] dark:hover:bg-white/[0.04]'
                }`}
              >
                <span>{f.label}</span>
                {query.trim() && (
                  <span
                    className={`text-[10px] font-mono tabular-nums ${
                      active ? 'text-[#003f88] dark:text-blue-200' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div ref={listRef} className="flex-1 overflow-y-auto px-3 sm:px-4 py-3 space-y-5">
          {/* Quick Actions 2x2 Grid (only on empty default view) */}
          {isDefaultView && (
            <div className="space-y-2">
              <p className="px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                Quick Actions
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {QUICK_ACTIONS.map((qa) => {
                  const Icon = qa.icon;
                  return (
                    <button
                      key={qa.url}
                      type="button"
                      onClick={() => navigateTo(qa.url)}
                      className="group flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#F8FAFD] dark:bg-white/[0.03] hover:bg-[#EEF3FA] dark:hover:bg-white/[0.08] border border-[#00296b]/[0.07] dark:border-white/[0.07] text-left transition-colors cursor-pointer"
                    >
                      <span className="h-8 w-8 rounded-lg bg-white dark:bg-[#0d0e11] border border-[#00296b]/10 dark:border-white/10 flex items-center justify-center text-[#003f88] dark:text-blue-200 shrink-0">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[12.5px] font-semibold text-[#00296b] dark:text-white truncate">
                          {qa.label}
                        </span>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {qa.sub}
                        </span>
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600 group-hover:text-[#00296b] dark:group-hover:text-white transition-colors shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Results (Grouped cleanly by type — no noisy badges per row) */}
          {grouped.buckets.length === 0 ? (
            <div className="py-12 px-4 text-center space-y-2">
              <div className="mx-auto h-10 w-10 rounded-xl bg-[#F6F8FC] dark:bg-white/[0.05] flex items-center justify-center text-slate-400 dark:text-slate-500 mb-3">
                <Search className="h-4 w-4" />
              </div>
              <p className="text-sm font-semibold text-[#00296b] dark:text-white font-display">
                No results for &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Try &ldquo;GST&rdquo;, &ldquo;ITR&rdquo;, &ldquo;audit&rdquo;, &ldquo;DIR-3 KYC&rdquo;, or &ldquo;calculator&rdquo;.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {grouped.buckets.map((group) => {
                const Icon = TYPE_ICON[group.type];
                return (
                  <div key={group.type} className="space-y-1">
                    <p className="px-2 pb-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                      {group.label}
                    </p>
                    <ul className="space-y-0.5">
                      {group.items.map(({ entry, flatIdx }) => {
                        const isSelected = flatIdx === activeIndex;
                        return (
                          <li key={entry.id}>
                            <button
                              type="button"
                              data-search-idx={flatIdx}
                              onMouseEnter={() => setActiveIndex(flatIdx)}
                              onClick={() => navigateTo(entry.url)}
                              className={`w-full text-left flex items-center gap-3 px-2.5 py-2 rounded-xl transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[#EEF3FA] dark:bg-white/[0.08]'
                                  : 'hover:bg-[#F6F8FC] dark:hover:bg-white/[0.04]'
                              }`}
                            >
                              <span
                                className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                  isSelected
                                    ? 'bg-[#00296b] text-white dark:bg-white dark:text-[#00296b]'
                                    : 'bg-[#F6F8FC] dark:bg-white/[0.05] text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                <Icon className="h-3.5 w-3.5" />
                              </span>

                              <div className="min-w-0 flex-1">
                                <p className="text-[13px] font-semibold text-[#00296b] dark:text-white truncate">
                                  <HighlightText text={entry.title} query={query} />
                                </p>
                                <p className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate">
                                  {entry.subtitle}
                                </p>
                              </div>

                              <span className="shrink-0 text-[#003f88] dark:text-blue-200">
                                {isSelected ? (
                                  <CornerDownLeft className="h-3.5 w-3.5" />
                                ) : (
                                  <ChevronRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100" />
                                )}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Clean Minimal Footer */}
        <div className="px-4 sm:px-5 h-10 border-t border-[#00296b]/[0.07] dark:border-white/[0.07] bg-[#F8FAFD] dark:bg-white/[0.02] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
          <div className="flex items-center gap-3.5">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded border border-[#00296b]/10 dark:border-white/12 bg-white dark:bg-[#0d0e11] font-mono text-[9.5px]">↑↓</kbd>
              <span className="hidden sm:inline">Navigate</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded border border-[#00296b]/10 dark:border-white/12 bg-white dark:bg-[#0d0e11] font-mono text-[9.5px]">
                <CornerDownLeft className="h-2.5 w-2.5" />
              </kbd>
              <span className="hidden sm:inline">Open</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded border border-[#00296b]/10 dark:border-white/12 bg-white dark:bg-[#0d0e11] font-mono text-[9.5px]">Esc</kbd>
              <span>Close</span>
            </span>
          </div>
          <span className="font-mono text-[10.5px] tabular-nums text-slate-400 dark:text-slate-500">
            {grouped.flat.length} {grouped.flat.length === 1 ? 'result' : 'results'}
          </span>
        </div>
      </div>
    </div>
  );
}
