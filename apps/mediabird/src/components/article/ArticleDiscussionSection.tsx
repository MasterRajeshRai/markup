'use client';

import React, { useState, useEffect } from 'react';
import { MessageSquare, ShieldCheck, ArrowRight } from 'lucide-react';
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
  const [commentCount, setCommentCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadCount() {
      try {
        const res = await fetch(
          `/api/comments?articleSlug=${encodeURIComponent(articleSlug)}`,
          { cache: 'no-store' }
        );
        const data = await res.json();
        if (active && data.success) {
          setCommentCount(typeof data.totalComments === 'number' ? data.totalComments : data.total || 0);
        }
      } catch {
        // Keep 0 on offline fallback
      }
    }

    loadCount();

    const handleOpenDiscussion = (e: CustomEvent) => {
      if (!e.detail?.slug || e.detail.slug === articleSlug) {
        setIsModalOpen(true);
      }
    };

    window.addEventListener('open-discussion-modal' as any, handleOpenDiscussion);

    if (window.location.hash === '#discussion') {
      setIsModalOpen(true);
    }

    return () => {
      active = false;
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
            <div className="text-xs font-sans font-semibold text-stone-500 dark:text-slate-400">
              {commentCount === 0
                ? 'Be the first to start the discussion'
                : `${commentCount} ${commentCount === 1 ? 'comment' : 'comments'} in this discussion`}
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
