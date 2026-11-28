'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Images, 
  Plus, 
  Search, 
  CloudUpload, 
  Trash2, 
  Eye, 
  CheckCircle, 
  Calendar, 
  Layers, 
  Sparkles, 
  X, 
  FolderPlus,
  Image as ImageIcon,
  FolderOpen,
  Filter,
} from 'lucide-react';
import { GalleryAlbum, GalleryPhoto } from '@/lib/gallery-service';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { CalendarPicker } from '@/components/ui/calendar-picker';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function AdminGalleryPage() {
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [syncingR2, setSyncingR2] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // Modal states
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [managingAlbum, setManagingAlbum] = useState<GalleryAlbum | null>(null);
  
  // Form state
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<string>('Events');
  const [formSubtitle, setFormSubtitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formCover, setFormCover] = useState('https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=80');

  // Photo adder state for managing album
  const [newPhotoTitle, setNewPhotoTitle] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState('');

  const fetchAlbums = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/v1/gallery');
      const data = await res.json();
      if (data.success && data.albums) {
        setAlbums(data.albums);
      }
    } catch (err) {
      console.error('Failed to load albums:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlbums();
  }, []);

  const handleCreateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    try {
      const res = await fetch('/api/v1/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName,
          category: formCategory,
          subtitle: formSubtitle,
          description: formDesc,
          eventDate: formDate,
          coverImage: formCover,
          photos: [
            {
              title: `${formName} Primary Cover`,
              caption: formSubtitle || formName,
              imageUrl: formCover,
            },
          ],
        }),
      });

      const data = await res.json();
      if (data.success) {
        setCreateModalOpen(false);
        setFormName('');
        setFormSubtitle('');
        setFormDesc('');
        fetchAlbums();
      }
    } catch (err) {
      console.error('Failed to create album:', err);
    }
  };

  const [deleteAlbumTarget, setDeleteAlbumTarget] = useState<{ slug: string; name: string } | null>(null);

  const handleDeleteAlbum = (slug: string, name: string) => {
    setDeleteAlbumTarget({ slug, name });
  };

  const handleConfirmDeleteAlbum = async () => {
    if (!deleteAlbumTarget) return;
    try {
      const res = await fetch(`/api/v1/gallery?slug=${deleteAlbumTarget.slug}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setAlbums((prev) => prev.filter((a) => a.slug !== deleteAlbumTarget.slug));
        if (managingAlbum?.slug === deleteAlbumTarget.slug) setManagingAlbum(null);
      }
    } catch (err) {
      console.error('Failed to delete album:', err);
    } finally {
      setDeleteAlbumTarget(null);
    }
  };

  const handleAddPhotoToAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!managingAlbum || !newPhotoUrl.trim()) return;

    const newPhoto: GalleryPhoto = {
      id: `photo_${Date.now()}`,
      title: newPhotoTitle || `Photo ${managingAlbum.photos.length + 1}`,
      caption: newPhotoCaption,
      imageUrl: newPhotoUrl,
      r2Key: `${managingAlbum.r2Prefix}/${Date.now()}.jpg`,
      order: managingAlbum.photos.length + 1,
      syncStatus: 'synced',
      dateAdded: new Date().toISOString(),
    };

    const updatedPhotos = [...managingAlbum.photos, newPhoto];

    try {
      const res = await fetch('/api/v1/gallery', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: managingAlbum.slug,
          photos: updatedPhotos,
          photoCount: updatedPhotos.length,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setManagingAlbum(data.album);
        setAlbums((prev) => prev.map((a) => (a.slug === data.album.slug ? data.album : a)));
        setNewPhotoTitle('');
        setNewPhotoCaption('');
        setNewPhotoUrl('');
      }
    } catch (err) {
      console.error('Failed to add photo:', err);
    }
  };

  const handleDeletePhotoFromAlbum = async (photoId: string) => {
    if (!managingAlbum) return;
    const updatedPhotos = managingAlbum.photos.filter((p) => p.id !== photoId);

    try {
      const res = await fetch('/api/v1/gallery', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: managingAlbum.slug,
          photos: updatedPhotos,
          photoCount: updatedPhotos.length,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setManagingAlbum(data.album);
        setAlbums((prev) => prev.map((a) => (a.slug === data.album.slug ? data.album : a)));
      }
    } catch (err) {
      console.error('Failed to remove photo:', err);
    }
  };

  const handleSyncCloudflareR2 = async () => {
    try {
      setSyncingR2(true);
      const res = await fetch('/api/v1/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sync_r2' }),
      });
      const data = await res.json();
      if (data.success) {
        setSyncMessage(`Successfully synchronized ${data.result.syncedCount} images to Cloudflare R2 bucket "${data.result.destination}".`);
        fetchAlbums();
      }
    } catch (err) {
      console.error('R2 sync failed:', err);
      setSyncMessage('Failed to trigger R2 sync.');
    } finally {
      setSyncingR2(false);
      setTimeout(() => setSyncMessage(null), 6000);
    }
  };

  const filteredAlbums = albums.filter((a) => {
    const matchCategory =
      selectedCategory === 'all' ||
      a.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchSearch =
      !search ||
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.description.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  const totalPhotosCount = albums.reduce((acc, a) => acc + (a.photoCount || a.photos?.length || 0), 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* ── Top Banner Header ────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/70 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
              <Images className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Photo Gallery &amp; Albums
            </h1>
            <Badge variant="outline" className="border-amber-500/40 text-amber-600 dark:text-amber-400 bg-amber-500/10 text-[10px] font-bold">
              Cloudflare R2 Synced
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Curate photo essays, event galleries, and architectural photography with Cloudflare R2 object storage edge delivery.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSyncCloudflareR2}
            disabled={syncingR2}
            className="h-9 gap-1.5 text-xs text-foreground cursor-pointer"
          >
            <CloudUpload className={`h-4 w-4 text-amber-500 ${syncingR2 ? 'animate-bounce' : ''}`} />
            <span>{syncingR2 ? 'Syncing R2...' : 'Sync to Cloudflare R2'}</span>
          </Button>
          
          <Button
            size="sm"
            onClick={() => setCreateModalOpen(true)}
            className="h-9 gap-1.5 text-xs bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>New Album</span>
          </Button>
        </div>
      </div>

      {/* Sync Notification Banner */}
      {syncMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 text-xs font-semibold flex items-center justify-between animate-in fade-in duration-300">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{syncMessage}</span>
          </div>
          <button onClick={() => setSyncMessage(null)} className="text-emerald-600 hover:text-emerald-800 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ── Executive KPI Row ───────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Curated Albums</div>
          <div className="text-2xl font-bold text-foreground">{albums.length}</div>
          <div className="text-[11px] text-emerald-600 font-medium">Published &amp; Archival</div>
        </Card>
        <Card className="p-4 space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Total High-Res Photos</div>
          <div className="text-2xl font-bold text-foreground">{totalPhotosCount}</div>
          <div className="text-[11px] text-muted-foreground">Original &amp; WebP variants</div>
        </Card>
        <Card className="p-4 space-y-1">
          <div className="text-xs text-muted-foreground font-medium">R2 Storage Bucket</div>
          <div className="text-sm font-bold font-mono text-amber-600 dark:text-amber-400 truncate">
            cms-media-production
          </div>
          <div className="text-[11px] text-emerald-600 font-medium">Edge CDN Accelerated</div>
        </Card>
        <Card className="p-4 space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Categories</div>
          <div className="text-2xl font-bold text-blue-600">6 Collections</div>
          <div className="text-[11px] text-blue-500 font-medium">Events, Projects, Campus, Media</div>
        </Card>
      </div>

      {/* ── Filter and Search Controls ───────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 bg-card rounded-xl border border-border/70">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            type="text"
            placeholder="Search albums by name, subtitle, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 h-9 text-xs bg-background"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: 'All' },
            { id: 'Events', label: 'Events' },
            { id: 'Projects', label: 'Projects' },
            { id: 'Campus & Facilities', label: 'Campus' },
            { id: 'Media & Press', label: 'Press' },
            { id: 'General', label: 'General' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory.toLowerCase() === cat.id.toLowerCase()
                  ? 'bg-primary text-primary-foreground font-bold shadow-xs'
                  : 'bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Albums Grid ─────────────────────────────────────────────────── */}
      {loading ? (
        <div className="p-12 text-center text-muted-foreground text-xs">Loading photo albums...</div>
      ) : filteredAlbums.length === 0 ? (
        <Card className="p-12 text-center border-dashed">
          <Images className="h-10 w-10 text-muted-foreground/40 mx-auto mb-2" />
          <h3 className="font-bold text-foreground text-sm">No albums found</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Click &ldquo;New Album&rdquo; to create your first photographic collection.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAlbums.map((album) => (
            <Card
              key={album.id}
              className="overflow-hidden flex flex-col justify-between hover:border-primary/50 transition-all shadow-xs group"
            >
              <div>
                {/* 16:9 Cover Photo */}
                <div className="aspect-[16/10] bg-muted relative overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={album.coverImage}
                    alt={album.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  
                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <Badge className="bg-black/60 backdrop-blur-md text-amber-400 border border-amber-400/30 text-[10px] font-mono font-bold uppercase">
                      {album.category}
                    </Badge>
                    <Badge className="bg-black/60 backdrop-blur-md text-white border border-white/20 text-[10px] font-mono flex items-center gap-1">
                      <ImageIcon className="h-3 w-3 text-amber-400" />
                      <span>{album.photoCount || album.photos?.length || 0} Photos</span>
                    </Badge>
                  </div>

                  {/* Album Name over image bottom */}
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="text-base font-bold tracking-tight leading-snug line-clamp-1">
                      {album.name}
                    </h3>
                    <div className="text-[11px] text-white/80 font-medium flex items-center gap-1.5 mt-0.5">
                      <Calendar className="h-3 w-3 text-amber-400" />
                      <span>{album.eventDate}</span>
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 space-y-2 text-xs">
                  {album.subtitle && (
                    <div className="font-semibold text-primary line-clamp-1">
                      {album.subtitle}
                    </div>
                  )}
                  <p className="text-muted-foreground leading-relaxed line-clamp-2">
                    {album.description}
                  </p>

                  <div className="pt-2 border-t border-border/70 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-muted-foreground">R2 Edge Sync:</span>
                    <span className={`font-semibold flex items-center gap-1.5 ${
                      album.syncStatus === 'synced' ? 'text-emerald-600' : 'text-amber-600'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        album.syncStatus === 'synced' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
                      }`} />
                      <span>{album.syncStatus === 'synced' ? 'Synced to R2' : 'Local Staged'}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-3 bg-muted/30 border-t border-border flex items-center justify-between gap-2">
                <Button
                  onClick={() => setManagingAlbum(album)}
                  size="sm"
                  variant="outline"
                  className="flex-1 text-xs h-8 gap-1.5 cursor-pointer bg-background"
                >
                  <Eye className="h-3.5 w-3.5 text-primary" />
                  <span>Manage Photos ({album.photoCount || album.photos?.length || 0})</span>
                </Button>

                <Button
                  onClick={() => handleDeleteAlbum(album.slug, album.name)}
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive cursor-pointer"
                  title="Delete Album"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* ── Create New Album Modal ───────────────────────────────────────── */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <Card className="max-w-lg w-full shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <FolderPlus className="h-5 w-5 text-primary" />
                <h3 className="text-base font-bold text-foreground">Create New Photo Album</h3>
              </div>
              <button onClick={() => setCreateModalOpen(false)} className="text-muted-foreground hover:text-foreground cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAlbum} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Album Name *</Label>
                <Input
                  required
                  placeholder='e.g., "Annual Slow Journalism Forum 2026"'
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Category</Label>
                  <Select value={formCategory} onValueChange={(val) => setFormCategory(val)}>
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Events">Events</SelectItem>
                      <SelectItem value="Projects">Projects</SelectItem>
                      <SelectItem value="Campus & Facilities">Campus &amp; Facilities</SelectItem>
                      <SelectItem value="Media & Press">Media &amp; Press</SelectItem>
                      <SelectItem value="General">General</SelectItem>
                      <SelectItem value="Community">Community</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Event Date</Label>
                  <CalendarPicker
                    value={formDate}
                    onChange={(val) => setFormDate(val ? val.split('T')[0] : '')}
                    includeTime={false}
                    placeholder="Select event date"
                    className="w-full h-9 rounded-md border text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Subtitle / Theme</Label>
                <Input
                  placeholder="e.g. Preserving literary marginalia in the digital age"
                  value={formSubtitle}
                  onChange={(e) => setFormSubtitle(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Album Description</Label>
                <Textarea
                  rows={2}
                  placeholder="Briefly describe the significance of this photographic collection..."
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="text-xs resize-none min-h-[60px]"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Cover Image URL</Label>
                <Input
                  value={formCover}
                  onChange={(e) => setFormCover(e.target.value)}
                  className="h-9 text-xs font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setCreateModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Create Album
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* ── Manage Photos Modal ─────────────────────────────────────────── */}
      {managingAlbum && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <Card className="max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between pb-3 border-b border-border">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase text-amber-600">
                  Album Photos Manager
                </span>
                <h3 className="text-lg font-bold text-foreground">
                  {managingAlbum.name}
                </h3>
                <p className="text-xs text-muted-foreground font-mono">
                  {managingAlbum.photos.length} photos in album • R2 Prefix: {managingAlbum.r2Prefix}
                </p>
              </div>
              <button onClick={() => setManagingAlbum(null)} className="text-muted-foreground hover:text-foreground cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Add Photo Form */}
            <form onSubmit={handleAddPhotoToAlbum} className="p-3.5 rounded-xl bg-muted/40 border border-border space-y-3">
              <div className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <Plus className="h-3.5 w-3.5 text-primary" />
                <span>Add Photo to &ldquo;{managingAlbum.name}&rdquo;</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  placeholder="Photo Title (e.g. Stage Ceremony)"
                  value={newPhotoTitle}
                  onChange={(e) => setNewPhotoTitle(e.target.value)}
                  className="h-8 text-xs bg-background"
                />
                <Input
                  required
                  placeholder="Image URL (e.g. /images/... or https://...)"
                  value={newPhotoUrl}
                  onChange={(e) => setNewPhotoUrl(e.target.value)}
                  className="h-8 text-xs bg-background font-mono"
                />
              </div>

              <div className="flex items-center gap-2">
                <Input
                  placeholder="Optional caption explaining the photo..."
                  value={newPhotoCaption}
                  onChange={(e) => setNewPhotoCaption(e.target.value)}
                  className="flex-1 h-8 text-xs bg-background"
                />
                <Button
                  type="submit"
                  size="sm"
                  className="h-8 text-xs bg-primary hover:bg-primary/90 text-primary-foreground shrink-0"
                >
                  Add Photo
                </Button>
              </div>
            </form>

            {/* Photos List Grid */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">
                Current Photos in Album ({managingAlbum.photos.length})
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {managingAlbum.photos.map((photo, idx) => (
                  <div
                    key={photo.id || idx}
                    className="flex items-center gap-3 p-2.5 rounded-xl border border-border bg-card shadow-2xs group"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.imageUrl}
                      alt={photo.title}
                      className="w-16 h-16 rounded-lg object-cover shrink-0 bg-muted border border-border"
                    />
                    <div className="flex-1 min-w-0 text-xs">
                      <div className="font-semibold text-foreground truncate">{photo.title}</div>
                      <div className="text-[11px] text-muted-foreground truncate">{photo.caption || 'No caption'}</div>
                      <div className="text-[10px] font-mono text-amber-600 truncate mt-0.5">
                        {photo.r2Key}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeletePhotoFromAlbum(photo.id)}
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive cursor-pointer"
                      title="Remove photo from album"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-border flex justify-end">
              <Button
                size="sm"
                onClick={() => setManagingAlbum(null)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs"
              >
                Done
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Delete Album Confirm Modal */}
      <ConfirmModal
        open={!!deleteAlbumTarget}
        onOpenChange={(open) => !open && setDeleteAlbumTarget(null)}
        title="Delete Photo Album"
        description={`Are you sure you want to delete the album "${deleteAlbumTarget?.name}"? All photo associations within this album will be permanently deleted.`}
        confirmText="Delete Album"
        variant="destructive"
        onConfirm={handleConfirmDeleteAlbum}
      />
    </div>
  );
}
