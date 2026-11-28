'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  AlignLeft,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Share2,
  Check,
  Facebook,
  Linkedin,
  Mail,
  Copy,
  ArrowUp,
} from 'lucide-react';

interface TocItem {
  id: string;
  text: string;
  level: number;
}

interface ArticleOutlineProps {
  articleTitle: string;
  articleUrl?: string;
  commentCount?: number;
  contentSelector?: string;
}

export function ArticleOutline({
  articleTitle,
  articleUrl,
  commentCount = 0,
  contentSelector,
}: ArticleOutlineProps) {
  const [items, setItems] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);

  // 1. Scan and parse DOM headings
  useEffect(() => {
    const selector = contentSelector
      ? `${contentSelector} h2, ${contentSelector} h3`
      : '.editorial-content h2, .editorial-content h3';

    const headings = Array.from(
      document.querySelectorAll(selector)
    ).filter(
      (h) => !h.closest('#rank-math-faq, .rank-math-block, [role="region"]') && !h.classList.contains('rank-math-question')
    );

    const parsed: TocItem[] = headings
      .map((h, index) => {
        const text = h.textContent?.trim() || '';
        if (!text) return null;

        let id = h.id;
        if (!id) {
          const childWithId = h.querySelector('[id]');
          if (childWithId && childWithId.id) {
            id = childWithId.id;
            h.id = id;
          } else {
            id = `section-${index}-${text
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, '')}`;
            h.id = id;
          }
        }

        return {
          id,
          text,
          level: h.tagName.toLowerCase() === 'h3' ? 3 : 2,
        };
      })
      .filter((item): item is TocItem => item !== null);

    setItems(parsed);
    if (parsed.length > 0 && !activeId) {
      setActiveId(parsed[0].id);
    }

    // IntersectionObserver to highlight current active heading
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries.filter((e) => e.isIntersecting);
        if (visibleEntries.length > 0) {
          setActiveId(visibleEntries[0].target.id);
        }
      },
      { rootMargin: '-70px 0px -60% 0px', threshold: 0.1 }
    );

    headings.forEach((h) => observer.observe(h));

    // Scroll progress tracker
    const handleScroll = () => {
      const targetEl = contentSelector ? document.querySelector(contentSelector) : null;
      if (targetEl) {
        const rect = targetEl.getBoundingClientRect();
        const total = rect.height;
        const current = -rect.top;
        if (total > 0) {
          const p = Math.min(100, Math.max(0, Math.round((current / (total - window.innerHeight * 0.4)) * 100)));
          setProgress(p);
        }
      } else {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (docHeight > 0) {
          const p = Math.min(100, Math.max(0, Math.round((window.scrollY / docHeight) * 100)));
          setProgress(p);
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [contentSelector]);

  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const elem = document.getElementById(id);
    if (elem) {
      const topOffset = elem.getBoundingClientRect().top + window.pageYOffset - 90;
      window.scrollTo({ top: topOffset, behavior: 'smooth' });
      setActiveId(id);
    }
  };

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScrollToDiscussion = () => {
    const slug = articleUrl?.split('/').filter(Boolean).pop();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('open-discussion-modal', {
          detail: { slug },
        })
      );
    }
    const container = contentSelector ? document.querySelector(contentSelector.split(' ')[0]) : null;
    const disc = container ? container.querySelector('#discussion') : document.getElementById('discussion');
    if (disc) {
      disc.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const shareUrl = articleUrl || 'https://www.mediabirdmag.com';

  const handleCopyLink = async () => {
    try {
      const urlToCopy =
        typeof window !== 'undefined' ? window.location.href : shareUrl;
      await navigator.clipboard.writeText(urlToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const visibleItems = isExpanded || items.length <= 6 ? items : items.slice(0, 5);

  return (
    <div className="space-y-3.5">
      {/* 1. TABLE OF CONTENTS CARD */}
      <nav
        className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-xs dark:shadow-xl backdrop-blur-sm transition-colors"
        aria-label="Table of contents"
      >
        {/* Card Header with Progress Indicator */}
        <div className="flex items-center justify-between pb-3 mb-2.5 border-b border-stone-100 dark:border-slate-800/80">
          <div className="flex items-center space-x-2">
            <AlignLeft className="w-4 h-4 text-editorial-crimson shrink-0" />
            <h3 className="font-sans text-[11px] font-black uppercase tracking-wider text-stone-700 dark:text-slate-300">
              Table of Contents
            </h3>
          </div>
          <span className="text-[10px] font-mono font-bold text-stone-500 dark:text-slate-400 bg-stone-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
            {progress}% read
          </span>
        </div>

        {/* Reading Progress Line */}
        <div className="w-full bg-stone-100 dark:bg-slate-800/80 h-1 rounded-full overflow-hidden mb-3.5">
          <div
            className="bg-editorial-crimson h-full rounded-full transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Items List */}
        {items.length === 0 ? (
          <p className="text-xs text-stone-400 dark:text-slate-500 py-2 italic font-sans">
            Overview & Full Story
          </p>
        ) : (
          <div className="relative pl-2.5 space-y-1 text-xs font-sans border-l-2 border-stone-200/80 dark:border-slate-800/90">
            {visibleItems.map((item) => {
              const isActive = activeId === item.id;
              return (
                <div key={item.id} className="relative">
                  {/* Active Indicator Pip */}
                  {isActive && (
                    <span className="absolute -left-[14px] top-2 w-2 h-2 rounded-full bg-editorial-crimson ring-4 ring-red-100 dark:ring-red-950/60 transition-all" />
                  )}
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => handleScrollTo(e, item.id)}
                    title={item.text}
                    className={`block py-1.5 px-2 rounded-lg transition-all duration-150 line-clamp-1 ${
                      item.level === 3 ? 'ml-2 text-[11px]' : 'text-xs'
                    } ${
                      isActive
                        ? 'text-editorial-crimson dark:text-red-400 font-bold bg-red-50/80 dark:bg-editorial-crimson/15'
                        : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200 hover:bg-stone-50 dark:hover:bg-slate-800/50 font-medium'
                    }`}
                  >
                    {item.text}
                  </a>
                </div>
              );
            })}
          </div>
        )}

        {/* Expand / Collapse Toggle if Outline is long */}
        {items.length > 6 && (
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="mt-3 pt-2.5 w-full flex items-center justify-center space-x-1.5 text-[11px] font-sans font-bold text-stone-500 dark:text-slate-400 hover:text-editorial-crimson dark:hover:text-red-400 border-t border-stone-100 dark:border-slate-800/70 transition-colors cursor-pointer"
          >
            <span>
              {isExpanded ? 'Show Less' : `+ ${items.length - 5} More Sections`}
            </span>
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        )}

        {/* Quick Utilities: Discussion Jump & Top */}
        <div className="pt-3 mt-3 border-t border-stone-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleScrollToDiscussion}
            className="flex-1 flex items-center justify-center space-x-1.5 py-1.5 px-2.5 rounded-lg bg-stone-50 dark:bg-slate-800/70 hover:bg-stone-100 dark:hover:bg-slate-700/80 border border-stone-200/80 dark:border-slate-700/60 text-stone-700 dark:text-slate-300 text-[11px] font-bold transition-all cursor-pointer group"
          >
            <MessageSquare className="w-3.5 h-3.5 text-editorial-crimson group-hover:scale-110 transition-transform" />
            <span>Discussion</span>
            {commentCount > 0 && (
              <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-1.5 py-0.2 rounded-full">
                {commentCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={handleScrollToTop}
            title="Back to Top"
            aria-label="Back to top"
            className="p-1.5 rounded-lg bg-stone-50 dark:bg-slate-800/70 hover:bg-stone-100 dark:hover:bg-slate-700/80 border border-stone-200/80 dark:border-slate-700/60 text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white transition-all cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </nav>

      {/* 2. SLEEK COMPACT SOCIAL SHARE BAR */}
      <div className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-2xl px-4 py-3 shadow-xs dark:shadow-xl backdrop-blur-sm transition-colors">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5">
            <Share2 className="w-3.5 h-3.5 text-editorial-crimson" />
            <span className="font-sans text-[11px] font-black uppercase tracking-wider text-stone-600 dark:text-slate-400">
              Share
            </span>
          </div>

          {copied ? (
            <span className="inline-flex items-center space-x-1 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold animate-fadeIn">
              <Check className="w-3 h-3" />
              <span>Copied!</span>
            </span>
          ) : (
            <div className="flex items-center space-x-1">
              {/* X / Twitter */}
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                  articleTitle
                )}&url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on X"
                title="Share on X"
                className="w-7 h-7 rounded-lg bg-stone-100 dark:bg-slate-800/80 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black border border-stone-200 dark:border-slate-700/60 text-stone-700 dark:text-slate-300 flex items-center justify-center text-[11px] font-bold transition-all shadow-2xs"
              >
                𝕏
              </a>

              {/* Facebook */}
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                  shareUrl
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on Facebook"
                title="Share on Facebook"
                className="w-7 h-7 rounded-lg bg-stone-100 dark:bg-slate-800/80 hover:bg-[#1877f2] hover:text-white border border-stone-200 dark:border-slate-700/60 text-stone-700 dark:text-slate-300 flex items-center justify-center transition-all shadow-2xs"
              >
                <Facebook className="w-3.5 h-3.5" />
              </a>

              {/* LinkedIn */}
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                  shareUrl
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on LinkedIn"
                title="Share on LinkedIn"
                className="w-7 h-7 rounded-lg bg-stone-100 dark:bg-slate-800/80 hover:bg-[#0a66c2] hover:text-white border border-stone-200 dark:border-slate-700/60 text-stone-700 dark:text-slate-300 flex items-center justify-center transition-all shadow-2xs"
              >
                <Linkedin className="w-3.5 h-3.5" />
              </a>

              {/* Mail */}
              <a
                href={`mailto:?subject=${encodeURIComponent(
                  articleTitle
                )}&body=${encodeURIComponent(shareUrl)}`}
                aria-label="Share via Email"
                title="Share via Email"
                className="w-7 h-7 rounded-lg bg-stone-100 dark:bg-slate-800/80 hover:bg-red-800 hover:text-white border border-stone-200 dark:border-slate-700/60 text-stone-700 dark:text-slate-300 flex items-center justify-center transition-all shadow-2xs"
              >
                <Mail className="w-3.5 h-3.5" />
              </a>

              {/* Copy Link Button */}
              <button
                type="button"
                onClick={handleCopyLink}
                aria-label="Copy link"
                title="Copy link"
                className="w-7 h-7 rounded-lg bg-stone-100 dark:bg-slate-800/80 hover:bg-stone-200 dark:hover:bg-slate-700 border border-stone-200 dark:border-slate-700/60 text-stone-700 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white flex items-center justify-center transition-all shadow-2xs cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
