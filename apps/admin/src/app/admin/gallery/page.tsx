'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Images,
  Plus,
  Search,
  Upload,
  Trash2,
  Eye,
  CheckCircle,
  Calendar,
  X,
  FolderPlus,
  Image as ImageIcon,
  Edit2,
  Star,
  ArrowUp,
  ArrowDown,
  FolderOpen,
  Check,
  Sparkles,
} from 'lucide-react';
import { GalleryAlbumDto, GalleryPhotoDto } from '@/lib/gallery-service';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface MediaLibraryItem {
  id: string;
  originalName: string;
  filename: string;
  publicUrl: string;
  storageKey?: string | null;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
  size?: number | null;
}

interface AlbumFormState {
  id?: string;
  title: string;
  category: string;
  subtitle: string;
  description: string;
  eventDate: string;
  coverImageUrl: string;
  status: 'PUBLISHED' | 'DRAFT' | 'ARCHIVED';
  isFeatured: boolean;
}

const EMPTY_ALBUM_FORM: AlbumFormState = {
  title: '',
  category: 'Editorial',
  subtitle: '',
  description: '',
  eventDate: new Date().toISOString().split('T')[0],
  coverImageUrl: '',
  status: 'PUBLISHED',
  isFeatured: false,
};

export default function AdminGalleryPage() {
  const [albums, setAlbums] = useState<GalleryAlbumDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [banner, setBanner] = useState<string | null>(null);

  // Create / Edit Album Modal
  const [albumModalOpen, setAlbumModalOpen] = useState(false);
  const [albumForm, setAlbumForm] = useState<AlbumFormState>(EMPTY_ALBUM_FORM);
  const [savingAlbum, setSavingAlbum] = useState(false);

  // Manage Photos Modal
  const [managingAlbum, setManagingAlbum] = useState<GalleryAlbumDto | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Inline photo metadata editing
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);
  const [editPhotoTitle, setEditPhotoTitle] = useState('');
  const [editPhotoCaption, setEditPhotoCaption] = useState('');
  const [editPhotoAlt, setEditPhotoAlt] = useState('');

  // Media Library Picker Modal
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [mediaPickerMode, setMediaPickerMode] = useState<'album_cover' | 'add_photo'>('add_photo');
  const [mediaItems, setMediaItems] = useState<MediaLibraryItem[]>([]);
  const [mediaSearch, setMediaSearch] = useState('');
  const [loadingMedia, setLoadingMedia] = useState(false);

  const [deleteAlbumTarget, setDeleteAlbumTarget] = useState<{ id: string; title: string } | null>(null);

  const fetchAlbums = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/v1/gallery');
      const data = await res.json();
      if (data.success && Array.isArray(data.albums)) {
        setAlbums(data.albums);
        setManagingAlbum((prev) =>
          prev ? data.albums.find((a: GalleryAlbumDto) => a.id === prev.id) || null : null
        );
      }
    } catch (err) {
      console.error('Failed to load albums:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlbums();
  }, [fetchAlbums]);

  const fetchMediaLibrary = useCallback(async (q = '') => {
    setLoadingMedia(true);
    try {
      const params = new URLSearchParams({ mimeType: 'image', limit: '48' });
      if (q.trim()) params.set('q', q.trim());
      const res = await fetch(`/api/v1/media?${params.toString()}`);
      const json = await res.json();
      setMediaItems(Array.isArray(json.data) ? json.data : []);
    } catch {
      setMediaItems([]);
    } finally {
      setLoadingMedia(false);
    }
  }, []);

  const openMediaPicker = (mode: 'album_cover' | 'add_photo') => {
    setMediaPickerMode(mode);
    setMediaSearch('');
    setMediaPickerOpen(true);
    fetchMediaLibrary('');
  };

  const openCreateModal = () => {
    setAlbumForm(EMPTY_ALBUM_FORM);
    setAlbumModalOpen(true);
  };

  const openEditModal = (album: GalleryAlbumDto) => {
    setAlbumForm({
      id: album.id,
      title: album.title,
      category: album.category || 'Editorial',
      subtitle: album.subtitle || '',
      description: album.description || '',
      eventDate: album.eventDate || '',
      coverImageUrl: album.coverImageUrl || album.coverImage || '',
      status: album.status || 'PUBLISHED',
      isFeatured: Boolean(album.isFeatured),
    });
    setAlbumModalOpen(true);
  };

  const handleSaveAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!albumForm.title.trim()) return;
    setSavingAlbum(true);
    try {
      const isEdit = Boolean(albumForm.id);
      const res = await fetch('/api/v1/gallery', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(albumForm),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAlbumModalOpen(false);
        setBanner(isEdit ? `Updated album "${albumForm.title}".` : `Created album "${albumForm.title}".`);
        await fetchAlbums();
      } else {
        alert(data.error || 'Failed to save album');
      }
    } finally {
      setSavingAlbum(false);
    }
  };

  const handleToggleFeatured = async (album: GalleryAlbumDto) => {
    const res = await fetch('/api/v1/gallery', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: album.id, isFeatured: !album.isFeatured }),
    });
    if (res.ok) {
      await fetchAlbums();
    }
  };

  const handleCycleStatus = async (album: GalleryAlbumDto) => {
    const nextStatus =
      album.status === 'PUBLISHED' ? 'DRAFT' : album.status === 'DRAFT' ? 'ARCHIVED' : 'PUBLISHED';
    const res = await fetch('/api/v1/gallery', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: album.id, status: nextStatus }),
    });
    if (res.ok) {
      await fetchAlbums();
    }
  };

  const handleConfirmDeleteAlbum = async () => {
    if (!deleteAlbumTarget) return;
    try {
      const res = await fetch(`/api/v1/gallery?id=${encodeURIComponent(deleteAlbumTarget.id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setBanner(`Deleted album "${deleteAlbumTarget.title}".`);
        if (managingAlbum?.id === deleteAlbumTarget.id) setManagingAlbum(null);
        await fetchAlbums();
      }
    } finally {
      setDeleteAlbumTarget(null);
    }
  };

  const syncUpdatedAlbum = (updated: GalleryAlbumDto) => {
    setManagingAlbum(updated);
    setAlbums((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
  };

  const handleUploadFilesToR2 = async (files: FileList | null) => {
    if (!files || files.length === 0 || !managingAlbum) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append('files', f));
      const uploadRes = await fetch('/api/v1/media/upload', {
        method: 'POST',
        body: fd,
      });
      const uploadJson = await uploadRes.json();
      if (!uploadRes.ok || !Array.isArray(uploadJson.assets)) {
        alert(uploadJson.error || 'Upload failed');
        return;
      }

      let latestAlbum = managingAlbum;
      for (const asset of uploadJson.assets) {
        const addRes = await fetch('/api/v1/gallery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'add_photo',
            albumId: managingAlbum.id,
            photo: {
              title: asset.altText || asset.originalName || 'Uploaded Photo',
              altText: asset.altText || asset.originalName || '',
              url: asset.publicUrl,
              r2Key: asset.storageKey || null,
              width: asset.width ?? null,
              height: asset.height ?? null,
              fileSize: asset.size ?? null,
            },
          }),
        });
        const addJson = await addRes.json();
        if (addRes.ok && addJson.album) {
          latestAlbum = addJson.album;
        }
      }
      syncUpdatedAlbum(latestAlbum);
      setBanner(`Uploaded ${uploadJson.assets.length} photo(s) to R2 and added to "${managingAlbum.title}".`);
    } catch (err: any) {
      alert(err.message || 'Upload failed');
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSelectFromMediaLibrary = async (item: MediaLibraryItem) => {
    if (mediaPickerMode === 'album_cover') {
      setAlbumForm((prev) => ({ ...prev, coverImageUrl: item.publicUrl }));
      setMediaPickerOpen(false);
      return;
    }

    if (!managingAlbum) return;
    const res = await fetch('/api/v1/gallery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'add_photo',
        albumId: managingAlbum.id,
        photo: {
          title: item.altText || item.originalName || item.filename,
          altText: item.altText || item.originalName || '',
          url: item.publicUrl,
          r2Key: item.storageKey || null,
          width: item.width ?? null,
          height: item.height ?? null,
          fileSize: item.size ?? null,
        },
      }),
    });
    const json = await res.json();
    if (res.ok && json.album) {
      syncUpdatedAlbum(json.album);
      setMediaPickerOpen(false);
    }
  };

  const startEditPhoto = (photo: GalleryPhotoDto) => {
    setEditingPhotoId(photo.id);
    setEditPhotoTitle(photo.title);
    setEditPhotoCaption(photo.caption || '');
    setEditPhotoAlt(photo.altText || '');
  };

  const savePhotoMetadata = async (photoId: string) => {
    const res = await fetch('/api/v1/gallery', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_photo',
        photoId,
        title: editPhotoTitle,
        caption: editPhotoCaption,
        altText: editPhotoAlt,
      }),
    });
    const json = await res.json();
    if (res.ok && json.album) {
      syncUpdatedAlbum(json.album);
      setEditingPhotoId(null);
    }
  };

  const handleMovePhoto = async (index: number, direction: -1 | 1) => {
    if (!managingAlbum) return;
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= managingAlbum.photos.length) return;

    const reordered = [...managingAlbum.photos];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);

    const res = await fetch('/api/v1/gallery', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'reorder_photos',
        albumId: managingAlbum.id,
        photoIds: reordered.map((p) => p.id),
      }),
    });
    const json = await res.json();
    if (res.ok && json.album) {
      syncUpdatedAlbum(json.album);
    }
  };

  const handleSetAsCover = async (photoId: string) => {
    if (!managingAlbum) return;
    const res = await fetch('/api/v1/gallery', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'set_cover',
        albumId: managingAlbum.id,
        photoId,
      }),
    });
    const json = await res.json();
    if (res.ok && json.album) {
      syncUpdatedAlbum(json.album);
      setBanner('Updated album cover image.');
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    if (!confirm('Remove this photo from the album?')) return;
    const res = await fetch(`/api/v1/gallery?photoId=${encodeURIComponent(photoId)}`, {
      method: 'DELETE',
    });
    const json = await res.json();
    if (res.ok && json.album) {
      syncUpdatedAlbum(json.album);
    }
  };

  const categories = Array.from(new Set(albums.map((a) => a.category).filter(Boolean)));
  const filteredAlbums = albums.filter((a) => {
    const matchCategory =
      selectedCategory === 'all' || a.category.toLowerCase() === selectedCategory.toLowerCase();
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      a.title.toLowerCase().includes(q) ||
      (a.subtitle || '').toLowerCase().includes(q) ||
      (a.description || '').toLowerCase().includes(q);
    return matchCategory && matchSearch;
  });

  const publishedCount = albums.filter((a) => a.status === 'PUBLISHED').length;
  const featuredCount = albums.filter((a) => a.isFeatured).length;
  const totalPhotosCount = albums.reduce((acc, a) => acc + (a.photoCount || a.photos?.length || 0), 0);

  return (
    <div className="w-full space-y-6 pb-12">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/70 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
              <Images className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Photo Gallery &amp; Albums</h1>
            <Badge variant="outline" className="border-emerald-500/40 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 text-[10px] font-bold">
              PostgreSQL + R2
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Curate editorial photo essays, upload directly to Cloudflare R2, or pick verified assets from the Media Library.
          </p>
        </div>

        <Button
          size="sm"
          onClick={openCreateModal}
          className="h-9 gap-1.5 text-xs bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New Album</span>
        </Button>
      </div>

      {banner && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 shrink-0" />
            <span>{banner}</span>
          </div>
          <button onClick={() => setBanner(null)} className="cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Real KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Total Albums</div>
          <div className="text-2xl font-bold text-foreground">{albums.length}</div>
          <div className="text-[11px] text-muted-foreground">Stored in PostgreSQL</div>
        </Card>
        <Card className="p-4 space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Published Albums</div>
          <div className="text-2xl font-bold text-emerald-600">{publishedCount}</div>
          <div className="text-[11px] text-muted-foreground">
            {albums.length - publishedCount} draft / archived
          </div>
        </Card>
        <Card className="p-4 space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Total Photos</div>
          <div className="text-2xl font-bold text-foreground">{totalPhotosCount}</div>
          <div className="text-[11px] text-muted-foreground">Across all curated albums</div>
        </Card>
        <Card className="p-4 space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Featured Albums</div>
          <div className="text-2xl font-bold text-amber-500">{featuredCount}</div>
          <div className="text-[11px] text-muted-foreground">Highlighted on storefront</div>
        </Card>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 bg-card rounded-xl border border-border/70">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            type="text"
            placeholder="Search albums by title, subtitle, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 h-9 text-xs bg-background"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'bg-primary text-primary-foreground font-bold shadow-xs'
                : 'bg-muted/60 hover:bg-muted text-muted-foreground'
            }`}
          >
            All ({albums.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
                selectedCategory.toLowerCase() === cat.toLowerCase()
                  ? 'bg-primary text-primary-foreground font-bold shadow-xs'
                  : 'bg-muted/60 hover:bg-muted text-muted-foreground'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Albums Grid */}
      {loading ? (
        <div className="p-12 text-center text-muted-foreground text-xs">Loading photo albums...</div>
      ) : filteredAlbums.length === 0 ? (
        <Card className="p-12 text-center border-dashed">
          <Images className="h-10 w-10 text-muted-foreground/40 mx-auto mb-2" />
          <h3 className="font-bold text-foreground text-sm">No albums found</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Click &ldquo;New Album&rdquo; to create your first persistent photo collection.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredAlbums.map((album) => (
            <Card
              key={album.id}
              className="overflow-hidden flex flex-col justify-between hover:border-primary/50 transition-all shadow-xs group"
            >
              <div>
                <div className="aspect-[16/10] bg-muted relative overflow-hidden">
                  {album.coverImage ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={album.coverImage}
                      alt={album.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      <ImageIcon className="h-10 w-10 opacity-30" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1">
                    <Badge className="bg-black/65 backdrop-blur-md text-amber-400 border border-amber-400/30 text-[10px] font-mono font-bold uppercase">
                      {album.category}
                    </Badge>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(album)}
                        className={`p-1 rounded-full backdrop-blur-md cursor-pointer ${
                          album.isFeatured
                            ? 'bg-amber-500 text-stone-950'
                            : 'bg-black/55 text-white/70 hover:text-amber-400'
                        }`}
                        title={album.isFeatured ? 'Featured Album' : 'Mark as Featured'}
                      >
                        <Star className={`h-3 w-3 ${album.isFeatured ? 'fill-current' : ''}`} />
                      </button>
                      <Badge className="bg-black/65 backdrop-blur-md text-white border border-white/20 text-[10px] font-mono flex items-center gap-1">
                        <ImageIcon className="h-3 w-3 text-amber-400" />
                        <span>{album.photoCount}</span>
                      </Badge>
                    </div>
                  </div>

                  <div className="absolute bottom-2.5 left-3 right-3 text-white">
                    <h3 className="text-sm font-bold tracking-tight leading-snug line-clamp-1">
                      {album.title}
                    </h3>
                    {album.eventDate && (
                      <div className="text-[11px] text-white/80 font-medium flex items-center gap-1 mt-0.5">
                        <Calendar className="h-3 w-3 text-amber-400" />
                        <span>{album.eventDate}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-3.5 space-y-2 text-xs">
                  {album.subtitle && (
                    <div className="font-semibold text-primary line-clamp-1">{album.subtitle}</div>
                  )}
                  <p className="text-muted-foreground leading-relaxed line-clamp-2">
                    {album.description || 'No description provided.'}
                  </p>
                  <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px]">
                    <span className="font-mono text-muted-foreground truncate">/{album.slug}</span>
                    <button
                      type="button"
                      onClick={() => handleCycleStatus(album)}
                      className={`px-2 py-0.5 rounded-full font-bold text-[10px] cursor-pointer ${
                        album.status === 'PUBLISHED'
                          ? 'bg-emerald-500/15 text-emerald-600'
                          : album.status === 'DRAFT'
                          ? 'bg-amber-500/15 text-amber-600'
                          : 'bg-stone-500/15 text-stone-500'
                      }`}
                      title="Click to cycle status"
                    >
                      {album.status}
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-2.5 bg-muted/30 border-t border-border flex items-center justify-between gap-1.5">
                <Button
                  onClick={() => setManagingAlbum(album)}
                  size="sm"
                  variant="outline"
                  className="flex-1 text-xs h-8 gap-1.5 cursor-pointer bg-background"
                >
                  <Eye className="h-3.5 w-3.5 text-primary" />
                  <span>Photos ({album.photoCount})</span>
                </Button>
                <Button
                  onClick={() => openEditModal(album)}
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground cursor-pointer"
                  title="Edit Album"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  onClick={() => setDeleteAlbumTarget({ id: album.id, title: album.title })}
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

      {/* Create / Edit Album Modal */}
      {albumModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <Card className="max-w-lg w-full shadow-2xl p-6 space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <FolderPlus className="h-5 w-5 text-primary" />
                <h3 className="text-base font-bold text-foreground">
                  {albumForm.id ? 'Edit Photo Album' : 'Create New Photo Album'}
                </h3>
              </div>
              <button
                onClick={() => setAlbumModalOpen(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAlbum} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Album Title *</Label>
                <Input
                  required
                  placeholder='e.g. "Annual Slow Journalism Forum 2026"'
                  value={albumForm.title}
                  onChange={(e) => setAlbumForm({ ...albumForm, title: e.target.value })}
                  className="h-9 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Category</Label>
                  <Select
                    value={albumForm.category}
                    onValueChange={(val) => setAlbumForm({ ...albumForm, category: val })}
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Editorial">Editorial</SelectItem>
                      <SelectItem value="Events">Events</SelectItem>
                      <SelectItem value="Fashion">Fashion</SelectItem>
                      <SelectItem value="Culture">Culture</SelectItem>
                      <SelectItem value="Projects">Projects</SelectItem>
                      <SelectItem value="Media & Press">Media &amp; Press</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Event Date</Label>
                  <Input
                    type="date"
                    value={albumForm.eventDate}
                    onChange={(e) => setAlbumForm({ ...albumForm, eventDate: e.target.value })}
                    className="h-9 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Status</Label>
                  <Select
                    value={albumForm.status}
                    onValueChange={(val) =>
                      setAlbumForm({ ...albumForm, status: val as AlbumFormState['status'] })
                    }
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PUBLISHED">Published</SelectItem>
                      <SelectItem value="DRAFT">Draft</SelectItem>
                      <SelectItem value="ARCHIVED">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
                    <input
                      type="checkbox"
                      checked={albumForm.isFeatured}
                      onChange={(e) => setAlbumForm({ ...albumForm, isFeatured: e.target.checked })}
                      className="h-4 w-4 rounded"
                    />
                    <span>Featured Album</span>
                  </label>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Subtitle / Theme</Label>
                <Input
                  placeholder="Short editorial tagline..."
                  value={albumForm.subtitle}
                  onChange={(e) => setAlbumForm({ ...albumForm, subtitle: e.target.value })}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Description</Label>
                <Textarea
                  rows={2}
                  placeholder="Describe this photo collection..."
                  value={albumForm.description}
                  onChange={(e) => setAlbumForm({ ...albumForm, description: e.target.value })}
                  className="text-xs resize-none min-h-[60px]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">Cover Image</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openMediaPicker('album_cover')}
                    className="h-7 text-[11px] gap-1"
                  >
                    <FolderOpen className="h-3 w-3" />
                    Pick from Media Library
                  </Button>
                </div>
                <Input
                  placeholder="https://... or pick from Media Library"
                  value={albumForm.coverImageUrl}
                  onChange={(e) => setAlbumForm({ ...albumForm, coverImageUrl: e.target.value })}
                  className="h-9 text-xs font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
                <Button type="button" variant="outline" size="sm" onClick={() => setAlbumModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={savingAlbum}>
                  {savingAlbum ? 'Saving...' : albumForm.id ? 'Save Changes' : 'Create Album'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Manage Photos Modal */}
      {managingAlbum && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <Card className="max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between pb-3 border-b border-border">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase text-amber-600">
                  Album Photos Manager
                </span>
                <h3 className="text-lg font-bold text-foreground">{managingAlbum.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {managingAlbum.photos.length} photos • Reorder, edit captions/alt text, or set any photo as cover.
                </p>
              </div>
              <button
                onClick={() => setManagingAlbum(null)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Direct R2 Upload & Media Library Actions */}
            <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-muted/40 border border-dashed border-border">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleUploadFilesToR2(e.target.files)}
              />
              <Button
                type="button"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingPhoto}
                className="h-9 text-xs gap-1.5 cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                <span>{uploadingPhoto ? 'Uploading to R2...' : 'Upload Photo(s) to R2'}</span>
              </Button>

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => openMediaPicker('add_photo')}
                className="h-9 text-xs gap-1.5 cursor-pointer"
              >
                <FolderOpen className="h-4 w-4 text-primary" />
                <span>Pick from Media Library</span>
              </Button>
            </div>

            {/* Photos List */}
            {managingAlbum.photos.length === 0 ? (
              <div className="py-12 text-center text-xs text-muted-foreground border rounded-xl">
                No photos in this album yet. Upload directly to R2 or pick images from the Media Library above.
              </div>
            ) : (
              <div className="space-y-2.5">
                {managingAlbum.photos.map((photo, idx) => {
                  const isCover = managingAlbum.coverImageUrl === photo.url;
                  const isEditingThis = editingPhotoId === photo.id;

                  return (
                    <div
                      key={photo.id}
                      className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-xl border border-border bg-card shadow-2xs"
                    >
                      <div className="relative w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-muted border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={photo.url} alt={photo.altText || photo.title} className="w-full h-full object-cover" />
                        {isCover && (
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-amber-500 text-stone-950 text-[9px] font-bold">
                            COVER
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 text-xs space-y-1.5">
                        {isEditingThis ? (
                          <div className="space-y-2">
                            <Input
                              value={editPhotoTitle}
                              onChange={(e) => setEditPhotoTitle(e.target.value)}
                              placeholder="Photo title"
                              className="h-7.5 text-xs"
                            />
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <Input
                                value={editPhotoCaption}
                                onChange={(e) => setEditPhotoCaption(e.target.value)}
                                placeholder="Caption"
                                className="h-7.5 text-xs"
                              />
                              <Input
                                value={editPhotoAlt}
                                onChange={(e) => setEditPhotoAlt(e.target.value)}
                                placeholder="SEO Alt Text"
                                className="h-7.5 text-xs"
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                onClick={() => savePhotoMetadata(photo.id)}
                                className="h-7 text-xs gap-1"
                              >
                                <Check className="h-3 w-3" /> Save
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setEditingPhotoId(null)}
                                className="h-7 text-xs"
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="font-semibold text-foreground truncate">{photo.title}</div>
                            <div className="text-[11px] text-muted-foreground truncate">
                              Caption: {photo.caption || '—'}
                            </div>
                            <div className="text-[11px] text-muted-foreground truncate">
                              Alt: {photo.altText || '—'}
                            </div>
                          </>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1 shrink-0">
                        <Button
                          size="icon"
                          variant="ghost"
                          disabled={idx === 0}
                          onClick={() => handleMovePhoto(idx, -1)}
                          className="h-7 w-7"
                          title="Move Up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          disabled={idx === managingAlbum.photos.length - 1}
                          onClick={() => handleMovePhoto(idx, 1)}
                          className="h-7 w-7"
                          title="Move Down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </Button>
                        {!isCover && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleSetAsCover(photo.id)}
                            className="h-7 text-[11px] gap-1 cursor-pointer"
                          >
                            <Sparkles className="h-3 w-3 text-amber-500" />
                            Set as Cover
                          </Button>
                        )}
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => startEditPhoto(photo)}
                          className="h-7 w-7"
                          title="Edit caption & alt text"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDeletePhoto(photo.id)}
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          title="Remove photo"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-3 border-t border-border flex justify-end">
              <Button size="sm" onClick={() => setManagingAlbum(null)} className="text-xs">
                Done
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Media Library Picker Modal */}
      {mediaPickerOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <Card className="max-w-3xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl">
            <div className="p-4 border-b flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold">Select Image from Media Library</h3>
                <p className="text-[11px] text-muted-foreground">
                  {mediaPickerMode === 'album_cover'
                    ? 'Choose an image to use as the album cover.'
                    : 'Click an image to add it to this album.'}
                </p>
              </div>
              <button onClick={() => setMediaPickerOpen(false)} className="cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-3 border-b flex items-center gap-2">
              <Input
                placeholder="Search Media Library..."
                value={mediaSearch}
                onChange={(e) => {
                  setMediaSearch(e.target.value);
                  fetchMediaLibrary(e.target.value);
                }}
                className="h-8 text-xs"
              />
            </div>

            <div className="p-4 overflow-y-auto flex-1">
              {loadingMedia ? (
                <div className="py-12 text-center text-xs text-muted-foreground">Loading media assets...</div>
              ) : mediaItems.length === 0 ? (
                <div className="py-12 text-center text-xs text-muted-foreground">
                  No images found in Media Library.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {mediaItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectFromMediaLibrary(item)}
                      className="group text-left rounded-xl border overflow-hidden hover:border-primary hover:ring-1 hover:ring-primary transition-all cursor-pointer bg-card"
                    >
                      <div className="aspect-square bg-muted overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.publicUrl}
                          alt={item.altText || item.originalName}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="p-2 text-[11px] truncate font-medium">
                        {item.originalName || item.filename}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      <ConfirmModal
        open={!!deleteAlbumTarget}
        onOpenChange={(open) => !open && setDeleteAlbumTarget(null)}
        title="Delete Photo Album"
        description={`Are you sure you want to delete "${deleteAlbumTarget?.title}" and all its photos?`}
        confirmText="Delete Album"
        variant="destructive"
        onConfirm={handleConfirmDeleteAlbum}
      />
    </div>
  );
}
