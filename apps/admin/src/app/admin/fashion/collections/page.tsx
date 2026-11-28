'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FolderHeart,
  Plus,
  RefreshCw,
  Sparkles,
  ExternalLink,
  CheckCircle2,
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

export default function FashionCollectionsPage() {
  const [collections, setCollections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    slug: '',
    description: '',
    heroImage: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&auto=format&fit=crop&q=80',
    isFeatured: true,
  });
  const [msg, setMsg] = useState<string | null>(null);

  const fetchCollections = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/v1/fashion/collections', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        setCollections(json.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollections();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    setCollections((prev) => [
      ...prev,
      {
        id: `col_${Date.now()}`,
        title: form.title,
        slug,
        description: form.description,
        heroImage: form.heroImage,
        isFeatured: form.isFeatured,
        isAutomated: false,
        productIds: [],
        isActive: true,
        order: prev.length + 1,
      },
    ]);
    setModalOpen(false);
    setMsg('Collection created successfully.');
    setTimeout(() => setMsg(null), 3000);
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-semibold text-xs tracking-wider uppercase mb-1">
            <FolderHeart className="h-4 w-4" />
            Curated Edits & Lookbooks
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
            Fashion Collections ({collections.length})
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Themed lookbooks, algorithmic trending edits, and seasonal style capsules.
          </p>
        </div>

        <Button
          onClick={() => {
            setForm({
              title: '',
              slug: '',
              description: '',
              heroImage: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&auto=format&fit=crop&q=80',
              isFeatured: true,
            });
            setModalOpen(true);
          }}
          size="sm"
          className="bg-rose-600 hover:bg-rose-700 text-white gap-2 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          Create Collection
        </Button>
      </div>

      {msg && (
        <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2 text-rose-500" />
            Loading collections...
          </div>
        ) : (
          collections.map((col) => (
            <Card key={col.slug} className="border-border/60 shadow-xs overflow-hidden flex flex-col justify-between group">
              <div className="relative aspect-16/9 overflow-hidden bg-muted">
                <img
                  src={col.heroImage}
                  alt={col.title}
                  className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 flex gap-2">
                  {col.isFeatured && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-600 text-white shadow-xs">
                      Featured
                    </span>
                  )}
                  {col.isAutomated && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-violet-600 text-white shadow-xs">
                      Algorithmic
                    </span>
                  )}
                </div>
              </div>

              <CardContent className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-semibold text-foreground text-lg">{col.title}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{col.description}</p>
                </div>

                <div className="mt-4 pt-4 border-t border-border/40 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {col.productIds?.length || 0} dresses curated
                  </span>
                  <Link
                    href={`/fashion/collections/${col.slug}`}
                    target="_blank"
                    className="font-semibold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1"
                  >
                    View Live <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>New Fashion Collection</DialogTitle>
            <DialogDescription>Create a themed capsule collection.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 py-2">
            <div>
              <label className="text-xs font-semibold uppercase">Title</label>
              <Input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Autumn Velvet Edit"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase">Slug</label>
              <Input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="e.g. autumn-velvet-edit"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase">Description</label>
              <Input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Brief editorial summary of this collection"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase">Hero Image URL</label>
              <Input
                value={form.heroImage}
                onChange={(e) => setForm({ ...form, heroImage: e.target.value })}
                className="mt-1 text-xs"
              />
            </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-rose-600 hover:bg-rose-700 text-white">
                Create Lookbook
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
