import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Quote } from 'lucide-react';
import { CmsBlock } from '@/types';
import { sanitizeEditorialHtml, normalizeImageUrl } from '@/lib/utils';
import { AdUnit } from '@/components/monetization/AdUnit';
import { ADSENSE_CONFIG } from '@/lib/monetization';
import { ArticleFaqAccordion } from './ArticleFaqAccordion';

interface BlockRendererProps {
  blocks?: CmsBlock[];
  fallbackHtml?: string;
  categorySlug?: string;
  theme?: 'light' | 'dark';
}

interface ExtractedFaqData {
  items: Array<{ question: string; answer: string }>;
  beforeHtml: string;
  afterHtml: string;
}

/**
 * Extracts and parses embedded WordPress / RankMath FAQ accordion blocks
 * into structured items for interactive accordion rendering.
 */
function extractFaqsFromHtml(html: string): ExtractedFaqData | null {
  const faqIdx = html.indexOf('rank-math-faq');
  if (faqIdx === -1) return null;

  const startIdx = html.lastIndexOf('<div', faqIdx);
  if (startIdx === -1) return null;

  const itemMatches = [
    ...html.matchAll(
      /<div[^>]*class=["'][^"']*rank-math-list-item[^"']*["'][^>]*>([\s\S]*?)<\/div>\s*<\/div>/gi
    ),
  ];
  if (!itemMatches || itemMatches.length === 0) return null;

  const items: Array<{ question: string; answer: string }> = [];
  for (const m of itemMatches) {
    const chunk = m[1];
    const qMatch = chunk.match(
      /<(?:h\d|p)[^>]*class=["'][^"']*rank-math-question[^"']*["'][^>]*>([\s\S]*?)<\/(?:h\d|p)>/i
    );
    const aMatch = chunk.match(
      /<div[^>]*class=["'][^"']*rank-math-answer[^"']*["'][^>]*>([\s\S]*)$/i
    );
    if (qMatch && aMatch) {
      const cleanTitle = qMatch[1].replace(/<[^>]*>/g, '').trim();
      const answerHtml = aMatch[1].trim();
      if (cleanTitle) {
        items.push({ question: cleanTitle, answer: answerHtml });
      }
    }
  }

  if (items.length === 0) return null;

  const lastMatch = itemMatches[itemMatches.length - 1];
  const lastEnd = lastMatch.index + lastMatch[0].length;
  let endIdx = lastEnd;
  const afterLast = html.substring(lastEnd, lastEnd + 100);
  const closingMatch = afterLast.match(/^\s*<\/div>\s*<\/div>/i);
  if (closingMatch) {
    endIdx = lastEnd + closingMatch[0].length;
  }

  let beforeHtml = html.substring(0, startIdx).trim();
  // Strip trailing FAQ heading immediately before the accordion if present to prevent heading duplication
  beforeHtml = beforeHtml.replace(
    /<h[1-6][^>]*>\s*(?:Frequently Asked Questions|FAQs?|Frequently Asked Question|Common Questions)[\s\S]*?<\/h[1-6]>\s*$/i,
    ''
  );
  const afterHtml = html.substring(endIdx);

  return { items, beforeHtml, afterHtml };
}

const proseClasses = `prose max-w-none leading-relaxed font-sans text-[17px] sm:text-[18px] space-y-4
  text-stone-800 dark:text-slate-200
  [&_#ez-toc-container]:hidden [&_.toc_container]:hidden [&_.wp-block-table-of-contents]:hidden
  [&>p]:text-[17px] sm:[&>p]:text-[18px] [&>p]:leading-[1.8] [&>p]:mb-5 [&>p]:text-stone-700 dark:[&>p]:text-slate-300
  [&>h1]:font-sans [&>h1]:text-2xl [&>h1]:sm:text-3xl [&>h1]:lg:text-4xl [&>h1]:font-extrabold [&>h1]:text-stone-900 dark:[&>h1]:text-white [&>h1]:mt-8 [&>h1]:mb-3 [&>h1]:leading-tight
  [&>h2]:font-sans [&>h2]:text-[22px] [&>h2]:sm:text-[24px] [&>h2]:lg:text-[26px] [&>h2]:font-bold [&>h2]:text-stone-900 dark:[&>h2]:text-white [&>h2]:mt-9 [&>h2]:mb-3.5 [&>h2]:pt-5 [&>h2]:border-t [&>h2]:border-stone-100 dark:[&>h2]:border-slate-800/80 [&>h2]:leading-snug
  [&>h3]:font-sans [&>h3]:text-[18px] [&>h3]:sm:text-[19px] [&>h3]:lg:text-[20px] [&>h3]:font-bold [&>h3]:text-stone-900 dark:[&>h3]:text-white [&>h3]:mt-7 [&>h3]:mb-2.5 [&>h3]:leading-snug
  [&>h4]:font-sans [&>h4]:text-[16px] [&>h4]:sm:text-[17px] [&>h4]:font-semibold [&>h4]:text-stone-900 dark:[&>h4]:text-slate-200 [&>h4]:mt-6 [&>h4]:mb-2 [&>h4]:leading-snug
  [&>blockquote]:border-l-4 [&>blockquote]:border-editorial-crimson [&>blockquote]:pl-5 [&>blockquote]:italic [&>blockquote]:font-sans [&>blockquote]:text-stone-800 dark:[&>blockquote]:text-slate-200 [&>blockquote]:bg-stone-50 dark:[&>blockquote]:bg-slate-900/50 [&>blockquote]:py-3 [&>blockquote]:rounded-r-lg [&>blockquote]:my-6 [&>blockquote]:text-[18px] sm:[&>blockquote]:text-[19px] [&>blockquote]:leading-relaxed
  [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:space-y-2 [&>ul]:my-5 [&>ul]:text-[17px] sm:[&>ul]:text-[18px] [&>ul]:text-stone-700 dark:[&>ul]:text-slate-300 [&>ul]:leading-[1.75]
  [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:space-y-2 [&>ol]:my-5 [&>ol]:text-[17px] sm:[&>ol]:text-[18px] [&>ol]:text-stone-700 dark:[&>ol]:text-slate-300 [&>ol]:leading-[1.75]
  [&_figure]:my-8 [&_figure]:mx-auto [&_figure]:max-w-full
  [&_img]:rounded-xl [&_img]:max-w-full [&_img]:h-auto [&_img]:border [&_img]:border-stone-200/80 dark:[&_img]:border-slate-800/80 [&_img]:my-4 [&_img]:mx-auto [&_img]:shadow-xs
  [&_figcaption]:text-xs [&_figcaption]:text-stone-500 dark:[&_figcaption]:text-slate-400 [&_figcaption]:mt-2 [&_figcaption]:text-center [&_figcaption]:italic [&_figcaption]:font-sans
  [&_.editorial-table-wrapper]:my-8 [&_.editorial-table-wrapper]:overflow-x-auto [&_.editorial-table-wrapper]:rounded-2xl [&_.editorial-table-wrapper]:border [&_.editorial-table-wrapper]:border-stone-200/90 dark:[&_.editorial-table-wrapper]:border-slate-800/80 [&_.editorial-table-wrapper]:shadow-xs dark:[&_.editorial-table-wrapper]:shadow-md [&_.editorial-table-wrapper]:bg-white dark:[&_.editorial-table-wrapper]:bg-[#0c1322]
  [&_table]:w-full [&_table]:border-collapse [&_table]:text-left [&_table]:m-0
  [&_thead]:bg-stone-50 dark:[&_thead]:bg-slate-900/90 [&_thead]:border-b-2 [&_thead]:border-stone-200 dark:[&_thead]:border-slate-800
  [&_thead_tr]:border-t-[3.5px] [&_thead_tr]:border-editorial-crimson dark:[&_thead_tr]:border-red-500
  [&_th]:px-4 [&_th]:py-3.5 [&_th]:sm:px-5 [&_th]:sm:py-4 [&_th]:text-xs [&_th]:sm:text-[13px] [&_th]:font-sans [&_th]:font-bold [&_th]:tracking-wider [&_th]:text-stone-900 dark:[&_th]:text-white [&_th]:uppercase
  [&_tbody_tr]:border-b [&_tbody_tr]:border-stone-200/60 dark:[&_tbody_tr]:border-slate-800/60 [&_tbody_tr]:transition-colors [&_tbody_tr]:duration-150
  [&_tbody_tr:nth-child(even)]:bg-stone-50/50 dark:[&_tbody_tr:nth-child(even)]:bg-slate-900/30
  [&_tbody_tr:hover]:bg-editorial-crimson/[0.04] dark:[&_tbody_tr:hover]:bg-red-950/20
  [&_tbody_tr:last-child]:border-b-0
  [&_td]:px-4 [&_td]:py-3.5 [&_td]:sm:px-5 [&_td]:sm:py-4 [&_td]:text-[14.5px] [&_td]:sm:text-[15.5px] [&_td]:font-sans [&_td]:text-stone-700 dark:[&_td]:text-slate-300 [&_td]:leading-relaxed
  [&_:is(p,li,td,blockquote,figcaption)_a:not([class*='btn']):not([class*='badge']):not([class*='rounded']):not([href^='#'])]:text-editorial-crimson dark:[&_:is(p,li,td,blockquote,figcaption)_a:not([class*='btn']):not([class*='badge']):not([class*='rounded']):not([href^='#'])]:text-red-400
  [&_:is(p,li,td,blockquote,figcaption)_a:not([class*='btn']):not([class*='badge']):not([class*='rounded']):not([href^='#'])]:font-semibold
  [&_:is(p,li,td,blockquote,figcaption)_a:not([class*='btn']):not([class*='badge']):not([class*='rounded']):not([href^='#'])]:underline
  [&_:is(p,li,td,blockquote,figcaption)_a:not([class*='btn']):not([class*='badge']):not([class*='rounded']):not([href^='#'])]:decoration-editorial-crimson/35 dark:[&_:is(p,li,td,blockquote,figcaption)_a:not([class*='btn']):not([class*='badge']):not([class*='rounded']):not([href^='#'])]:decoration-red-400/40
  [&_:is(p,li,td,blockquote,figcaption)_a:not([class*='btn']):not([class*='badge']):not([class*='rounded']):not([href^='#'])]:underline-offset-[3.5px]
  [&_:is(p,li,td,blockquote,figcaption)_a:not([class*='btn']):not([class*='badge']):not([class*='rounded']):not([href^='#'])]:decoration-[1.5px]
  [&_:is(p,li,td,blockquote,figcaption)_a:not([class*='btn']):not([class*='badge']):not([class*='rounded']):not([href^='#'])]:transition-all [&_:is(p,li,td,blockquote,figcaption)_a:not([class*='btn']):not([class*='badge']):not([class*='rounded']):not([href^='#'])]:duration-200
  [&_:is(p,li,td,blockquote,figcaption)_a:not([class*='btn']):not([class*='badge']):not([class*='rounded']):not([href^='#']):hover]:text-red-800 dark:[&_:is(p,li,td,blockquote,figcaption)_a:not([class*='btn']):not([class*='badge']):not([class*='rounded']):not([href^='#']):hover]:text-red-300
  [&_:is(p,li,td,blockquote,figcaption)_a:not([class*='btn']):not([class*='badge']):not([class*='rounded']):not([href^='#']):hover]:decoration-editorial-crimson dark:[&_:is(p,li,td,blockquote,figcaption)_a:not([class*='btn']):not([class*='badge']):not([class*='rounded']):not([href^='#']):hover]:decoration-red-400
  [&_:is(p,li,td,blockquote,figcaption)_a:not([class*='btn']):not([class*='badge']):not([class*='rounded']):not([href^='#']):hover]:decoration-[2px]
  [&>pre]:bg-stone-900 dark:[&>pre]:bg-slate-950 [&>pre]:border [&>pre]:border-stone-800 dark:[&>pre]:border-slate-800 [&>pre]:text-stone-100 dark:[&>pre]:text-slate-200 [&>pre]:rounded-xl [&>pre]:p-4 [&>code]:text-editorial-crimson dark:[&>code]:text-red-300 [&>code]:bg-stone-100 dark:[&>code]:bg-slate-800/80 [&>code]:px-1.5 [&>code]:py-0.5 [&>code]:rounded`;

const INLINE_LINK_CLASSES =
  'text-editorial-crimson dark:text-red-400 font-semibold underline decoration-editorial-crimson/35 dark:decoration-red-400/40 underline-offset-[3.5px] decoration-[1.5px] transition-all duration-200 hover:text-red-800 dark:hover:text-red-300 hover:decoration-editorial-crimson dark:hover:decoration-red-400 hover:decoration-[2px]';

/**
 * Renders inline markdown (**bold**, *italic*, `code`, and [label](url)) cleanly
 * for structured modular CMS blocks on the MediaBird Magazine frontend.
 */
function renderEditorialInline(text?: string): React.ReactNode {
  if (!text) return null;
  const codeParts = text.split(/(`[^`]+`)/g);
  return codeParts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          className="text-editorial-crimson dark:text-red-300 bg-stone-100 dark:bg-slate-800/80 px-1.5 py-0.5 rounded font-mono text-[0.9em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    const tokens = part.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return (
      <React.Fragment key={idx}>
        {tokens.map((tok, tIdx) => {
          const linkMatch = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
          if (linkMatch) {
            const [, label, href] = linkMatch;
            const isExternal = /^https?:\/\//i.test(href);
            if (isExternal) {
              return (
                <a
                  key={tIdx}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={INLINE_LINK_CLASSES}
                >
                  {label}
                </a>
              );
            }
            return (
              <Link key={tIdx} href={href} className={INLINE_LINK_CLASSES}>
                {label}
              </Link>
            );
          }
          if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
            return (
              <strong key={tIdx} className="font-semibold text-stone-900 dark:text-white">
                {tok.slice(2, -2)}
              </strong>
            );
          }
          if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
            return (
              <em key={tIdx} className="italic">
                {tok.slice(1, -1)}
              </em>
            );
          }
          return tok;
        })}
      </React.Fragment>
    );
  });
}

export function BlockRenderer({
  blocks,
  fallbackHtml,
  categorySlug,
}: BlockRendererProps) {
  if (!blocks || blocks.length === 0) {
    if (fallbackHtml) {
      const cleanFallback = sanitizeEditorialHtml(fallbackHtml);
      const faqData = extractFaqsFromHtml(cleanFallback);
      if (faqData && faqData.items.length > 0) {
        return (
          <div className="editorial-content space-y-6 font-sans leading-relaxed text-[17px] sm:text-[18px] text-stone-800 dark:text-slate-200 transition-colors">
            {faqData.beforeHtml && (
              <div
                className={proseClasses}
                dangerouslySetInnerHTML={{ __html: faqData.beforeHtml }}
              />
            )}
            <ArticleFaqAccordion items={faqData.items} />
            {faqData.afterHtml && (
              <div
                className={proseClasses}
                dangerouslySetInnerHTML={{ __html: faqData.afterHtml }}
              />
            )}
          </div>
        );
      }
      return (
        <div
          className={proseClasses}
          dangerouslySetInnerHTML={{ __html: cleanFallback }}
        />
      );
    }
    return null;
  }

  return (
    <div className="editorial-content space-y-6 font-sans leading-relaxed text-[17px] sm:text-[18px] text-stone-800 dark:text-slate-200 transition-colors [&_#ez-toc-container]:hidden [&_.toc_container]:hidden [&_.wp-block-table-of-contents]:hidden">
      {blocks.map((block, index) => {
        const key = block.id || `blk_${index}`;

        switch (block.type) {
          // 1. RICH HTML BLOCK (Migrated WordPress Content or Visual Rich Text)
          case 'html':
          case 'richtext':
          case 'rich_text': {
            const rawHtml = block.data?.html || block.data?.text || '';
            const cleanHtml = sanitizeEditorialHtml(rawHtml);
            const faqData = extractFaqsFromHtml(cleanHtml);

            // If HTML contains an embedded FAQ section, render it with the interactive accordion
            if (faqData && faqData.items.length > 0) {
              const hasText =
                (faqData.beforeHtml && faqData.beforeHtml.trim().length > 0) ||
                (faqData.afterHtml && faqData.afterHtml.trim().length > 0);

              // Permanent protection: if parser ever fails to find boundaries on a large document, never swallow text
              if (!hasText && cleanHtml.length > 500) {
                return (
                  <React.Fragment key={key}>
                    <div
                      className={proseClasses}
                      dangerouslySetInnerHTML={{ __html: cleanHtml }}
                    />
                    <ArticleFaqAccordion items={faqData.items} />
                  </React.Fragment>
                );
              }

              return (
                <React.Fragment key={key}>
                  {faqData.beforeHtml && (
                    <div
                      className={proseClasses}
                      dangerouslySetInnerHTML={{ __html: faqData.beforeHtml }}
                    />
                  )}

                  <ArticleFaqAccordion items={faqData.items} />

                  {faqData.afterHtml && (
                    <div
                      className={proseClasses}
                      dangerouslySetInnerHTML={{ __html: faqData.afterHtml }}
                    />
                  )}

                  {/* Mid-content AdSense placement after main HTML */}
                  {index === 0 && (
                    <AdUnit
                      slotId={ADSENSE_CONFIG.slots.articleInContent1}
                      placementKey="in_article"
                      minHeight="280px"
                      label="Editorial Advertisement"
                    />
                  )}
                </React.Fragment>
              );
            }

            return (
              <React.Fragment key={key}>
                <div
                  className={proseClasses}
                  dangerouslySetInnerHTML={{ __html: cleanHtml }}
                />

                {/* Mid-content AdSense placement after main HTML */}
                {index === 0 && (
                  <AdUnit
                    slotId={ADSENSE_CONFIG.slots.articleInContent1}
                    placementKey="in_article"
                    minHeight="280px"
                    label="Editorial Advertisement"
                  />
                )}
              </React.Fragment>
            );
          }

          // 2. PARAGRAPH BLOCK
          case 'paragraph': {
            const showMidAd =
              blocks.length >= 8 &&
              index === Math.floor(blocks.length * 0.4) &&
              !blocks.some((b) => b.type === 'html' || b.type === 'richtext' || b.type === 'rich_text');
            return (
              <React.Fragment key={key}>
                <p className="text-stone-800 dark:text-slate-300 leading-[1.8] text-[17px] sm:text-[18px] mb-5">
                  {renderEditorialInline(block.data?.text)}
                </p>
                {showMidAd && (
                  <AdUnit
                    slotId={ADSENSE_CONFIG.slots.articleInContent1}
                    placementKey="in_article"
                    minHeight="280px"
                    label="Editorial Advertisement"
                  />
                )}
              </React.Fragment>
            );
          }

          // 3. HEADING BLOCK
          case 'heading': {
            const level = block.data?.level || 2;
            const text = block.data?.text || '';
            const headingId = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

            if (level === 1) {
              return (
                <h1 id={headingId} key={key} className="font-sans text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 dark:text-white mt-8 mb-3 leading-tight">
                  {text}
                </h1>
              );
            }
            if (level === 3) {
              return (
                <h3 id={headingId} key={key} className="font-sans text-[18px] sm:text-[19px] lg:text-[20px] font-bold text-stone-900 dark:text-white mt-7 mb-2.5 leading-snug">
                  {text}
                </h3>
              );
            }
            if (level === 4) {
              return (
                <h4 id={headingId} key={key} className="font-sans text-[16px] sm:text-[17px] font-semibold text-stone-900 dark:text-slate-200 mt-6 mb-2 leading-snug">
                  {text}
                </h4>
              );
            }
            return (
              <h2 id={headingId} key={key} className="font-sans text-[22px] sm:text-[24px] lg:text-[26px] font-bold text-stone-900 dark:text-white mt-9 mb-3.5 pt-5 border-t border-stone-100 dark:border-slate-800/80 leading-snug">
                {text}
              </h2>
            );
          }

          // 4. BLOCKQUOTE / PULLQUOTE
          case 'quote': {
            return (
              <blockquote
                key={key}
                className="my-7 border-l-4 border-editorial-crimson bg-stone-50/80 dark:bg-slate-900/60 p-5 sm:p-6 rounded-r-lg border-y border-r border-stone-200/50 dark:border-slate-800/60"
              >
                <Quote className="w-5 h-5 text-editorial-crimson/50 dark:text-red-400/60 mb-2" />
                <p className="font-sans text-xl sm:text-2xl italic text-stone-900 dark:text-slate-100 leading-snug">
                  “{renderEditorialInline(block.data?.quote || block.data?.text)}”
                </p>
                {(block.data?.author || block.data?.role) && (
                  <footer className="mt-3 text-sm font-sans text-stone-500 dark:text-slate-400 font-medium">
                    — {block.data.author}
                    {block.data.role && `, ${block.data.role}`}
                  </footer>
                )}
              </blockquote>
            );
          }

          // 5. CODE & PREFORMATTED BLOCKS
          case 'code':
          case 'pre': {
            const codeContent = block.data?.code || block.data?.text || '';
            return (
              <pre
                key={key}
                className="my-6 p-4 rounded-xl bg-stone-900 dark:bg-slate-950 text-stone-100 dark:text-slate-200 font-mono text-sm leading-relaxed overflow-x-auto border border-stone-800 dark:border-slate-800"
              >
                <code>{codeContent}</code>
              </pre>
            );
          }

          // 6. LIST BLOCK
          case 'list': {
            const rawItems = Array.isArray(block.data?.items) ? block.data.items : [];
            const listItems = rawItems.map((item: any) =>
              typeof item === 'string' ? item : item?.text || item?.title || ''
            );
            if (block.data?.ordered) {
              return (
                <ol key={key} className="list-decimal pl-6 space-y-2 my-5 text-stone-800 dark:text-slate-300 leading-[1.75] font-sans text-[17px] sm:text-[18px]">
                  {listItems.map((item: string, i: number) => (
                    <li key={i}>{renderEditorialInline(item)}</li>
                  ))}
                </ol>
              );
            }
            return (
              <ul key={key} className="list-disc pl-6 space-y-2 my-5 text-stone-800 dark:text-slate-300 leading-[1.75] font-sans text-[17px] sm:text-[18px]">
                {listItems.map((item: string, i: number) => (
                  <li key={i}>{renderEditorialInline(item)}</li>
                ))}
              </ul>
            );
          }

          // 7. IMAGE BLOCK
          case 'image': {
            const rawUrl = block.data?.url || block.data?.src;
            if (!rawUrl) return null;
            const url = normalizeImageUrl(rawUrl);

            return (
              <figure key={key} className="my-8">
                <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-stone-100 dark:bg-slate-900/60 border border-stone-200/80 dark:border-slate-800/80">
                  <Image
                    src={url}
                    alt={block.data?.alt || 'Editorial media'}
                    fill
                    sizes="(max-width: 1024px) 100vw, 800px"
                    className="object-cover"
                  />
                </div>
                {block.data?.caption && (
                  <figcaption className="text-xs text-stone-500 dark:text-slate-400 text-center mt-2.5 italic font-sans">
                    {block.data.caption}
                  </figcaption>
                )}
              </figure>
            );
          }

          // 8. ACCORDION / FAQ BLOCK
          case 'accordion': {
            const rawItems = block.data?.items || [];
            const items = Array.isArray(rawItems)
              ? rawItems.map((item: any) => ({
                  question: item.title || item.question || '',
                  answer: item.content || item.answer || '',
                }))
              : [];
            if (items.length === 0) return null;

            return (
              <ArticleFaqAccordion
                key={key}
                items={items}
                title={block.data?.title || 'Frequently Asked Questions'}
              />
            );
          }

          // 9. CALL TO ACTION / BUYING GUIDE BANNER
          case 'cta': {
            return (
              <div
                key={key}
                className="my-10 p-8 rounded-2xl bg-stone-900 dark:bg-slate-900/90 border border-stone-800 dark:border-slate-800 text-white text-center space-y-4"
              >
                <h4 className="font-sans text-xl sm:text-2xl font-bold">
                  {block.data?.title || 'Explore More Slow Stories'}
                </h4>
                <p className="font-sans text-sm text-stone-300 max-w-md mx-auto leading-relaxed">
                  {block.data?.description || 'Deep reporting across culture, arts, science, and public interest.'}
                </p>
                {block.data?.buttonText && block.data?.buttonUrl && (
                  <div>
                    <Link
                      href={block.data.buttonUrl}
                      className="inline-block px-6 py-2.5 bg-editorial-crimson hover:bg-red-800 text-white font-sans text-xs uppercase font-bold tracking-wider rounded-lg transition-colors"
                    >
                      {block.data.buttonText}
                    </Link>
                  </div>
                )}
              </div>
            );
          }

          // 10. TABLE BLOCK
          case 'table': {
            const headers: string[] = Array.isArray(block.data?.headers) ? block.data.headers : [];
            const rows: string[][] = Array.isArray(block.data?.rows) ? block.data.rows : [];
            if (headers.length === 0 && rows.length === 0) return null;
            return (
              <div
                key={key}
                className="my-8 overflow-x-auto rounded-2xl border border-stone-200/90 dark:border-slate-800/80 shadow-xs dark:shadow-md bg-white dark:bg-[#0c1322]"
              >
                <table className="w-full border-collapse text-left m-0">
                  {headers.length > 0 && (
                    <thead className="bg-stone-50 dark:bg-slate-900/90 border-b-2 border-stone-200 dark:border-slate-800">
                      <tr className="border-t-[3.5px] border-editorial-crimson dark:border-red-500">
                        {headers.map((h, hIdx) => (
                          <th
                            key={hIdx}
                            className="px-4 py-3.5 sm:px-5 sm:py-4 text-xs sm:text-[13px] font-sans font-bold tracking-wider text-stone-900 dark:text-white uppercase"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                  )}
                  <tbody>
                    {rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="border-b border-stone-200/60 dark:border-slate-800/60 last:border-b-0 even:bg-stone-50/50 dark:even:bg-slate-900/30 hover:bg-editorial-crimson/[0.04] dark:hover:bg-red-950/20 transition-colors"
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className="px-4 py-3.5 sm:px-5 sm:py-4 text-[14.5px] sm:text-[15.5px] font-sans text-stone-700 dark:text-slate-300 leading-relaxed"
                          >
                            {renderEditorialInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }

          // 11. DIVIDER BLOCK
          case 'divider': {
            return (
              <hr
                key={key}
                className={`my-8 border-stone-200 dark:border-slate-800 ${
                  block.data?.style === 'dashed'
                    ? 'border-dashed'
                    : block.data?.style === 'dotted'
                    ? 'border-dotted'
                    : ''
                }`}
              />
            );
          }

          // 12. SPACER BLOCK
          case 'spacer': {
            const h = Number(block.data?.height || 32);
            return <div key={key} style={{ height: `${h}px` }} aria-hidden="true" />;
          }

          // 13. BUTTON BLOCK
          case 'button': {
            const label = block.data?.label || 'Learn More';
            const url = block.data?.url || '#';
            return (
              <div key={key} className="my-6">
                <Link
                  href={url}
                  target={block.data?.target === '_blank' ? '_blank' : undefined}
                  rel={block.data?.target === '_blank' ? 'noopener noreferrer' : undefined}
                  className="inline-block px-6 py-2.5 bg-editorial-crimson hover:bg-red-800 text-white font-sans text-xs uppercase font-bold tracking-wider rounded-lg transition-colors"
                >
                  {label}
                </Link>
              </div>
            );
          }

          // 14. EMBED BLOCK (YouTube / Vimeo / Generic Iframe)
          case 'embed': {
            const rawUrl = String(block.data?.embedUrl || '').trim();
            if (!rawUrl) return null;
            let embedSrc = rawUrl;
            const ytMatch = rawUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
            if (ytMatch?.[1]) {
              embedSrc = `https://www.youtube.com/embed/${ytMatch[1]}`;
            } else {
              const vimeoMatch = rawUrl.match(/vimeo\.com\/(\d+)/);
              if (vimeoMatch?.[1]) {
                embedSrc = `https://player.vimeo.com/video/${vimeoMatch[1]}`;
              }
            }
            return (
              <div
                key={key}
                className="my-8 aspect-video w-full rounded-xl overflow-hidden border border-stone-200 dark:border-slate-800 bg-black"
              >
                <iframe
                  src={embedSrc}
                  title="Embedded media"
                  className="w-full h-full"
                  allowFullScreen
                />
              </div>
            );
          }

          // DEFAULT / UNKNOWN BLOCK
          default:
            return null;
        }
      })}
    </div>
  );
}
