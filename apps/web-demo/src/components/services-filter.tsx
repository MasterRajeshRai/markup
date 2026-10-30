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
      <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Filter services by category">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              aria-pressed={isSelected}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                isSelected
                  ? 'bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9] text-white shadow-md shadow-[#3a0ca3]/20'
                  : 'bg-white border border-purple-100 text-gray-700 hover:border-[#3f37c9] hover:text-[#3a0ca3] hover:bg-[#EDE9FE]'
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
