export interface AmazonAffiliateProduct {
  id: string;
  asin: string;
  title: string;
  brand: string;
  category: 'tech-gadgets' | 'fashion-style' | 'lifestyle-wellness' | 'home-audio' | string;
  categoryLabel?: string;
  price: number;
  originalPrice: number;
  currency: string;
  formattedPrice: string;
  formattedOriginalPrice?: string;
  discountPercent?: number;
  imageUrl: string;
  rating: number;
  reviewsCount: number;
  isPrime: boolean;
  isBestSeller?: boolean;
  isDealOfTheDay?: boolean;
  isActive?: boolean;
  affiliateUrl: string;
  features?: string[];
  lastSyncedAt?: string;
  clicksCount?: number;
}

export interface AmazonAffiliateConfig {
  partnerTag: string;
  marketplace: 'IN' | 'US' | 'UK' | 'AE' | string;
  secondaryMarketplace?: string;
  apiStatus: 'CONNECTED' | 'SYNCING' | 'ERROR' | 'IDLE';
  lastSyncAt?: string;
  autoSyncEnabled: boolean;
  syncFrequencyHours: number;
  autoPriceUpdate: boolean;
  autoPublish: boolean;
  maxProductsPerRun: number;
  commissionRate: number;
  complianceDisclaimer: string;
  clientId?: string;
  creatorsApiClientId?: string;
  creatorsApiClientSecret?: string;
  clientSecretMasked?: string;
  hasClientSecret?: boolean;
}

export interface AmazonAffiliateMetrics {
  totalProducts: number;
  activeProducts: number;
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  overallCtr: number;
  commissionRate: number;
  estimatedRevenue: number;
  lastUpdated: string;
}

export interface AmazonAffiliateSyncJob {
  id: string;
  marketplace: string;
  partnerTag: string;
  status: 'RUNNING' | 'COMPLETED' | 'FAILED';
  productsDiscovered: number;
  productsUpdated: number;
  startedAt: string;
  completedAt?: string;
  durationMs?: number;
  error?: string;
}
