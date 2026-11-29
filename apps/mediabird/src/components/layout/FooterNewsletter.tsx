'use client';

import React, { useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export function FooterNewsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }

    setStatus('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setStatus('success');
        setMessage(data.message || 'Thank you for subscribing to Media Bird Dispatch.');
        setEmail('');
      } else {
        setStatus('error');
        setMessage(data.error || 'Unable to subscribe right now. Please try again.');
      }
    } catch {
      setStatus('error');
      setMessage('Network error. Please try again later.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Headline */}
      <h3 className="font-sans text-lg sm:text-xl font-bold text-stone-900 dark:text-white tracking-tight leading-snug">
        Stay Ahead with Slow Journalism &amp; Cultural Insights
      </h3>

      {/* Subtitle */}
      <p className="font-sans text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed max-w-sm">
        Curated intellectual essays, cultural reviews, and deep reporting delivered straight to your inbox.
      </p>

      {/* Subscription Form */}
      {status === 'success' ? (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700/60 rounded-2xl text-emerald-800 dark:text-emerald-200 text-xs flex items-center space-x-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="font-medium">{message}</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === 'error') setStatus('idle');
              }}
              placeholder="name@email.com"
              required
              disabled={status === 'loading'}
              className="flex-1 min-w-0 px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-stone-900 dark:text-stone-100 bg-stone-100 dark:bg-[#131b2e] border border-stone-300 dark:border-slate-800 rounded-full focus:outline-none focus:ring-2 focus:ring-editorial-crimson/20 dark:focus:ring-white/20 focus:border-stone-400 dark:focus:border-slate-600 placeholder-stone-400 dark:placeholder-stone-500 font-sans transition-all"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="px-6 py-2.5 sm:py-3 bg-stone-900 hover:bg-stone-800 text-white dark:bg-white dark:hover:bg-stone-100 dark:text-stone-900 disabled:opacity-60 text-xs sm:text-sm font-sans font-bold rounded-full transition-all shadow-sm hover:shadow cursor-pointer shrink-0"
            >
              {status === 'loading' ? 'Joining...' : 'Subscribe'}
            </button>
          </div>

          {status === 'error' && (
            <div className="text-[11px] text-editorial-crimson dark:text-red-400 flex items-center space-x-1 pt-0.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{message}</span>
            </div>
          )}
        </form>
      )}

      {/* Avatar Stack & Social Proof matching the reference */}
      <div className="flex items-center space-x-3 pt-1">
        <div className="flex items-center -space-x-2 overflow-hidden">
          {/* Avatar 1 */}
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=faces"
            alt="Subscriber avatar"
            className="w-7 h-7 rounded-full object-cover ring-2 ring-white dark:ring-[#070b14]"
            loading="lazy"
          />
          {/* Avatar 2 */}
          <img
            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=96&h=96&fit=crop&crop=faces"
            alt="Subscriber avatar"
            className="w-7 h-7 rounded-full object-cover ring-2 ring-white dark:ring-[#070b14]"
            loading="lazy"
          />
          {/* Avatar 3 */}
          <img
            src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=96&h=96&fit=crop&crop=faces"
            alt="Subscriber avatar"
            className="w-7 h-7 rounded-full object-cover ring-2 ring-white dark:ring-[#070b14]"
            loading="lazy"
          />
          {/* Avatar 4 */}
          <img
            src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=96&h=96&fit=crop&crop=faces"
            alt="Subscriber avatar"
            className="w-7 h-7 rounded-full object-cover ring-2 ring-white dark:ring-[#070b14]"
            loading="lazy"
          />
        </div>

        <span className="text-xs font-sans text-stone-500 dark:text-stone-400 font-medium">
          10K+ people already joined
        </span>
      </div>
    </div>
  );
}
