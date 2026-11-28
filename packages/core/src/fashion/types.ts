/**
 * AI Fashion Gallery & Virtual Try-On Type Definitions
 */

export interface FashionProduct {
  id: string;
  asin: string;
  marketplace: string; // IN, US, UK, AE
  title: string;
  slug: string;
  brand?: string;
  description?: string;
  price?: number;
  currentPrice?: number;
  originalPrice?: number;
  currency: string;
  formattedPrice?: string;
  priceUpdatedAt?: string;
  availability: 'IN_STOCK' | 'OUT_OF_STOCK' | 'PREORDER' | 'UNKNOWN' | string;
  availabilityUpdatedAt?: string;
  productUrl: string; // Canonical Amazon product URL
  affiliateUrl: string; // Product URL with Partner Tag
  primaryImageUrl: string; // Permitted Amazon image URL
  imageUrls: string[]; // Additional permitted Amazon image URLs
  category?: string;
  categorySlug: string;
  colour?: string;
  color?: string;
  sizes: string[];
  rating?: number;
  reviewCount?: number;
  tryOnCount?: number;
  tags?: string[];
  attributes: {
    occasion?: string;
    style?: string;
    neckline?: string;
    length?: string;
    material?: string;
    fit?: string;
    care?: string;
    [key: string]: any;
  };
  isPublished: boolean;
  isFeatured: boolean;
  requiresApproval: boolean;
  isExcluded: boolean;
  totalImpressions: number;
  totalClicks: number;
  totalTryOns: number;
  lastSyncedAt?: string;
  createdAt: string;
  updatedAt: string;
  variations?: ProductVariation[];
}

export interface ProductVariation {
  id: string;
  productId: string;
  asin: string;
  title?: string;
  colour?: string;
  size?: string;
  price?: number;
  formattedPrice?: string;
  imageUrl?: string;
  availability?: string;
  affiliateUrl?: string;
}

export interface FashionCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  browseNodeId?: string;
  icon?: string;
  order: number;
  isActive: boolean;
  count?: number;
  productCount?: number;
}

export interface FashionCollection {
  id: string;
  title: string;
  name?: string;
  slug: string;
  description?: string;
  heroImage?: string;
  coverImageUrl?: string;
  isAutomated: boolean;
  rules?: {
    categorySlugs?: string[];
    priceMax?: number;
    priceMin?: number;
    tags?: string[];
    isFeaturedOnly?: boolean;
    occasions?: string[];
  };
  productIds: string[];
  productCount?: number;
  order: number;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AmazonMarketplaceConfig {
  code: string;
  name: string;
  domain: string;
  currency: string;
  currencySymbol: string;
  creatorsApiEndpoint: string;
  isActive: boolean;
}

export interface AmazonIntegrationConfig {
  marketplace: string;
  partnerTag: string;
  clientId: string;
  clientSecretEncrypted: string;
  syncFrequencyMinutes: number;
  maxProductsPerRun: number;
  autoPublish: boolean;
  apiStatus: 'CONNECTED' | 'ERROR' | 'CONFIGURED' | 'RATE_LIMITED';
  lastSuccessfulSync?: string;
  lastSyncError?: string;
  rateLimitRemaining?: number;
  usageToday: number;
  categoriesToSync: string[];
  keywordsToSync: string[];
  updatedAt: string;
}

export interface AmazonSyncJob {
  id: string;
  marketplace: string;
  categorySlug?: string;
  keyword?: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  productsDiscovered: number;
  productsAdded: number;
  productsUpdated: number;
  productsUnavailable: number;
  durationMs?: number;
  errorMessage?: string;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
}

export interface AmazonSyncLog {
  id: string;
  syncJobId?: string;
  level: 'INFO' | 'WARN' | 'ERROR';
  message: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface VirtualTryOnJob {
  id: string;
  userId?: string;
  guestSessionId?: string;
  uploadId: string;
  productId: string;
  provider: 'mock' | 'fashn' | 'replicate' | 'kling' | 'fal';
  modelId?: string;
  status: 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  progress: number; // 0 - 100
  resultImageUrl?: string;
  beforeImageUrl?: string;
  errorMessage?: string;
  generationCost?: number;
  latencyMs?: number;
  isSaved: boolean;
  isPublic: boolean;
  createdAt: string;
  completedAt?: string;
  product?: FashionProduct;
}

export interface SavedLook {
  id: string;
  userId?: string;
  guestSessionId?: string;
  tryOnJobId: string;
  productId: string;
  title?: string;
  notes?: string;
  isPublic: boolean;
  shareToken?: string;
  resultImageUrl?: string;
  beforeImageUrl?: string;
  createdAt: string;
  product?: FashionProduct;
  tryOnJob?: VirtualTryOnJob;
}

export interface FashionUpload {
  id: string;
  userId?: string;
  guestSessionId?: string;
  storagePath: string;
  signedUrl?: string;
  dataUrl?: string;
  fileSize: number;
  mimeType: string;
  width?: number;
  height?: number;
  exifStripped: boolean;
  moderationStatus: 'APPROVED' | 'PENDING' | 'REJECTED' | 'FLAGGED';
  moderationReason?: string;
  expiresAt?: string;
  createdAt: string;
}

export interface AIProviderConfig {
  id: string;
  provider: 'mock' | 'fashn' | 'replicate' | 'kling' | 'fal';
  name: string;
  apiEndpoint?: string;
  apiKeyEncrypted?: string;
  modelIdentifier?: string;
  isActive: boolean;
  timeoutMs: number;
  maxRetries: number;
  costPerGeneration: number;
  totalGenerations: number;
  totalCostUsd: number;
  healthStatus: 'HEALTHY' | 'DEGRADED' | 'DOWN' | 'UNCONFIGURED';
  lastCheckedAt?: string;
}

export interface AffiliateClickRecord {
  id: string;
  productId: string;
  asin: string;
  marketplace: string;
  source: string;
  campaign?: string;
  sessionId?: string;
  userId?: string;
  createdAt: string;
}

export interface FashionAnalyticsOverview {
  totalImportedProducts: number;
  publishedDresses: number;
  unavailableProducts: number;
  productsRequiringRefresh: number;
  totalUsers: number;
  totalUploads: number;
  totalTryOnRequests: number;
  successfulGenerations: number;
  failedGenerations: number;
  totalProductImpressions: number;
  totalAffiliateClicks: number;
  tryOnConversionRate: number; // percentage
  clickThroughRate: number; // percentage
  apiSyncStatus: string;
  aiProviderUsage: {
    provider: string;
    count: number;
    estimatedCostUsd: number;
  }[];
  popularCategories: {
    name: string;
    slug: string;
    productCount: number;
    clicks: number;
  }[];
  topDresses: {
    id: string;
    title: string;
    asin: string;
    imageUrl: string;
    brand?: string;
    price?: number;
    clicks: number;
    tryOns: number;
  }[];
}
