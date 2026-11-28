'use client';

import React, { useState, useEffect, useRef } from 'react';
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

export function CommentModal({
  isOpen,
  onClose,
  articleTitle,
  articleSlug,
  onCommentCountChange,
}: CommentModalProps) {
  const [comments, setComments] = useState<CommentData[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [content, setContent] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [replyingTo, setReplyingTo] = useState<{ id: string; name: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState(false);
  const [sortBy, setSortBy] = useState<'latest' | 'top'>('top');
  const [formRenderTime, setFormRenderTime] = useState<number>(Date.now());
  const modalRef = useRef<HTMLDivElement>(null);

  const storageKey = `mb_comments_${articleSlug}`;

  // 1. Load comments from localStorage or initialize with seed comments
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        setComments(parsed);
        if (onCommentCountChange) onCommentCountChange(parsed.length);
        return;
      }
    } catch {
      // Fallback
    }

    // Default editorial seed comments
    const seed: CommentData[] = [
      {
        id: 'seed-1',
        authorName: 'Dr. Aris Thorne',
        authorEmail: 'aris@example.com',
        authorInitials: 'AT',
        avatarColor: 'bg-emerald-600',
        content:
          'A deeply nuanced exploration. The synthesis of cultural trajectory and historical precedent provides rare clarity in an era of rapid headlines.',
        createdAt: '1 day ago',
        likes: 18,
        replies: [
          {
            id: 'seed-1-1',
            authorName: 'Mira Patel',
            authorEmail: 'mira@example.com',
            authorInitials: 'MP',
            avatarColor: 'bg-indigo-600',
            content:
              'Completely agree. Particularly the perspective on long-term systemic shifts versus immediate commercial outcomes.',
            createdAt: '18 hours ago',
            likes: 6,
          },
        ],
      },
      {
        id: 'seed-2',
        authorName: 'Julian Vance',
        authorEmail: 'julian@example.com',
        authorInitials: 'JV',
        avatarColor: 'bg-violet-600',
        content:
          'Appreciate Media Bird Magazine taking a slow, rigorous journalistic approach to this subject. Looking forward to the subsequent follow-up.',
        createdAt: '2 days ago',
        likes: 9,
        replies: [],
      },
    ];

    setComments(seed);
    if (onCommentCountChange) onCommentCountChange(seed.length);
  }, [articleSlug, storageKey, onCommentCountChange]);

  // Record render time to prevent bot sub-second submission
  useEffect(() => {
    if (isOpen) {
      setFormRenderTime(Date.now());
      // Prevent body scrolling when modal is open
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Close on ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const saveToStorage = (updated: CommentData[]) => {
    setComments(updated);
    if (onCommentCountChange) onCommentCountChange(updated.length);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {
      // Storage error fallback
    }
  };

  // 2. Full-featured spam-free comment submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Spam Check 1: Honeypot field must be empty
    if (honeypot.trim().length > 0) {
      setFormError('Submission could not be verified.');
      return;
    }

    // Spam Check 2: Minimum submission time (bots submit in < 1200ms)
    if (Date.now() - formRenderTime < 1200) {
      setFormError('Submission too rapid. Please take a moment to review.');
      return;
    }

    // Spam Check 3: Content length check
    if (content.trim().length < 8) {
      setFormError('Please write a comment of at least 8 characters.');
      return;
    }
    if (content.trim().length > 1500) {
      setFormError('Comment exceeds 1500 character limit.');
      return;
    }

    // Spam Check 4: URL limit check (max 2 links allowed)
    const urlMatches = content.match(/https?:\/\/[^\s]+/gi) || [];
    if (urlMatches.length > 2) {
      setFormError('For reader safety, comments with more than 2 links are restricted.');
      return;
    }

    // Spam Check 5: Blocklist keywords check
    const lower = content.toLowerCase();
    const hasSpam = SPAM_KEYWORDS.some((kw) => lower.includes(kw));
    if (hasSpam) {
      setFormError('Your comment contains flagged terminology and cannot be published.');
      return;
    }

    // Spam Check 6: Valid email format check
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }

    // Build initials and random pleasant color
    const initials = name
      .trim()
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'MB';

    const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

    const newComment: CommentData = {
      id: `comm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      authorName: name.trim(),
      authorEmail: email.trim(),
      authorInitials: initials,
      avatarColor: color,
      content: content.trim(),
      createdAt: 'Just now',
      likes: 1,
      isLiked: true,
      parentId: replyingTo?.id || null,
      replies: [],
    };

    if (replyingTo) {
      // Append as nested reply to parent
      const updated = comments.map((c) => {
        if (c.id === replyingTo.id) {
          return {
            ...c,
            replies: [...(c.replies || []), newComment],
          };
        }
        return c;
      });
      saveToStorage(updated);
    } else {
      // Append to top of list
      saveToStorage([newComment, ...comments]);
    }

    setContent('');
    setReplyingTo(null);
    setFormSuccess(true);
    setTimeout(() => setFormSuccess(false), 3500);
  };

  // 3. Upvote toggle
  const handleLike = (commentId: string, isReply = false, parentId?: string) => {
    const updated = comments.map((c) => {
      if (!isReply && c.id === commentId) {
        const liked = !c.isLiked;
        return {
          ...c,
          likes: liked ? c.likes + 1 : c.likes - 1,
          isLiked: liked,
        };
      }
      if (isReply && c.id === parentId) {
        return {
          ...c,
          replies: (c.replies || []).map((r) => {
            if (r.id === commentId) {
              const liked = !r.isLiked;
              return {
                ...r,
                likes: liked ? r.likes + 1 : r.likes - 1,
                isLiked: liked,
              };
            }
            return r;
          }),
        };
      }
      return c;
    });
    saveToStorage(updated);
  };

  // Sort comments
  const sortedComments = [...comments].sort((a, b) => {
    if (sortBy === 'top') return b.likes - a.likes;
    return b.id.localeCompare(a.id);
  });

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
          {/* Top Bar: Sort Controls & Anti-Spam Badge */}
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
            {/* Replying Notice */}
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

            {/* Error / Success Banners */}
            {formError && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>Thank you! Your perspective has been published.</span>
              </div>
            )}

            {/* Hidden Spam Trap (Honeypot) */}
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

            {/* Author Inputs Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <input
                  type="text"
                  required
                  placeholder="Your Name *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-950 border border-stone-200 dark:border-slate-800 text-xs sm:text-sm text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-editorial-crimson"
                />
              </div>
              <div>
                <input
                  type="email"
                  required
                  placeholder="Your Email (kept private) *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-950 border border-stone-200 dark:border-slate-800 text-xs sm:text-sm text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-editorial-crimson"
                />
              </div>
            </div>

            {/* Content Textarea */}
            <div>
              <textarea
                required
                rows={3}
                placeholder="Share a thoughtful perspective, analytical critique, or question..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                maxLength={1500}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-stone-200 dark:border-slate-800 text-xs sm:text-sm text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-editorial-crimson resize-y"
              />
            </div>

            {/* Submit Row */}
            <div className="flex items-center justify-between text-xs font-sans pt-1">
              <span className="text-[11px] text-stone-400 dark:text-slate-500">
                {content.length}/1500 characters
              </span>
              <button
                type="submit"
                className="px-5 py-2 bg-editorial-crimson hover:bg-red-700 text-white font-sans font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-xs hover:shadow-md flex items-center space-x-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{replyingTo ? 'Submit Reply' : 'Publish Comment'}</span>
              </button>
            </div>
          </form>

          {/* Comments Feed */}
          <div className="space-y-4 pt-2">
            {sortedComments.length === 0 ? (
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
              sortedComments.map((comment) => (
                <div
                  key={comment.id}
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-stone-200/80 dark:border-slate-800/80 space-y-3 shadow-2xs transition-colors"
                >
                  {/* Comment Author Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <div
                        className={`w-8 h-8 rounded-full ${comment.avatarColor} text-white font-bold text-xs flex items-center justify-center shrink-0 select-none shadow-xs`}
                      >
                        {comment.authorInitials}
                      </div>
                      <div>
                        <div className="font-bold text-sm text-stone-900 dark:text-white leading-tight flex items-center space-x-1.5">
                          <span>{comment.authorName}</span>
                          <span className="text-[10px] font-sans font-normal text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.2 rounded-full border border-emerald-200 dark:border-emerald-800/40">
                            Verified
                          </span>
                        </div>
                        <div className="flex items-center space-x-1 text-[11px] text-stone-400 dark:text-slate-500 mt-0.5">
                          <Clock className="w-3 h-3" />
                          <span>{comment.createdAt}</span>
                        </div>
                      </div>
                    </div>

                    {/* Upvote & Reply Actions */}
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

                  {/* Comment Body */}
                  <p className="font-sans text-[14px] sm:text-[15px] leading-relaxed text-stone-700 dark:text-slate-300">
                    {comment.content}
                  </p>

                  {/* Nested Replies */}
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
                              <span className="text-[10px] text-stone-400 dark:text-slate-500">
                                {reply.createdAt}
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
                          <p className="font-sans text-xs sm:text-[13px] leading-relaxed text-stone-700 dark:text-slate-300">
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
          <span>Media Bird Magazine • Moderated Editorial Community</span>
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
