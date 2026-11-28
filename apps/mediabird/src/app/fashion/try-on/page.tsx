import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Sparkles, ShieldCheck, Lock, Trash2, ArrowLeft } from 'lucide-react';
import { fashionStore } from '@/lib/fashion';
import { VirtualTryOnStudio } from '@/components/fashion/VirtualTryOnStudio';

export const metadata: Metadata = {
  title: 'AI Virtual Try-On Studio | Media Bird Fashion',
  description:
    'Experience photo-realistic virtual try-on using AI. Upload your photo and see how any designer dress from Amazon fits your proportions.',
};

interface TryOnPageProps {
  searchParams: Promise<{
    dress?: string;
  }>;
}

export default async function TryOnStudioPage({ searchParams }: TryOnPageProps) {
  const resolved = await searchParams;
  const initialDress = resolved.dress
    ? fashionStore.getProductByIdOrSlug(resolved.dress)
    : null;

  const catalogRes = await fashionStore.getProducts({ isPublished: true, limit: 100 });
  const safeCatalog = Array.isArray(catalogRes) ? [...catalogRes] : ((catalogRes as any)?.data || []);

  return (
    <div className="py-8 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Top Header & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-stone-800">
        <div>
          <div className="flex items-center space-x-2 text-xs font-sans text-stone-500 mb-1">
            <Link href="/fashion" className="hover:text-stone-900 dark:hover:text-white flex items-center space-x-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Fashion Gallery</span>
            </Link>
            <span>/</span>
            <span className="text-stone-900 dark:text-white font-semibold">Virtual Try-On Studio</span>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white flex items-center space-x-2.5">
            <Sparkles className="w-6 h-6 text-rose-500" />
            <span>AI Virtual Try-On Studio</span>
          </h1>
        </div>

        {/* Reassurance Pill */}
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-sans font-bold">
          <ShieldCheck className="w-4 h-4" />
          <span>Zero Persistent Photo Storage • EXIF Stripped</span>
        </div>
      </div>

      {/* Main Studio Interface */}
      <VirtualTryOnStudio
        initialDress={initialDress}
        catalogDresses={safeCatalog}
      />

      {/* Privacy and Trust Guarantees */}
      <div className="mt-12 p-6 rounded-2xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs font-sans text-stone-600 dark:text-stone-400">
        <div className="flex items-start space-x-3">
          <Lock className="w-5 h-5 text-stone-700 dark:text-stone-300 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-stone-900 dark:text-white text-sm mb-1">
              Strict User Confidentiality
            </h4>
            <p className="leading-relaxed">
              Your photographs are processed exclusively for your session. They are never published,
              shared with third parties, or used for AI model training.
            </p>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-stone-900 dark:text-white text-sm mb-1">
              Automated EXIF Scrubbing
            </h4>
            <p className="leading-relaxed">
              GPS coordinates, device serial numbers, and camera timestamps are stripped from your upload
              before neural processing begins.
            </p>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <Trash2 className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-stone-900 dark:text-white text-sm mb-1">
              Instant Session Purging
            </h4>
            <p className="leading-relaxed">
              Temporary working buffers are automatically purged upon session completion or after 24 hours.
              Only looks you explicitly save are preserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
