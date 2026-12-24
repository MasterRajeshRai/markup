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
    <div className="min-h-[70vh] flex items-center justify-center p-6 bg-[#F6F8FC] dark:bg-[#0d0e11]">
      <div className="max-w-md w-full bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 rounded-3xl p-8 text-center space-y-6 shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-[#E8EFF7] dark:bg-white/[0.08] border border-[#00296b]/15 dark:border-white/15 text-[#00296b] dark:text-blue-200 flex items-center justify-center mx-auto">
          <AlertCircle className="h-7 w-7" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold font-display text-[#00296b] dark:text-white">
            Temporary System Error
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            We encountered an unexpected issue while loading this resource. Please attempt to refresh the page or contact our office directly.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 text-xs font-bold bg-[#00296b] hover:bg-[#003f88] dark:bg-white dark:hover:bg-slate-100 text-white dark:text-[#00296b] rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="px-4 py-2.5 text-xs font-semibold border border-[#00296b]/15 dark:border-white/15 hover:border-[#003f88] dark:hover:border-white/30 text-[#00296b] dark:text-slate-200 rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Home className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200" />
            <span>Home</span>
          </Link>
          <Link
            href="/contact"
            className="px-4 py-2.5 text-xs font-semibold border border-[#00296b]/15 dark:border-white/15 hover:border-[#003f88] dark:hover:border-white/30 text-[#00296b] dark:text-slate-200 rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Phone className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200" />
            <span>Contact</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
