'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, ArrowRight, ArrowUpRight, Search, X } from 'lucide-react';
import type { ArticleItem } from '@/lib/cms-client';
import { InsightCoverPlaceholder } from '@/components/insight-cover-placeholder';

function getAuthorAvatar(byline: string) {
  const lower = (byline || '').toLowerCase();
  if (lower.includes('deepesh')) return '/team/ca-deepesh-varshney.jpg';
  if (lower.includes('kavita')) return '/team/cs-kavita-parmar.jpg';
  if (lower.includes('himanshu')) return '/team/ca-himanshu-gupta.jpg';
  if (lower.includes('vikas')) return '/team/ca-vikas-mittal.jpg';
  return null;
}

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export function InsightsBrowser({ articles }: { articles: ArticleItem[] }) {
  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState<string>('');

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of articles) {
      const cat = a.category || 'Tax Advisory';
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return [
      { label: 'All', count: articles.length },
      ...Array.from(counts.entries()).map(([label, count]) => ({ label, count })),
    ];
  }, [articles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      const catMatch = category === 'All' || (a.category || 'Tax Advisory') === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        (a.category || '').toLowerCase().includes(q) ||
        (a.byline || '').toLowerCase().includes(q) ||
        (a.taxonomies || []).some((t: any) => t.name?.toLowerCase().includes(q))
      );
    });
  }, [articles, category, query]);

  const showFeatured = category === 'All' && !query.trim() && filtered.length > 0;
  const featured = showFeatured ? filtered[0] : null;
  const rest = showFeatured ? filtered.slice(1) : filtered;

  return (
    <div className="space-y-10">
      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#00296b]/10 dark:border-white/10">
        <div role="tablist" aria-label="Filter insights by category" className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 sm:pb-0">
          {categories.map((c) => {
            const active = c.label === category;
            return (
              <button
                key={c.label}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(c.label)}
                className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  active
                    ? 'bg-[#00296b] text-white border-[#00296b] dark:bg-white dark:text-[#00296b] dark:border-white shadow-sm'
                    : 'bg-white dark:bg-[#15171c] text-gray-600 dark:text-slate-300 border-[#00296b]/12 dark:border-white/10 hover:border-[#00296b]/35 dark:hover:border-white/30 hover:text-[#00296b] dark:hover:text-white'
                }`}
              >
                <span>{c.label}</span>
                <span
                  className={`text-[10px] tabular-nums ${
                    active ? 'text-blue-200 dark:text-[#00509d]' : 'text-gray-400 dark:text-slate-500'
                  }`}
                >
                  {c.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Clean Search Input */}
        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="h-4 w-4 text-gray-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search insights, laws, topics…"
            aria-label="Search insights"
            className="w-full rounded-xl bg-white dark:bg-[#15171c] border border-[#00296b]/15 dark:border-white/12 pl-10 pr-9 py-2.5 text-xs sm:text-[13px] text-[#00296b] dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#003f88]/30 dark:focus:ring-white/30 transition-all"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full flex items-center justify-center text-gray-400 hover:text-[#00296b] dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Featured Lead Insight */}
      {featured && (() => {
        const avatar = getAuthorAvatar(featured.byline);
        return (
          <article className="group relative overflow-hidden rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 hover:border-[#003f88]/35 dark:hover:border-white/25 shadow-[0_22px_55px_-30px_rgba(0,41,107,0.22)] transition-all duration-300 grid lg:grid-cols-12">
            {/* Left Featured Cover Image Placeholder */}
            <Link
              href={`/insights/${featured.slug}`}
              className="lg:col-span-5 relative block min-h-[260px] lg:min-h-full overflow-hidden"
            >
              <InsightCoverPlaceholder
                category={featured.category || 'Tax Advisory'}
                slug={featured.slug}
                title={featured.title}
                coverImage={featured.coverImage}
                variant="featured"
                badgeText="Featured Insight"
                className="w-full h-full min-h-[260px]"
              />
            </Link>

            {/* Right Content Column */}
            <div className="lg:col-span-7 p-7 sm:p-9 lg:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-gray-500 dark:text-slate-400">
                  <span>Published {formatDate(featured.publishedAt)}</span>
                  <span className="opacity-40">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {featured.readTime || 5} min read
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-[1.2] text-[#00296b] dark:text-white font-display">
                  <Link href={`/insights/${featured.slug}`} className="hover:text-[#00509d] dark:hover:text-blue-200 transition-colors">
                    {featured.title}
                  </Link>
                </h2>
                <p className="text-sm sm:text-[15px] text-gray-600 dark:text-slate-300 leading-relaxed">
                  {featured.summary}
                </p>
                {featured.taxonomies?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {featured.taxonomies.map((t: any) => (
                      <span
                        key={t.id}
                        className="text-[10.5px] font-mono px-2.5 py-0.5 rounded-md bg-[#F6F8FC] dark:bg-white/[0.05] text-[#003f88] dark:text-slate-300 border border-[#00296b]/10 dark:border-white/10"
                      >
                        #{t.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-5 border-t border-[#00296b]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {avatar ? (
                    <div className="relative h-9 w-9 rounded-full overflow-hidden border border-[#00296b]/15 dark:border-white/25 shrink-0">
                      <Image src={avatar} alt={featured.byline} fill sizes="36px" className="object-cover object-top" />
                    </div>
                  ) : (
                    <div className="h-9 w-9 rounded-full bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] flex items-center justify-center font-bold text-[10px] shrink-0">
                      {featured.byline.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="leading-tight">
                    <p className="text-xs font-bold text-[#00296b] dark:text-white">{featured.byline}</p>
                    <p className="text-[11px] text-gray-500 dark:text-slate-400">{featured.authorRole || 'Deevars Practice'}</p>
                  </div>
                </div>

                <Link
                  href={`/insights/${featured.slug}`}
                  className="group/link inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#00296b] dark:text-white hover:text-[#00509d] dark:hover:text-blue-200 transition-colors"
                >
                  <span>Read Full Insight</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover/link:translate-x-1" />
                </Link>
              </div>
            </div>
          </article>
        );
      })()}

      {/* Empty State */}
      {filtered.length === 0 && (
        <div className="rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 p-12 text-center space-y-4">
          <p className="text-base font-bold text-[#00296b] dark:text-white font-display">
            No matching insights found
          </p>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Try adjusting your search query or switching to another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setQuery('');
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] text-xs font-bold"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Insights Grid */}
      {rest.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rest.map((art) => {
            const avatar = getAuthorAvatar(art.byline);
            return (
              <article
                key={art.id}
                className="group relative overflow-hidden rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 hover:border-[#003f88]/35 dark:hover:border-white/25 flex flex-col justify-between shadow-[0_10px_30px_-22px_rgba(0,41,107,0.16)] hover:shadow-[0_22px_45px_-24px_rgba(0,41,107,0.26)] hover:-translate-y-1 transition-all duration-300"
              >
                <InsightCoverPlaceholder
                  category={art.category || 'Tax Advisory'}
                  slug={art.slug}
                  title={art.title}
                  coverImage={art.coverImage}
                  variant="card"
                  className="aspect-[16/9] w-full border-b border-[#00296b]/8 dark:border-white/8"
                />

                <div className="p-6 flex-1 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-[#00296b]/[0.06] dark:bg-white/[0.08] text-[#003f88] dark:text-slate-200 border border-[#00296b]/10 dark:border-white/10">
                        {art.category || 'Tax Advisory'}
                      </span>
                      <span className="text-[11px] text-gray-500 dark:text-slate-400 font-mono inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {art.readTime || 5} min
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-[19px] font-bold text-[#00296b] dark:text-white leading-snug line-clamp-2 font-display">
                      <Link href={`/insights/${art.slug}`} className="after:absolute after:inset-0 focus:outline-none">
                        {art.title}
                      </Link>
                    </h3>

                    <p className="text-xs sm:text-[13.5px] text-gray-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                      {art.summary}
                    </p>

                    {art.taxonomies?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {art.taxonomies.slice(0, 3).map((t: any) => (
                          <span
                            key={t.id}
                            className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#F6F8FC] dark:bg-white/[0.04] text-[#00509d] dark:text-slate-400 border border-[#00296b]/8 dark:border-white/10"
                          >
                            #{t.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#00296b]/10 dark:border-white/10 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {avatar ? (
                        <div className="relative h-8 w-8 rounded-full overflow-hidden border border-[#00296b]/15 dark:border-white/20 shrink-0">
                          <Image src={avatar} alt={art.byline} fill sizes="32px" className="object-cover object-top" />
                        </div>
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-[#00296b]/[0.07] dark:bg-white/10 flex items-center justify-center font-bold text-[10px] text-[#00296b] dark:text-white shrink-0">
                          {art.byline.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="leading-tight min-w-0">
                        <span className="text-[#00296b] dark:text-white font-bold block truncate">{art.byline}</span>
                        <span className="text-[10.5px] text-gray-500 dark:text-slate-400 font-mono">
                          {formatDate(art.publishedAt)}
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-gray-300 dark:text-slate-600 group-hover:text-[#00296b] dark:group-hover:text-white transition-colors shrink-0" />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
