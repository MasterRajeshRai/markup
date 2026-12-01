'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  MessageSquare,
  Send,
  Heart,
  Reply,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Pin,
  Loader2,
} from 'lucide-react';

export interface CommentData {
  id: string;
  authorName: string;
  authorEmail: string;
  authorInitials: string;
  avatarColor: string;
  content: string;
  createdAt: string;
  likes: number;
  isLiked?: boolean;
  isPinned?: boolean;
  isAdminReply?: boolean;
  parentId?: string | null;
  replies?: CommentData[];
}

interface CommentModalProps {
  isOpen: boolean;
  onClose: () => void;
  articleTitle: string;
  articleSlug: string;
  onCommentCountChange?: (count: number) => void;
}

const AVATAR_COLORS = [
  'bg-emerald-600',
  'bg-rose-600',
  'bg-indigo-600',
  'bg-amber-600',
  'bg-cyan-600',
  'bg-violet-600',
];

const SPAM_KEYWORDS = [
  'viagra',
  'cialis',
  'crypto pump',
  'casino online',
  'free spins',
  'buy backlinks',
  't.me/',
  'wa.me/',
  'whatsapp group',
  'invest bitcoin',
  'make money fast',
];

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'MB'
  );
}

function getAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function formatRelativeTime(isoDate: string): string {
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return isoDate;
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 86400 * 30) return `${Math.floor(diffSec / 86400)}d ago`;
  return new Date(ts).toLocaleDateString();
}

function mapApiComment(raw: any, likedIds: Set<string>): CommentData {
  const authorName = raw.author?.name || raw.authorName || 'Reader';
  const authorEmail = raw.author?.email || raw.authorEmail || '';
  const likes = typeof raw.upvotes === 'number' ? raw.upvotes : Number(raw.votesCount || 0);
  const replies = Array.isArray(raw.replies)
    ? raw.replies.map((r: any) => mapApiComment(r, likedIds))
    : [];

  return {
    id: raw.id,
    authorName,
    authorEmail,
    authorInitials: getInitials(authorName),
    avatarColor: raw.isAdminReply ? 'bg-editorial-crimson' : getAvatarColor(authorName),
    content: raw.content || '',
    createdAt: raw.createdAt || new Date().toISOString(),
    likes,
    isLiked: likedIds.has(raw.id),
    isPinned: Boolean(raw.isPinned),
    isAdminReply: Boolean(raw.isAdminReply || raw.author?.role === 'admin'),
    parentId: raw.parentId || null,
    replies,
  };
}

export function CommentModal({
  isOpen,
  onClose,
  articleTitle,
  articleSlug,
  onCommentCountChange,
}: CommentModalProps) {
  const [comments, setComments] = useState<CommentData[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [content, setContent] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [replyingTo, setReplyingTo] = useState<{ id: string; name: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'latest' | 'top'>('top');
  const [formRenderTime, setFormRenderTime] = useState<number>(Date.now());
  const likedIdsRef = useRef<Set<string>>(new Set());
  const modalRef = useRef<HTMLDivElement>(null);

  const fetchComments = useCallback(async () => {
    setLoading(true);
    try {
      const sortParam = sortBy === 'top' ? 'popular' : 'newest';
      const res = await fetch(
        `/api/comments?articleSlug=${encodeURIComponent(articleSlug)}&sort=${sortParam}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (data.success && Array.isArray(data.comments)) {
        const mapped = data.comments.map((c: any) => mapApiComment(c, likedIdsRef.current));
        setComments(mapped);
        const total =
          typeof data.totalComments === 'number'
            ? data.totalComments
            : mapped.reduce((acc: number, c: CommentData) => acc + 1 + (c.replies?.length || 0), 0);
        if (onCommentCountChange) onCommentCountChange(total);
      }
    } catch (err) {
      console.error('[CommentModal] Failed to load comments:', err);
    } finally {
      setLoading(false);
    }
  }, [articleSlug, sortBy, onCommentCountChange]);

  useEffect(() => {
    if (isOpen) {
      setFormRenderTime(Date.now());
      document.body.style.overflow = 'hidden';
      fetchComments();
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, fetchComments]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (honeypot.trim().length > 0) {
      setFormError('Submission could not be verified.');
      return;
    }

    if (Date.now() - formRenderTime < 1000) {
      setFormError('Submission too rapid. Please take a moment to review.');
      return;
    }

    if (content.trim().length < 5) {
      setFormError('Please write a comment of at least 5 characters.');
      return;
    }
    if (content.trim().length > 1500) {
      setFormError('Comment exceeds 1500 character limit.');
      return;
    }

    const urlMatches = content.match(/https?:\/\/[^\s]+/gi) || [];
    if (urlMatches.length > 2) {
      setFormError('For reader safety, comments with more than 2 links are restricted.');
      return;
    }

    const lower = content.toLowerCase();
    if (SPAM_KEYWORDS.some((kw) => lower.includes(kw))) {
      setFormError('Your comment contains flagged terminology and cannot be published.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          articleSlug,
          articleTitle,
          parentId: replyingTo?.id || null,
          authorName: name.trim(),
          authorEmail: email.trim(),
          content: content.trim(),
          honeypot,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setFormError(data?.error || 'Could not publish your comment. Please try again.');
        return;
      }

      const pendingModeration = data.comment?.status === 'PENDING';
      setContent('');
      setReplyingTo(null);
      setFormSuccess(
        pendingModeration
          ? 'Thank you! Your comment has been submitted and is awaiting editorial moderation.'
          : 'Thank you! Your perspective has been published.'
      );
      await fetchComments();
      setTimeout(() => setFormSuccess(null), 4500);
    } catch {
      setFormError('Network error submitting your comment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (commentId: string, isReply = false, parentId?: string) => {
    if (likedIdsRef.current.has(commentId)) return;
    likedIdsRef.current.add(commentId);

    // Optimistic UI update
    setComments((prev) =>
      prev.map((c) => {
        if (!isReply && c.id === commentId) {
          return { ...c, likes: c.likes + 1, isLiked: true };
        }
        if (isReply && c.id === parentId) {
          return {
            ...c,
            replies: (c.replies || []).map((r) =>
              r.id === commentId ? { ...r, likes: r.likes + 1, isLiked: true } : r
            ),
          };
        }
        return c;
      })
    );

    try {
      await fetch('/api/comments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commentId, action: 'upvote' }),
      });
    } catch (err) {
      console.error('[CommentModal] Upvote failed:', err);
    }
  };

  const totalCount = comments.reduce(
    (acc, curr) => acc + 1 + (curr.replies?.length || 0),
    0
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="comment-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-md animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        className="w-full max-w-2xl max-h-[90vh] bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-stone-900 dark:text-slate-100 transition-colors animate-scaleUp"
      >
        {/* Modal Header */}
        <div className="p-5 sm:px-7 sm:py-5 border-b border-stone-100 dark:border-slate-800/80 flex items-center justify-between bg-stone-50/70 dark:bg-slate-900/40">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-editorial-crimson/15 dark:bg-editorial-crimson/25 text-editorial-crimson dark:text-red-400 border border-editorial-crimson/30 dark:border-editorial-crimson/40 flex items-center justify-center shadow-xs">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3
                  id="comment-modal-title"
                  className="font-sans font-black text-lg sm:text-xl text-stone-900 dark:text-white leading-tight"
                >
                  Discussion &amp; Perspectives
                </h3>
                <span className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800/60 px-2 py-0.5 rounded-full">
                  {totalCount}
                </span>
              </div>
              <p className="text-xs text-stone-500 dark:text-slate-400 truncate max-w-sm sm:max-w-md mt-0.5 font-sans">
                {articleTitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close comments modal"
            className="w-9 h-9 rounded-full bg-stone-200/60 dark:bg-slate-800 hover:bg-stone-300 dark:hover:bg-slate-700 text-stone-600 dark:text-slate-300 flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body: Scrollable Comments + Form */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
          {/* Top Bar */}
          <div className="flex items-center justify-between text-xs font-sans pb-3 border-b border-stone-100 dark:border-slate-800/80">
            <div className="flex items-center space-x-1.5 text-stone-500 dark:text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="font-semibold">Spam-Free Moderated Discourse</span>
            </div>

            <div className="flex items-center space-x-1">
              <span className="text-stone-400 dark:text-slate-500 text-[11px] mr-1">Sort:</span>
              <button
                type="button"
                onClick={() => setSortBy('top')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  sortBy === 'top'
                    ? 'bg-editorial-crimson text-white'
                    : 'text-stone-600 dark:text-slate-400 hover:bg-stone-100 dark:hover:bg-slate-800'
                }`}
              >
                Top Rated
              </button>
              <button
                type="button"
                onClick={() => setSortBy('latest')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  sortBy === 'latest'
                    ? 'bg-editorial-crimson text-white'
                    : 'text-stone-600 dark:text-slate-400 hover:bg-stone-100 dark:hover:bg-slate-800'
                }`}
              >
                Latest
              </button>
            </div>
          </div>

          {/* Comment Submission Form */}
          <form
            onSubmit={handleSubmit}
            className="bg-stone-50/80 dark:bg-slate-900/60 border border-stone-200/80 dark:border-slate-800/80 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-2xs"
          >
            {replyingTo && (
              <div className="flex items-center justify-between text-xs bg-red-50 dark:bg-editorial-crimson/15 text-editorial-crimson dark:text-red-400 px-3 py-1.5 rounded-xl border border-red-200 dark:border-editorial-crimson/30">
                <div className="flex items-center space-x-1.5">
                  <Reply className="w-3.5 h-3.5" />
                  <span>Replying to <strong>{replyingTo.name}</strong></span>
                </div>
                <button
                  type="button"
                  onClick={() => setReplyingTo(null)}
                  className="font-bold underline text-[11px]"
                >
                  Cancel
                </button>
              </div>
            )}

            {formError && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{formSuccess}</span>
              </div>
            )}

            {/* Hidden Spam Trap */}
            <div style={{ display: 'none', position: 'absolute', left: '-9999px' }}>
              <label htmlFor="user_website_hp">Leave this empty</label>
              <input
                id="user_website_hp"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Your Name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-950 border border-stone-200 dark:border-slate-800 text-xs sm:text-sm text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-editorial-crimson"
              />
              <input
                type="email"
                required
                placeholder="Your Email (kept private) *"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-950 border border-stone-200 dark:border-slate-800 text-xs sm:text-sm text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-editorial-crimson"
              />
            </div>

            <textarea
              required
              rows={3}
              placeholder="Share a thoughtful perspective, analytical critique, or question..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={1500}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-stone-200 dark:border-slate-800 text-xs sm:text-sm text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-editorial-crimson resize-y"
            />

            <div className="flex items-center justify-between text-xs font-sans pt-1">
              <span className="text-[11px] text-stone-400 dark:text-slate-500">
                {content.length}/1500 characters
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-editorial-crimson hover:bg-red-700 disabled:opacity-60 text-white font-sans font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-xs hover:shadow-md flex items-center space-x-1.5 cursor-pointer"
              >
                {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>{submitting ? 'Publishing...' : replyingTo ? 'Submit Reply' : 'Publish Comment'}</span>
              </button>
            </div>
          </form>

          {/* Comments Feed */}
          <div className="space-y-4 pt-2">
            {loading && comments.length === 0 ? (
              <div className="p-8 text-center text-xs text-stone-400 dark:text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading discussion...</span>
              </div>
            ) : comments.length === 0 ? (
              <div className="p-8 text-center bg-stone-50 dark:bg-slate-900/40 rounded-2xl border border-stone-100 dark:border-slate-800">
                <Sparkles className="w-6 h-6 text-editorial-crimson mx-auto mb-2" />
                <p className="font-bold text-sm text-stone-800 dark:text-slate-200">
                  Be the first to share your perspective!
                </p>
                <p className="text-xs text-stone-400 dark:text-slate-500 mt-1">
                  Thoughtful dialogue enriches the reporting.
                </p>
              </div>
            ) : (
              comments.map((comment) => (
                <div
                  key={comment.id}
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-stone-200/80 dark:border-slate-800/80 space-y-3 shadow-2xs transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <div
                        className={`w-8 h-8 rounded-full ${comment.avatarColor} text-white font-bold text-xs flex items-center justify-center shrink-0 select-none shadow-xs`}
                      >
                        {comment.authorInitials}
                      </div>
                      <div>
                        <div className="font-bold text-sm text-stone-900 dark:text-white leading-tight flex items-center space-x-1.5 flex-wrap">
                          <span>{comment.authorName}</span>
                          {comment.isAdminReply && (
                            <span className="text-[10px] font-sans font-bold text-editorial-crimson dark:text-red-400 bg-red-50 dark:bg-red-950/60 px-1.5 py-0.5 rounded-full border border-red-200 dark:border-red-800/40">
                              Editorial Team
                            </span>
                          )}
                          {comment.isPinned && (
                            <span className="text-[10px] font-sans font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded-full border border-amber-200 dark:border-amber-800/40 inline-flex items-center gap-0.5">
                              <Pin className="w-2.5 h-2.5" />
                              Pinned
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-1 text-[11px] text-stone-400 dark:text-slate-500 mt-0.5">
                          <Clock className="w-3 h-3" />
                          <span>{formatRelativeTime(comment.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => handleLike(comment.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center space-x-1 transition-all ${
                          comment.isLiked
                            ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60'
                            : 'bg-stone-50 dark:bg-slate-800/70 text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white'
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            comment.isLiked ? 'fill-rose-500 text-rose-500' : ''
                          }`}
                        />
                        <span>{comment.likes}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setReplyingTo({ id: comment.id, name: comment.authorName })}
                        className="p-1.5 rounded-lg bg-stone-50 dark:bg-slate-800/70 text-stone-500 dark:text-slate-400 hover:text-editorial-crimson dark:hover:text-red-400 transition-colors"
                        title="Reply to comment"
                      >
                        <Reply className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="font-sans text-[14px] sm:text-[15px] leading-relaxed text-stone-700 dark:text-slate-300 whitespace-pre-line">
                    {comment.content}
                  </p>

                  {comment.replies && comment.replies.length > 0 && (
                    <div className="pl-4 sm:pl-6 pt-3 border-l-2 border-stone-200 dark:border-slate-800 space-y-3 mt-3">
                      {comment.replies.map((reply) => (
                        <div
                          key={reply.id}
                          className="p-3.5 rounded-xl bg-stone-50/90 dark:bg-slate-950/60 border border-stone-200/60 dark:border-slate-800/60 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <div
                                className={`w-6 h-6 rounded-full ${reply.avatarColor} text-white font-bold text-[10px] flex items-center justify-center shrink-0 select-none`}
                              >
                                {reply.authorInitials}
                              </div>
                              <span className="font-bold text-xs text-stone-900 dark:text-white">
                                {reply.authorName}
                              </span>
                              {reply.isAdminReply && (
                                <span className="text-[10px] font-bold text-editorial-crimson dark:text-red-400 bg-red-50 dark:bg-red-950/60 px-1.5 py-0.5 rounded-full">
                                  Editorial Team
                                </span>
                              )}
                              <span className="text-[10px] text-stone-400 dark:text-slate-500">
                                {formatRelativeTime(reply.createdAt)}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleLike(reply.id, true, comment.id)}
                              className={`px-2 py-0.5 rounded-md text-[11px] font-bold flex items-center space-x-1 ${
                                reply.isLiked
                                  ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                                  : 'text-stone-500 dark:text-slate-400 hover:text-stone-900'
                              }`}
                            >
                              <Heart
                                className={`w-3 h-3 ${
                                  reply.isLiked ? 'fill-rose-500 text-rose-500' : ''
                                }`}
                              />
                              <span>{reply.likes}</span>
                            </button>
                          </div>
                          <p className="font-sans text-xs sm:text-[13px] leading-relaxed text-stone-700 dark:text-slate-300 whitespace-pre-line">
                            {reply.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:px-7 border-t border-stone-100 dark:border-slate-800/80 bg-stone-50/70 dark:bg-slate-900/40 flex items-center justify-between text-xs text-stone-500 dark:text-slate-400 font-sans">
          <span>Media Bird Magazine &bull; Moderated Editorial Community</span>
          <button
            type="button"
            onClick={onClose}
            className="font-bold hover:text-editorial-crimson dark:hover:text-red-400 transition-colors cursor-pointer"
          >
            Close Discussion
          </button>
        </div>
      </div>
    </div>
  );
}
