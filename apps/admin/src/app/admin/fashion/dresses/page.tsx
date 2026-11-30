'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Shirt,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  ExternalLink,
  RefreshCw,
  Sparkles,
  Plus,
  Trash2,
  Check,
  Eye,
  MoreVertical,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

export default function AllDressesAdminPage() {
  const [dresses, setDresses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // New dress modal
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [newForm, setNewForm] = useState({
    title: '',
    asin: '',
    brand: '',
    price: 2999,
    categorySlug: 'womens-dresses',
    colour: 'Emerald Green',
    sizes: 'XS, S, M, L, XL',
    primaryImageUrl: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=1000&auto=format&fit=crop&q=85',
  });

  const fetchDresses = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set('q', search);
      if (categoryFilter) params.set('category', categoryFilter);
      params.set('limit', '100');

      const [dressRes, catRes] = await Promise.all([
        fetch(`/api/v1/admin/fashion/products?${params.toString()}`, { cache: 'no-store' }),
        fetch('/api/v1/fashion/categories', { cache: 'no-store' }),
      ]);

      if (dressRes.ok) {
        const json = await dressRes.json();
        setDresses(json.data || []);
      }
      if (catRes.ok) {
        const json = await catRes.json();
        setCategories(json.data || []);
      }
    } catch (err) {
      console.error('Error fetching dresses:', err);
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter]);

  useEffect(() => {
    fetchDresses();
  }, [fetchDresses]);

  const togglePublish = async (id: string, current: boolean) => {
    try {
      const res = await fetch(`/api/v1/admin/fashion/products/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !current }),
      });
      if (res.ok) {
        setDresses((prev) =>
          prev.map((d) => (d.id === id ? { ...d, isPublished: !current } : d))
        );
        setActionSuccess(`Dress ${current ? 'unpublished' : 'published'} successfully.`);
        setTimeout(() => setActionSuccess(null), 3000);
      }
    } catch (err) {
      console.error('Error toggling publish:', err);
    }
  };

  const toggleFeature = async (id: string, current: boolean) => {
    try {
      const res = await fetch(`/api/v1/admin/fashion/products/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFeatured: !current }),
      });
      if (res.ok) {
        setDresses((prev) =>
          prev.map((d) => (d.id === id ? { ...d, isFeatured: !current } : d))
        );
      }
    } catch (err) {
      console.error('Error toggling feature:', err);
    }
  };

  const deleteDress = async (id: string) => {
    if (!confirm('Are you sure you want to remove this product from the fashion catalog?')) return;
    try {
      const res = await fetch(`/api/v1/admin/fashion/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setDresses((prev) => prev.filter((d) => d.id !== id));
        setActionSuccess('Product removed from catalog.');
        setTimeout(() => setActionSuccess(null), 3000);
      }
    } catch (err) {
      console.error('Error deleting dress:', err);
    }
  };

  const handleCreateDress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/v1/admin/fashion/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newForm,
          price: parseFloat(String(newForm.price)),
          sizes: newForm.sizes.split(',').map((s) => s.trim()).filter(Boolean),
        }),
      });
      if (res.ok) {
        setNewModalOpen(false);
        fetchDresses();
        setActionSuccess('New dress added to catalog!');
        setTimeout(() => setActionSuccess(null), 3000);
      }
    } catch (err) {
      console.error('Error creating dress:', err);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-semibold text-xs tracking-wider uppercase mb-1">
            <Shirt className="h-4 w-4" />
            Dress Catalog Management
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
            All Dresses ({dresses.length})
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Browse, curate, publish, and inspect synchronized Amazon fashion garments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Button
            onClick={() => setNewModalOpen(true)}
            size="sm"
            className="bg-rose-600 hover:bg-rose-700 text-white gap-2 shadow-sm whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Add Manual Dress
          </Button>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {actionSuccess}
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex flex-1 items-center gap-3 w-full sm:max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by title, brand, ASIN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-background"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-sm rounded-lg border border-input bg-background px-3 py-2 text-foreground focus:outline-hidden focus:ring-2 focus:ring-ring"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Dresses Table */}
      <Card className="border-border/60 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-xs uppercase tracking-wider border-b border-border/50">
              <tr>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">ASIN & Brand</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Sizes</th>
                <th className="py-3 px-4">Stats</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-muted-foreground">
                    <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2 text-rose-500" />
                    Loading dress catalogue...
                  </td>
                </tr>
              ) : dresses.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-muted-foreground">
                    No dresses match your active filters.
                  </td>
                </tr>
              ) : (
                dresses.map((dress) => (
                  <tr key={dress.id} className="hover:bg-muted/20 transition-colors">
                    {/* Image & Title */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3 min-w-[240px]">
                        <img
                          src={dress.primaryImageUrl}
                          alt={dress.title}
                          className="w-10 h-14 object-cover rounded-md border border-border/60 shrink-0"
                        />
                        <div className="min-w-0">
                          <Link
                            href={`/fashion/dresses/${dress.slug || dress.id}`}
                            target="_blank"
                            className="font-semibold text-foreground hover:text-rose-500 transition-colors line-clamp-1"
                          >
                            {dress.title}
                          </Link>
                          <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                            {dress.colour || 'Standard'} • {dress.marketplace}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* ASIN & Brand */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-mono text-xs text-foreground">{dress.asin}</div>
                      <div className="text-xs text-muted-foreground">{dress.brand || '—'}</div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-muted text-foreground">
                        {dress.categorySlug}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="py-3.5 px-4 whitespace-nowrap font-medium text-foreground">
                      {dress.formattedPrice || `₹${dress.price?.toLocaleString('en-IN')}`}
                    </td>

                    {/* Sizes */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        {(dress.sizes || []).slice(0, 3).map((s: string) => (
                          <span key={s} className="px-1.5 py-0.5 text-[10px] rounded border border-border bg-background">
                            {s}
                          </span>
                        ))}
                        {(dress.sizes || []).length > 3 && (
                          <span className="text-[10px] text-muted-foreground">+{(dress.sizes || []).length - 3}</span>
                        )}
                      </div>
                    </td>

                    {/* Stats */}
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs text-muted-foreground">
                      <div><strong className="text-foreground">{dress.totalClicks || 0}</strong> clicks</div>
                      <div><strong className="text-rose-600 dark:text-rose-400">{dress.totalTryOns || 0}</strong> try-ons</div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <button
                        onClick={() => togglePublish(dress.id, dress.isPublished)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                          dress.isPublished
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                            : 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20 hover:bg-zinc-500/20'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${dress.isPublished ? 'bg-emerald-500' : 'bg-zinc-400'}`} />
                        {dress.isPublished ? 'Published' : 'Draft'}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => toggleFeature(dress.id, dress.isFeatured)}
                          title={dress.isFeatured ? 'Remove featured' : 'Mark as featured'}
                          className={`h-8 w-8 ${dress.isFeatured ? 'text-amber-500' : 'text-muted-foreground'}`}
                        >
                          <Sparkles className="h-4 w-4" />
                        </Button>

                        <Button variant="ghost" size="icon" asChild className="h-8 w-8 text-muted-foreground hover:text-foreground">
                          <Link href={`/fashion/dresses/${dress.slug || dress.id}`} target="_blank" title="View in live gallery">
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteDress(dress.id)}
                          className="h-8 w-8 text-destructive/80 hover:text-destructive hover:bg-destructive/10"
                          title="Delete dress"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Manual Dress Creation Modal */}
      <Dialog open={newModalOpen} onOpenChange={setNewModalOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Add Dress to Catalog</DialogTitle>
            <DialogDescription>
              Enter product details and official permitted Amazon asset URLs.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateDress} className="space-y-4 py-2">
            <div>
              <label className="text-xs font-semibold text-foreground uppercase tracking-wider">Product Title</label>
              <Input
                required
                value={newForm.title}
                onChange={(e) => setNewForm({ ...newForm, title: e.target.value })}
                placeholder="e.g. Aurelia Emerald Tiered Silk Maxi Gown"
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-foreground uppercase tracking-wider">Amazon ASIN</label>
                <Input
                  required
                  value={newForm.asin}
                  onChange={(e) => setNewForm({ ...newForm, asin: e.target.value })}
                  placeholder="e.g. B08F2K8Z91"
                  className="mt-1 font-mono uppercase"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground uppercase tracking-wider">Brand Name</label>
                <Input
                  value={newForm.brand}
                  onChange={(e) => setNewForm({ ...newForm, brand: e.target.value })}
                  placeholder="e.g. Aurelia Haute"
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-foreground uppercase tracking-wider">Price (INR)</label>
                <Input
                  type="number"
                  required
                  value={newForm.price}
                  onChange={(e) => setNewForm({ ...newForm, price: parseFloat(e.target.value) || 0 })}
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground uppercase tracking-wider">Category</label>
                <select
                  value={newForm.categorySlug}
                  onChange={(e) => setNewForm({ ...newForm, categorySlug: e.target.value })}
                  className="mt-1 w-full text-sm rounded-lg border border-input bg-background px-3 py-2 text-foreground"
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-foreground uppercase tracking-wider">Colour</label>
                <Input
                  value={newForm.colour}
                  onChange={(e) => setNewForm({ ...newForm, colour: e.target.value })}
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground uppercase tracking-wider">Sizes (Comma separated)</label>
                <Input
                  value={newForm.sizes}
                  onChange={(e) => setNewForm({ ...newForm, sizes: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground uppercase tracking-wider">Primary Image URL (Permitted Amazon Asset)</label>
              <Input
                required
                value={newForm.primaryImageUrl}
                onChange={(e) => setNewForm({ ...newForm, primaryImageUrl: e.target.value })}
                className="mt-1 text-xs"
              />
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setNewModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-rose-600 hover:bg-rose-700 text-white">
                Save Dress
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
