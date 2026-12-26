'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  Plus,
  Search,
  ExternalLink,
  Trash2,
  Edit2,
  CheckCircle2,
  ArrowLeft,
  X,
  Star,
} from 'lucide-react';
import { AmazonAffiliateProduct } from '@/lib/affiliate/types';
import { extractAsinFromUrl, MARKETPLACE_LIST } from '@/lib/affiliate/geo';

interface ProductFormState {
  id?: string;
  asin: string;
  title: string;
  brand: string;
  category: string;
  price: string;
  originalPrice: string;
  rating: string;
  imageUrl: string;
  affiliateUrl: string;
  primaryRegion: string;
  targetRegionMode: string; // 'GLOBAL' or specific code like 'IN', 'US', 'UK', 'AE'
  regionalUsUrl: string;
  regionalUkUrl: string;
  regionalInUrl: string;
  isActive: boolean;
  isPrime: boolean;
  isDealOfTheDay: boolean;
}

const EMPTY_FORM: ProductFormState = {
  asin: '',
  title: '',
  brand: '',
  category: 'tech-gadgets',
  price: '',
  originalPrice: '',
  rating: '4.6',
  imageUrl: '',
  affiliateUrl: '',
  primaryRegion: 'IN',
  targetRegionMode: 'GLOBAL',
  regionalUsUrl: '',
  regionalUkUrl: '',
  regionalInUrl: '',
  isActive: true,
  isPrime: true,
  isDealOfTheDay: false,
};

export default function AffiliateProductsPage() {
  const [products, setProducts] = useState<AmazonAffiliateProduct[]>([]);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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

  const openAddModal = () => {
    setForm(EMPTY_FORM);
    setIsEditing(false);
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  const openEditModal = (prod: AmazonAffiliateProduct) => {
    setForm({
      id: prod.id,
      asin: prod.asin,
      title: prod.title,
      brand: prod.brand || '',
      category: prod.category || 'tech-gadgets',
      price: String(prod.price ?? ''),
      originalPrice: String(prod.originalPrice ?? ''),
      rating: String(prod.rating ?? 4.5),
      imageUrl: prod.imageUrl || '',
      affiliateUrl: prod.affiliateUrl || '',
      primaryRegion: prod.primaryRegion || 'IN',
      targetRegionMode:
        prod.targetRegions && prod.targetRegions.length === 1 ? prod.targetRegions[0] : 'GLOBAL',
      regionalUsUrl: prod.regionalLinks?.US?.url || prod.regionalLinks?.US?.asin || '',
      regionalUkUrl: prod.regionalLinks?.UK?.url || prod.regionalLinks?.UK?.asin || '',
      regionalInUrl: prod.regionalLinks?.IN?.url || prod.regionalLinks?.IN?.asin || '',
      isActive: prod.isActive !== false,
      isPrime: prod.isPrime ?? true,
      isDealOfTheDay: Boolean(prod.isDealOfTheDay),
    });
    setIsEditing(true);
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.asin.trim() || !form.title.trim() || !form.price) {
      setErrorMessage('Please fill in ASIN, Title, and Price.');
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);
    try {
      const priceNum = Number(form.price) || 0;
      const mrpNum = Number(form.originalPrice) || priceNum;
      const ratingNum = Math.min(5, Math.max(0, Number(form.rating) || 4.5));

      const buildRegionalEntry = (val: string) => {
        const t = val.trim();
        if (!t) return undefined;
        return /^https?:\/\//i.test(t) ? { url: t } : { asin: t.toUpperCase() };
      };
      const regionalLinks: Record<string, { asin?: string; url?: string }> = {};
      const inEntry = buildRegionalEntry(form.regionalInUrl);
      const usEntry = buildRegionalEntry(form.regionalUsUrl);
      const ukEntry = buildRegionalEntry(form.regionalUkUrl);
      if (inEntry) regionalLinks.IN = inEntry;
      if (usEntry) regionalLinks.US = usEntry;
      if (ukEntry) regionalLinks.UK = ukEntry;

      const payload: Partial<AmazonAffiliateProduct> = {
        ...(form.id ? { id: form.id } : {}),
        asin: (form.asin.trim() || extractAsinFromUrl(form.affiliateUrl) || '').toUpperCase(),
        title: form.title.trim(),
        brand: form.brand.trim() || 'Featured Brand',
        category: form.category,
        price: priceNum,
        originalPrice: mrpNum,
        rating: ratingNum,
        imageUrl: form.imageUrl.trim() || undefined,
        affiliateUrl: form.affiliateUrl.trim() || undefined,
        primaryRegion: form.primaryRegion || 'IN',
        targetRegions: [form.targetRegionMode || 'GLOBAL'],
        regionalLinks: Object.keys(regionalLinks).length > 0 ? regionalLinks : undefined,
        isActive: form.isActive,
        isPrime: form.isPrime,
        isDealOfTheDay: form.isDealOfTheDay,
      };

      const res = await fetch('/api/v1/affiliate/products', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (res.ok) {
        setStatusMessage(
          isEditing
            ? `Updated product "${form.title.trim()}" (${form.asin.trim().toUpperCase()}).`
            : `Product ${form.asin.trim().toUpperCase()} added successfully!`
        );
        setIsModalOpen(false);
        setForm(EMPTY_FORM);
        loadProducts();
      } else {
        setErrorMessage(json.error || 'Failed to save product');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error saving product');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (prod: AmazonAffiliateProduct) => {
    try {
      const nextActive = prod.isActive === false;
      const res = await fetch('/api/v1/affiliate/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: prod.id, isActive: nextActive }),
      });
      if (res.ok) {
        setStatusMessage(`"${prod.title}" marked as ${nextActive ? 'Active' : 'Paused'}.`);
        loadProducts();
      }
    } catch {
      // ignore
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to remove "${title}" from the affiliate catalogue?`)) return;
    try {
      const res = await fetch(`/api/v1/affiliate/products?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (res.ok) {
        setStatusMessage(`Product "${title}" removed.`);
        loadProducts();
      } else {
        alert(json.error || 'Delete failed');
      }
    } catch {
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
    <div className="w-full space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-stone-800">
        <div>
          <div className="flex items-center space-x-2 text-xs text-stone-500 mb-1">
            <Link
              href="/admin/affiliate"
              className="hover:text-stone-900 dark:hover:text-white flex items-center gap-1"
            >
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
            onClick={openAddModal}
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
          <button onClick={() => setStatusMessage(null)} className="text-stone-400 hover:text-stone-600">
            ✕
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl">
        <div className="relative w-full sm:w-96">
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
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 p-12 text-center">
          <ShoppingBag className="w-10 h-10 text-stone-300 dark:text-stone-700 mx-auto mb-3" />
          <p className="text-sm font-semibold text-stone-700 dark:text-stone-300">No products match your filter</p>
          <p className="text-xs text-stone-400 mt-1">Try adjusting your search or add a new Amazon ASIN product.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((prod) => (
            <div
              key={prod.id}
              className={`rounded-2xl bg-white dark:bg-stone-900 border p-4 flex flex-col justify-between shadow-2xs hover:border-emerald-500/40 transition-all ${
                prod.isActive === false
                  ? 'border-stone-200/60 dark:border-stone-800 opacity-70'
                  : 'border-stone-200/80 dark:border-stone-800'
              }`}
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
                  {prod.discountPercent ? (
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-extrabold">
                      {prod.discountPercent}% OFF
                    </span>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => handleToggleActive(prod)}
                    className={`absolute bottom-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                      prod.isActive !== false
                        ? 'bg-emerald-600 text-white'
                        : 'bg-stone-700 text-stone-200'
                    }`}
                  >
                    {prod.isActive !== false ? 'Active' : 'Paused'}
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-stone-400 mb-1">
                  <span className="font-semibold uppercase tracking-wider">{prod.brand}</span>
                  <span>{prod.categoryLabel}</span>
                </div>

                <h4 className="font-bold text-sm text-stone-900 dark:text-white line-clamp-2 leading-snug mb-2">
                  {prod.title}
                </h4>

                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-base font-extrabold text-stone-900 dark:text-white">
                      {prod.formattedPrice}
                    </span>
                    {prod.formattedOriginalPrice && (
                      <span className="text-xs text-stone-400 line-through">
                        {prod.formattedOriginalPrice}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-amber-500">
                    <Star className="w-3 h-3 fill-amber-500" />
                    {prod.rating}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-2">
                <a
                  href={prod.affiliateUrl}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 font-bold text-xs border border-amber-500/20"
                >
                  <span>Amazon</span>
                  <ExternalLink className="w-3 h-3" />
                </a>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(prod)}
                    className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors"
                    title="Edit product"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(prod.id, prod.title)}
                    className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-stone-400 hover:text-rose-500 transition-colors"
                    title="Remove product"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-stone-900 rounded-2xl max-w-xl w-full p-6 border border-stone-200 dark:border-stone-800 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
              <h3 className="font-bold text-base text-stone-900 dark:text-white flex items-center gap-2">
                {isEditing ? (
                  <Edit2 className="w-5 h-5 text-amber-500" />
                ) : (
                  <Plus className="w-5 h-5 text-emerald-500" />
                )}
                <span>{isEditing ? 'Edit Affiliate Product' : 'Add Amazon Product to Catalogue'}</span>
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-stone-400 hover:text-stone-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-medium">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                    Amazon ASIN *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. B0D9W8M7K1"
                    value={form.asin}
                    onChange={(e) => setForm({ ...form, asin: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                    Brand
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Sony, Apple, Nike"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Google Pixel 9 Pro 5G (Hazel, 128GB)"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                    Sale Price *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="any"
                    placeholder="109999"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                    MRP / Original
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    placeholder="129999"
                    value={form.originalPrice}
                    onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                    Rating (0-5)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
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
                  Product Image URL
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                  Custom Affiliate URL (Optional — auto-extracts ASIN &amp; builds localized link)
                </label>
                <input
                  type="url"
                  placeholder="https://www.amazon.in/dp/... or https://amzn.to/..."
                  value={form.affiliateUrl}
                  onChange={(e) => {
                    const url = e.target.value;
                    const extracted = extractAsinFromUrl(url);
                    setForm((prev) => ({
                      ...prev,
                      affiliateUrl: url,
                      asin: prev.asin || extracted || '',
                    }));
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                    Primary Storefront
                  </label>
                  <select
                    value={form.primaryRegion}
                    onChange={(e) => setForm({ ...form, primaryRegion: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
                  >
                    {MARKETPLACE_LIST.map((m) => (
                      <option key={m.code} value={m.code}>
                        {m.flag} {m.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                    Region Visibility
                  </label>
                  <select
                    value={form.targetRegionMode}
                    onChange={(e) => setForm({ ...form, targetRegionMode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white"
                  >
                    <option value="GLOBAL">🌍 Global (All Regions)</option>
                    {MARKETPLACE_LIST.map((m) => (
                      <option key={m.code} value={m.code}>
                        {m.flag} Only {m.shortLabel}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200/70 dark:border-stone-800 space-y-2">
                <p className="font-bold text-[11px] text-stone-700 dark:text-stone-300">
                  Regional ASIN or URL Overrides (Optional)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="🇮🇳 IN ASIN or URL"
                    value={form.regionalInUrl}
                    onChange={(e) => setForm({ ...form, regionalInUrl: e.target.value })}
                    className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-[11px] font-mono text-stone-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="🇺🇸 US ASIN or URL"
                    value={form.regionalUsUrl}
                    onChange={(e) => setForm({ ...form, regionalUsUrl: e.target.value })}
                    className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-[11px] font-mono text-stone-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="🇬🇧 UK ASIN or URL"
                    value={form.regionalUkUrl}
                    onChange={(e) => setForm({ ...form, regionalUkUrl: e.target.value })}
                    className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-[11px] font-mono text-stone-900 dark:text-white"
                  />
                </div>
                <p className="text-[10px] text-stone-400">
                  Visitors in other countries automatically get a working search link on their local Amazon store (never a 404).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-stone-700 dark:text-stone-300">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="w-4 h-4 rounded text-emerald-600"
                  />
                  <span>Active in Widgets</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-stone-700 dark:text-stone-300">
                  <input
                    type="checkbox"
                    checked={form.isPrime}
                    onChange={(e) => setForm({ ...form, isPrime: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600"
                  />
                  <span>Prime Eligible</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-stone-700 dark:text-stone-300">
                  <input
                    type="checkbox"
                    checked={form.isDealOfTheDay}
                    onChange={(e) => setForm({ ...form, isDealOfTheDay: e.target.checked })}
                    className="w-4 h-4 rounded text-amber-500"
                  />
                  <span>Deal of the Day</span>
                </label>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-stone-200 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Add to Catalogue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
