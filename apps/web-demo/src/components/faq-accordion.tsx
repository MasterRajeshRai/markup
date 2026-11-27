'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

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
    <div className="space-y-3">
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
                ? `rounded-2xl border bg-white overflow-hidden transition-all ${isOpen ? 'border-[#003f88]/40 shadow-md' : 'border-purple-100 hover:border-purple-200'}`
                : 'rounded-2xl border border-slate-800 bg-[#0b132b]/60 overflow-hidden transition-colors hover:border-slate-700'
            }
          >
            <button
              type="button"
              onClick={() => toggle(idx)}
              className={`w-full p-5 text-left flex items-center justify-between gap-4 focus:outline-none focus-visible:ring-2 ${
                light ? 'focus-visible:ring-[#003f88]' : 'focus-visible:ring-amber-400'
              }`}
              aria-expanded={isOpen}
              aria-controls={panelId}
            >
              <span className={`font-bold text-sm sm:text-base font-display ${light ? 'text-[#00296b]' : 'text-white'}`}>
                {item.question}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                  light ? 'text-[#003f88]' : 'text-amber-400'
                } ${isOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {isOpen && (
              <div
                id={panelId}
                className={`px-5 pb-5 pt-3 text-sm leading-relaxed border-t ${
                  light ? 'text-gray-700 border-gray-100' : 'text-slate-300 border-slate-800/60'
                }`}
              >
                <p>{item.answer}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
