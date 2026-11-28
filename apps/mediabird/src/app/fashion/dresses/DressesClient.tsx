'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  SlidersHorizontal,
  X,
  Sparkles,
  ShoppingBag,
  Filter,
  ArrowUpDown,
} from 'lucide-react';
import { FashionProduct, FashionCategory } from '@/lib/fashion/types';
import { FashionDressCard } from '@/components/fashion/FashionDressCard';

interface DressesClientProps {
  initialProducts: FashionProduct[];
  categories: FashionCategory[];
  initialCategory?: string;
}

export function DressesClient({
  initialProducts,
  categories,
  initialCategory,
}: DressesClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('all');
  const [priceTier, setPriceTier] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Extract unique colors
  const availableColors = useMemo(() => {
    const set = new Set<string>();
    initialProducts.forEach((p) => {
      if (p.color) set.add(p.color.trim());
    });
    return Array.from(set);
  }, [initialProducts]);

  // Filtered and sorted products
  const filteredProducts = useMemo(() => {
    return initialProducts
      .filter((p) => {
        // Category filter
        if (selectedCategory !== 'all') {
          const matchCat =
            p.categorySlug === selectedCategory ||
            categories.find((c) => c.slug === selectedCategory)?.name === p.category;
          if (!matchCat) return false;
        }

        // Color filter
        if (selectedColor !== 'all') {
          if (p.color?.toLowerCase() !== selectedColor.toLowerCase()) return false;
        }

        // Price filter
        if (priceTier !== 'all' && p.currentPrice) {
          if (priceTier === 'under-1500' && p.currentPrice >= 1500) return false;
          if (priceTier === '1500-3000' && (p.currentPrice < 1500 || p.currentPrice > 3000)) return false;
          if (priceTier === '3000-5000' && (p.currentPrice < 3000 || p.currentPrice > 5000)) return false;
          if (priceTier === 'over-5000' && p.currentPrice <= 5000) return false;
        }

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = p.title.toLowerCase().includes(q);
          const matchBrand = p.brand?.toLowerCase().includes(q);
          const matchCategory = p.category?.toLowerCase().includes(q);
          const matchTags = p.tags?.some((t) => t.toLowerCase().includes(q));
          if (!matchTitle && !matchBrand && !matchCategory && !matchTags) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') {
          return (a.currentPrice || 0) - (b.currentPrice || 0);
        }
        if (sortBy === 'price-high') {
          return (b.currentPrice || 0) - (a.currentPrice || 0);
        }
        if (sortBy === 'rating') {
          return (b.rating || 0) - (a.rating || 0);
        }
        // Default: featured / popularity
        return (b.tryOnCount || 0) - (a.tryOnCount || 0);
      });
  }, [initialProducts, selectedCategory, selectedColor, priceTier, searchQuery, sortBy, categories]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedColor('all');
    setPriceTier('all');
    setSearchQuery('');
    setSortBy('featured');
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedColor !== 'all' ||
    priceTier !== 'all' ||
    searchQuery.trim() !== '';

  return (
    <div className="space-y-8">
      {/* Search and Quick Filters Header */}
      <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dresses by brand, style, silhouette, occasion..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/80 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1.5 px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/80 text-xs font-sans">
              <ArrowUpDown className="w-3.5 h-3.5 text-stone-400" />
              <span className="text-stone-500">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent font-semibold text-stone-800 dark:text-stone-200 focus:outline-none cursor-pointer"
              >
                <option value="featured">Most Popular &amp; Try-Ons</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>

            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="md:hidden flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-xs font-bold"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {/* Filter Pills / Dropdowns */}
        <div className={`grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-stone-100 dark:border-stone-800 ${mobileFilterOpen ? 'block' : 'hidden md:grid'}`}>
          {/* Category Selector */}
          <div>
            <label className="block text-[11px] font-sans uppercase font-bold text-stone-500 mb-1">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-rose-500"
            >
              <option value="all">All Categories ({initialProducts.length})</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name} ({c.productCount})
                </option>
              ))}
            </select>
          </div>

          {/* Price Tier */}
          <div>
            <label className="block text-[11px] font-sans uppercase font-bold text-stone-500 mb-1">
              Price Range
            </label>
            <select
              value={priceTier}
              onChange={(e) => setPriceTier(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-rose-500"
            >
              <option value="all">Any Price</option>
              <option value="under-1500">Under ₹1,500</option>
              <option value="1500-3000">₹1,500 – ₹3,000</option>
              <option value="3000-5000">₹3,000 – ₹5,000</option>
              <option value="over-5000">Above ₹5,000</option>
            </select>
          </div>

          {/* Color Selector */}
          <div>
            <label className="block text-[11px] font-sans uppercase font-bold text-stone-500 mb-1">
              Colour
            </label>
            <select
              value={selectedColor}
              onChange={(e) => setSelectedColor(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-rose-500"
            >
              <option value="all">All Colours</option>
              {availableColors.map((color) => (
                <option key={color} value={color}>
                  {color}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filters Summary */}
        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-2 border-t border-stone-100 dark:border-stone-800 text-xs font-sans">
            <span className="text-stone-500">
              Showing <strong>{filteredProducts.length}</strong> of {initialProducts.length} dresses
            </span>
            <button
              onClick={resetFilters}
              className="text-rose-600 dark:text-rose-400 hover:underline font-bold flex items-center space-x-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear All Filters</span>
            </button>
          </div>
        )}
      </div>

      {/* Dress Results Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <FashionDressCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="p-16 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-xl font-bold text-stone-800 dark:text-stone-200">
            No dresses match your selected filters
          </h3>
          <p className="font-sans text-xs text-stone-500 max-w-md mx-auto">
            Try adjusting your search keywords, clearing price restrictions, or selecting a broader
            fashion category.
          </p>
          <button
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-sans font-bold hover:opacity-90"
          >
            Reset All Filters
          </button>
        </div>
      )}
    </div>
  );
}
