'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Heart,
  Sparkles,
  ShoppingBag,
  Trash2,
  Share2,
  ExternalLink,
  ArrowRight,
  Camera,
  Check,
} from 'lucide-react';
import { SavedLook, FashionProduct } from '@/lib/fashion/types';

interface SavedLooksClientProps {
  initialLooks: SavedLook[];
  sampleProducts: FashionProduct[];
}

export function SavedLooksClient({ initialLooks, sampleProducts }: SavedLooksClientProps) {
  const [looks, setLooks] = useState<SavedLook[]>(initialLooks);
  const [activeTab, setActiveTab] = useState<'looks' | 'favorites'>('looks');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Sync from localStorage if user saved looks client-side
  useEffect(() => {
    try {
      const local = localStorage.getItem('mb_fashion_saved_looks');
      if (local) {
        const parsed: SavedLook[] = JSON.parse(local);
        if (parsed.length > 0) {
          // Merge with initial looks
          const ids = new Set(initialLooks.map((l) => l.id));
          const additions = parsed.filter((l) => !ids.has(l.id));
          setLooks([...additions, ...initialLooks]);
        }
      }
    } catch (e) {
      // Ignore
    }
  }, [initialLooks]);

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/v1/fashion/saved-looks/${id}`, { method: 'DELETE' });
    } catch (e) {
      // Non-blocking
    }

    setLooks((prev) => prev.filter((l) => l.id !== id));
    try {
      const local = localStorage.getItem('mb_fashion_saved_looks');
      if (local) {
        const parsed: SavedLook[] = JSON.parse(local);
        const updated = parsed.filter((l) => l.id !== id);
        localStorage.setItem('mb_fashion_saved_looks', JSON.stringify(updated));
      }
    } catch (e) {}
  };

  const handleShare = (look: SavedLook) => {
    if (typeof window !== 'undefined') {
      const shareUrl = `${window.location.origin}/fashion/try-on?dress=${look.productId}`;
      navigator.clipboard.writeText(shareUrl);
      setCopiedId(look.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  return (
    <div className="space-y-8">
      {/* Tab navigation */}
      <div className="flex items-center space-x-2 border-b border-stone-200 dark:border-stone-800 pb-3">
        <button
          onClick={() => setActiveTab('looks')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-sans font-bold transition-all ${
            activeTab === 'looks'
              ? 'bg-rose-600 text-white shadow-xs'
              : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>My AI Try-On Looks ({looks.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('favorites')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-sans font-bold transition-all ${
            activeTab === 'favorites'
              ? 'bg-rose-600 text-white shadow-xs'
              : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
          }`}
        >
          <Heart className="w-3.5 h-3.5" />
          <span>Saved Wishlist ({sampleProducts.slice(0, 3).length})</span>
        </button>
      </div>

      {activeTab === 'looks' && (
        <>
          {looks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {looks.map((look) => (
                <div
                  key={look.id}
                  className="rounded-2xl overflow-hidden bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm hover:shadow-md transition-all flex flex-col"
                >
                  {/* Result image */}
                  <div className="relative aspect-[3/4] bg-stone-100 dark:bg-stone-950">
                    <Image
                      src={look.resultImageUrl || look.product?.primaryImageUrl || 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800'}
                      alt={look.title || 'Saved AI Look'}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />

                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-md bg-stone-900/80 backdrop-blur-md text-amber-300 text-[10px] font-sans font-bold flex items-center space-x-1">
                        <Sparkles className="w-3 h-3" />
                        <span>AI Fitted</span>
                      </span>
                    </div>

                    <div className="absolute top-3 right-3 flex items-center space-x-1.5">
                      <button
                        onClick={() => handleShare(look)}
                        className="p-2 rounded-full bg-stone-900/80 backdrop-blur-md text-white hover:text-amber-300 transition-colors"
                        title="Copy share link"
                      >
                        {copiedId === look.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        onClick={() => handleDelete(look.id)}
                        className="p-2 rounded-full bg-stone-900/80 backdrop-blur-md text-white hover:text-rose-400 transition-colors"
                        title="Remove look"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <span className="text-[10px] font-sans uppercase font-bold text-stone-400">
                        {new Date(look.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                      <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-white mt-0.5">
                        {look.title || 'Custom AI Fitting'}
                      </h3>
                      {look.notes && (
                        <p className="font-sans text-xs text-stone-500 mt-1 line-clamp-2">
                          {look.notes}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2 pt-2 border-t border-stone-100 dark:border-stone-800">
                      <Link
                        href={`/fashion/try-on?dress=${look.productId}`}
                        className="w-full py-2.5 px-4 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 font-sans text-xs font-bold transition-colors flex items-center justify-center space-x-2 text-center"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                        <span>Re-Try in Studio</span>
                      </Link>

                      <Link
                        href={`/fashion/dresses/${look.productId}`}
                        className="w-full py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-sans text-xs font-bold transition-colors flex items-center justify-center space-x-2 text-center"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>View &amp; Buy on Amazon</span>
                        <ExternalLink className="w-3 h-3 text-stone-700" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-16 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center space-y-4 max-w-xl mx-auto">
              <div className="w-16 h-16 mx-auto rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center">
                <Camera className="w-7 h-7" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-stone-900 dark:text-white">
                No Saved Looks Yet
              </h3>
              <p className="font-sans text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                Take a photograph or upload an image in the AI Virtual Try-On Studio. Once you generate
                a fitting you love, save it to access it anytime or share with friends.
              </p>
              <Link
                href="/fashion/try-on"
                className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 text-white font-sans text-xs font-bold shadow-md hover:opacity-95 transition-opacity"
              >
                <Sparkles className="w-4 h-4" />
                <span>Launch Try-On Studio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </>
      )}

      {activeTab === 'favorites' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {sampleProducts.slice(0, 3).map((product) => (
            <div
              key={product.id}
              className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex items-center space-x-4"
            >
              <div className="relative w-16 aspect-[3/4] rounded-lg overflow-hidden bg-stone-100 shrink-0">
                {product.primaryImageUrl && (
                  <Image src={product.primaryImageUrl} alt={product.title} fill sizes="64px" className="object-cover" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-sans uppercase font-bold text-rose-600">{product.brand}</span>
                <h4 className="font-serif text-sm font-bold text-stone-900 dark:text-white truncate">
                  {product.title}
                </h4>
                <span className="text-xs font-sans font-bold text-stone-800 dark:text-stone-200 mt-1 block">
                  ₹{product.currentPrice?.toLocaleString('en-IN') || 'Check Price'}
                </span>
                <div className="flex items-center space-x-2 mt-2">
                  <Link
                    href={`/fashion/try-on?dress=${product.id}`}
                    className="text-[11px] font-sans font-bold text-rose-600 hover:underline flex items-center space-x-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Try On</span>
                  </Link>
                  <span>•</span>
                  <Link
                    href={`/fashion/dresses/${product.slug || product.id}`}
                    className="text-[11px] font-sans font-bold text-stone-500 hover:underline"
                  >
                    Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
