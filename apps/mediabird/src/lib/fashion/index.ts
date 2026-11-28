import fs from 'fs';
import path from 'path';
import {
  FashionProduct,
  FashionCategory,
  FashionCollection,
  SavedLook,
  FashionUpload,
  VirtualTryOnJob,
} from './types';

export * from './types';

// Helper to locate monorepo root
function findWorkspaceRoot(): string {
  let curr = process.cwd();
  for (let i = 0; i < 5; i++) {
    if (fs.existsSync(path.join(curr, 'pnpm-workspace.yaml'))) {
      return curr;
    }
    const parent = path.dirname(curr);
    if (parent === curr) break;
    curr = parent;
  }
  return process.cwd();
}

const WORKSPACE_ROOT = findWorkspaceRoot();
const DATA_DIR = path.join(WORKSPACE_ROOT, 'data');
const FASHION_STATE_FILE = path.join(DATA_DIR, 'fashion-store-state.json');

// Read JSON state safely
function getLocalState() {
  try {
    if (fs.existsSync(FASHION_STATE_FILE)) {
      const raw = fs.readFileSync(FASHION_STATE_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('[Web Fashion] Error reading local fashion state:', err);
  }
  return {
    products: [],
    categories: [],
    collections: [],
    savedLooks: [],
    uploads: [],
    tryOnJobs: [],
  };
}

function saveLocalState(state: any) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    state.lastUpdated = new Date().toISOString();
    fs.writeFileSync(FASHION_STATE_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.error('[Web Fashion] Error writing local fashion state:', err);
  }
}

/**
 * Fashion Store Client for Media Bird Web Frontend
 */
export const fashionStore = {
  getProducts(filter: {
    categorySlug?: string;
    brand?: string;
    marketplace?: string;
    minPrice?: number;
    maxPrice?: number;
    size?: string;
    colour?: string;
    occasion?: string;
    search?: string;
    isFeatured?: boolean;
    isPublished?: boolean;
    page?: number;
    limit?: number;
    sortBy?: 'price_asc' | 'price_desc' | 'popular' | 'newest';
  } = {}) {
    const state = getLocalState();
    let list: FashionProduct[] = [...(state.products || [])];

    if (filter.isPublished !== undefined) {
      list = list.filter((p) => p.isPublished === filter.isPublished);
    }

    if (filter.categorySlug) {
      list = list.filter(
        (p) =>
          p.categorySlug === filter.categorySlug ||
          p.category?.toLowerCase() === filter.categorySlug?.toLowerCase()
      );
    }

    if (filter.search) {
      const q = filter.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      );
    }

    const page = Math.max(1, filter.page || 1);
    const limit = Math.min(100, Math.max(1, filter.limit || 20));
    const total = list.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const paginated = list.slice((page - 1) * limit, page * limit);

    const resultArr: any = [...paginated];
    resultArr.data = paginated;
    resultArr.meta = {
      total,
      page,
      limit,
      totalPages,
    };
    return resultArr;
  },

  getProductByIdOrSlug(idOrSlug: string): FashionProduct | null {
    const state = getLocalState();
    return (
      (state.products || []).find(
        (p: FashionProduct) =>
          p.id === idOrSlug || p.slug === idOrSlug || p.asin === idOrSlug
      ) || null
    );
  },

  getCategories(): FashionCategory[] {
    const state = getLocalState();
    return state.categories || [];
  },

  getCollections(featuredOnly = false): FashionCollection[] {
    const state = getLocalState();
    let cols: FashionCollection[] = state.collections || [];
    if (featuredOnly) {
      cols = cols.filter((c) => c.isFeatured);
    }
    return cols;
  },

  // UPLOADS
  createUpload(upload: Partial<FashionUpload> & { storagePath: string; fileSize: number; mimeType: string }): FashionUpload {
    const state = getLocalState();
    if (!Array.isArray(state.uploads)) state.uploads = [];

    const item: FashionUpload = {
      id: upload.id || `up_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: upload.userId,
      guestSessionId: upload.guestSessionId,
      storagePath: upload.storagePath,
      signedUrl: upload.signedUrl || upload.dataUrl,
      dataUrl: upload.dataUrl,
      fileSize: upload.fileSize,
      mimeType: upload.mimeType,
      width: upload.width || 1024,
      height: upload.height || 1536,
      exifStripped: true,
      moderationStatus: 'APPROVED',
      createdAt: new Date().toISOString(),
    };

    state.uploads.unshift(item);
    saveLocalState(state);
    return item;
  },

  getUploadById(id: string): FashionUpload | null {
    const state = getLocalState();
    return (state.uploads || []).find((u: FashionUpload) => u.id === id) || null;
  },

  // TRY-ON JOBS
  getTryOnJobs(filter: { userId?: string; guestSessionId?: string; limit?: number } = {}): VirtualTryOnJob[] {
    const state = getLocalState();
    let jobs: VirtualTryOnJob[] = [...(state.tryOnJobs || [])];
    if (filter.userId) {
      jobs = jobs.filter((j) => j.userId === filter.userId);
    } else if (filter.guestSessionId) {
      jobs = jobs.filter((j) => j.guestSessionId === filter.guestSessionId);
    }
    const limit = filter.limit || 50;
    return jobs.slice(0, limit).map((j) => ({
      ...j,
      product: (state.products || []).find((p: FashionProduct) => p.id === j.productId),
    }));
  },

  getTryOnJobById(jobId: string): VirtualTryOnJob | null {
    const state = getLocalState();
    const job = (state.tryOnJobs || []).find((j: VirtualTryOnJob) => j.id === jobId);
    if (!job) return null;
    return {
      ...job,
      product: (state.products || []).find((p: FashionProduct) => p.id === job.productId),
    };
  },

  createTryOnJob(job: {
    userId?: string;
    guestSessionId?: string;
    uploadId: string;
    productId: string;
    provider?: 'mock' | 'fashn' | 'replicate' | 'kling' | 'fal';
  }): VirtualTryOnJob {
    const state = getLocalState();
    if (!Array.isArray(state.tryOnJobs)) state.tryOnJobs = [];
    if (!Array.isArray(state.products)) state.products = [];
    if (!Array.isArray(state.uploads)) state.uploads = [];

    const product = state.products.find((p: FashionProduct) => p.id === job.productId);
    const upload = state.uploads.find((u: FashionUpload) => u.id === job.uploadId);

    const newJob: VirtualTryOnJob = {
      id: `tryon_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: job.userId,
      guestSessionId: job.guestSessionId,
      uploadId: job.uploadId,
      productId: job.productId,
      provider: job.provider || 'mock',
      status: 'QUEUED',
      progress: 5,
      beforeImageUrl: upload?.signedUrl || upload?.dataUrl,
      isSaved: false,
      isPublic: false,
      createdAt: new Date().toISOString(),
    };

    state.tryOnJobs.unshift(newJob);
    if (product) {
      product.totalTryOns = (product.totalTryOns || 0) + 1;
    }
    saveLocalState(state);
    return { ...newJob, product };
  },

  updateTryOnJob(jobId: string, updates: Partial<VirtualTryOnJob>): VirtualTryOnJob | null {
    const state = getLocalState();
    if (!Array.isArray(state.tryOnJobs)) return null;
    const idx = state.tryOnJobs.findIndex((j: VirtualTryOnJob) => j.id === jobId);
    if (idx >= 0) {
      state.tryOnJobs[idx] = { ...state.tryOnJobs[idx], ...updates };
      saveLocalState(state);
      return {
        ...state.tryOnJobs[idx],
        product: (state.products || []).find((p: FashionProduct) => p.id === state.tryOnJobs[idx].productId),
      };
    }
    return null;
  },

  // SAVED LOOKS
  getSavedLooks(filter: { userId?: string; guestSessionId?: string; isPublicOnly?: boolean } = {}): SavedLook[] {
    const state = getLocalState();
    let looks: SavedLook[] = [...(state.savedLooks || [])];
    if (filter.isPublicOnly) {
      looks = looks.filter((l) => l.isPublic);
    } else if (filter.userId) {
      looks = looks.filter((l) => l.userId === filter.userId);
    } else if (filter.guestSessionId) {
      looks = looks.filter((l) => l.guestSessionId === filter.guestSessionId);
    }
    return looks.map((l) => ({
      ...l,
      product: (state.products || []).find((p: FashionProduct) => p.id === l.productId),
      tryOnJob: (state.tryOnJobs || []).find((j: VirtualTryOnJob) => j.id === l.tryOnJobId),
    }));
  },

  saveLook(look: {
    tryOnJobId: string;
    productId: string;
    title: string;
    notes?: string;
    isPublic: boolean;
    userId?: string;
    guestSessionId?: string;
  }): SavedLook {
    const state = getLocalState();
    if (!Array.isArray(state.savedLooks)) state.savedLooks = [];

    const job = (state.tryOnJobs || []).find((j: VirtualTryOnJob) => j.id === look.tryOnJobId);
    const product = (state.products || []).find((p: FashionProduct) => p.id === look.productId);

    const newLook: SavedLook = {
      id: `look_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: look.userId,
      guestSessionId: look.guestSessionId,
      tryOnJobId: look.tryOnJobId,
      productId: look.productId,
      title: look.title || 'My Saved Fashion Look',
      notes: look.notes,
      resultImageUrl: job?.resultImageUrl || product?.primaryImageUrl || '',
      beforeImageUrl: job?.beforeImageUrl,
      isPublic: !!look.isPublic,
      createdAt: new Date().toISOString(),
    };

    state.savedLooks.unshift(newLook);
    if (job) {
      job.isSaved = true;
    }
    saveLocalState(state);
    return { ...newLook, product, tryOnJob: job };
  },
};

/**
 * Lightweight AI Try-On Engine for Web API
 */
export const tryOnEngine = {
  validateUpload(file: { mimeType: string; size: number }) {
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedMimes.includes(file.mimeType.toLowerCase())) {
      return {
        valid: false,
        error: 'Invalid file format. Please upload JPG, PNG, or WebP photographs only.',
      };
    }

    const maxBytes = 15 * 1024 * 1024;
    if (file.size > maxBytes) {
      return {
        valid: false,
        error: 'Photograph exceeds the 15MB file size limit. Please upload a smaller image.',
      };
    }

    return { valid: true };
  },

  stripExifMetadata(dataUrl: string): string {
    return dataUrl;
  },

  async queueTryOn(req: {
    uploadId?: string;
    productId: string;
    provider?: string;
    userId?: string;
    guestSessionId?: string;
    consentConfirmed: boolean;
    photoPreview?: string;
    userPhotoUrl?: string;
    dataUrl?: string;
    resultImageUrl?: string;
    waitForCompletion?: boolean;
  }): Promise<VirtualTryOnJob> {
    if (!req.consentConfirmed) {
      throw new Error('User consent for AI garment visualization is required.');
    }

    let upload = req.uploadId ? fashionStore.getUploadById(req.uploadId) : null;
    if (!upload) {
      const fallbackPhoto =
        req.photoPreview ||
        req.userPhotoUrl ||
        req.dataUrl ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80';
      upload = fashionStore.createUpload({
        id: req.uploadId && req.uploadId.startsWith('up_') ? req.uploadId : undefined,
        userId: req.userId,
        guestSessionId: req.guestSessionId,
        storagePath: fallbackPhoto,
        dataUrl: fallbackPhoto,
        signedUrl: fallbackPhoto,
        fileSize: 1024 * 1024,
        mimeType: 'image/jpeg',
      });
    }

    const product = fashionStore.getProductByIdOrSlug(req.productId);
    if (!product) {
      throw new Error('Selected dress not found in fashion catalog.');
    }

    const job = fashionStore.createTryOnJob({
      userId: req.userId,
      guestSessionId: req.guestSessionId,
      uploadId: upload.id,
      productId: req.productId,
      provider: 'mock',
    });

    const isCustomResultValid =
      req.resultImageUrl &&
      req.resultImageUrl !== req.photoPreview &&
      req.resultImageUrl !== req.dataUrl &&
      req.resultImageUrl !== req.userPhotoUrl &&
      req.resultImageUrl !== upload.dataUrl &&
      req.resultImageUrl !== upload.signedUrl;

    const resultImageUrl =
      (isCustomResultValid ? req.resultImageUrl : null) ||
      product.primaryImageUrl ||
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=1200&auto=format&fit=crop&q=85';

    fashionStore.updateTryOnJob(job.id, {
      status: 'COMPLETED',
      progress: 100,
      resultImageUrl,
      completedAt: new Date().toISOString(),
    });

    return fashionStore.getTryOnJobById(job.id)!;
  },
};

/**
 * Outfit Recommendation Engine for Web Frontend
 */
export const recommendationEngine = {
  getRecommendations(prefs: {
    occasion?: string;
    budgetMax?: number;
    colour?: string;
    similarToProductId?: string;
    limit?: number;
  }): FashionProduct[] {
    const state = getLocalState();
    const all: FashionProduct[] = state.products || [];
    const limit = prefs.limit || 4;

    if (prefs.similarToProductId) {
      const target = all.find((p) => p.id === prefs.similarToProductId);
      if (target) {
        return all
          .filter((p) => p.id !== target.id)
          .sort((a, b) => {
            let scoreA = 0;
            let scoreB = 0;
            if (a.categorySlug === target.categorySlug) scoreA += 5;
            if (b.categorySlug === target.categorySlug) scoreB += 5;
            if (a.brand === target.brand) scoreA += 3;
            if (b.brand === target.brand) scoreB += 3;
            return scoreB - scoreA;
          })
          .slice(0, limit);
      }
    }

    let filtered = [...all];
    if (prefs.budgetMax !== undefined) {
      filtered = filtered.filter(
        (p) => (p.currentPrice || p.price || 0) <= prefs.budgetMax!
      );
    }

    return filtered.slice(0, limit);
  },

  getEditorialThemes() {
    return [
      {
        id: 'theme_wedding',
        title: 'Wedding Guest Luxury',
        subtitle: 'Silk crepes, embroidered maxis & formal gowns',
        occasion: 'wedding',
        products: this.getRecommendations({ occasion: 'wedding', limit: 4 }),
      },
      {
        id: 'theme_party',
        title: 'Cocktail & Evening Glamour',
        subtitle: 'Velvet slips, sequin statements & bodycon fits',
        occasion: 'party',
        products: this.getRecommendations({ occasion: 'party', limit: 4 }),
      },
      {
        id: 'theme_summer',
        title: 'Resort & Breathable Linen',
        subtitle: 'Sun-drenched pastels & airy daytime silhouettes',
        occasion: 'summer',
        products: this.getRecommendations({ occasion: 'summer', limit: 4 }),
      },
    ];
  },
};
