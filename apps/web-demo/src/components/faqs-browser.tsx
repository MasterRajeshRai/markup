'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, X, Plus, ArrowRight, AlertCircle } from 'lucide-react';
import type { ServiceItem } from '@/lib/cms-client';

interface FaqGroup {
  slug: string;
  title: string;
  category: string;
  faqs: { question: string; answer: string }[];
}

export function FaqsBrowser({ services }: { services: ServiceItem[] }) {
  const [selectedSlug, setSelectedSlug] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [openKey, setOpenKey] = useState<string | null>(null);

  const groups: FaqGroup[] = useMemo(
    () =>
      services
        .filter((s) => s.faqs && s.faqs.length > 0)
        .map((s) => ({
          slug: s.slug,
          title: s.title,
          category: s.category,
          faqs: s.faqs,
        })),
    [services]
  );

  const totalFaqs = useMemo(
    () => groups.reduce((acc, g) => acc + g.faqs.length, 0),
    [groups]
  );

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return groups
      .filter((g) => selectedSlug === 'all' || g.slug === selectedSlug)
      .map((g) => ({
        ...g,
        faqs: g.faqs.filter(
          (f) =>
            !q ||
            f.question.toLowerCase().includes(q) ||
            f.answer.toLowerCase().includes(q) ||
            g.title.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.faqs.length > 0);
  }, [groups, selectedSlug, query]);

  const matchCount = filteredGroups.reduce((acc, g) => acc + g.faqs.length, 0);

  return (
    <div className="space-y-8">
      {/* Search + Category Pills */}
      <div className="rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-xl">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions (e.g. ITR, GSTR-2B, tax audit, DIR-3 KYC, 80-IAC)..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#F6F8FC] dark:bg-[#0d0e11] border border-[#00296b]/12 dark:border-white/10 text-xs sm:text-sm text-[#00296b] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#003f88] dark:focus:border-blue-400 transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#00296b] dark:hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
            Showing <strong className="text-[#00296b] dark:text-white">{matchCount}</strong> of {totalFaqs} answers
          </p>
        </div>

        <div className="flex flex-nowrap sm:flex-wrap gap-2 pt-4 border-t border-[#00296b]/8 dark:border-white/8 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedSlug('all')}
            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
              selectedSlug === 'all'
                ? 'bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] border-[#00296b] dark:border-white shadow-sm'
                : 'bg-[#F6F8FC] dark:bg-[#0d0e11] text-slate-600 dark:text-slate-300 border-[#00296b]/10 dark:border-white/10 hover:border-[#003f88]/40'
            }`}
          >
            <span>All Practice Areas</span>
            <span className={`text-[10px] font-mono px-1.5 rounded-full ${selectedSlug === 'all' ? 'bg-white/20 dark:bg-[#00296b]/15' : 'bg-white dark:bg-white/[0.06] text-slate-500 dark:text-slate-400'}`}>
              {totalFaqs}
            </span>
          </button>

          {groups.map((g) => {
            const active = selectedSlug === g.slug;
            const shortName = g.title.split('&')[0].split(',')[0].trim();
            return (
              <button
                key={g.slug}
                type="button"
                onClick={() => setSelectedSlug(g.slug)}
                className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] border-[#00296b] dark:border-white shadow-sm'
                    : 'bg-[#F6F8FC] dark:bg-[#0d0e11] text-slate-600 dark:text-slate-300 border-[#00296b]/10 dark:border-white/10 hover:border-[#003f88]/40'
                }`}
              >
                <span>{shortName}</span>
                <span className={`text-[10px] font-mono px-1.5 rounded-full ${active ? 'bg-white/20 dark:bg-[#00296b]/15' : 'bg-white dark:bg-white/[0.06] text-slate-500 dark:text-slate-400'}`}>
                  {g.faqs.length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grouped Accordions */}
      {filteredGroups.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 p-12 text-center space-y-3">
          <AlertCircle className="h-6 w-6 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-[#00296b] dark:text-white font-display">
            No matching questions found
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedSlug('all');
            }}
            className="text-xs font-bold text-[#003f88] dark:text-blue-200 hover:underline cursor-pointer"
          >
            Reset search &amp; filters
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {filteredGroups.map((group) => (
            <section key={group.slug} className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-[#00296b]/12 dark:border-white/10">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#003f88] dark:text-blue-200">
                    {group.category}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold font-display text-[#00296b] dark:text-white tracking-tight">
                    {group.title}
                  </h2>
                </div>
                <Link
                  href={`/services/${group.slug}`}
                  className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-[#003f88] dark:text-blue-200 hover:text-[#00296b] dark:hover:text-white transition-colors"
                >
                  <span>View Service Details</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 divide-y divide-[#00296b]/8 dark:divide-white/8 overflow-hidden">
                {group.faqs.map((faq, idx) => {
                  const key = `${group.slug}-${idx}`;
                  const isOpen = openKey === key;
                  return (
                    <div key={key} className="transition-colors">
                      <button
                        type="button"
                        onClick={() => setOpenKey(isOpen ? null : key)}
                        aria-expanded={isOpen}
                        className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-start justify-between gap-4 text-left hover:bg-[#F6F8FC]/70 dark:hover:bg-white/[0.025] transition-colors cursor-pointer"
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <span className="font-mono text-[11px] font-bold text-[#003f88]/70 dark:text-blue-200/70 pt-0.5 shrink-0 tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="text-sm sm:text-[15px] font-bold text-[#00296b] dark:text-white font-display leading-snug">
                            {faq.question}
                          </span>
                        </div>
                        <span
                          className={`h-7 w-7 rounded-lg border flex items-center justify-center shrink-0 transition-all ${
                            isOpen
                              ? 'bg-[#00296b] dark:bg-white border-[#00296b] dark:border-white text-white dark:text-[#00296b] rotate-45'
                              : 'bg-[#F6F8FC] dark:bg-white/[0.05] border-[#00296b]/12 dark:border-white/12 text-[#00296b] dark:text-slate-200'
                          }`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </span>
                      </button>
                      <div
                        className={`grid transition-all duration-300 ease-in-out ${
                          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="px-5 sm:px-6 pb-5 pl-[52px] sm:pl-[58px] text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
                            {faq.answer}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
