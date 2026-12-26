'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Image as ImageIcon,
  Upload,
  Folder,
  Plus,
  Trash2,
  Search,
  File,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Copy,
  Layers,
  Crosshair,
  Sparkles,
  RefreshCw,
  HardDrive,
  Shield,
  Globe,
  FileText,
  Lock,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  Check,
  CheckCheck,
  Info,
  Sliders,
  X,
  Download,
  RotateCcw,
} from 'lucide-react';
import { DEFAULT_CROP_PRESETS, toSeoFriendlyName, type CropPresetDefinition } from '@headless/core';
import { ModuleGuard } from '@/components/module-guard';
import { useAuth } from '@/components/auth-context';
import { cn } from '@/lib/utils';
import { evaluateImageSeo, generateSmartAltFromFilename, type ImageSeoResult } from '@/lib/image-seo';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface PresetItem extends CropPresetDefinition {
  id?: string;
}

interface MediaVariantItem {
  id: string;
  presetSlug: string;
  presetName?: string;
  width: number;
  height: number;
  format: string;
  quality: number;
  fileSize: number;
  storageProvider: string;
  storageBucket?: string;
  storageKey?: string;
  publicUrl: string;
  seoName?: string;
  r2ReferenceName?: string;
}

interface MediaItem {
  id: string;
  filename: string;
  originalName: string;
  seoName?: string;
  r2ReferenceName?: string;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  focalPoint?: { x: number; y: number };
  focalX?: number;
  focalY?: number;
  originalWidth?: number;
  originalHeight?: number;
  originalSize?: number;
  altText?: string;
  title?: string;
  caption?: string;
  description?: string;
  focusKeyword?: string;
  publicUrl: string;
  storageDriver?: string;
  storageBucket?: string;
  storageKey?: string;
  variants?: MediaVariantItem[];
  mediaVariants?: MediaVariantItem[];
  usageCount: number;
  createdAt: string;
  metadata?: any;
  uploaderName?: string;
  createdById?: string;
}

interface FolderItem {
  id: string;
  name: string;
  slug: string;
  _count?: { media: number };
}

interface ProcessingStep {
  id: string;
  label: string;
}

const PIPELINE_STEPS: ProcessingStep[] = [
  { id: 'validating', label: 'Magic Bytes & Decompression Bomb Validation' },
  { id: 'cropping', label: 'Focal-Point Aspect-Ratio Auto-Cropping' },
  { id: 'converting', label: 'Intermediate JPEG & High-Efficiency WebP Conversion' },
  { id: 'uploading', label: 'Cloudflare R2 Bucket Upload' },
  { id: 'verifying', label: 'Cloudflare R2 HeadObject Verification' },
  { id: 'cleaning', label: 'Purging Temporary Original File (Zero-Retention)' },
];

function MediaThumbnail({
  src,
  alt,
  isImage,
  className,
}: {
  src: string;
  alt: string;
  isImage: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!isImage || !src || failed) {
    return (
      <div className="flex flex-col items-center justify-center gap-1 text-muted-foreground/50 select-none">
        {isImage ? <ImageIcon className="h-7 w-7" /> : <File className="h-7 w-7" />}
        {failed && <span className="text-[10px] font-mono">Unavailable</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function MediaLibraryPage() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFolder, setSelectedFolder] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const { user, canViewAllMedia } = useAuth();
  const [scopeFilter, setScopeFilter] = useState<'all' | 'mine'>('all');

  // Pagination & Storage Sync State
  const [page, setPage] = useState(1);
  const [limit] = useState(48);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isSyncingR2, setIsSyncingR2] = useState(false);

  // WordPress-style Toolbar Controls
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [seoFilter, setSeoFilter] = useState<'all' | 'missing_alt' | 'needs_work' | 'good'>('all');
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Selected asset for inspector
  const [selectedAsset, setSelectedAsset] = useState<MediaItem | null>(null);
  const [selectedAssetIndex, setSelectedAssetIndex] = useState<number>(0);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [assetVariants, setAssetVariants] = useState<MediaVariantItem[]>([]);
  const [loadingVariants, setLoadingVariants] = useState(false);

  // Inspector Editing State
  const [editingTitle, setEditingTitle] = useState('');
  const [editingAltText, setEditingAltText] = useState('');
  const [editingCaption, setEditingCaption] = useState('');
  const [editingDescription, setEditingDescription] = useState('');
  const [editingFocusKeyword, setEditingFocusKeyword] = useState('');
  const [metadataSaved, setMetadataSaved] = useState(false);
  const [isSavingMetadata, setIsSavingMetadata] = useState(false);
  const [inspectorTab, setInspectorTab] = useState<'seo' | 'editorial' | 'storage'>('seo');

  // Available presets from API / defaults
  const [presets, setPresets] = useState<PresetItem[]>(DEFAULT_CROP_PRESETS);
  const [selectedPresetSlugs, setSelectedPresetSlugs] = useState<string[]>(
    DEFAULT_CROP_PRESETS.filter((p) => p.isDefault).map((p) => p.slug)
  );

  // Upload configuration modal state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [customSeoName, setCustomSeoName] = useState<string>('');
  const [focalX, setFocalX] = useState<number>(0.5);
  const [focalY, setFocalY] = useState<number>(0.5);

  // Live Pipeline Progress state
  const [isProcessingModalOpen, setIsProcessingModalOpen] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState<string>('validating');
  const [processingError, setProcessingError] = useState<string | null>(null);
  const [processingComplete, setProcessingComplete] = useState(false);

  // Preset Manager modal state
  const [isPresetModalOpen, setIsPresetModalOpen] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');
  const [newPresetWidth, setNewPresetWidth] = useState('800');
  const [newPresetHeight, setNewPresetHeight] = useState('600');
  const [newPresetFit, setNewPresetFit] = useState<'cover' | 'contain'>('cover');
  const [creatingPreset, setCreatingPreset] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imagePreviewRef = useRef<HTMLDivElement>(null);

  // Fetch Media Items with pagination & R2 sync
  const fetchMedia = (targetPage = page) => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set('page', targetPage.toString());
    params.set('limit', limit.toString());
    if (!canViewAllMedia || scopeFilter === 'mine') {
      params.set('uploader', 'me');
    }
    if (selectedFolder) params.set('folderId', selectedFolder);
    if (filterType) params.set('mimeType', filterType);
    if (search) params.set('q', search);

    fetch(`/api/v1/media?${params.toString()}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.data) {
          let list = res.data;
          if (!canViewAllMedia || scopeFilter === 'mine') {
            if (user) {
              list = list.filter((m: any) =>
                m.createdById === user.id ||
                m.uploaderName?.includes(user.name.split(' ')[0])
              );
            }
          }
          setMedia(list);
          const total = res.meta?.total ?? list.length;
          setTotalCount(total);
          setTotalPages(res.meta?.totalPages ?? Math.max(1, Math.ceil(total / limit)));
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const handleSyncR2 = async () => {
    try {
      setIsSyncingR2(true);
      const res = await fetch('/api/v1/media', { method: 'POST' });
      const data = await res.json();
      if (res.ok && (data.success || data.ok || data.count !== undefined)) {
        fetchFolders();
        fetchMedia(1);
        setPage(1);
      }
    } catch (err) {
      console.error('[SyncR2] Error:', err);
    } finally {
      setIsSyncingR2(false);
    }
  };

  const fetchFolders = () => {
    fetch('/api/v1/media/folders')
      .then((r) => r.json())
      .then((res) => {
        if (res.data) setFolders(res.data);
      });
  };

  const handleCreateFolder = async (name: string) => {
    try {
      const res = await fetch('/api/v1/media/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      if (res.ok) fetchFolders();
    } catch (e) {
      console.error(e);
    }
  };

  const [deleteFolderTarget, setDeleteFolderTarget] = useState<{ id: string; name: string } | null>(null);

  const handleDeleteFolder = (e: React.MouseEvent, id: string, name: string) => {
    e.stopPropagation();
    setDeleteFolderTarget({ id, name });
  };

  const handleConfirmDeleteFolder = async () => {
    if (!deleteFolderTarget) return;
    try {
      const res = await fetch(`/api/v1/media/folders?id=${deleteFolderTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        if (selectedFolder === deleteFolderTarget.id) setSelectedFolder('');
        fetchFolders();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setDeleteFolderTarget(null);
    }
  };

  const fetchPresets = () => {
    fetch('/api/v1/media/presets')
      .then((r) => r.json())
      .then((res) => {
        if (res.data && res.data.length > 0) {
          setPresets(res.data);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchFolders();
    fetchPresets();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [selectedFolder, filterType, scopeFilter]);

  useEffect(() => {
    fetchMedia(page);
  }, [page, selectedFolder, filterType, scopeFilter]);

  // Filter media based on SEO filter and search
  const filteredMedia = useMemo(() => {
    return media.filter((asset) => {
      if (seoFilter === 'missing_alt') {
        return !asset.altText || asset.altText.trim() === '';
      }
      if (seoFilter === 'needs_work') {
        const res = evaluateImageSeo({
          filename: asset.filename,
          altText: asset.altText,
          title: asset.title || asset.metadata?.title,
          focusKeyword: asset.focusKeyword || asset.metadata?.focusKeyword,
          size: asset.size,
          mimeType: asset.mimeType,
        });
        return res.score < 75;
      }
      if (seoFilter === 'good') {
        const res = evaluateImageSeo({
          filename: asset.filename,
          altText: asset.altText,
          title: asset.title || asset.metadata?.title,
          focusKeyword: asset.focusKeyword || asset.metadata?.focusKeyword,
          size: asset.size,
          mimeType: asset.mimeType,
        });
        return res.score >= 75;
      }
      return true;
    });
  }, [media, seoFilter]);

  // Open inspector & load variants
  const handleSelectAsset = (asset: MediaItem, index?: number) => {
    setSelectedAsset(asset);
    setSelectedAssetIndex(
      index !== undefined ? index : filteredMedia.findIndex((m) => m.id === asset.id)
    );
    setIsInspectorOpen(true);
    setLoadingVariants(true);

    // Sync input fields with asset
    setEditingTitle(asset.title || asset.metadata?.title || '');
    setEditingAltText(asset.altText || '');
    setEditingCaption(asset.caption || '');
    setEditingDescription(asset.description || '');
    setEditingFocusKeyword(asset.focusKeyword || asset.metadata?.focusKeyword || '');
    setMetadataSaved(false);

    fetch(`/api/v1/media/${asset.id}/variants`)
      .then((r) => r.json())
      .then((res) => {
        if (res.variants) {
          setAssetVariants(res.variants);
        } else if (asset.mediaVariants) {
          setAssetVariants(asset.mediaVariants);
        } else {
          setAssetVariants([]);
        }
        setLoadingVariants(false);
      })
      .catch(() => {
        if (asset.mediaVariants) setAssetVariants(asset.mediaVariants);
        setLoadingVariants(false);
      });
  };

  // Next and Previous Asset Navigation (WordPress Attachment Viewer)
  const handlePrevAsset = () => {
    if (filteredMedia.length <= 1) return;
    const newIndex = selectedAssetIndex > 0 ? selectedAssetIndex - 1 : filteredMedia.length - 1;
    handleSelectAsset(filteredMedia[newIndex], newIndex);
  };

  const handleNextAsset = () => {
    if (filteredMedia.length <= 1) return;
    const newIndex = selectedAssetIndex < filteredMedia.length - 1 ? selectedAssetIndex + 1 : 0;
    handleSelectAsset(filteredMedia[newIndex], newIndex);
  };

  // Keyboard navigation for attachment viewer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isInspectorOpen) return;
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevAsset();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextAsset();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isInspectorOpen, selectedAssetIndex, filteredMedia]);

  // Handle files selected via file input
  const handleFilesSelected = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const fileList = Array.from(files);
    const firstFile = fileList[0];

    if (firstFile.type.startsWith('image/') && !firstFile.type.includes('svg')) {
      setPendingFiles(fileList);
      setPreviewUrl(URL.createObjectURL(firstFile));
      setCustomSeoName(toSeoFriendlyName(firstFile.name));
      setFocalX(0.5);
      setFocalY(0.5);
      setIsUploadModalOpen(true);
    } else {
      startPipelineUpload(fileList, [], 0.5, 0.5);
    }
  };

  // Focal point click handler
  const handleFocalPointClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imagePreviewRef.current) return;
    const rect = imagePreviewRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setFocalX(Math.round(x * 100) / 100);
    setFocalY(Math.round(y * 100) / 100);
  };

  // Execute upload pipeline
  const startPipelineUpload = async (
    files: File[],
    selectedPresets: string[],
    fx: number,
    fy: number,
    seoSlug?: string
  ) => {
    setIsUploadModalOpen(false);
    setIsProcessingModalOpen(true);
    setProcessingProgress(15);
    setCurrentStep('validating');
    setProcessingError(null);
    setProcessingComplete(false);

    const formData = new FormData();
    if (selectedFolder) formData.append('folderId', selectedFolder);
    formData.append('focalX', fx.toString());
    formData.append('focalY', fy.toString());
    if (seoSlug) {
      formData.append('seoName', seoSlug);
    }
    if (selectedPresets.length > 0) {
      formData.append('presets', selectedPresets.join(','));
    }

    files.forEach((file) => {
      formData.append('files', file);
    });

    try {
      const progressTimer = setInterval(() => {
        setProcessingProgress((prev) => {
          if (prev < 30) {
            setCurrentStep('cropping');
            return prev + 5;
          }
          if (prev < 65) {
            setCurrentStep('converting');
            return prev + 4;
          }
          if (prev < 85) {
            setCurrentStep('uploading');
            return prev + 3;
          }
          if (prev < 95) {
            setCurrentStep('verifying');
            return prev + 1;
          }
          return prev;
        });
      }, 300);

      const res = await fetch('/api/v1/media/upload', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressTimer);
      const data = await res.json();

      if (!res.ok) {
        setProcessingError(data.error || 'Pipeline upload failed.');
        setCurrentStep('failed');
        return;
      }

      setCurrentStep('cleaning');
      setProcessingProgress(100);
      setProcessingComplete(true);

      fetchMedia();
      fetchFolders();

      setTimeout(() => {
        setIsProcessingModalOpen(false);
      }, 1500);
    } catch {
      setProcessingError('Network error while processing media pipeline.');
      setCurrentStep('failed');
    } finally {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
    }
  };

  const [deleteAssetTarget, setDeleteAssetTarget] = useState<{ id: string; message: string; force: boolean } | null>(null);
  const [bulkDeleteConfirmOpen, setBulkDeleteConfirmOpen] = useState(false);
  const [alertInfo, setAlertInfo] = useState<{ title: string; message: string; variant?: 'default' | 'destructive' | 'info' | 'success' } | null>(null);

  // Delete single asset
  const handleDelete = async (id: string, force = false) => {
    const res = await fetch(`/api/v1/media/${id}${force ? '?force=true' : ''}`, {
      method: 'DELETE',
    });

    const data = await res.json();
    if (!res.ok) {
      if (data.requireConfirmation) {
        setDeleteAssetTarget({
          id,
          force: true,
          message: `${data.error}. Do you want to FORCE DELETE this asset and purge all associated Cloudflare R2 WebP variants?`,
        });
      } else {
        setAlertInfo({ title: 'Delete Failed', message: data.error || 'Delete failed', variant: 'destructive' });
      }
      return;
    }

    setIsInspectorOpen(false);
    setSelectedAsset(null);
    setDeleteAssetTarget(null);
    setMedia((prev) => prev.filter((m) => m.id !== id));
    setTotalCount((c) => Math.max(0, c - 1));
    fetchMedia();
    fetchFolders();
  };

  // Bulk Delete
  const handleBulkDelete = () => {
    if (selectedIds.size === 0) return;
    setBulkDeleteConfirmOpen(true);
  };

  const handleConfirmBulkDelete = async () => {
    for (const id of Array.from(selectedIds)) {
      await fetch(`/api/v1/media/${id}?force=true`, { method: 'DELETE' });
    }
    setMedia((prev) => prev.filter((m) => !selectedIds.has(m.id)));
    setTotalCount((c) => Math.max(0, c - selectedIds.size));
    setSelectedIds(new Set());
    setBulkMode(false);
    setBulkDeleteConfirmOpen(false);
    fetchMedia();
    fetchFolders();
  };

  // Save metadata & Image SEO fields
  const handleUpdateMetadata = async () => {
    if (!selectedAsset) return;
    setIsSavingMetadata(true);

    try {
      const res = await fetch(`/api/v1/media/${selectedAsset.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          altText: editingAltText,
          title: editingTitle,
          caption: editingCaption,
          description: editingDescription,
          focusKeyword: editingFocusKeyword,
        }),
      });

      if (res.ok) {
        setMetadataSaved(true);
        setTimeout(() => setMetadataSaved(false), 2500);

        // Update local media state directly so UI remains instant
        setMedia((prev) =>
          prev.map((m) =>
            m.id === selectedAsset.id
              ? {
                  ...m,
                  altText: editingAltText,
                  title: editingTitle,
                  caption: editingCaption,
                  description: editingDescription,
                  focusKeyword: editingFocusKeyword,
                  metadata: {
                    ...(m.metadata || {}),
                    title: editingTitle,
                    focusKeyword: editingFocusKeyword,
                  },
                }
              : m
          )
        );

        setSelectedAsset((prev) =>
          prev
            ? {
                ...prev,
                altText: editingAltText,
                title: editingTitle,
                caption: editingCaption,
                description: editingDescription,
                focusKeyword: editingFocusKeyword,
                metadata: {
                  ...(prev.metadata || {}),
                  title: editingTitle,
                  focusKeyword: editingFocusKeyword,
                },
              }
            : null
        );
      }
    } finally {
      setIsSavingMetadata(false);
    }
  };

  // Smart Alt Text generation
  const handleSuggestAlt = () => {
    if (!selectedAsset) return;
    const suggestion = generateSmartAltFromFilename(
      selectedAsset.originalName || selectedAsset.filename
    );
    setEditingAltText(suggestion);
    if (!editingTitle) {
      setEditingTitle(suggestion);
    }
  };

  // Clean temp uploads
  const handleCleanupTempFiles = async () => {
    try {
      const res = await fetch('/api/v1/media/cleanup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ maxAgeMinutes: 60 }),
      });
      const data = await res.json();
      setAlertInfo({ title: 'Staging Cleaned', message: data.message || 'Cleanup completed successfully.', variant: 'success' });
    } catch {
      setAlertInfo({ title: 'Cleanup Failed', message: 'Cleanup request failed.', variant: 'destructive' });
    }
  };

  const copyUrlToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    setAlertInfo({ title: 'Copied to Clipboard', message: 'Public asset URL copied to clipboard!', variant: 'success' });
  };

  const togglePresetSelection = (slug: string) => {
    setSelectedPresetSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleCreatePreset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPresetName.trim() || !newPresetWidth || !newPresetHeight) return;
    setCreatingPreset(true);
    try {
      const slug = newPresetName.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
      const res = await fetch('/api/v1/media/presets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newPresetName,
          slug,
          width: parseInt(newPresetWidth),
          height: parseInt(newPresetHeight),
          fit: newPresetFit,
          isDefault: false,
        }),
      });
      if (res.ok) {
        fetchPresets();
        setNewPresetName('');
        setIsPresetModalOpen(false);
      }
    } finally {
      setCreatingPreset(false);
    }
  };

  const handleDeletePreset = async (id?: string) => {
    if (!id) return;
    try {
      const res = await fetch(`/api/v1/media/presets?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchPresets();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Real-time SEO analysis for selected asset
  const liveSeo: ImageSeoResult | null = useMemo(() => {
    if (!selectedAsset) return null;
    return evaluateImageSeo({
      filename: selectedAsset.filename,
      originalName: selectedAsset.originalName,
      altText: editingAltText,
      title: editingTitle,
      caption: editingCaption,
      description: editingDescription,
      focusKeyword: editingFocusKeyword,
      size: selectedAsset.size,
      mimeType: selectedAsset.mimeType,
      width: selectedAsset.width,
      height: selectedAsset.height,
    });
  }, [selectedAsset, editingAltText, editingTitle, editingCaption, editingDescription, editingFocusKeyword]);

  const [folderQuery, setFolderQuery] = useState('');
  const [copiedAssetId, setCopiedAssetId] = useState<string | null>(null);

  const visibleFolders = useMemo(() => {
    const q = folderQuery.trim().toLowerCase();
    if (!q) return folders;
    return folders.filter((f) => f.name.toLowerCase().includes(q));
  }, [folders, folderQuery]);

  const totalVariantsCount = useMemo(
    () => media.reduce((acc, m) => acc + (m.variants?.length || m.mediaVariants?.length || 0), 0),
    [media]
  );

  const altCoveragePct = useMemo(
    () =>
      media.length > 0
        ? Math.round((media.filter((m) => m.altText && m.altText.trim().length > 0).length / media.length) * 100)
        : 100,
    [media]
  );

  const hasMediaFilters = Boolean(filterType || seoFilter !== 'all' || selectedFolder || search);

  const handleQuickCopyUrl = (e: React.MouseEvent, asset: MediaItem) => {
    e.stopPropagation();
    navigator.clipboard.writeText(asset.publicUrl);
    setCopiedAssetId(asset.id);
    setTimeout(() => setCopiedAssetId(null), 1800);
  };

  return (
    <ModuleGuard moduleId="media">
      <div className="admin-clean-ui space-y-4 max-w-[1440px] mx-auto">
        {/* ── Single-Row Studio Header (Never Crushes) ─────────────────────── */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Media Library</h1>
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground tabular-nums">
              {(totalCount || media.length).toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>Cloudflare R2</span>
            </span>
            {!canViewAllMedia && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                <Lock className="h-3 w-3" />
                <span>Your Uploads</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <Button
              size="sm"
              variant="outline"
              disabled={isSyncingR2}
              onClick={handleSyncR2}
              title="Scan and synchronize images from Cloudflare R2 bucket"
              className="h-9 px-3 text-xs font-medium gap-1.5 cursor-pointer bg-card"
            >
              <RefreshCw className={cn('h-3.5 w-3.5 text-amber-500 shrink-0', isSyncingR2 && 'animate-spin')} />
              <span>{isSyncingR2 ? 'Syncing…' : 'Sync R2'}</span>
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={handleCleanupTempFiles}
              title="Clean orphaned temp staging files older than 60 minutes"
              className="h-9 px-3 text-xs font-medium gap-1.5 cursor-pointer bg-card hidden sm:inline-flex"
            >
              <HardDrive className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <span className="hidden xl:inline">Temp Clean</span>
            </Button>

            <input
              type="file"
              multiple
              ref={fileInputRef}
              className="hidden"
              onChange={(e) => handleFilesSelected(e.target.files)}
            />
            <Button
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="h-9 px-4 text-xs font-semibold gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 shrink-0" />
              <span>Upload Media</span>
            </Button>
          </div>
        </div>

        {/* Limited User Scope Banner */}
        {!canViewAllMedia && user && (
          <div className="flex items-center justify-between px-4 py-2.5 rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <Lock className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span className="truncate">
                Showing media uploaded by <strong className="font-semibold text-foreground">{user.name}</strong>.
              </span>
            </div>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-amber-500/20 font-mono text-[10px] font-semibold shrink-0">
              RBAC
            </span>
          </div>
        )}

        {/* ── Compact Single-Row Telemetry Strip (keeps grid above the fold!) ─ */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border/60 rounded-xl border border-border/75 bg-card shadow-2xs overflow-hidden">
          <div className="px-4 py-3 flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-medium text-muted-foreground">Total Assets</div>
              <div className="text-lg font-bold text-foreground tabular-nums leading-tight mt-0.5">
                {(totalCount || media.length).toLocaleString()}
              </div>
            </div>
            <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <ImageIcon className="h-4 w-4" />
            </div>
          </div>

          <div className="px-4 py-3 flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-medium text-muted-foreground">WebP Variants</div>
              <div className="text-lg font-bold text-foreground tabular-nums leading-tight mt-0.5">
                {totalVariantsCount}
              </div>
            </div>
            <div className="h-8 w-8 rounded-lg bg-violet-500/10 text-violet-500 flex items-center justify-center shrink-0">
              <Layers className="h-4 w-4" />
            </div>
          </div>

          <div className="px-4 py-3 flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-medium text-muted-foreground">Alt SEO Coverage</div>
              <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums leading-tight mt-0.5">
                {altCoveragePct}%
              </div>
            </div>
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
              <Globe className="h-4 w-4" />
            </div>
          </div>

          <div className="px-4 py-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-muted-foreground">Crop Presets</div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-lg font-bold text-foreground tabular-nums leading-tight">
                  {presets.length}
                </span>
                <button
                  type="button"
                  onClick={() => setIsPresetModalOpen(true)}
                  className="text-[11px] font-medium text-primary hover:underline cursor-pointer"
                >
                  Manage
                </button>
              </div>
            </div>
            <div className="h-8 w-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
              <Sliders className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* ── Unified Media DAM Workspace Card ─────────────────────────────── */}
        <div className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
          {/* Top Single-Row Filter & View Toolbar */}
          <div className="px-3.5 py-2.5 border-b border-border/70 bg-muted/15 flex flex-wrap items-center justify-between gap-2.5">
            {/* Left: Search + Compact Filters */}
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
              <div className="relative flex-1 min-w-[180px] max-w-[280px]">
                <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  placeholder="Search media, alt text…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchMedia()}
                  className="h-[34px] pl-9 pr-7 text-xs bg-background border-border/80 rounded-lg"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      fetchMedia();
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <Select
                value={filterType || 'all'}
                onValueChange={(val) => setFilterType(val === 'all' ? '' : val)}
              >
                <SelectTrigger className="h-[34px] w-[114px] text-xs bg-background border-border/80 cursor-pointer shrink-0">
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="text-xs">All types</SelectItem>
                  <SelectItem value="image" className="text-xs">Images</SelectItem>
                  <SelectItem value="video" className="text-xs">Videos</SelectItem>
                  <SelectItem value="audio" className="text-xs">Audio</SelectItem>
                  <SelectItem value="application" className="text-xs">Documents</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={seoFilter}
                onValueChange={(val) => setSeoFilter(val as any)}
              >
                <SelectTrigger className="h-[34px] w-[124px] text-xs bg-background border-border/80 cursor-pointer shrink-0">
                  <SelectValue placeholder="All SEO" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="text-xs">All SEO</SelectItem>
                  <SelectItem value="missing_alt" className="text-xs">Missing Alt</SelectItem>
                  <SelectItem value="needs_work" className="text-xs">Needs Work (&lt;75)</SelectItem>
                  <SelectItem value="good" className="text-xs">Good SEO (75+)</SelectItem>
                </SelectContent>
              </Select>

              {canViewAllMedia && (
                <div className="inline-flex items-center rounded-lg border border-border/80 bg-background p-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setScopeFilter('all')}
                    className={cn(
                      'px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer',
                      scopeFilter === 'all'
                        ? 'bg-primary/12 text-primary font-semibold'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    onClick={() => setScopeFilter('mine')}
                    className={cn(
                      'px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer',
                      scopeFilter === 'mine'
                        ? 'bg-primary/12 text-primary font-semibold'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    Mine
                  </button>
                </div>
              )}

              {hasMediaFilters && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setFilterType('');
                    setSeoFilter('all');
                    setSelectedFolder('');
                    setSearch('');
                  }}
                  className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer gap-1 shrink-0"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </Button>
              )}
            </div>

            {/* Right: Bulk Select & Grid/List Switcher */}
            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                size="sm"
                variant={bulkMode ? 'default' : 'outline'}
                onClick={() => {
                  setBulkMode(!bulkMode);
                  setSelectedIds(new Set());
                }}
                className="h-[34px] px-2.5 text-xs font-medium gap-1.5 cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5 shrink-0" />
                <span>{bulkMode ? 'Done' : 'Select'}</span>
              </Button>

              <div className="inline-flex items-center rounded-lg border border-border/80 bg-background p-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'h-7 w-7 rounded-md flex items-center justify-center transition-colors cursor-pointer',
                    viewMode === 'grid'
                      ? 'bg-primary/12 text-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                  title="Grid View"
                  aria-label="Grid View"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'h-7 w-7 rounded-md flex items-center justify-center transition-colors cursor-pointer',
                    viewMode === 'list'
                      ? 'bg-primary/12 text-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                  title="List View"
                  aria-label="List View"
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Contextual Bulk Action Bar */}
          {bulkMode && (
            <div className="px-4 py-2.5 border-b border-primary/20 bg-primary/[0.06] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (selectedIds.size === filteredMedia.length) {
                      setSelectedIds(new Set());
                    } else {
                      setSelectedIds(new Set(filteredMedia.map((m) => m.id)));
                    }
                  }}
                  className="h-8 px-2.5 text-xs font-medium cursor-pointer bg-card"
                >
                  {selectedIds.size === filteredMedia.length ? 'Deselect All' : 'Select All'}
                </Button>
                <span className="text-xs text-foreground font-medium tabular-nums">
                  {selectedIds.size} of {filteredMedia.length} selected
                </span>
              </div>

              <Button
                size="sm"
                variant="destructive"
                disabled={selectedIds.size === 0}
                onClick={handleBulkDelete}
                className="h-8 px-3 text-xs gap-1.5 font-medium cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5 shrink-0" />
                <span>Delete ({selectedIds.size})</span>
              </Button>
            </div>
          )}

          {/* Split DAM Body: Scrollable Folder Rail (Left) + Asset Canvas (Right) */}
          <div className="flex flex-col lg:flex-row min-h-[520px]">
            {/* Left Folder Rail (bounded scrollable height — zero 2,200px sprawl!) */}
            <aside className="lg:w-[216px] xl:w-[232px] shrink-0 border-b lg:border-b-0 lg:border-r border-border/70 bg-muted/10 flex flex-col">
              <div className="px-3 py-2.5 border-b border-border/60 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Folder className="h-3.5 w-3.5 text-primary" />
                  <span>Folders</span>
                  <span className="text-[11px] font-mono text-muted-foreground font-normal">
                    ({folders.length})
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const name = prompt('Enter new folder name:');
                    if (name && name.trim()) {
                      handleCreateFolder(name.trim());
                    }
                  }}
                  className="h-6 w-6 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer transition-colors"
                  title="Create New Folder"
                  aria-label="Create New Folder"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {folders.length > 8 && (
                <div className="px-2.5 pt-2">
                  <Input
                    value={folderQuery}
                    onChange={(e) => setFolderQuery(e.target.value)}
                    placeholder="Filter folders…"
                    className="h-8 text-xs bg-background/80 border-border/70"
                  />
                </div>
              )}

              <div className="p-2 space-y-0.5 max-h-[180px] lg:max-h-[560px] overflow-y-auto thin-scrollbar">
                <button
                  type="button"
                  onClick={() => setSelectedFolder('')}
                  className={cn(
                    'w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer',
                    selectedFolder === ''
                      ? 'bg-primary/12 text-primary font-semibold'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/60 font-medium'
                  )}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Folder className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">All Media</span>
                  </span>
                  <span className="text-[11px] font-mono tabular-nums opacity-80 shrink-0">
                    {totalCount || media.length}
                  </span>
                </button>

                {visibleFolders.map((f) => {
                  const active = selectedFolder === f.id;
                  return (
                    <div key={f.id} className="group flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => setSelectedFolder(f.id)}
                        className={cn(
                          'flex-1 min-w-0 flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer',
                          active
                            ? 'bg-primary/12 text-primary font-semibold'
                            : 'text-muted-foreground hover:text-foreground hover:bg-muted/60 font-medium'
                        )}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <Folder className="h-3.5 w-3.5 shrink-0 opacity-75" />
                          <span className="truncate">{f.name}</span>
                        </span>
                        <span className="text-[11px] font-mono tabular-nums opacity-75 shrink-0">
                          {f._count?.media || 0}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteFolder(e, f.id, f.name)}
                        className="h-6 w-6 rounded-md opacity-0 group-hover:opacity-100 flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer transition-all shrink-0"
                        title={`Delete folder ${f.name}`}
                        aria-label={`Delete folder ${f.name}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </aside>

            {/* Right Asset Canvas */}
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div className="p-4">
                {loading ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="rounded-xl border border-border/60 overflow-hidden animate-pulse">
                        <div className="aspect-[4/3] bg-muted/60" />
                        <div className="p-2.5 space-y-1.5">
                          <div className="h-3.5 bg-muted rounded w-3/4" />
                          <div className="h-3 bg-muted/60 rounded w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : filteredMedia.length === 0 ? (
                  <div className="py-16 text-center">
                    <div className="h-12 w-12 rounded-full bg-muted/60 flex items-center justify-center mx-auto mb-3">
                      <ImageIcon className="h-5 w-5 text-muted-foreground/50" />
                    </div>
                    <p className="font-semibold text-foreground text-sm">No media assets found</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Try clearing your active filters or upload a new image to Cloudflare R2.
                    </p>
                    <Button
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-4 h-8 text-xs gap-1.5 cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload Media</span>
                    </Button>
                  </div>
                ) : viewMode === 'grid' ? (
                  /* ── 1. MODERN DAM GRID VIEW ────────────────────────────── */
                  <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5">
                    {filteredMedia.map((asset, index) => {
                      const isImage = asset.mimeType.startsWith('image/');
                      const isSelected = selectedIds.has(asset.id);
                      const seo = evaluateImageSeo({
                        filename: asset.filename,
                        altText: asset.altText,
                        title: asset.title || asset.metadata?.title,
                        focusKeyword: asset.focusKeyword || asset.metadata?.focusKeyword,
                        size: asset.size,
                        mimeType: asset.mimeType,
                      });
                      const ext = (asset.mimeType === 'image/webp' ? 'WEBP' : asset.mimeType.split('/')[1] || 'FILE').toUpperCase();

                      return (
                        <div
                          key={asset.id}
                          onClick={() => {
                            if (bulkMode) {
                              const next = new Set(selectedIds);
                              if (isSelected) next.delete(asset.id);
                              else next.add(asset.id);
                              setSelectedIds(next);
                            } else {
                              handleSelectAsset(asset, index);
                            }
                          }}
                          className={cn(
                            'group relative rounded-xl border bg-background/60 overflow-hidden cursor-pointer transition-all duration-150 flex flex-col hover:border-primary/50 hover:shadow-md',
                            isSelected ? 'border-primary ring-2 ring-primary/35' : 'border-border/70'
                          )}
                        >
                          {/* Crisp 4:3 Thumbnail */}
                          <div className="aspect-[4/3] bg-muted/40 flex items-center justify-center overflow-hidden relative select-none">
                            <MediaThumbnail
                              src={asset.publicUrl}
                              alt={asset.altText || asset.originalName}
                              isImage={isImage}
                              className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                            />

                            {/* Subtle top gradient for crisp badge legibility */}
                            <div className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-black/45 to-transparent" />

                            {/* Top-Left: SEO Score Pill */}
                            <div className="absolute top-2 left-2 z-10">
                              {asset.altText && asset.altText.trim() ? (
                                <span
                                  className={cn(
                                    'inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-mono font-semibold backdrop-blur-md border',
                                    seo.grade === 'Good'
                                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/35'
                                      : 'bg-amber-950/80 text-amber-300 border-amber-500/35'
                                  )}
                                >
                                  SEO {seo.score}
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-rose-950/85 text-rose-300 border border-rose-500/40 backdrop-blur-md">
                                  No Alt
                                </span>
                              )}
                            </div>

                            {/* Top-Right: Checkbox (bulk mode) OR Hover Quick-Copy */}
                            <div className="absolute top-2 right-2 z-10">
                              {bulkMode ? (
                                <div
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const next = new Set(selectedIds);
                                    if (isSelected) next.delete(asset.id);
                                    else next.add(asset.id);
                                    setSelectedIds(next);
                                  }}
                                  className={cn(
                                    'h-5 w-5 rounded-md border flex items-center justify-center transition-colors',
                                    isSelected
                                      ? 'border-primary bg-primary text-primary-foreground'
                                      : 'border-white/70 bg-black/40 backdrop-blur-xs'
                                  )}
                                >
                                  {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={(e) => handleQuickCopyUrl(e, asset)}
                                  className="h-7 w-7 rounded-lg bg-black/60 hover:bg-black/80 text-white backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer border border-white/15"
                                  title="Copy public URL"
                                  aria-label="Copy public URL"
                                >
                                  {copiedAssetId === asset.id ? (
                                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                                  ) : (
                                    <Copy className="h-3.5 w-3.5" />
                                  )}
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Clean 2-Line Asset Footer */}
                          <div className="p-2.5 space-y-1.5 bg-card">
                            <div
                              className="font-medium text-xs text-foreground truncate"
                              title={asset.title || asset.filename}
                            >
                              {asset.title || asset.filename}
                            </div>
                            <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                              <span className="tabular-nums truncate">
                                {(asset.size / 1024).toFixed(1)} KB
                                {asset.width && asset.height ? ` · ${asset.width}×${asset.height}` : ''}
                              </span>
                              <span className="px-1.5 py-0 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono text-[10px] font-semibold shrink-0">
                                {ext}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* ── 2. CLEAN ZERO-OVERFLOW LIST VIEW ───────────────────── */
                  <div className="overflow-x-auto thin-scrollbar rounded-xl border border-border/70">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-muted/30 border-b border-border/70 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        <tr>
                          {bulkMode && <th className="py-2.5 px-3 w-8" />}
                          <th className="py-2.5 px-3 w-14">Asset</th>
                          <th className="py-2.5 px-3">Title &amp; File</th>
                          <th className="py-2.5 px-3 w-28">SEO</th>
                          <th className="py-2.5 px-3 w-32 hidden md:table-cell">Size</th>
                          <th className="py-2.5 px-3 w-24 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/55">
                        {filteredMedia.map((asset, index) => {
                          const isImage = asset.mimeType.startsWith('image/');
                          const isSelected = selectedIds.has(asset.id);
                          const seo = evaluateImageSeo({
                            filename: asset.filename,
                            altText: asset.altText,
                            title: asset.title || asset.metadata?.title,
                            focusKeyword: asset.focusKeyword || asset.metadata?.focusKeyword,
                            size: asset.size,
                            mimeType: asset.mimeType,
                          });

                          return (
                            <tr
                              key={asset.id}
                              onClick={() => {
                                if (bulkMode) {
                                  const next = new Set(selectedIds);
                                  if (isSelected) next.delete(asset.id);
                                  else next.add(asset.id);
                                  setSelectedIds(next);
                                } else {
                                  handleSelectAsset(asset, index);
                                }
                              }}
                              className={cn(
                                'hover:bg-muted/35 cursor-pointer transition-colors',
                                isSelected && 'bg-primary/[0.06]'
                              )}
                            >
                              {bulkMode && (
                                <td className="py-2.5 px-3" onClick={(e) => e.stopPropagation()}>
                                  <Checkbox
                                    checked={isSelected}
                                    onCheckedChange={() => {
                                      const next = new Set(selectedIds);
                                      if (isSelected) next.delete(asset.id);
                                      else next.add(asset.id);
                                      setSelectedIds(next);
                                    }}
                                  />
                                </td>
                              )}
                              <td className="py-2.5 px-3">
                                <div className="h-10 w-10 rounded-lg overflow-hidden bg-muted/50 border border-border/60 flex items-center justify-center shrink-0">
                                  <MediaThumbnail
                                    src={asset.publicUrl}
                                    alt={asset.altText || ''}
                                    isImage={isImage}
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                              </td>
                              <td className="py-2.5 px-3 min-w-0 max-w-[260px]">
                                <div className="font-medium text-xs text-foreground truncate">
                                  {asset.title || asset.filename}
                                </div>
                                <div className="text-[11px] text-muted-foreground font-mono truncate">
                                  {asset.filename}
                                </div>
                              </td>
                              <td className="py-2.5 px-3">
                                <span
                                  className={cn(
                                    'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold border',
                                    seo.grade === 'Good'
                                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                                      : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25'
                                  )}
                                >
                                  SEO {seo.score}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-xs text-muted-foreground hidden md:table-cell whitespace-nowrap">
                                <div>{(asset.size / 1024).toFixed(1)} KB</div>
                                <div className="text-[11px] opacity-75">
                                  {asset.width && asset.height ? `${asset.width}×${asset.height}` : asset.mimeType.split('/')[1]}
                                </div>
                              </td>
                              <td className="py-2.5 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                                <div className="inline-flex items-center gap-1">
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={(e) => handleQuickCopyUrl(e, asset)}
                                    className="h-7 w-7 cursor-pointer"
                                    title="Copy URL"
                                  >
                                    {copiedAssetId === asset.id ? (
                                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                                    ) : (
                                      <Copy className="h-3.5 w-3.5" />
                                    )}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleSelectAsset(asset, index)}
                                    className="h-7 px-2 text-xs cursor-pointer"
                                  >
                                    Inspect
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Clean Attached Pagination Footer */}
              <div className="px-4 py-3 border-t border-border/70 bg-muted/15 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
                <span className="tabular-nums whitespace-nowrap">
                  Showing{' '}
                  <strong className="font-semibold text-foreground">
                    {filteredMedia.length === 0 ? 0 : (page - 1) * limit + 1}–
                    {Math.min(page * limit, totalCount || filteredMedia.length)}
                  </strong>{' '}
                  of <strong className="font-semibold text-foreground">{(totalCount || filteredMedia.length).toLocaleString()}</strong> assets
                </span>

                {totalPages > 1 && (
                  <div className="flex items-center gap-1.5 whitespace-nowrap">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1 || loading}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="h-8 px-2.5 gap-1 text-xs cursor-pointer bg-background"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span>Prev</span>
                    </Button>
                    <span className="px-2 text-xs tabular-nums">
                      Page <strong className="font-semibold text-foreground">{page}</strong> of{' '}
                      <strong className="font-semibold text-foreground">{totalPages}</strong>
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= totalPages || loading}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="h-8 px-2.5 gap-1 text-xs cursor-pointer bg-background"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* 1. SHADCN DIALOG: INTERACTIVE UPLOAD & FOCAL POINT MODAL */}
        {/* ------------------------------------------------------------- */}
        <Dialog
          open={isUploadModalOpen}
          onOpenChange={(open) => {
            if (!open) {
              setIsUploadModalOpen(false);
              if (previewUrl) URL.revokeObjectURL(previewUrl);
            }
          }}
        >
          <DialogContent className="max-w-4xl max-h-[90vh] p-0 gap-0 overflow-hidden flex flex-col sm:rounded-2xl">
            <DialogHeader className="px-6 py-4 border-b shrink-0 bg-card">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <Sparkles className="h-4 w-4" />
                </div>
                <DialogTitle className="text-base font-bold">Configure Auto-Crop & Focal Point</DialogTitle>
              </div>
              <DialogDescription className="text-xs text-muted-foreground pl-9 text-left">
                Click the preview image to position the focal center point. Choose the target crop presets to generate.
              </DialogDescription>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto p-6 max-h-[calc(90vh-130px)]">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Image Preview with Crosshair */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
                      <Crosshair className="h-3.5 w-3.5 text-primary" />
                      <span>Focal Point Position</span>
                    </Label>
                    <Badge variant="secondary" className="font-mono text-[11px] px-2 py-0.5">
                      X: {focalX.toFixed(2)}, Y: {focalY.toFixed(2)}
                    </Badge>
                  </div>

                  <div
                    ref={imagePreviewRef}
                    onClick={handleFocalPointClick}
                    className="relative rounded-xl border bg-slate-950 flex items-center justify-center h-72 sm:h-80 w-full overflow-hidden cursor-crosshair select-none ring-1 ring-border/50 shadow-inner group"
                  >
                    {previewUrl && (
                      <img
                        src={previewUrl}
                        alt="Upload Preview"
                        className="max-h-full max-w-full object-contain pointer-events-none"
                      />
                    )}

                    <div
                      className="absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-75 flex items-center justify-center z-10"
                      style={{ left: `${focalX * 100}%`, top: `${focalY * 100}%` }}
                    >
                      <div className="w-8 h-8 rounded-full border-2 border-primary bg-primary/25 backdrop-blur-xs shadow-xl flex items-center justify-center animate-pulse">
                        <div className="w-2 h-2 rounded-full bg-primary ring-2 ring-white" />
                      </div>
                    </div>

                    <div className="absolute bottom-2.5 left-2.5 text-[10px] bg-black/75 text-white/90 px-2.5 py-1 rounded-md backdrop-blur-sm pointer-events-none flex items-center gap-1.5 border border-white/10 shadow-sm">
                      <Crosshair className="h-3 w-3 text-primary" />
                      <span>Click anywhere to position crop center</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                    <span className="text-[11px]">Quick positions:</span>
                    <div className="flex gap-1.5">
                      {[
                        { label: 'Center', x: 0.5, y: 0.5 },
                        { label: 'Top', x: 0.5, y: 0.2 },
                        { label: 'Bottom', x: 0.5, y: 0.8 },
                        { label: 'Left', x: 0.2, y: 0.5 },
                        { label: 'Right', x: 0.8, y: 0.5 },
                      ].map((pos) => (
                        <Button
                          key={pos.label}
                          type="button"
                          size="sm"
                          variant={focalX === pos.x && focalY === pos.y ? 'default' : 'outline'}
                          onClick={() => {
                            setFocalX(pos.x);
                            setFocalY(pos.y);
                          }}
                          className="h-6 px-2 text-[10px] font-medium"
                        >
                          {pos.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Column: Presets & SEO Filename */}
                <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-2 p-3 rounded-xl border bg-muted/25">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="customSeoName" className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
                        <Globe className="h-3.5 w-3.5 text-primary" />
                        <span>SEO Friendly Image Name</span>
                      </Label>
                      <Badge variant="outline" className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono border-emerald-500/30">
                        Primary Filename
                      </Badge>
                    </div>
                    <Input
                      id="customSeoName"
                      value={customSeoName}
                      onChange={(e) => setCustomSeoName(toSeoFriendlyName(e.target.value))}
                      placeholder="e.g. modern-living-room-decor-2026"
                      className="h-8 font-mono text-xs"
                    />
                    <div className="space-y-1 text-[11px] pt-0.5">
                      <div className="flex items-center justify-between text-muted-foreground">
                        <span>Resulting Filename:</span>
                        <span className="font-mono text-foreground font-semibold">{customSeoName || 'image'}.webp</span>
                      </div>
                    </div>
                  </div>

                  {/* Presets Grid */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
                        <Layers className="h-3.5 w-3.5 text-primary" />
                        <span>Target Presets ({selectedPresetSlugs.length})</span>
                      </Label>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="link"
                          size="sm"
                          onClick={() =>
                            setSelectedPresetSlugs(presets.filter((p) => p.isDefault).map((p) => p.slug))
                          }
                          className="h-auto p-0 text-[11px] text-primary"
                        >
                          Defaults
                        </Button>
                        <span className="text-muted-foreground/60 text-[11px]">|</span>
                        <Button
                          type="button"
                          variant="link"
                          size="sm"
                          onClick={() => setSelectedPresetSlugs(presets.map((p) => p.slug))}
                          className="h-auto p-0 text-[11px] text-primary"
                        >
                          All
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 max-h-64 sm:max-h-72 overflow-y-auto pr-1">
                      {presets.map((p) => {
                        const isSelected = selectedPresetSlugs.includes(p.slug);
                        return (
                          <div
                            key={p.slug}
                            onClick={() => togglePresetSelection(p.slug)}
                            className={`p-2.5 rounded-lg border text-left text-xs transition-all flex flex-col justify-between cursor-pointer ${
                              isSelected
                                ? 'border-primary bg-primary/10 text-foreground font-medium ring-1 ring-primary/60 shadow-xs'
                                : 'border-border/70 bg-card text-muted-foreground hover:bg-muted/40 hover:border-border'
                            }`}
                          >
                            <div className="flex items-center justify-between w-full mb-1">
                              <Label htmlFor={p.slug} className="font-semibold text-foreground text-[11px] cursor-pointer">
                                {p.name}
                              </Label>
                              <Checkbox
                                id={p.slug}
                                checked={isSelected}
                                onCheckedChange={() => togglePresetSelection(p.slug)}
                                className="h-3.5 w-3.5"
                              />
                            </div>
                            <span className="font-mono text-[10px] text-muted-foreground">
                              {p.width} × {p.height} px ({p.fit})
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <DialogFooter className="pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsUploadModalOpen(false)}
                      size="sm"
                      className="text-xs"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        startPipelineUpload(pendingFiles, selectedPresetSlugs, focalX, focalY, customSeoName)
                      }
                      className="text-xs font-semibold gap-1.5"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Start Pipeline Upload</span>
                    </Button>
                  </DialogFooter>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* ------------------------------------------------------------- */}
        {/* 2. SHADCN DIALOG: PIPELINE PROGRESS */}
        {/* ------------------------------------------------------------- */}
        <Dialog open={isProcessingModalOpen} onOpenChange={() => {}}>
          <DialogContent className="max-w-md p-0 gap-0 overflow-hidden sm:rounded-2xl">
            <DialogHeader className="px-6 py-4 border-b bg-card">
              <DialogTitle className="text-base font-bold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <span>Media Processing Pipeline</span>
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground text-left">
                Auto-Crop → JPEG → WebP → Cloudflare R2 execution
              </DialogDescription>
            </DialogHeader>

            <div className="p-6 space-y-5">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-foreground">{processingComplete ? 'Completed Successfully!' : 'Processing Image Assets...'}</span>
                  <span className="font-mono text-primary">{processingProgress}%</span>
                </div>
                <Progress value={processingProgress} />
              </div>

              <div className="space-y-2.5 pt-2 border-t text-xs">
                {PIPELINE_STEPS.map((step, idx) => {
                  const stepIndex = PIPELINE_STEPS.findIndex((s) => s.id === currentStep);
                  const isDone = processingComplete || idx < stepIndex;
                  const isCurrent = !processingComplete && idx === stepIndex;

                  return (
                    <div
                      key={step.id}
                      className={`flex items-center gap-2.5 transition-colors ${
                        isDone
                          ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                          : isCurrent
                          ? 'text-primary font-semibold'
                          : 'text-muted-foreground/60'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                      ) : isCurrent ? (
                        <div className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin shrink-0" />
                      ) : (
                        <div className="h-4 w-4 rounded-full border border-muted-foreground/30 shrink-0" />
                      )}
                      <span className="text-[11px] leading-tight">{step.label}</span>
                    </div>
                  );
                })}
              </div>

              {processingError && (
                <div className="p-3.5 rounded-lg bg-destructive/15 border border-destructive/30 text-destructive text-xs space-y-1">
                  <div className="font-semibold flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>Processing Failed</span>
                  </div>
                  <p className="text-[11px] leading-relaxed">{processingError}</p>
                </div>
              )}
            </div>

            {processingError && (
              <DialogFooter className="p-4 border-t bg-muted/20">
                <Button size="sm" variant="outline" onClick={() => setIsProcessingModalOpen(false)}>
                  Close
                </Button>
              </DialogFooter>
            )}
          </DialogContent>
        </Dialog>

        {/* ------------------------------------------------------------- */}
        {/* 3. WORDPRESS ATTACHMENT DETAILS MODAL & IMAGE SEO INSPECTOR */}
        {/* ------------------------------------------------------------- */}
        <Dialog
          open={isInspectorOpen}
          onOpenChange={(open) => {
            if (!open) {
              setIsInspectorOpen(false);
              setSelectedAsset(null);
            }
          }}
        >
          {selectedAsset && (
            <DialogContent className="w-[96vw] max-w-[1440px] h-[92vh] max-h-[92vh] p-0 gap-0 overflow-hidden flex flex-col sm:rounded-2xl">
              {/* Modal Header with Previous / Next Asset Navigation */}
              <DialogHeader className="px-6 py-3.5 border-b shrink-0 bg-card flex flex-row items-center justify-between space-y-0 pr-14">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Globe className="h-4 w-4 text-emerald-500 shrink-0" />
                  <DialogTitle className="text-base font-bold truncate">
                    Attachment Details
                  </DialogTitle>
                  <Badge variant="secondary" className="font-mono text-[10px] hidden sm:inline-flex">
                    {selectedAssetIndex + 1} of {filteredMedia.length}
                  </Badge>
                  {liveSeo && (
                    <Badge
                      className={cn(
                        'text-[10px] font-mono font-semibold px-2 py-0.5',
                        liveSeo.score >= 80
                          ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                          : liveSeo.score >= 50
                          ? 'bg-amber-500/15 text-amber-500 border border-amber-500/30'
                          : 'bg-rose-500/15 text-rose-500 border border-rose-500/30'
                      )}
                    >
                      Image SEO: {liveSeo.score}/100 ({liveSeo.grade})
                    </Badge>
                  )}
                </div>

                {/* Previous & Next Navigation Buttons */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handlePrevAsset}
                    disabled={filteredMedia.length <= 1}
                    className="h-7 w-7 p-0 cursor-pointer"
                    title="Previous Image (← Left Arrow)"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleNextAsset}
                    disabled={filteredMedia.length <= 1}
                    className="h-7 w-7 p-0 cursor-pointer"
                    title="Next Image (→ Right Arrow)"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </DialogHeader>

              {/* Modal Body: 2 Balanced Columns with Segmented Inspector */}
              <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
                {/* Left Column: Visual Stage, Full Preview, Action Bar & Variants */}
                <div className="lg:col-span-7 flex flex-col min-h-0 border-r bg-muted/15 p-6 overflow-y-auto space-y-4">
                  {/* Image Viewport Container */}
                  <div className="rounded-xl border bg-slate-950 flex items-center justify-center h-80 sm:h-96 lg:h-[460px] overflow-hidden relative shadow-inner select-none group">
                    {selectedAsset.mimeType.startsWith('image/') ? (
                      <img
                        src={selectedAsset.publicUrl}
                        alt={editingAltText || selectedAsset.altText || ''}
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <File className="h-16 w-16 text-muted-foreground" />
                    )}

                    {/* Dimensions Overlay */}
                    {selectedAsset.width && selectedAsset.height && (
                      <div className="absolute top-3 left-3 bg-black/75 backdrop-blur-sm text-white/90 text-[11px] font-mono px-2.5 py-1 rounded-md border border-white/10">
                        {selectedAsset.width} × {selectedAsset.height} px
                      </div>
                    )}

                    {/* Format Badge Overlay */}
                    <div className="absolute top-3 right-3 bg-black/75 backdrop-blur-sm text-emerald-400 text-[11px] font-mono font-bold px-2.5 py-1 rounded-md border border-white/10 uppercase">
                      {selectedAsset.mimeType === 'image/webp' ? 'WEBP' : selectedAsset.mimeType.split('/')[1]}
                    </div>

                    {/* Fullscreen New Tab Link */}
                    <a
                      href={selectedAsset.publicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute bottom-3 right-3 bg-black/75 hover:bg-black text-white/90 p-2 rounded-lg border border-white/10 transition-colors"
                      title="Open Image in Full Resolution"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>

                  {/* Quick Tools & Downloads Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setPendingFiles([]);
                          setPreviewUrl(selectedAsset.publicUrl);
                          setCustomSeoName(selectedAsset.seoName || selectedAsset.filename.replace(/\.webp$/, ''));
                          setFocalX(selectedAsset.focalX || 0.5);
                          setFocalY(selectedAsset.focalY || 0.5);
                          setIsUploadModalOpen(true);
                        }}
                        className="h-8 text-xs gap-1.5 cursor-pointer"
                      >
                        <Crosshair className="h-3.5 w-3.5 text-primary" />
                        <span>Edit Focal Point</span>
                      </Button>

                      <a
                        href={selectedAsset.publicUrl}
                        download={selectedAsset.filename}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border text-xs font-medium hover:bg-muted transition-colors text-foreground"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download</span>
                      </a>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyUrlToClipboard(selectedAsset.publicUrl)}
                        className="h-8 text-xs gap-1.5 cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy URL</span>
                      </Button>
                    </div>

                    {selectedAsset.usageCount > 0 ? (
                      <Badge variant="secondary" className="text-[10px] text-amber-500 bg-amber-500/10 border-amber-500/20">
                        {selectedAsset.usageCount} content reference(s)
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-[10px] text-emerald-500 bg-emerald-500/10 border-emerald-500/20">
                        Zero active references
                      </Badge>
                    )}
                  </div>

                  {/* Generated WebP Variants Grid */}
                  <div className="space-y-2 pt-2 border-t">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
                        <Layers className="h-3.5 w-3.5 text-primary" />
                        <span>Generated WebP Variants ({assetVariants.length})</span>
                      </Label>
                      <Badge variant="outline" className="text-[10px] font-mono">
                        {selectedAsset.storageDriver === 'cloudflare_r2' ? 'Cloudflare R2' : 'R2 Mock'}
                      </Badge>
                    </div>

                    {loadingVariants ? (
                      <div className="text-xs text-muted-foreground py-3 text-center">Loading variants...</div>
                    ) : assetVariants.length === 0 ? (
                      <div className="text-xs text-muted-foreground py-2 text-center border rounded-lg bg-card">
                        No crop variants generated for this asset.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                        {assetVariants.map((v) => (
                          <div
                            key={v.id || v.presetSlug}
                            className="flex items-center justify-between p-2 rounded-lg bg-card border text-xs gap-2 shadow-2xs hover:border-primary/40 transition-colors"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-foreground capitalize truncate text-[11px]">
                                {v.presetName || v.presetSlug}
                              </p>
                              <p className="text-[10px] font-mono text-muted-foreground">
                                {v.width}×{v.height} px • {(v.fileSize / 1024).toFixed(1)} KB
                              </p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => copyUrlToClipboard(v.publicUrl)}
                                className="h-6 w-6 p-0 cursor-pointer"
                                title="Copy Variant URL"
                              >
                                <Copy className="h-3 w-3" />
                              </Button>
                              <a
                                href={v.publicUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center h-6 w-6 rounded hover:bg-muted text-muted-foreground"
                                title="Open variant in new tab"
                              >
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column: Segmented Inspector with Tabs */}
                <div className="lg:col-span-5 flex flex-col min-h-0 bg-card">
                  {/* Top Meta Strip & Segmented Tabs Switcher */}
                  <div className="p-4 border-b bg-muted/20 shrink-0 space-y-3">
                    {/* File Quick Summary */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-foreground truncate" title={selectedAsset.filename}>
                          {selectedAsset.filename}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-muted-foreground font-mono">
                          <span>{selectedAsset.mimeType}</span>
                          <span>•</span>
                          <span>{(selectedAsset.size / 1024).toFixed(1)} KB</span>
                          {selectedAsset.width && (
                            <>
                              <span>•</span>
                              <span>{selectedAsset.width}×{selectedAsset.height}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[10px] font-mono shrink-0">
                        {new Date(selectedAsset.createdAt).toLocaleDateString()}
                      </Badge>
                    </div>

                    {/* Segmented Control Tabs */}
                    <div className="grid grid-cols-3 gap-1 p-1 bg-muted/60 rounded-lg border text-xs">
                      <button
                        type="button"
                        onClick={() => setInspectorTab('seo')}
                        className={cn(
                          'flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md font-medium text-xs transition-all cursor-pointer',
                          inspectorTab === 'seo'
                            ? 'bg-background text-foreground shadow-xs font-semibold'
                            : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Image SEO</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectorTab('editorial')}
                        className={cn(
                          'flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md font-medium text-xs transition-all cursor-pointer',
                          inspectorTab === 'editorial'
                            ? 'bg-background text-foreground shadow-xs font-semibold'
                            : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        <FileText className="h-3.5 w-3.5 text-blue-500" />
                        <span>Editorial</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectorTab('storage')}
                        className={cn(
                          'flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md font-medium text-xs transition-all cursor-pointer',
                          inspectorTab === 'storage'
                            ? 'bg-background text-foreground shadow-xs font-semibold'
                            : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        <HardDrive className="h-3.5 w-3.5 text-amber-500" />
                        <span>Storage & R2</span>
                      </button>
                    </div>
                  </div>

                  {/* Scrollable Tab Contents */}
                  <div className="flex-1 overflow-y-auto p-5 space-y-4 min-h-0">
                    {/* ------------------- TAB 1: IMAGE SEO ------------------- */}
                    {inspectorTab === 'seo' && (
                      <div className="space-y-4 animate-in fade-in-50 duration-200">
                        {/* Rank Markup Live Image SEO Box */}
                        {liveSeo && (
                          <div className="p-3.5 rounded-xl border bg-gradient-to-br from-card to-muted/30 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-emerald-500" />
                                <span className="text-xs font-bold text-foreground">Rank Markup Image SEO</span>
                              </div>
                              <Badge
                                className={cn(
                                  'text-xs font-mono font-bold px-2 py-0.5',
                                  liveSeo.score >= 80
                                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                    : liveSeo.score >= 50
                                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                                    : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                                )}
                              >
                                Score: {liveSeo.score}/100 ({liveSeo.grade})
                              </Badge>
                            </div>

                            {/* Progress Meter */}
                            <Progress value={liveSeo.score} className="h-1.5" />

                            {/* 2-Column Responsive Checklist Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                              {liveSeo.checks.map((chk) => (
                                <div key={chk.id} className="flex items-start gap-1.5 p-1.5 rounded-md bg-card/60 border border-border/50">
                                  {chk.status === 'passed' ? (
                                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                                  ) : chk.status === 'warning' ? (
                                    <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                                  ) : (
                                    <X className="h-3.5 w-3.5 text-rose-500 shrink-0 mt-0.5" />
                                  )}
                                  <div className="text-[11px] leading-tight min-w-0 flex-1">
                                    <p className="font-semibold text-foreground truncate">{chk.title}</p>
                                    <p className="text-[10px] text-muted-foreground line-clamp-2">{chk.message}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Focus Keyword */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <Label htmlFor="focusKeyword" className="text-xs font-semibold text-foreground">
                              Target Focus Keyword
                            </Label>
                            <span className="text-[10px] text-muted-foreground">For Image SEO</span>
                          </div>
                          <Input
                            id="focusKeyword"
                            value={editingFocusKeyword}
                            onChange={(e) => setEditingFocusKeyword(e.target.value)}
                            placeholder="e.g. school campus, modern building..."
                            className="h-8 text-xs"
                          />
                        </div>

                        {/* Alternative Text (Alt Text) */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <Label htmlFor="altText" className="text-xs font-semibold text-foreground flex items-center gap-1">
                              <span>Alternative Text (Alt Text)</span>
                              <span className="text-rose-500 font-bold">*</span>
                            </Label>
                            <div className="flex items-center gap-2">
                              <span
                                className={cn(
                                  'text-[10px] font-mono',
                                  editingAltText.length > 125 ? 'text-amber-500 font-bold' : 'text-muted-foreground'
                                )}
                              >
                                {editingAltText.length}/125 chars
                              </span>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={handleSuggestAlt}
                                className="h-6 px-1.5 text-[10px] text-primary gap-1 cursor-pointer hover:bg-primary/10"
                                title="Auto-generate alt text from filename"
                              >
                                <Sparkles className="h-3 w-3" />
                                <span>Suggest Alt</span>
                              </Button>
                            </div>
                          </div>

                          <Textarea
                            id="altText"
                            rows={2}
                            value={editingAltText}
                            onChange={(e) => setEditingAltText(e.target.value)}
                            placeholder="Describe the image purpose for screen readers and Google Image search..."
                            className="text-xs resize-none"
                          />
                          <p className="text-[10px] text-muted-foreground leading-tight">
                            Describe the purpose and subject of the image. Leave blank only if purely decorative (WCAG 2.1 AA).
                          </p>
                        </div>

                        {/* Image Title */}
                        <div className="space-y-1">
                          <Label htmlFor="imgTitle" className="text-xs font-semibold text-foreground">
                            Image Title
                          </Label>
                          <Input
                            id="imgTitle"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            placeholder="Image title for galleries and indexers..."
                            className="h-8 text-xs"
                          />
                        </div>
                      </div>
                    )}

                    {/* ----------------- TAB 2: EDITORIAL & CONTENT ----------------- */}
                    {inspectorTab === 'editorial' && (
                      <div className="space-y-4 animate-in fade-in-50 duration-200">
                        {/* Image Title */}
                        <div className="space-y-1">
                          <Label htmlFor="editImgTitle" className="text-xs font-semibold text-foreground">
                            Title
                          </Label>
                          <Input
                            id="editImgTitle"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            placeholder="Display title for this media asset..."
                            className="h-8 text-xs"
                          />
                        </div>

                        {/* Caption */}
                        <div className="space-y-1">
                          <Label htmlFor="caption" className="text-xs font-semibold text-foreground">
                            Caption
                          </Label>
                          <Textarea
                            id="caption"
                            rows={2}
                            value={editingCaption}
                            onChange={(e) => setEditingCaption(e.target.value)}
                            placeholder="Caption displayed directly below the image on articles & pages..."
                            className="text-xs resize-none"
                          />
                          <p className="text-[10px] text-muted-foreground">
                            Rendered inside the &lt;figcaption&gt; block when inserted into articles.
                          </p>
                        </div>

                        {/* Description */}
                        <div className="space-y-1">
                          <Label htmlFor="description" className="text-xs font-semibold text-foreground">
                            Description
                          </Label>
                          <Textarea
                            id="description"
                            rows={3}
                            value={editingDescription}
                            onChange={(e) => setEditingDescription(e.target.value)}
                            placeholder="Extended background, photographer credits, and archival notes..."
                            className="text-xs resize-none"
                          />
                          <p className="text-[10px] text-muted-foreground">
                            Stored in attachment metadata, media feeds, and attachment archive pages.
                          </p>
                        </div>

                        {/* Editorial Attribution Card */}
                        <div className="p-3.5 rounded-xl border bg-muted/20 text-xs space-y-2">
                          <p className="font-semibold text-foreground text-[11px]">Editorial Attribution</p>
                          <div className="grid grid-cols-2 gap-2 text-[10px] text-muted-foreground">
                            <div>
                              <span className="font-medium text-foreground">Uploaded by: </span>
                              <span>{selectedAsset.uploaderName || 'System Admin'}</span>
                            </div>
                            <div>
                              <span className="font-medium text-foreground">Original Name: </span>
                              <span className="font-mono truncate block" title={selectedAsset.originalName}>{selectedAsset.originalName}</span>
                            </div>
                            <div>
                              <span className="font-medium text-foreground">Content Usage: </span>
                              <span>{selectedAsset.usageCount} post reference(s)</span>
                            </div>
                            <div>
                              <span className="font-medium text-foreground">Asset ID: </span>
                              <span className="font-mono">{selectedAsset.id.slice(0, 10)}...</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ---------------- TAB 3: STORAGE & TECHNICAL ---------------- */}
                    {inspectorTab === 'storage' && (
                      <div className="space-y-4 animate-in fade-in-50 duration-200">
                        {/* Delivery URL */}
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold text-foreground">Public Delivery URL (CDN)</Label>
                          <div className="flex gap-2">
                            <Input readOnly value={selectedAsset.publicUrl} className="h-8 font-mono text-xs bg-muted/20" />
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => copyUrlToClipboard(selectedAsset.publicUrl)}
                              className="h-8 px-2.5 cursor-pointer"
                              title="Copy Public URL"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </Button>
                            <a
                              href={selectedAsset.publicUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center h-8 w-8 rounded-md border text-muted-foreground hover:text-foreground"
                              title="Open in new tab"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </div>

                        {/* Cloudflare R2 Specs */}
                        <div className="p-3.5 rounded-xl border bg-muted/20 text-xs space-y-2">
                          <div className="flex items-center justify-between border-b pb-2">
                            <span className="font-bold text-foreground flex items-center gap-1.5">
                              <HardDrive className="h-3.5 w-3.5 text-primary" />
                              <span>Cloudflare R2 Object Storage</span>
                            </span>
                            <Badge variant="outline" className="text-[10px] font-mono text-emerald-500">
                              Active
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-[11px]">
                            <div>
                              <span className="text-muted-foreground block text-[10px]">Driver</span>
                              <span className="font-semibold text-foreground">{selectedAsset.storageDriver || 'cloudflare_r2'}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground block text-[10px]">Bucket</span>
                              <span className="font-mono text-foreground">{selectedAsset.storageBucket || 'r2-production-assets'}</span>
                            </div>
                            <div className="col-span-2">
                              <span className="text-muted-foreground block text-[10px]">Storage Key</span>
                              <span className="font-mono text-foreground text-[10px] break-all">{selectedAsset.storageKey || selectedAsset.filename}</span>
                            </div>
                            {selectedAsset.r2ReferenceName && (
                              <div className="col-span-2">
                                <span className="text-muted-foreground block text-[10px]">R2 Reference ID</span>
                                <span className="font-mono text-foreground text-[10px]">{selectedAsset.r2ReferenceName}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Zero-Retention Local Disk Policy */}
                        <div className="p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-xs space-y-1">
                          <p className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 text-[11px]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Zero-Retention Local Disk Pipeline
                          </p>
                          <p className="text-[10px] text-muted-foreground leading-relaxed">
                            Temporary original files are purged from disk immediately after multi-preset WebP conversion and Cloudflare R2 verification.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <DialogFooter className="px-6 py-3 border-t shrink-0 bg-card flex sm:flex-row items-center justify-between sm:justify-between">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(selectedAsset.id)}
                  className="gap-1.5 text-xs h-8 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Permanently</span>
                </Button>

                <div className="flex items-center gap-2">
                  {metadataSaved && (
                    <span className="text-xs font-semibold text-emerald-500 flex items-center gap-1 animate-fade-in">
                      <Check className="h-3.5 w-3.5" />
                      Saved Successfully!
                    </span>
                  )}
                  <Button
                    size="sm"
                    onClick={handleUpdateMetadata}
                    disabled={isSavingMetadata}
                    className="h-8 px-4 text-xs font-semibold cursor-pointer bg-primary hover:bg-primary/90 text-primary-foreground"
                  >
                    {isSavingMetadata ? 'Saving...' : 'Save Metadata & SEO'}
                  </Button>
                </div>
              </DialogFooter>
            </DialogContent>
          )}
        </Dialog>

        {/* ------------------------------------------------------------- */}
        {/* 4. SHADCN DIALOG: CROP PRESET MANAGER */}
        {/* ------------------------------------------------------------- */}
        <Dialog open={isPresetModalOpen} onOpenChange={setIsPresetModalOpen}>
          <DialogContent className="max-w-md sm:rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-base font-bold">Manage Crop Presets</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Define target aspect ratios, dimensions, and fit algorithms for WebP variant processing.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleCreatePreset} className="space-y-3 py-2 border-b pb-4">
              <h4 className="text-xs font-semibold text-foreground">Add Custom Crop Preset</h4>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="presetName" className="text-[11px] font-semibold">Preset Name</Label>
                  <Input
                    id="presetName"
                    placeholder="e.g. Banner 4K"
                    value={newPresetName}
                    onChange={(e) => setNewPresetName(e.target.value)}
                    required
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="presetFit" className="text-[11px] font-semibold">Fit Mode</Label>
                  <Select value={newPresetFit} onValueChange={(val) => setNewPresetFit(val as any)}>
                    <SelectTrigger className="w-full h-8 text-xs">
                      <SelectValue placeholder="Fit Mode" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cover">Cover (Aspect Crop)</SelectItem>
                      <SelectItem value="contain">Contain (Scale)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="presetWidth" className="text-[11px] font-semibold">Width (px)</Label>
                  <Input
                    id="presetWidth"
                    type="number"
                    placeholder="1200"
                    value={newPresetWidth}
                    onChange={(e) => setNewPresetWidth(e.target.value)}
                    required
                    className="h-8 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="presetHeight" className="text-[11px] font-semibold">Height (px)</Label>
                  <Input
                    id="presetHeight"
                    type="number"
                    placeholder="800"
                    value={newPresetHeight}
                    onChange={(e) => setNewPresetHeight(e.target.value)}
                    required
                    className="h-8 text-xs font-mono"
                  />
                </div>
              </div>

              <Button type="submit" size="sm" disabled={creatingPreset || !newPresetName.trim()} className="w-full h-8 text-xs font-semibold mt-1">
                {creatingPreset ? 'Saving Preset...' : 'Add Preset'}
              </Button>
            </form>

            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-semibold text-muted-foreground">Active Presets ({presets.length})</h4>
              <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
                {presets.map((p) => (
                  <div key={p.slug} className="flex items-center justify-between p-2 rounded-lg border bg-muted/20 text-xs">
                    <div>
                      <span className="font-semibold text-foreground">{p.name}</span>
                      <span className="text-[10px] text-muted-foreground ml-1.5 font-mono">
                        {p.width}×{p.height} ({p.fit})
                      </span>
                    </div>
                    {p.isDefault ? (
                      <Badge variant="secondary" className="text-[9px]">Default</Badge>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeletePreset(p.id)}
                        className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                        title="Delete preset"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button size="sm" variant="outline" onClick={() => setIsPresetModalOpen(false)}>
                Done
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Folder Confirm Modal */}
        <ConfirmModal
          open={!!deleteFolderTarget}
          onOpenChange={(open) => !open && setDeleteFolderTarget(null)}
          title="Delete Folder"
          description={`Are you sure you want to delete folder "${deleteFolderTarget?.name}"? Media files inside this folder will be unassigned.`}
          confirmText="Delete Folder"
          variant="destructive"
          onConfirm={handleConfirmDeleteFolder}
        />

        {/* Force Delete Asset Modal */}
        <ConfirmModal
          open={!!deleteAssetTarget}
          onOpenChange={(open) => !open && setDeleteAssetTarget(null)}
          title="Force Delete Asset"
          description={deleteAssetTarget?.message || 'Are you sure you want to force delete this asset?'}
          confirmText="Force Delete"
          variant="destructive"
          onConfirm={() => {
            if (deleteAssetTarget) handleDelete(deleteAssetTarget.id, true);
          }}
        />

        {/* Bulk Delete Confirm Modal */}
        <ConfirmModal
          open={bulkDeleteConfirmOpen}
          onOpenChange={setBulkDeleteConfirmOpen}
          title="Delete Selected Assets"
          description={`Are you sure you want to permanently delete ${selectedIds.size} selected asset(s) and purge all variants?`}
          confirmText="Delete All Selected"
          variant="destructive"
          onConfirm={handleConfirmBulkDelete}
        />

        {/* Alert/Notice Modal */}
        <ConfirmModal
          open={!!alertInfo}
          onOpenChange={(open) => !open && setAlertInfo(null)}
          title={alertInfo?.title || 'Notice'}
          description={alertInfo?.message || ''}
          confirmText="OK"
          hideCancel
          variant={alertInfo?.variant || 'default'}
        />
      </div>
    </ModuleGuard>
  );
}
