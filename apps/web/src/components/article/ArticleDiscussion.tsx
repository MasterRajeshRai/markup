'use client';

import React, { useState } from 'react';
import { MessageSquare, Send, CheckCircle2 } from 'lucide-react';

interface ArticleDiscussionProps {
  articleTitle: string;
}

export function ArticleDiscussion({ articleTitle }: ArticleDiscussionProps) {
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [commentsList, setCommentsList] = useState<
    Array<{ name: string; comment: string; date: string }>
  >([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) return;

    const newComment = {
      name: name.trim(),
      comment: comment.trim(),
      date: 'Just now',
    };

    setCommentsList([newComment, ...commentsList]);
    setName('');
    setComment('');
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <section
      id="discussion"
      aria-label="Article Discussion & Comments"
      className="scroll-mt-28 bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-xs dark:shadow-xl mt-12 mb-8 backdrop-blur-sm transition-colors"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-stone-100 dark:border-slate-800/80">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-xl bg-editorial-crimson/15 dark:bg-editorial-crimson/20 border border-editorial-crimson/30 dark:border-editorial-crimson/40 text-editorial-crimson dark:text-red-400 flex items-center justify-center">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-sans text-lg sm:text-xl font-black text-stone-900 dark:text-white tracking-tight">
              Discussion & Perspective
            </h3>
            <p className="text-xs text-stone-500 dark:text-slate-400 font-sans mt-0.5">
              Reflective discourse and thoughtful inquiries on this piece.
            </p>
          </div>
        </div>

        <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 px-2.5 py-1 rounded-full font-bold">
          {commentsList.length} Comments
        </span>
      </div>

      {/* Submitted Banner */}
      {submitted && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm flex items-center space-x-2.5 shadow-inner">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            Thank you! Your perspective has been received and added to the discussion.
          </span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="commenter-name"
            className="block text-xs font-sans font-bold uppercase tracking-wider text-stone-700 dark:text-slate-300 mb-1.5"
          >
            Your Name or Pen Name
          </label>
          <input
            id="commenter-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. John Doe"
            required
            className="w-full px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-200 dark:border-slate-700/80 text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-editorial-crimson transition-all"
          />
        </div>

        <div>
          <label
            htmlFor="comment-text"
            className="block text-xs font-sans font-bold uppercase tracking-wider text-stone-700 dark:text-slate-300 mb-1.5"
          >
            Share Your Thoughts
          </label>
          <textarea
            id="comment-text"
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Write a mindful, respectful comment or analytical perspective..."
            required
            className="w-full px-4 py-3 rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-200 dark:border-slate-700/80 text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-editorial-crimson transition-all resize-y"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
          <p className="text-[11px] font-sans text-stone-500 dark:text-slate-500">
            Be mindful and constructive. Moderated according to our Comment Policy.
          </p>
          <button
            type="submit"
            className="px-6 py-2.5 bg-editorial-crimson hover:bg-red-700 text-white font-sans text-xs uppercase font-extrabold tracking-wider rounded-xl transition-all shadow-md hover:shadow-lg flex items-center space-x-1.5 shrink-0 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Post Comment</span>
          </button>
        </div>
      </form>

      {/* Existing Comments List */}
      {commentsList.length > 0 && (
        <div className="mt-8 pt-6 border-t border-stone-100 dark:border-slate-800/80 space-y-4">
          <h4 className="text-xs uppercase font-bold tracking-wider text-stone-500 dark:text-slate-400 font-sans">
            Recent Contributions
          </h4>
          <div className="space-y-3">
            {commentsList.map((c, i) => (
              <div
                key={i}
                className="p-4 rounded-xl bg-stone-50 dark:bg-slate-900/60 border border-stone-100 dark:border-slate-800/80 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-stone-900 dark:text-white">{c.name}</span>
                  <span className="text-stone-400 dark:text-slate-500 text-[11px]">{c.date}</span>
                </div>
                <p className="text-sm text-stone-700 dark:text-slate-300 leading-relaxed font-sans">
                  {c.comment}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
