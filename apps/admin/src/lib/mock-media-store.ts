import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export interface MockMediaVariant {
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

export interface MockMediaItem {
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
  altText: string;
  caption?: string;
  description?: string;
  title?: string;
  focusKeyword?: string;
  storageDriver?: string;
  storageBucket?: string;
  storageKey?: string;
  publicUrl: string;
  variants: MockMediaVariant[];
  mediaVariants: MockMediaVariant[];
  folderId?: string | null;
  folder?: { id: string; name: string; slug: string } | null;
  usageCount: number;
  createdById?: string | null;
  uploaderName?: string;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

export interface MockFolder {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  _count: { media: number; children: number };
}

export interface MockJob {
  id: string;
  status: string;
  progress: number;
  currentStep: string;
  originalFilename: string;
  originalFileSize: number;
  originalWidth?: number;
  originalHeight?: number;
  selectedPresets: string[];
  focalX: number;
  focalY: number;
  error?: string | null;
  mediaId?: string | null;
  media?: any;
  createdAt: string;
  updatedAt: string;
}

function getRepoRoot(): string {
  let root = process.cwd();
  if (fs.existsSync(path.join(root, '..', '..', 'pnpm-workspace.yaml'))) {
    return path.resolve(root, '..', '..');
  }
  if (fs.existsSync(path.join(root, '..', 'pnpm-workspace.yaml'))) {
    return path.resolve(root, '..');
  }
  return root;
}

function getStoreFilePath(): string {
  const repoRoot = getRepoRoot();
  const candidates = [
    path.join(repoRoot, 'data', 'media-store-state.json'),
    path.join(process.cwd(), 'data', 'media-store-state.json'),
    path.resolve('/app', 'data', 'media-store-state.json'),
    path.resolve(__dirname, '..', '..', '..', '..', 'data', 'media-store-state.json'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return path.join(repoRoot, 'data', 'media-store-state.json');
}

let MOCK_MEDIA: MockMediaItem[] = [];
let MOCK_FOLDERS: MockFolder[] = [];
let isInitialized = false;
let MOCK_JOBS: Record<string, MockJob> = {};

function loadStoreFromDisk(): boolean {
  try {
    const storePath = getStoreFilePath();
    if (fs.existsSync(storePath)) {
      const raw = fs.readFileSync(storePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.media) && parsed.media.length > 0) {
        MOCK_MEDIA = parsed.media;
        MOCK_FOLDERS = Array.isArray(parsed.folders) && parsed.folders.length > 0
          ? parsed.folders
          : computeFolders(MOCK_MEDIA);
        isInitialized = true;
        return true;
      }
    }
  } catch (err) {
    console.error('[MediaStore] Error loading store from disk:', err);
  }
  return false;
}

function saveStoreToDisk() {
  try {
    const storePath = getStoreFilePath();
    const dir = path.dirname(storePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const data = {
      lastUpdated: new Date().toISOString(),
      media: MOCK_MEDIA,
      folders: computeFolders(MOCK_MEDIA),
    };
    fs.writeFileSync(storePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('[MediaStore] Error saving store to disk:', err);
  }
}

function computeFolders(items: MockMediaItem[]): MockFolder[] {
  const folderMap = new Map<string, { id: string; name: string; slug: string; count: number }>();

  // Ensure default folders always exist
  folderMap.set('all', { id: '', name: 'All Media', slug: '', count: items.length });
  folderMap.set('branding', { id: 'fld_branding', name: 'Branding & Logos', slug: 'branding', count: 0 });

  for (const item of items) {
    const slug = item.folder?.slug || (item.folderId ? item.folderId.replace(/^fld_/, '') : 'general');
    const name = item.folder?.name || (slug === 'branding' ? 'Branding & Logos' : slug);
    const id = item.folderId || ('fld_' + slug.replace(/[^a-zA-Z0-9]/g, '_'));

    const existing = folderMap.get(slug);
    if (existing) {
      existing.count++;
    } else {
      folderMap.set(slug, { id, name, slug, count: 1 });
    }
  }

  const result: MockFolder[] = [];
  for (const [slug, f] of folderMap.entries()) {
    if (slug === 'all') continue;
    result.push({
      id: f.id,
      name: f.name,
      slug: f.slug,
      parentId: null,
      _count: { media: f.count, children: 0 },
    });
  }

  return result.sort((a, b) => {
    if (a.slug === 'branding') return -1;
    if (b.slug === 'branding') return 1;
    return b.slug.localeCompare(a.slug);
  });
}

/**
 * Synchronize media items from Cloudflare R2 and local storage
 */
export async function syncMediaFromStorage(force = false): Promise<{ count: number; folders: number }> {
  try {
    const accountId = process.env.R2_ACCOUNT_ID || '4b0ed46149eec6ca1ca6fed6b81f0959';
    const accessKeyId = process.env.R2_ACCESS_KEY_ID || '4a4d5a7eb043135685b8ece1c893c699';
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || '7dfdc9b08a3e7f6283f242ee24afdee6dfd143a0aa390df99087ce68b2a2f8ae';
    const bucketName = process.env.R2_BUCKET_NAME || 'mediabird-media';

    const { S3Client, ListObjectsV2Command } = await import('@aws-sdk/client-s3');
    const client = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey },
      forcePathStyle: true,
    });

    let isTruncated = true;
    let continuationToken: string | undefined;
    const mediaMap = new Map<string, MockMediaItem>();

    // Keep any existing items in memory first
    if (!force) {
      for (const item of MOCK_MEDIA) {
        if (item.storageKey) {
          mediaMap.set(item.storageKey, item);
        }
      }
    }

    const mimeMap: Record<string, string> = {
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.webp': 'image/webp',
      '.svg': 'image/svg+xml',
      '.gif': 'image/gif',
      '.avif': 'image/avif',
    };

    while (isTruncated) {
      const res = await client.send(new ListObjectsV2Command({
        Bucket: bucketName,
        ContinuationToken: continuationToken,
      }));

      if (res.Contents) {
        for (const obj of res.Contents) {
          if (!obj.Key || obj.Key.endsWith('/')) continue;
          const filename = path.basename(obj.Key);
          const ext = path.extname(filename).toLowerCase();
          if (!mimeMap[ext]) continue;

          const parts = obj.Key.split('/');
          const folderSlug = parts.length > 1 ? parts.slice(0, parts.length - 1).join('/') : 'general';
          const folderId = 'fld_' + folderSlug.replace(/[^a-zA-Z0-9]/g, '_');
          const folderName = folderSlug === 'branding' ? 'Branding & Logos' : folderSlug;

          const id = 'med_' + crypto.createHash('md5').update(obj.Key).digest('hex').substring(0, 12);
          const humanName = filename
            .replace(/\.[^/.]+$/, '')
            .replace(/[-_]/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase());

          const publicUrl = '/uploads/' + obj.Key.replace(/^uploads\//, '');

          mediaMap.set(obj.Key, {
            id,
            filename,
            originalName: filename,
            seoName: filename.replace(/\.[^/.]+$/, ''),
            r2ReferenceName: filename,
            mimeType: mimeMap[ext],
            size: obj.Size || 0,
            altText: humanName,
            title: humanName,
            publicUrl,
            storageDriver: 'cloudflare_r2',
            storageBucket: bucketName,
            storageKey: obj.Key,
            variants: [],
            mediaVariants: [],
            folderId,
            folder: { id: folderId, name: folderName, slug: folderSlug },
            usageCount: 0,
            createdAt: (obj.LastModified || new Date()).toISOString(),
            updatedAt: (obj.LastModified || new Date()).toISOString(),
          });
        }
      }

      isTruncated = !!res.IsTruncated;
      continuationToken = res.NextContinuationToken;
    }

    MOCK_MEDIA = Array.from(mediaMap.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    MOCK_FOLDERS = computeFolders(MOCK_MEDIA);
    isInitialized = true;
    saveStoreToDisk();

    return { count: MOCK_MEDIA.length, folders: MOCK_FOLDERS.length };
  } catch (err) {
    console.error('[MediaStore] Error during storage sync:', err);
    loadStoreFromDisk();
    return { count: MOCK_MEDIA.length, folders: MOCK_FOLDERS.length };
  }
}

// Initial eager load
if (!isInitialized) {
  if (!loadStoreFromDisk()) {
    // If no store file on disk, perform initial sync asynchronously
    syncMediaFromStorage().catch(() => {});
  }
}

export function getMockMedia(query?: {
  folderId?: string | null;
  search?: string;
  mimeType?: string;
  page?: number;
  limit?: number;
  uploaderId?: string | null;
}) {
  if (!isInitialized || MOCK_MEDIA.length === 0) {
    loadStoreFromDisk();
  }

  let list = [...MOCK_MEDIA];

  if (query?.uploaderId) {
    list = list.filter((m) => m.createdById === query.uploaderId);
  }

  if (query?.folderId === 'root') {
    list = list.filter((m) => !m.folderId);
  } else if (query?.folderId) {
    list = list.filter((m) => m.folderId === query.folderId || m.folder?.slug === query.folderId);
  }

  if (query?.mimeType) {
    list = list.filter((m) => m.mimeType.startsWith(query.mimeType!));
  }

  if (query?.search) {
    const q = query.search.toLowerCase();
    list = list.filter(
      (m) =>
        m.originalName.toLowerCase().includes(q) ||
        m.filename.toLowerCase().includes(q) ||
        (m.altText && m.altText.toLowerCase().includes(q)) ||
        (m.title && m.title.toLowerCase().includes(q))
    );
  }

  const page = query?.page || 1;
  const limit = query?.limit || 20;
  const total = list.length;
  const paginated = list.slice((page - 1) * limit, page * limit);

  return {
    data: paginated,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export function addMockMedia(item: MockMediaItem) {
  if (!isInitialized) loadStoreFromDisk();

  // Deduplicate by storageKey or filename
  const existingIdx = MOCK_MEDIA.findIndex(
    (m) => m.id === item.id || (item.storageKey && m.storageKey === item.storageKey)
  );

  if (existingIdx !== -1) {
    MOCK_MEDIA[existingIdx] = { ...MOCK_MEDIA[existingIdx], ...item, updatedAt: new Date().toISOString() };
  } else {
    MOCK_MEDIA.unshift(item);
  }

  MOCK_FOLDERS = computeFolders(MOCK_MEDIA);
  saveStoreToDisk();
  return item;
}

export function getMockMediaById(id: string): MockMediaItem | null {
  if (!isInitialized) loadStoreFromDisk();
  return MOCK_MEDIA.find((m) => m.id === id) || null;
}

export function updateMockMedia(id: string, updates: Partial<MockMediaItem>): MockMediaItem | null {
  if (!isInitialized) loadStoreFromDisk();
  const item = MOCK_MEDIA.find((m) => m.id === id);
  if (!item) return null;
  Object.assign(item, updates, { updatedAt: new Date().toISOString() });
  saveStoreToDisk();
  return item;
}

export function deleteMockMedia(id: string): boolean {
  if (!isInitialized) loadStoreFromDisk();
  const item = MOCK_MEDIA.find((m) => m.id === id);
  if (!item) return false;

  const initial = MOCK_MEDIA.length;
  MOCK_MEDIA = MOCK_MEDIA.filter((m) => m.id !== id);
  MOCK_FOLDERS = computeFolders(MOCK_MEDIA);
  saveStoreToDisk();

  // Asynchronously purge from Cloudflare R2
  if (item.storageKey) {
    (async () => {
      try {
        const accountId = process.env.R2_ACCOUNT_ID || '4b0ed46149eec6ca1ca6fed6b81f0959';
        const accessKeyId = process.env.R2_ACCESS_KEY_ID || '4a4d5a7eb043135685b8ece1c893c699';
        const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || '7dfdc9b08a3e7f6283f242ee24afdee6dfd143a0aa390df99087ce68b2a2f8ae';
        const bucketName = process.env.R2_BUCKET_NAME || 'mediabird-media';

        const { S3Client, DeleteObjectCommand } = await import('@aws-sdk/client-s3');
        const client = new S3Client({
          region: 'auto',
          endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
          credentials: { accessKeyId, secretAccessKey },
          forcePathStyle: true,
        });

        await client.send(new DeleteObjectCommand({
          Bucket: bucketName,
          Key: item.storageKey,
        }));
      } catch (err) {
        console.warn('[MediaStore] Non-fatal R2 deletion warning:', err);
      }
    })();
  }

  // Also remove from local uploads if present
  try {
    const repoRoot = getRepoRoot();
    const relKey = item.storageKey ? item.storageKey.replace(/^uploads\//, '') : item.filename;
    const localDiskPath = path.resolve(repoRoot, 'uploads', relKey);
    if (fs.existsSync(localDiskPath)) {
      fs.unlinkSync(localDiskPath);
    }
  } catch {}

  return MOCK_MEDIA.length < initial;
}

export function getMockFolders(): MockFolder[] {
  if (!isInitialized || MOCK_FOLDERS.length === 0) {
    loadStoreFromDisk();
  }
  return MOCK_FOLDERS;
}

export function addMockFolder(folder: { name: string; parentId?: string | null }): MockFolder {
  const newFolder: MockFolder = {
    id: `fld_${Date.now()}`,
    name: folder.name,
    slug: folder.name.toLowerCase().replace(/[^a-z0-9_-]/g, '-'),
    parentId: folder.parentId || null,
    _count: { media: 0, children: 0 },
  };
  MOCK_FOLDERS.push(newFolder);
  saveStoreToDisk();
  return newFolder;
}

export function deleteMockFolder(id: string): boolean {
  const initial = MOCK_FOLDERS.length;
  MOCK_FOLDERS = MOCK_FOLDERS.filter((f) => f.id !== id);
  saveStoreToDisk();
  return MOCK_FOLDERS.length < initial;
}

export function getMockJob(jobId: string): MockJob | null {
  return MOCK_JOBS[jobId] || null;
}

export function upsertMockJob(job: Partial<MockJob> & { id: string }): MockJob {
  const existing = MOCK_JOBS[job.id] || {
    id: job.id,
    status: 'PROCESSING',
    progress: 5,
    currentStep: 'validating',
    originalFilename: '',
    originalFileSize: 0,
    selectedPresets: [],
    focalX: 0.5,
    focalY: 0.5,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  MOCK_JOBS[job.id] = { ...existing, ...job, updatedAt: new Date().toISOString() };
  return MOCK_JOBS[job.id];
}
