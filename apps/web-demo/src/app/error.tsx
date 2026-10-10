'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, RotateCcw, Home, Phone } from 'lucide-react';

export default function DeevarsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[Deevars Error Boundary]:', error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full deevars-card border border-slate-800 rounded-3xl p-8 text-center space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-amber-400/10 border border-amber-400/30 text-amber-400 flex items-center justify-center mx-auto">
          <AlertCircle className="h-7 w-7" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-white">
            Temporary System Error
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            We encountered an unexpected issue while loading this resource. Please attempt to refresh the page or contact our office directly.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 text-xs font-bold bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 rounded-xl transition-all shadow-md shadow-amber-500/20 flex items-center gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="px-4 py-2.5 text-xs font-semibold border border-slate-700 hover:border-slate-500 text-slate-200 rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Home className="h-3.5 w-3.5 text-amber-400" />
            <span>Home</span>
          </Link>
          <Link
            href="/contact"
            className="px-4 py-2.5 text-xs font-semibold border border-slate-700 hover:border-slate-500 text-slate-200 rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Phone className="h-3.5 w-3.5 text-amber-400" />
            <span>Contact</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
