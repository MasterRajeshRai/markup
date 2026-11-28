'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  Plus,
  Search,
  Filter,
  RefreshCw,
  ExternalLink,
  Trash2,
  Edit2,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
  X,
} from 'lucide-react';
import { AmazonAffiliateProduct } from '@/lib/affiliate/types';

export default function AffiliateProductsPage() {
  const [products, setProducts] = useState<AmazonAffiliateProduct[]>([]);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newAsin, setNewAsin] = useState('');
  const [newCategory, setNewCategory] = useState('tech-gadgets');
  const [newTitle, setNewTitle] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newDiscount, setNewDiscount] = useState('');
  const [newImage, setNewImage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadProducts = () => {
    fetch('/api/v1/affiliate/products')
      .then((res) => res.json())
      .then((json) => {
        if (json.data) setProducts(json.data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAsin || !newTitle || !newPrice) {
      alert('Please fill in ASIN, Title, and Price.');
      return;
    }

    setIsSaving(true);
    try {
      const priceNum = parseInt(newPrice.replace(/[^0-9]/g, ''), 10) || 999;
      const discountNum = parseInt(newDiscount, 10) || 0;
      const originalPrice = discountNum > 0 ? Math.round(priceNum / (1 - discountNum / 100)) : undefined;

      const payload: Partial<AmazonAffiliateProduct> = {
        asin: newAsin.trim().toUpperCase(),
        title: newTitle.trim(),
        category: newCategory,
        categoryLabel:
          newCategory === 'tech-gadgets'
            ? 'Tech & AI'
            : newCategory === 'fashion-style'
            ? 'Fashion & Style'
            : 'Lifestyle & Audio',
        price: priceNum,
        originalPrice,
        currency: '₹',
        formattedPrice: `₹${priceNum.toLocaleString('en-IN')}`,
        formattedOriginalPrice: originalPrice ? `₹${originalPrice.toLocaleString('en-IN')}` : undefined,
        discountPercent: discountNum > 0 ? discountNum : undefined,
        imageUrl:
          newImage.trim() ||
          'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80',
        rating: 4.8,
        reviewsCount: 120,
        isPrime: true,
      };

      const res = await fetch('/api/v1/affiliate/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setStatusMessage(`Product ${newAsin.toUpperCase()} added successfully!`);
        setIsAddModalOpen(false);
        setNewAsin('');
        setNewTitle('');
        setNewPrice('');
        setNewDiscount('');
        setNewImage('');
        loadProducts();
      } else {
        const json = await res.json();
        alert(json.error || 'Failed to save product');
      }
    } catch (err: any) {
      alert(err.message || 'Error saving product');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to remove "${title}" from the affiliate catalogue?`)) return;
    try {
      const res = await fetch(`/api/v1/affiliate/products?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setStatusMessage(`Product removed.`);
        loadProducts();
      }
    } catch (err: any) {
      alert('Delete failed');
    }
  };

  const filtered = products.filter((p) => {
    const matchesCategory = filterCategory === 'all' || p.category === filterCategory;
    const matchesSearch =
      !searchQuery ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.asin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-stone-800">
        <div>
          <div className="flex items-center space-x-2 text-xs text-stone-500 mb-1">
            <Link href="/admin/affiliate" className="hover:text-stone-900 dark:hover:text-white flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Affiliate Overview</span>
            </Link>
            <span>/</span>
            <span className="text-stone-900 dark:text-white font-medium">Products Catalogue</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-emerald-500" />
            <span>Amazon Affiliate Products ({products.length})</span>
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs cursor-pointer transition-transform active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add Amazon ASIN / Product</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-xs font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>{statusMessage}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-stone-400 hover:text-stone-600">✕</button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by title, brand, or ASIN..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-stone-500 font-semibold shrink-0">Category:</span>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="text-xs py-1.5 px-3 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
          >
            <option value="all">All Categories ({products.length})</option>
            <option value="tech-gadgets">Tech & AI</option>
            <option value="fashion-style">Fashion & Couture</option>
            <option value="home-audio">Audio & Lifestyle</option>
            <option value="lifestyle-wellness">Wellness</option>
          </select>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((prod) => (
          <div
            key={prod.id}
            className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 p-4 flex flex-col justify-between shadow-2xs hover:border-emerald-500/40 transition-all"
          >
            <div>
              <div className="relative aspect-video rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-800 mb-3 border border-stone-200/60 dark:border-stone-800">
                <img src={prod.imageUrl} alt={prod.title} className="w-full h-full object-cover" />
                <div className="absolute top-2 left-2 flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-black/75 text-white text-[10px] font-mono font-bold">
                    {prod.asin}
                  </span>
                  {prod.isDealOfTheDay && (
                    <span className="px-2 py-0.5 rounded bg-amber-500 text-stone-950 text-[10px] font-bold">
                      Deal of Day
                    </span>
                  )}
                </div>
                {prod.discountPercent && (
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-extrabold">
                    {prod.discountPercent}% OFF
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between text-[11px] text-stone-400 mb-1">
                <span className="font-semibold uppercase tracking-wider">{prod.brand}</span>
                <span>{prod.categoryLabel}</span>
              </div>

              <h4 className="font-bold text-sm text-stone-900 dark:text-white line-clamp-2 leading-snug mb-2">
                {prod.title}
              </h4>

              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-base font-extrabold text-stone-900 dark:text-white">
                  {prod.formattedPrice}
                </span>
                {prod.formattedOriginalPrice && (
                  <span className="text-xs text-stone-400 line-through">
                    {prod.formattedOriginalPrice}
                  </span>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-2">
              <a
                href={prod.affiliateUrl}
                target="_blank"
                rel="sponsored noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 font-bold text-xs border border-amber-500/20"
              >
                <span>View on Amazon</span>
                <ExternalLink className="w-3 h-3" />
              </a>

              <button
                onClick={() => handleDelete(prod.id, prod.title)}
                className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-stone-400 hover:text-rose-500 transition-colors"
                title="Remove product"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Product Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-stone-900 rounded-2xl max-w-lg w-full p-6 border border-stone-200 dark:border-stone-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
              <h3 className="font-bold text-base text-stone-900 dark:text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-emerald-500" />
                <span>Add Amazon Product to Catalogue</span>
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-stone-400 hover:text-stone-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                  Amazon ASIN (10 Characters) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. B0D9W8M7K1"
                  value={newAsin}
                  onChange={(e) => setNewAsin(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Google Pixel 9 Pro 5G (Hazel, 128GB)"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                    Current Price (INR) *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="109999"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                    Discount % (Optional)
                  </label>
                  <input
                    type="number"
                    placeholder="15"
                    value={newDiscount}
                    onChange={(e) => setNewDiscount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
                >
                  <option value="tech-gadgets">Tech & AI</option>
                  <option value="fashion-style">Fashion & Style</option>
                  <option value="home-audio">Audio & Lifestyle</option>
                  <option value="lifestyle-wellness">Wellness</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                  Product Image URL (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newImage}
                  onChange={(e) => setNewImage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-stone-200 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-50"
                >
                  {isSaving ? 'Adding...' : 'Add to Catalogue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
