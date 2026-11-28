'use client';

import React, { useState, useEffect } from 'react';
import {
  Tags,
  Plus,
  RefreshCw,
  Sparkles,
  CheckCircle2,
  FolderOpen,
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

export default function FashionCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', slug: '', description: '', browseNodeId: '', icon: 'Shirt' });
  const [msg, setMsg] = useState<string | null>(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/v1/fashion/categories', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        setCategories(json.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = form.slug || form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    setCategories((prev) => [
      ...prev,
      { id: `cat_${Date.now()}`, name: form.name, slug, description: form.description, browseNodeId: form.browseNodeId, icon: form.icon, order: prev.length + 1, isActive: true, count: 0 },
    ]);
    setModalOpen(false);
    setMsg('Category added successfully.');
    setTimeout(() => setMsg(null), 3000);
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-semibold text-xs tracking-wider uppercase mb-1">
            <Tags className="h-4 w-4" />
            Taxonomy Management
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
            Fashion Categories ({categories.length})
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Amazon browse nodes and internal editorial dress classifications.
          </p>
        </div>

        <Button
          onClick={() => {
            setForm({ name: '', slug: '', description: '', browseNodeId: '', icon: 'Shirt' });
            setModalOpen(true);
          }}
          size="sm"
          className="bg-rose-600 hover:bg-rose-700 text-white gap-2 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </div>

      {msg && (
        <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        {loading ? (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2 text-rose-500" />
            Loading categories...
          </div>
        ) : (
          categories.map((cat) => (
            <Card key={cat.slug} className="border-border/60 shadow-xs hover:border-rose-500/40 transition-colors">
              <CardContent className="p-5 flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="p-2 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
                      <FolderOpen className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                      {cat.count || 0} dresses
                    </span>
                  </div>
                  <h3 className="font-semibold text-foreground text-base mt-3">{cat.name}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                    {cat.description || 'No description provided.'}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-border/40 text-[11px] font-mono text-muted-foreground">
                  slug: {cat.slug}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create Category</DialogTitle>
            <DialogDescription>Define a new fashion dress category.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 py-2">
            <div>
              <label className="text-xs font-semibold uppercase">Category Name</label>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Cocktail Dresses"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase">Slug</label>
              <Input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="e.g. cocktail-dresses"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase">Description</label>
              <Input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="e.g. Evening cocktails and semi-formal wear."
                className="mt-1"
              />
            </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-rose-600 hover:bg-rose-700 text-white">
                Create
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
