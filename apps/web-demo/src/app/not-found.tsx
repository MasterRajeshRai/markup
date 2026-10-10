import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Home, BookOpen, Phone } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="py-24 px-4 sm:px-6 max-w-xl mx-auto text-center space-y-6">
      <div className="h-16 w-16 rounded-2xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center mx-auto text-amber-400 font-mono font-black text-2xl">
        404
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          Requested Page Not Found
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          The page or statutory resource you requested does not exist or may have been moved.
        </p>
      </div>

      <div className="pt-4 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 transition-all flex items-center gap-2"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Return to Homepage</span>
        </Link>
        <Link
          href="/services"
          className="px-5 py-2.5 rounded-xl border border-slate-700 hover:border-slate-500 text-xs font-semibold text-slate-200 transition-colors flex items-center gap-2"
        >
          <BookOpen className="h-3.5 w-3.5 text-amber-400" />
          <span>Practice Areas</span>
        </Link>
        <Link
          href="/contact"
          className="px-5 py-2.5 rounded-xl border border-slate-700 hover:border-slate-500 text-xs font-semibold text-slate-200 transition-colors flex items-center gap-2"
        >
          <Phone className="h-3.5 w-3.5 text-amber-400" />
          <span>Contact Us</span>
        </Link>
      </div>
    </div>
  );
}
