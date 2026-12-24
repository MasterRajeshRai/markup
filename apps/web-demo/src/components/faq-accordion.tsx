'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';

export interface FaqItem {
  question: string;
  answer: string;
}

export function FaqAccordion({
  items,
  includeSchema = false,
  tone = 'dark',
}: {
  items: FaqItem[];
  includeSchema?: boolean;
  tone?: 'dark' | 'light';
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const light = tone === 'light';

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <div className="space-y-3.5">
      {includeSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
        />
      )}

      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `faq-panel-${idx}`;
        return (
          <div
            key={idx}
            className={
              light
                ? `group relative overflow-hidden rounded-2xl border transition-all duration-300 ${
                    isOpen
                      ? 'bg-[#F8FAFE] dark:bg-[#15171c] border-[#00296b]/28 dark:border-white/25 shadow-[0_14px_34px_-24px_rgba(0,41,107,0.22)]'
                      : 'bg-white dark:bg-[#12141a] border-[#00296b]/10 dark:border-white/10 hover:border-[#00296b]/25 dark:hover:border-white/20'
                  }`
                : `group relative overflow-hidden rounded-2xl border transition-colors ${
                    isOpen
                      ? 'border-white/25 bg-[#051129]/85'
                      : 'border-white/10 bg-[#051129]/55 hover:border-white/20'
                  }`
            }
          >
            {/* Active left accent bar */}
            {light && (
              <span
                className={`pointer-events-none absolute left-0 top-4 bottom-4 w-[3px] rounded-r-full bg-[#00296b] dark:bg-white transition-transform duration-300 origin-center ${
                  isOpen ? 'scale-y-100' : 'scale-y-0'
                }`}
                aria-hidden="true"
              />
            )}

            <button
              type="button"
              onClick={() => toggle(idx)}
              className={`w-full px-5 sm:px-7 py-5 sm:py-6 text-left flex items-center gap-4 sm:gap-5 focus:outline-none focus-visible:ring-2 ${
                light
                  ? 'focus-visible:ring-[#003f88] dark:focus-visible:ring-white'
                  : 'focus-visible:ring-white'
              }`}
              aria-expanded={isOpen}
              aria-controls={panelId}
            >
              {/* Numbered Index */}
              <span
                className={`shrink-0 text-[11px] font-bold tracking-[0.14em] tabular-nums transition-colors ${
                  light
                    ? isOpen
                      ? 'text-[#00296b] dark:text-white'
                      : 'text-[#00509d]/60 dark:text-slate-500'
                    : 'text-blue-200/70'
                }`}
              >
                {String(idx + 1).padStart(2, '0')}
              </span>

              {/* Question */}
              <span
                className={`flex-1 font-bold text-[15px] sm:text-base font-display leading-snug ${
                  light ? 'text-[#00296b] dark:text-white' : 'text-white'
                }`}
              >
                {item.question}
              </span>

              {/* Rotating Plus/Close Circle */}
              <span
                className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                  light
                    ? isOpen
                      ? 'bg-[#00296b] text-white dark:bg-white dark:text-[#00296b] rotate-45'
                      : 'bg-[#00296b]/[0.06] text-[#00296b] dark:bg-white/10 dark:text-white group-hover:bg-[#00296b]/12 dark:group-hover:bg-white/15'
                    : isOpen
                    ? 'bg-white text-[#00296b] rotate-45'
                    : 'bg-white/10 text-white'
                }`}
              >
                <Plus className="h-4 w-4 stroke-[2.2]" />
              </span>
            </button>

            {/* Smooth CSS Grid Expand/Collapse */}
            <div
              id={panelId}
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <div
                  className={`pl-[52px] sm:pl-[66px] pr-6 sm:pr-10 pb-6 pt-1 text-sm leading-[1.7] ${
                    light ? 'text-gray-600 dark:text-slate-300' : 'text-slate-300'
                  }`}
                >
                  <p>{item.answer}</p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
