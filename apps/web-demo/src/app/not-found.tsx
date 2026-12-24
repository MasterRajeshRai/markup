import React from 'react';
import Link from 'next/link';
import { Home, BookOpen, Phone } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[65vh] flex items-center justify-center py-24 px-4 sm:px-6 bg-[#F6F8FC] dark:bg-[#0d0e11]">
      <div className="max-w-lg w-full text-center space-y-6">
        <div className="h-16 w-20 rounded-2xl bg-[#E8EFF7] dark:bg-white/[0.08] border border-[#00296b]/15 dark:border-white/15 flex items-center justify-center mx-auto text-[#00296b] dark:text-blue-200 font-mono font-bold text-2xl">
          404
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-[#00296b] dark:text-white">
            Requested Page Not Found
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            The page or statutory resource you requested does not exist or may have been moved.
          </p>
        </div>

        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#00296b] hover:bg-[#003f88] dark:bg-white dark:hover:bg-slate-100 text-white dark:text-[#00296b] transition-all flex items-center gap-2 shadow-sm"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Return to Homepage</span>
          </Link>
          <Link
            href="/services"
            className="px-5 py-2.5 rounded-xl border border-[#00296b]/15 dark:border-white/15 hover:border-[#003f88] dark:hover:border-white/30 bg-white dark:bg-[#15171c] text-xs font-semibold text-[#00296b] dark:text-slate-200 transition-colors flex items-center gap-2"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200" />
            <span>Practice Areas</span>
          </Link>
          <Link
            href="/contact"
            className="px-5 py-2.5 rounded-xl border border-[#00296b]/15 dark:border-white/15 hover:border-[#003f88] dark:hover:border-white/30 bg-white dark:bg-[#15171c] text-xs font-semibold text-[#00296b] dark:text-slate-200 transition-colors flex items-center gap-2"
          >
            <Phone className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200" />
            <span>Contact Us</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
