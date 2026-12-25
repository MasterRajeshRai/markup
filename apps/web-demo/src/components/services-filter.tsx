'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  X,
  LayoutGrid,
  List,
  ArrowUpRight,
  Check,
  Calculator,
  Receipt,
  BookOpen,
  Shield,
  Building2,
  Briefcase,
  Users,
  TrendingUp,
  Rocket,
} from 'lucide-react';
import { ServiceItem } from '@/lib/cms-client';
import { ServiceCard } from '@/components/service-card';

const ICON_MAP: Record<string, React.ElementType> = {
  Calculator,
  Receipt,
  BookOpen,
  ShieldCheck: Shield,
  Shield,
  Building2,
  Briefcase,
  Users,
  TrendingUp,
  Rocket,
};

export function ServicesFilter({ services }: { services: ServiceItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [query, setQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const categoryEntries = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of services) {
      counts.set(s.category, (counts.get(s.category) ?? 0) + 1);
    }
    return [
      { key: 'ALL', label: 'All Services', count: services.length },
      ...Array.from(counts.entries()).map(([cat, count]) => ({
        key: cat,
        label: cat,
        count,
      })),
    ];
  }, [services]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((s) => {
      const matchCat = selectedCategory === 'ALL' || s.category === selectedCategory;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.shortDescription.toLowerCase().includes(q) ||
        (s.keyDeliverables || []).some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [services, selectedCategory, query]);

  const clearAll = () => {
    setSelectedCategory('ALL');
    setQuery('');
  };

  return (
    <div className="space-y-8 w-full min-w-0">
      {/* Unified Filter, Search & View Bar */}
      <div className="rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 p-4 sm:p-5 shadow-[0_10px_30px_-24px_rgba(0,41,107,0.18)] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Live Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ITR, GST, audit, ROC, payroll, valuation..."
              aria-label="Search practice services"
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#F6F8FC] dark:bg-[#0d0e11] border border-[#00296b]/12 dark:border-white/10 text-xs sm:text-sm text-[#00296b] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#003f88] dark:focus:border-blue-300 transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full flex items-center justify-center text-slate-400 hover:text-[#00296b] dark:hover:text-white hover:bg-[#00296b]/[0.06] dark:hover:bg-white/10 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Result Count & View Toggle */}
          <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing{' '}
              <strong className="text-[#00296b] dark:text-white tabular-nums">
                {filtered.length}
              </strong>{' '}
              of {services.length} services
            </p>

            <div
              role="group"
              aria-label="Service display view"
              className="inline-flex items-center p-1 rounded-xl bg-[#F6F8FC] dark:bg-[#0d0e11] border border-[#00296b]/10 dark:border-white/10"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-pressed={viewMode === 'grid'}
                aria-label="Grid view"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-[#1a1d24] text-[#00296b] dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-pressed={viewMode === 'list'}
                aria-label="List view"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-[#1a1d24] text-[#00296b] dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Chips — single-row swipe on mobile */}
        <div
          className="flex flex-nowrap sm:flex-wrap items-center gap-2 pt-3 border-t border-[#00296b]/8 dark:border-white/8 overflow-x-auto no-scrollbar w-full min-w-0"
          role="group"
          aria-label="Filter services by category"
        >
          {categoryEntries.map((cat) => {
            const isSelected = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelectedCategory(cat.key)}
                aria-pressed={isSelected}
                className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  isSelected
                    ? 'bg-[#00296b] text-white border-[#00296b] dark:bg-white dark:text-[#00296b] dark:border-white shadow-sm'
                    : 'bg-[#F6F8FC] dark:bg-[#0d0e11] border-[#00296b]/10 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-[#003f88]/40 dark:hover:border-white/30 hover:text-[#00296b] dark:hover:text-white'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded-full ${
                    isSelected
                      ? 'bg-white/20 text-white dark:bg-[#00296b]/15 dark:text-[#00296b]'
                      : 'bg-white dark:bg-white/[0.06] text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 p-10 sm:p-14 text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-[#00296b]/[0.06] dark:bg-white/[0.06] flex items-center justify-center text-[#00296b] dark:text-blue-200">
            <Search className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold font-display text-[#00296b] dark:text-white">
              No matching services found
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Try a broader term like &ldquo;tax&rdquo;, &ldquo;GST&rdquo;, &ldquo;audit&rdquo;, or reset the category filter to browse all {services.length} practice areas.
            </p>
          </div>
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#00296b] hover:bg-[#003f88] dark:bg-white dark:text-[#00296b] text-white text-xs font-bold transition-colors"
          >
            Show All Services
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {filtered.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      ) : (
        /* Sleek Hairline List View */
        <div className="rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 divide-y divide-[#00296b]/[0.08] dark:divide-white/[0.08] overflow-hidden shadow-[0_10px_30px_-24px_rgba(0,41,107,0.18)]">
          {filtered.map((service, idx) => {
            const Icon = ICON_MAP[service.icon] || Briefcase;
            const href = `/services/${service.slug}`;
            return (
              <div
                key={service.id}
                className="group relative p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center gap-5 hover:bg-[#00296b]/[0.02] dark:hover:bg-white/[0.025] transition-colors"
              >
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <span className="h-11 w-11 rounded-xl bg-[#00296b]/[0.06] dark:bg-white/[0.08] border border-[#00296b]/10 dark:border-white/10 flex items-center justify-center text-[#00296b] dark:text-white shrink-0 group-hover:bg-[#00296b] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-[#00296b] transition-colors">
                    <Icon className="h-5 w-5" />
                  </span>

                  <div className="min-w-0 space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-mono font-bold text-slate-400 dark:text-slate-500 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-[0.14em] px-2 py-0.5 rounded-md bg-[#00296b]/[0.06] dark:bg-white/[0.08] text-[#003f88] dark:text-blue-200">
                        {service.category}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold font-display text-[#00296b] dark:text-white leading-snug">
                      <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus:outline-none">
                        {service.title}
                      </Link>
                    </h3>

                    <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                      {service.shortDescription}
                    </p>
                  </div>
                </div>

                {service.keyDeliverables?.length > 0 && (
                  <ul className="hidden xl:flex flex-col gap-1.5 w-72 shrink-0 text-xs text-slate-600 dark:text-slate-300">
                    {service.keyDeliverables.slice(0, 2).map((d, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200 shrink-0 mt-0.5 stroke-[2.5]" />
                        <span className="line-clamp-1">{d}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex items-center gap-2.5 shrink-0 relative z-10 sm:pl-[60px] lg:pl-0">
                  <Link
                    href={href}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#00296b] dark:text-white hover:text-[#00509d] dark:hover:text-blue-200 px-3 py-2 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <span>Explore</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/contact?service=${encodeURIComponent(service.title)}`}
                    className="text-[11.5px] font-bold text-white bg-[#00296b] hover:bg-[#003f88] dark:bg-white dark:text-[#00296b] dark:hover:bg-blue-50 px-4 py-2 rounded-xl transition-colors whitespace-nowrap"
                  >
                    Enquire
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
