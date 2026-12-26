'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, HelpCircle } from 'lucide-react';

function renderFaqInline(text: string): React.ReactNode {
  const tokens = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((tok, i) => {
    const linkMatch = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      const cls = 'text-editorial-crimson dark:text-red-400 font-semibold underline underline-offset-2';
      if (/^https?:\/\//i.test(href)) {
        return (
          <a key={i} href={href} target="_blank" rel="noopener noreferrer" className={cls}>
            {label}
          </a>
        );
      }
      return (
        <Link key={i} href={href} className={cls}>
          {label}
        </Link>
      );
    }
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
      return <strong key={i} className="font-semibold text-stone-900 dark:text-white">{tok.slice(2, -2)}</strong>;
    }
    if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
      return <em key={i} className="italic">{tok.slice(1, -1)}</em>;
    }
    return tok;
  });
}

export interface FaqItem {
  question: string;
  answer?: string;
  content?: string;
  title?: string;
}

interface ArticleFaqAccordionProps {
  items: FaqItem[];
  title?: string;
}

export function ArticleFaqAccordion({
  items,
  title = 'Frequently Asked Questions',
}: ArticleFaqAccordionProps) {
  // First item active by default (0), only one active at a time
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (!items || items.length === 0) return null;

  const toggleItem = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <div className="my-8 sm:my-10 space-y-4">
      {/* FAQ Section Header */}
      <div className="flex items-center space-x-2.5 pb-2 border-b border-stone-200 dark:border-slate-800/80">
        <span className="p-1.5 rounded-lg bg-editorial-crimson/10 dark:bg-editorial-crimson/20 text-editorial-crimson dark:text-red-400">
          <HelpCircle className="w-4 h-4" />
        </span>
        <h3 className="font-sans text-lg sm:text-xl font-bold text-stone-900 dark:text-white tracking-tight">
          {title}
        </h3>
        <span className="text-[11px] font-mono font-semibold text-stone-500 dark:text-slate-400 bg-stone-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-full ml-auto">
          {items.length} Q&amp;A
        </span>
      </div>

      {/* Accordion Container */}
      <div className="border border-stone-200/90 dark:border-slate-800/90 rounded-2xl bg-white dark:bg-[#0e1626]/95 shadow-xs dark:shadow-xl overflow-hidden divide-y divide-stone-100 dark:divide-slate-800/80 transition-colors">
        {items.map((item, index) => {
          const isOpen = openIndex === index;
          const rawText = item.question || item.title || '';
          // Clean duplicate leading prefix like "Q1.", "Q1:", "1.", "1)"
          const qText = rawText.replace(/^(?:Q\d+[\.:\s-]*|\d+[\.:\s-]*)/i, '').trim() || rawText;
          const aText = item.answer || item.content || '';
          const itemId = `faq-item-${index}`;
          const contentId = `faq-content-${index}`;
          const badgeText = `Q${index + 1}`;

          return (
            <div
              key={index}
              className={`transition-colors duration-150 ${
                isOpen
                  ? 'bg-red-50/30 dark:bg-editorial-crimson/5 border-l-4 border-l-editorial-crimson'
                  : 'hover:bg-stone-50/70 dark:hover:bg-slate-800/40 border-l-4 border-l-transparent'
              }`}
            >
              {/* Question Trigger Button */}
              <button
                type="button"
                id={itemId}
                aria-expanded={isOpen}
                aria-controls={contentId}
                onClick={() => toggleItem(index)}
                className="w-full px-5 py-4 sm:px-6 sm:py-4.5 flex items-center justify-between text-left gap-4 cursor-pointer group"
              >
                <div className="flex items-start space-x-3">
                  <span
                    className={`shrink-0 mt-0.5 text-xs font-mono font-bold px-2 py-0.5 rounded-md transition-colors ${
                      isOpen
                        ? 'bg-editorial-crimson text-white'
                        : 'bg-stone-100 dark:bg-slate-800 text-stone-500 dark:text-slate-400 group-hover:bg-editorial-crimson/10 group-hover:text-editorial-crimson'
                    }`}
                  >
                    {badgeText}
                  </span>
                  <span
                    className={`font-sans text-[16px] sm:text-[17px] leading-snug transition-colors ${
                      isOpen
                        ? 'font-bold text-editorial-crimson dark:text-red-400'
                        : 'font-semibold text-stone-800 dark:text-slate-200 group-hover:text-editorial-crimson dark:group-hover:text-red-400'
                    }`}
                  >
                    {qText}
                  </span>
                </div>

                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                    isOpen
                      ? 'bg-editorial-crimson text-white rotate-180 shadow-xs'
                      : 'bg-stone-100 dark:bg-slate-800/90 text-stone-500 dark:text-slate-400 group-hover:bg-editorial-crimson/15 group-hover:text-editorial-crimson'
                  }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </div>
              </button>

              {/* Collapsible Answer Body */}
              {isOpen && (
                <div
                  id={contentId}
                  role="region"
                  aria-labelledby={itemId}
                  className="px-5 pb-5 sm:px-6 sm:pb-5 pt-1 text-[15px] sm:text-[16px] leading-[1.75] text-stone-600 dark:text-slate-300 font-sans border-t border-stone-100/60 dark:border-slate-800/40"
                >
                  {/* If answer contains HTML tags like <p>, render safely */}
                  {aText.includes('<') && aText.includes('>') ? (
                    <div
                      className="prose dark:prose-invert max-w-none text-[15px] sm:text-[16px] leading-[1.75] text-stone-600 dark:text-slate-300 [&>p]:mb-3 [&>p:last-child]:mb-0 [&>a]:text-editorial-crimson dark:[&>a]:text-red-400 [&>a]:underline"
                      dangerouslySetInnerHTML={{ __html: aText }}
                    />
                  ) : (
                    <p>{renderFaqInline(aText)}</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
