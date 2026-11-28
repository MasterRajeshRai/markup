'use client';

import React, { useState, useEffect } from 'react';
import { MessageSquare, ShieldCheck, ArrowRight, Heart } from 'lucide-react';
import { CommentModal } from './CommentModal';

interface ArticleDiscussionSectionProps {
  articleTitle: string;
  articleSlug: string;
}

export function ArticleDiscussionSection({
  articleTitle,
  articleSlug,
}: ArticleDiscussionSectionProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [commentCount, setCommentCount] = useState(3);

  // Read stored comments count or listen to global open events
  useEffect(() => {
    try {
      const stored = localStorage.getItem(`mb_comments_${articleSlug}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        setCommentCount(parsed.length);
      }
    } catch {
      // Fallback
    }

    // Global event listener so buttons in Outline or Header can trigger opening the modal
    const handleOpenDiscussion = (e: CustomEvent) => {
      if (!e.detail?.slug || e.detail.slug === articleSlug) {
        setIsModalOpen(true);
      }
    };

    window.addEventListener('open-discussion-modal' as any, handleOpenDiscussion);

    // If page loaded with #discussion hash, open modal automatically
    if (window.location.hash === '#discussion') {
      setIsModalOpen(true);
    }

    return () => {
      window.removeEventListener('open-discussion-modal' as any, handleOpenDiscussion);
    };
  }, [articleSlug]);

  return (
    <>
      <section
        id="discussion"
        aria-label="Article Discussion & Perspective"
        className="scroll-mt-28 my-10 p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 shadow-xs dark:shadow-xl backdrop-blur-sm transition-colors"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-[11px] font-sans font-extrabold uppercase tracking-widest text-editorial-crimson dark:text-red-400">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Spam-Free Moderated Discourse</span>
            </div>
            <h3 className="font-sans text-xl sm:text-2xl font-black text-stone-900 dark:text-white tracking-tight">
              Join the Conversation &amp; Perspective
            </h3>
            <p className="text-sm text-stone-600 dark:text-slate-400 font-sans max-w-xl leading-relaxed">
              Have thoughts, counterpoints, or reflections on this story? Engage directly with fellow readers and editorial contributors.
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-3 shrink-0">
            {/* Visual avatar stack */}
            <div className="flex items-center -space-x-2 overflow-hidden py-1">
              <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                AT
              </div>
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                MP
              </div>
              <div className="w-8 h-8 rounded-full bg-violet-600 text-white font-bold text-xs flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                JV
              </div>
              <div className="w-8 h-8 rounded-full bg-stone-200 dark:bg-slate-800 text-stone-700 dark:text-slate-300 font-bold text-[10px] flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                +{commentCount}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-3 rounded-2xl bg-editorial-crimson hover:bg-red-700 text-white font-sans text-xs uppercase font-extrabold tracking-wider transition-all shadow-md hover:shadow-xl flex items-center space-x-2 group cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span>View &amp; Leave Comments ({commentCount})</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* Beautiful Modal Dialog */}
      <CommentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        articleTitle={articleTitle}
        articleSlug={articleSlug}
        onCommentCountChange={(c) => setCommentCount(c)}
      />
    </>
  );
}
