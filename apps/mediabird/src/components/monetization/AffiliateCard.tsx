'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Check, X, ShieldAlert } from 'lucide-react';
import { AffiliateProduct } from '@/types';
import { detectRegionFromBrowser, localizeExternalMerchantUrl } from '@/lib/amazon-geo';

interface AffiliateCardProps {
  product: AffiliateProduct;
  className?: string;
}

export function AffiliateCard({ product, className = '' }: AffiliateCardProps) {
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

  const localized = useMemo(
    () =>
      localizeExternalMerchantUrl(
        product.merchantUrl,
        product.name,
        regionCode,
        regionCode === 'IN' ? 'mediabird-21' : ''
      ),
    [product.merchantUrl, product.name, regionCode]
  );

  const buttonLabel = localized.isAmazon
    ? `View on ${localized.meta.flag} ${localized.meta.name}`
    : `View on ${product.merchant}`;

  return (
    <div
      className={`my-8 rounded-2xl border border-stone-200 dark:border-slate-800 bg-stone-50/70 dark:bg-slate-900/60 p-6 shadow-sm transition-all hover:border-stone-300 dark:hover:border-slate-700 ${className}`}
    >
      {/* Top Header Badge & Tag */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        {product.badge && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-sans font-bold uppercase tracking-wider bg-editorial-crimson/10 dark:bg-editorial-crimson/20 text-editorial-crimson dark:text-red-400 border border-editorial-crimson/20 dark:border-editorial-crimson/30">
            {product.badge}
          </span>
        )}
        <span className="text-[11px] font-sans text-stone-500 dark:text-slate-400 uppercase tracking-wider">
          Merchant: {localized.isAmazon ? localized.meta.name : product.merchant}
        </span>
      </div>

      {/* Title */}
      <h4 className="font-sans text-xl font-bold text-stone-900 dark:text-white mb-2">
        {product.name}
      </h4>

      {/* Description */}
      <p className="font-sans text-sm text-stone-700 dark:text-slate-300 leading-relaxed mb-4">
        {product.description}
      </p>

      {/* Key Features */}
      {product.features && product.features.length > 0 && (
        <div className="mb-4">
          <div className="text-xs font-sans font-bold uppercase tracking-wider text-stone-600 dark:text-slate-400 mb-2">
            Notable Specifications:
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs font-sans text-stone-600 dark:text-slate-300">
            {product.features.map((feat, idx) => (
              <li key={idx} className="flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-editorial-crimson flex-shrink-0" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Pros & Cons (if present) */}
      {(product.pros || product.cons) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4 p-3.5 bg-white dark:bg-slate-950/70 rounded-xl border border-stone-200 dark:border-slate-800 text-xs font-sans">
          {product.pros && product.pros.length > 0 && (
            <div>
              <span className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center space-x-1 mb-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Strengths</span>
              </span>
              <ul className="space-y-1 text-stone-600 dark:text-slate-400 pl-4 list-disc">
                {product.pros.map((pro, i) => (
                  <li key={i}>{pro}</li>
                ))}
              </ul>
            </div>
          )}

          {product.cons && product.cons.length > 0 && (
            <div>
              <span className="font-bold text-stone-700 dark:text-slate-300 flex items-center space-x-1 mb-1.5">
                <X className="w-3.5 h-3.5 text-stone-500 dark:text-slate-400" />
                <span>Considerations</span>
              </span>
              <ul className="space-y-1 text-stone-600 dark:text-slate-400 pl-4 list-disc">
                {product.cons.map((con, i) => (
                  <li key={i}>{con}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Action CTA with rel="sponsored noopener noreferrer" */}
      <div className="mt-5 pt-4 border-t border-stone-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-1 text-[11px] font-sans text-stone-600 dark:text-slate-400">
          <ShieldAlert className="w-3.5 h-3.5 text-stone-500 dark:text-slate-400" />
          <span>Verified Merchant Partner • Rel: Sponsored</span>
        </div>

        <a
          href={localized.url}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="inline-flex items-center justify-center px-4 py-2 bg-stone-900 hover:bg-editorial-crimson dark:bg-editorial-crimson dark:hover:bg-red-700 text-white text-xs font-sans font-semibold rounded-lg transition-colors group"
        >
          <span>{buttonLabel}</span>
          <ExternalLink className="w-3.5 h-3.5 ml-1.5 text-stone-300 group-hover:text-white transition-colors" />
        </a>
      </div>
    </div>
  );
}
