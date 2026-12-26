'use client';

import React, { useEffect, useState } from 'react';
import { ExternalLink, CheckCircle } from 'lucide-react';
import { AffiliateProduct } from '@/types';
import { detectRegionFromBrowser, localizeExternalMerchantUrl } from '@/lib/amazon-geo';

interface AffiliateTableProps {
  title?: string;
  products: AffiliateProduct[];
  className?: string;
}

export function AffiliateTable({
  title = 'Editorial Comparison & Buying Guide',
  products,
  className = '',
}: AffiliateTableProps) {
  const [regionCode, setRegionCode] = useState('IN');

  useEffect(() => {
    try {
      const override = localStorage.getItem('mb_amazon_region_override');
      const detected = override || detectRegionFromBrowser();
      if (detected) setRegionCode(detected);
    } catch {
      // ignore
    }
  }, []);

  if (!products || products.length === 0) return null;

  return (
    <div className={`my-10 overflow-hidden rounded-lg border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0e1626] ${className}`}>
      <div className="bg-stone-100/70 dark:bg-slate-900 px-6 py-4 border-b border-stone-200 dark:border-slate-800 flex items-center justify-between">
        <h4 className="font-sans text-lg font-bold text-stone-900 dark:text-white">{title}</h4>
        <span className="text-[11px] font-sans text-stone-600 dark:text-slate-400 uppercase tracking-wider">
          Sponsored Overview
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm font-sans border-collapse">
          <thead>
            <tr className="border-b border-stone-200 dark:border-slate-800 bg-stone-50/50 dark:bg-slate-900/60 text-[11px] uppercase tracking-wider text-stone-600 dark:text-slate-400">
              <th className="py-3 px-4 font-bold">Product / Edition</th>
              <th className="py-3 px-4 font-bold">Category</th>
              <th className="py-3 px-4 font-bold">Key Focus</th>
              <th className="py-3 px-4 font-bold text-right">Destination</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 dark:divide-slate-800">
            {products.map((item) => {
              const localized = localizeExternalMerchantUrl(
                item.merchantUrl,
                item.name,
                regionCode,
                regionCode === 'IN' ? 'mediabird-21' : ''
              );
              const label = localized.isAmazon
                ? `${localized.meta.flag} ${localized.meta.domain.replace(/^www\./, '')}`
                : item.merchant;

              return (
                <tr key={item.id} className="hover:bg-stone-50/70 dark:hover:bg-slate-900/40 transition-colors">
                  <td className="py-4 px-4">
                    <div className="font-sans font-bold text-stone-900 dark:text-white">{item.name}</div>
                    {item.badge && (
                      <span className="inline-block mt-1 text-[10px] uppercase font-bold text-editorial-crimson dark:text-red-400 bg-red-50 dark:bg-red-950/40 px-1.5 py-0.5 rounded">
                        {item.badge}
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-xs text-stone-600 dark:text-slate-400">{item.category}</td>
                  <td className="py-4 px-4 text-xs text-stone-600 dark:text-slate-400">
                    {item.features?.[0] ? (
                      <span className="flex items-center space-x-1">
                        <CheckCircle className="w-3.5 h-3.5 text-stone-600 dark:text-slate-400 flex-shrink-0" />
                        <span>{item.features[0]}</span>
                      </span>
                    ) : (
                      item.description.slice(0, 50) + '...'
                    )}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <a
                      href={localized.url}
                      target="_blank"
                      rel="sponsored noopener noreferrer"
                      className="inline-flex items-center space-x-1 px-3 py-1.5 bg-stone-900 hover:bg-editorial-crimson dark:bg-editorial-crimson dark:hover:bg-red-700 text-white text-xs font-semibold rounded transition-colors whitespace-nowrap"
                    >
                      <span>{label}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
