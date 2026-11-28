'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';

interface NewsletterSectionProps {
  className?: string;
}

export function NewsletterSection({ className = '' }: NewsletterSectionProps) {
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
        setMessage(data.message || 'Thank you for subscribing to Media Bird Weekly.');
        setEmail('');
      } else {
        setStatus('error');
        setMessage(data.error || 'Unable to subscribe at this moment. Please try again.');
      }
    } catch {
      setStatus('error');
      setMessage('Network error. Please try again later.');
    }
  };

  return (
    <section
      aria-label="Newsletter Subscription"
      className={`w-full bg-[#1C1917] text-white border-t border-stone-800/80 transition-colors ${className}`.trim()}
      style={{ backgroundColor: '#1C1917' }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="max-w-2xl mx-auto text-center space-y-4 sm:space-y-5">
          {/* Kicker Pill */}
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-editorial-crimson/10 border border-editorial-crimson/25 text-[11px] font-sans font-bold uppercase tracking-[0.2em] text-red-400">
            <span className="w-1.5 h-1.5 rounded-full bg-editorial-crimson" />
            <span>Media Bird Dispatch</span>
          </div>

          {/* Clean Editorial Title */}
          <h2 className="font-sans text-2xl sm:text-3xl lg:text-[34px] font-black tracking-tight text-white leading-tight">
            Slow Journalism, Delivered Weekly.
          </h2>

          {/* Subtitle */}
          <p className="font-sans text-xs sm:text-sm text-stone-400 max-w-lg mx-auto leading-relaxed">
            Curated intellectual essays, cultural reviews, and deep reporting in your inbox every Sunday morning.
          </p>

          {/* Trust Marks (Single Minimal Row) */}
          <div className="flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-2 text-xs font-sans text-stone-400 pt-1">
            <span className="inline-flex items-center space-x-1.5">
              <span className="text-editorial-crimson font-bold text-xs">✦</span>
              <span>Sunday Morning Digest</span>
            </span>
            <span className="text-stone-700 hidden sm:inline">•</span>
            <span className="inline-flex items-center space-x-1.5">
              <span className="text-editorial-crimson font-bold text-xs">✦</span>
              <span>Zero Sponsored Clutter</span>
            </span>
            <span className="text-stone-700 hidden sm:inline">•</span>
            <span className="inline-flex items-center space-x-1.5">
              <span className="text-editorial-crimson font-bold text-xs">✦</span>
              <span>1-Click Unsubscribe</span>
            </span>
          </div>

          {/* Subscription Form */}
          <div className="pt-2">
            {status === 'success' ? (
              <div className="p-4 bg-emerald-950/60 border border-emerald-700/60 rounded-2xl text-emerald-200 text-xs sm:text-sm flex items-center justify-center space-x-2.5 shadow-inner max-w-md mx-auto">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-medium">{message}</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="max-w-md mx-auto space-y-2.5">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === 'error') setStatus('idle');
                    }}
                    placeholder="Enter your email address..."
                    required
                    disabled={status === 'loading'}
                    className="flex-1 px-4 py-3 text-xs sm:text-sm text-stone-100 bg-[#292524]/60 border border-stone-700/80 rounded-full focus:outline-none focus:border-editorial-crimson focus:ring-1 focus:ring-editorial-crimson placeholder-stone-500 font-sans transition-all"
                  />
                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="px-6 py-3 bg-editorial-crimson hover:bg-red-700 disabled:opacity-50 text-white text-xs font-sans font-bold uppercase tracking-wider rounded-full transition-all shadow-sm hover:shadow-md hover:shadow-red-950/40 whitespace-nowrap cursor-pointer shrink-0 flex items-center justify-center space-x-1.5"
                  >
                    <span>{status === 'loading' ? 'Subscribing...' : 'Get Dispatch'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {status === 'error' && (
                  <div className="text-[11px] text-red-400 flex items-center justify-center space-x-1 pt-0.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{message}</span>
                  </div>
                )}

                <p className="text-[11px] font-sans text-stone-500 pt-0.5">
                  No spam, ever. Unsubscribe with a single click. View our{' '}
                  <Link href="/privacy-policy" className="underline hover:text-stone-400 transition-colors">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
