'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Image as ImageIcon,
  Upload,
  Search,
  Check,
  Folder,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
  HardDrive,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SelectedMedia {
  url: string;
  altText?: string;
  title?: string;
  filename?: string;
  size?: number;
}

interface MediaItem {
  id: string;
  filename: string;
  originalName: string;
  publicUrl: string;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  altText?: string;
  title?: string;
  folderId?: string | null;
  folder?: { id: string; name: string; slug: string } | null;
  createdAt: string;
}

interface FolderItem {
  id: string;
  name: string;
  slug: string;
  _count?: { media: number };
}

interface MediaPickerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (media: SelectedMedia) => void;
  title?: string;
  description?: string;
  filterFolder?: string;
}

export function MediaPickerModal({
  open,
  onOpenChange,
  onSelect,
  title = 'Select Image from Media Library',
  description = 'Choose from existing uploaded assets or upload a new image.',
  filterFolder,
}: MediaPickerModalProps) {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedFolder, setSelectedFolder] = useState(filterFolder || '');
  const [selectedAsset, setSelectedAsset] = useState<MediaItem | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fetchMedia = (targetPage = 1, querySearch = search, queryFolder = selectedFolder) => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set('page', targetPage.toString());
    params.set('limit', '40');
    if (queryFolder) params.set('folderId', queryFolder);
    if (querySearch) params.set('q', querySearch);

    fetch(`/api/v1/media?${params.toString()}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.data) {
          setMedia(res.data);
          if (res.meta) {
            setPage(res.meta.page || targetPage);
            setTotalPages(res.meta.totalPages || 1);
            setTotalCount(res.meta.total || 0);
          }
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const fetchFolders = () => {
    fetch('/api/v1/media/folders')
      .then((r) => r.json())
      .then((res) => {
        if (res.data) setFolders(res.data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (open) {
      setSelectedAsset(null);
      setSearch('');
      setSelectedFolder(filterFolder || '');
      fetchMedia(1, '', filterFolder || '');
      fetchFolders();
    }
  }, [open, filterFolder]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearch(val);
    fetchMedia(1, val, selectedFolder);
  };

  const handleFolderChange = (folderSlug: string) => {
    setSelectedFolder(folderSlug);
    fetchMedia(1, search, folderSlug);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append('file', file);
    if (selectedFolder) formData.append('folderId', selectedFolder);

    try {
      const res = await fetch('/api/v1/media/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      const newAsset = data.assets?.[0];
      if (newAsset) {
        setMedia((prev) => [newAsset, ...prev]);
        setSelectedAsset(newAsset);
        setTotalCount((c) => c + 1);
      }
    } catch (err: any) {
      setUploadError(err.message || 'Failed to upload asset');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleConfirmSelect = () => {
    if (!selectedAsset) return;
    onSelect({
      url: selectedAsset.publicUrl,
      altText: selectedAsset.altText || selectedAsset.originalName,
      title: selectedAsset.title || selectedAsset.originalName,
      filename: selectedAsset.filename,
      size: selectedAsset.size,
    });
    onOpenChange(false);
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh] h-[800px] flex flex-col p-0 gap-0 overflow-hidden bg-background">
        <DialogHeader className="p-4 pb-3 border-b border-border shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-base font-semibold">{title}</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                {description}
              </DialogDescription>
            </div>
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="sr-only"
                disabled={isUploading}
              />
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-2xs">
                {isUploading ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload New Asset</span>
                  </>
                )}
              </span>
            </label>
          </div>

          {uploadError && (
            <div className="mt-2 text-xs text-destructive bg-destructive/10 border border-destructive/20 rounded-md px-2.5 py-1">
              {uploadError}
            </div>
          )}

          {/* Search & Filter Toolbar */}
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search images by name or keyword..."
                value={search}
                onChange={handleSearchChange}
                className="h-8 pl-8 text-xs bg-muted/30"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    fetchMedia(1, '', selectedFolder);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <select
              value={selectedFolder}
              onChange={(e) => handleFolderChange(e.target.value)}
              className="h-8 text-xs px-2.5 rounded-md border border-input bg-background text-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="">All Folders ({totalCount})</option>
              {folders.map((f) => (
                <option key={f.slug} value={f.slug}>
                  {f.name} {f._count?.media !== undefined ? `(${f._count.media})` : ''}
                </option>
              ))}
            </select>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => fetchMedia(page, search, selectedFolder)}
              className="h-8 w-8 p-0"
              title="Refresh Media Gallery"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
            </Button>
          </div>
        </DialogHeader>

        {/* Gallery Grid Content */}
        <div className="flex-1 overflow-y-auto p-4 min-h-0">
          {loading && media.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-2 text-muted-foreground py-20">
              <RefreshCw className="h-6 w-6 animate-spin text-primary" />
              <p className="text-xs">Loading media assets from Cloudflare R2 and storage...</p>
            </div>
          ) : media.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-2 text-muted-foreground py-20 text-center">
              <ImageIcon className="h-10 w-10 text-muted-foreground/40 stroke-1" />
              <p className="text-sm font-medium text-foreground">No media assets found</p>
              <p className="text-xs text-muted-foreground max-w-sm">
                {search ? `No images matching "${search}".` : 'Upload an image above to get started.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {media.map((item) => {
                const isSelected = selectedAsset?.id === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedAsset(item)}
                    onDoubleClick={() => {
                      setSelectedAsset(item);
                      handleConfirmSelect();
                    }}
                    className={cn(
                      'group relative rounded-xl border overflow-hidden cursor-pointer transition-all flex flex-col bg-card hover:shadow-md select-none',
                      isSelected
                        ? 'border-primary ring-2 ring-primary/30 shadow-md'
                        : 'border-border/80 hover:border-primary/50'
                    )}
                  >
                    {/* Thumbnail */}
                    <div className="aspect-square bg-muted/40 relative flex items-center justify-center overflow-hidden">
                      <img
                        src={item.publicUrl}
                        alt={item.altText || item.filename}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                        onError={(e) => {
                          // Fallback icon if image fails
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />

                      {/* Selection Checkmark Badge */}
                      {isSelected && (
                        <div className="absolute top-1.5 right-1.5 h-5 w-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-xs">
                          <Check className="h-3 w-3 stroke-[3]" />
                        </div>
                      )}

                      {/* Folder pill badge */}
                      {item.folder?.name && (
                        <div className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/60 backdrop-blur-xs text-[9px] font-mono text-white/90 truncate max-w-[90%]">
                          {item.folder.name}
                        </div>
                      )}
                    </div>

                    {/* Metadata Footer */}
                    <div className="p-2 text-left bg-card shrink-0">
                      <p className="text-[11px] font-medium text-foreground truncate" title={item.filename}>
                        {item.filename}
                      </p>
                      <div className="flex items-center justify-between text-[9.5px] text-muted-foreground mt-0.5">
                        <span>{formatFileSize(item.size)}</span>
                        {item.width && item.height && (
                          <span>{item.width}×{item.height}</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer with Selection Preview & Pagination */}
        <DialogFooter className="p-3 px-4 border-t border-border shrink-0 flex flex-row items-center justify-between gap-3 bg-muted/10">
          {/* Pagination */}
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {totalPages > 1 && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fetchMedia(page - 1, search, selectedFolder)}
                  disabled={page <= 1 || loading}
                  className="h-7 w-7 p-0"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Button>
                <span>
                  Page <strong className="text-foreground">{page}</strong> of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fetchMedia(page + 1, search, selectedFolder)}
                  disabled={page >= totalPages || loading}
                  className="h-7 w-7 p-0"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </>
            )}
            <span className="hidden sm:inline-block ml-2 text-[11px]">
              {totalCount} total assets
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="h-8 text-xs cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleConfirmSelect}
              disabled={!selectedAsset}
              className="h-8 text-xs gap-1.5 cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Use Selected Image</span>
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
