'use client';

import React, { useState } from 'react';
import { ServiceItem } from '@/lib/cms-client';
import { ServiceCard } from '@/components/service-card';

export function ServicesFilter({ services }: { services: ServiceItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const categories = ['ALL', ...Array.from(new Set(services.map((s) => s.category)))];

  const filtered =
    selectedCategory === 'ALL'
      ? services
      : services.filter((s) => s.category === selectedCategory);

  return (
    <div className="space-y-8">
      <div className="flex flex-nowrap sm:flex-wrap items-center sm:justify-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 sm:pb-0" role="group" aria-label="Filter services by category">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              aria-pressed={isSelected}
              className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold transition-all ${
                isSelected
                  ? 'bg-gradient-to-r from-[#00296b] to-[#003f88] text-white shadow-md shadow-[#00296b]/20'
                  : 'bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#003f88] dark:hover:border-white/30 hover:text-[#00296b] dark:hover:text-white hover:bg-[#E8EFF7] dark:hover:bg-white/[0.06]'
              }`}
            >
              {cat === 'ALL' ? `All Services (${services.length})` : cat}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
    </div>
  );
}
