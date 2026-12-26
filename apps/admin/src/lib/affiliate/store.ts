import fs from 'fs';
import path from 'path';
import { prisma, SettingCategory, type Prisma } from '@headless/database';
import {
  AmazonAffiliateProduct,
  AmazonAffiliateConfig,
  AmazonAffiliateMetrics,
  AmazonAffiliateSyncJob,
} from './types';
import {
  formatRegionPrice,
  getMarketplaceMeta,
  normalizeMarketplaceCode,
  resolveLocalizedAmazonLink,
  resolvePartnerTagForRegion,
} from './geo';

const STATE_FILE_PATH = path.resolve(process.cwd(), 'data/amazon-affiliate-store.json');
const SETTING_KEY = 'amazon_affiliate_config';
const PRODUCTS_SETTING_KEY = 'amazon_affiliate_products';
const MASK_TOKEN = '••••••••••••••••';

const DEFAULT_CONFIG: AmazonAffiliateConfig = {
  partnerTag: 'mediabird-21',
  marketplace: 'IN',
  secondaryMarketplace: 'US',
  autoGeoRedirect: true,
  partnerTagsByRegion: {
    IN: 'mediabird-21',
    US: '',
    UK: '',
    CA: '',
    AU: '',
    DE: '',
    FR: '',
    AE: '',
    SG: '',
    JP: '',
  },
  apiStatus: 'CONNECTED',
  lastSyncAt: undefined,
  autoSyncEnabled: true,
  syncFrequencyHours: 6,
  autoPriceUpdate: true,
  autoPublish: true,
  maxProductsPerRun: 50,
  commissionRate: 4.5,
  complianceDisclaimer:
    'As an Amazon Associate, Media Bird Magazine earns from qualifying purchases. Product prices, ratings, and availability are accurate as of the date/time indicated and are subject to change without notice.',
};

interface RawAffiliateMetrics {
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  lastUpdated: string;
}

const DEFAULT_RAW_METRICS: RawAffiliateMetrics = {
  totalImpressions: 0,
  totalClicks: 0,
  totalConversions: 0,
  lastUpdated: new Date().toISOString(),
};

interface AffiliateState {
  config: AmazonAffiliateConfig;
  metrics: RawAffiliateMetrics;
  products: AmazonAffiliateProduct[];
  syncJobs: AmazonAffiliateSyncJob[];
}

function isMaskedValue(val?: string): boolean {
  if (!val) return true;
  const trimmed = val.trim();
  return trimmed.length === 0 || /^[•*]+$/.test(trimmed);
}

export function maskAffiliateConfig(cfg: AmazonAffiliateConfig): AmazonAffiliateConfig {
  const hasSecret = Boolean(cfg.creatorsApiClientSecret && !isMaskedValue(cfg.creatorsApiClientSecret));
  const { creatorsApiClientSecret: _secret, ...safe } = cfg;
  return {
    ...safe,
    clientId: cfg.creatorsApiClientId || cfg.clientId || '',
    creatorsApiClientId: cfg.creatorsApiClientId || cfg.clientId || '',
    clientSecretMasked: hasSecret ? MASK_TOKEN : '',
    hasClientSecret: hasSecret,
  };
}

class AmazonAffiliateStore {
  private state: AffiliateState | null = null;

  private loadState(): AffiliateState {
    if (this.state) return this.state;

    try {
      if (fs.existsSync(STATE_FILE_PATH)) {
        const raw = fs.readFileSync(STATE_FILE_PATH, 'utf8');
        const parsed = JSON.parse(raw);
        this.state = {
          config: { ...DEFAULT_CONFIG, ...(parsed.config || {}) },
          metrics: { ...DEFAULT_RAW_METRICS, ...(parsed.metrics || {}) },
          products: Array.isArray(parsed.products)
            ? parsed.products.map((p: AmazonAffiliateProduct) => ({
                ...p,
                isActive: p.isActive !== false,
              }))
            : [],
          syncJobs: Array.isArray(parsed.syncJobs) ? parsed.syncJobs : [],
        };
        return this.state;
      }
    } catch (err) {
      console.warn('[AffiliateStore] Error loading state file, using defaults:', err);
    }

    this.state = {
      config: { ...DEFAULT_CONFIG },
      metrics: { ...DEFAULT_RAW_METRICS },
      products: [],
      syncJobs: [],
    };
    return this.state;
  }

  private saveState(): void {
    if (!this.state) return;
    try {
      const dir = path.dirname(STATE_FILE_PATH);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(STATE_FILE_PATH, JSON.stringify(this.state, null, 2), 'utf8');
    } catch (err) {
      console.error('[AffiliateStore] Error saving state:', err);
    }
  }

  getConfig(): AmazonAffiliateConfig {
    const s = this.loadState();
    return s.config;
  }

  async loadConfigFromDb(siteId: string): Promise<AmazonAffiliateConfig> {
    const s = this.loadState();
    try {
      const [cfgRow, prodRow] = await Promise.all([
        prisma.setting.findUnique({
          where: { siteId_key: { siteId, key: SETTING_KEY } },
        }),
        prisma.setting.findUnique({
          where: { siteId_key: { siteId, key: PRODUCTS_SETTING_KEY } },
        }),
      ]);
      if (cfgRow && cfgRow.value && typeof cfgRow.value === 'object') {
        const dbVal = cfgRow.value as Partial<AmazonAffiliateConfig>;
        s.config = {
          ...DEFAULT_CONFIG,
          ...s.config,
          ...dbVal,
          partnerTagsByRegion: {
            ...(DEFAULT_CONFIG.partnerTagsByRegion || {}),
            ...(s.config.partnerTagsByRegion || {}),
            ...(dbVal.partnerTagsByRegion || {}),
          },
        };
      }
      if (prodRow && Array.isArray(prodRow.value) && prodRow.value.length > 0) {
        s.products = (prodRow.value as unknown as AmazonAffiliateProduct[]).map((p) => ({
          ...p,
          isActive: p.isActive !== false,
        }));
      }
    } catch {
      // Fallback to local store if DB is unavailable
    }
    return s.config;
  }

  async persistProductsToDb(siteId = 'site_default_01'): Promise<void> {
    const s = this.loadState();
    try {
      await prisma.setting.upsert({
        where: { siteId_key: { siteId, key: PRODUCTS_SETTING_KEY } },
        create: {
          siteId,
          key: PRODUCTS_SETTING_KEY,
          value: s.products as unknown as Prisma.InputJsonValue,
          category: SettingCategory.GENERAL,
          isPublic: false,
        },
        update: {
          value: s.products as unknown as Prisma.InputJsonValue,
        },
      });
    } catch (err) {
      console.error('[AffiliateStore] Failed to persist products to prisma.setting:', err);
    }
  }

  updateConfig(partial: Partial<AmazonAffiliateConfig>): AmazonAffiliateConfig {
    const s = this.loadState();
    const existingSecret = s.config.creatorsApiClientSecret;

    const merged: AmazonAffiliateConfig = {
      ...s.config,
      ...partial,
      commissionRate:
        partial.commissionRate !== undefined && !Number.isNaN(Number(partial.commissionRate))
          ? Math.max(0, Math.min(50, Number(partial.commissionRate)))
          : s.config.commissionRate ?? DEFAULT_CONFIG.commissionRate,
    };

    // Never overwrite a saved secret with masked dots or empty string
    if (isMaskedValue(partial.creatorsApiClientSecret)) {
      merged.creatorsApiClientSecret = existingSecret;
    } else if (partial.creatorsApiClientSecret) {
      merged.creatorsApiClientSecret = partial.creatorsApiClientSecret.trim();
    }

    if (partial.creatorsApiClientId !== undefined) {
      merged.clientId = partial.creatorsApiClientId.trim();
      merged.creatorsApiClientId = partial.creatorsApiClientId.trim();
    } else if (partial.clientId !== undefined) {
      merged.clientId = partial.clientId.trim();
      merged.creatorsApiClientId = partial.clientId.trim();
    }

    delete merged.clientSecretMasked;
    delete merged.hasClientSecret;

    s.config = merged;
    this.saveState();
    return s.config;
  }

  async saveConfigToDb(siteId: string, partial: Partial<AmazonAffiliateConfig>): Promise<AmazonAffiliateConfig> {
    await this.loadConfigFromDb(siteId);
    const updated = this.updateConfig(partial);
    try {
      await prisma.setting.upsert({
        where: { siteId_key: { siteId, key: SETTING_KEY } },
        create: {
          siteId,
          key: SETTING_KEY,
          value: updated as unknown as Prisma.InputJsonValue,
          category: SettingCategory.GENERAL,
          isPublic: false,
        },
        update: {
          value: updated as unknown as Prisma.InputJsonValue,
        },
      });
    } catch (err) {
      console.error('[AffiliateStore] Failed to persist config to prisma.setting:', err);
    }
    return updated;
  }

  getMetrics(): AmazonAffiliateMetrics {
    const s = this.loadState();
    const totalProducts = s.products.length;
    const activeList = s.products.filter((p) => p.isActive !== false);
    const activeProducts = activeList.length;

    const productClicks = s.products.reduce((sum, p) => sum + (Number(p.clicksCount) || 0), 0);
    const totalClicks = Math.max(Number(s.metrics.totalClicks) || 0, productClicks);
    const totalImpressions = Number(s.metrics.totalImpressions) || 0;
    const overallCtr = totalImpressions > 0 ? Number(((totalClicks / totalImpressions) * 100).toFixed(2)) : 0;

    const commissionRate = Number(s.config.commissionRate ?? DEFAULT_CONFIG.commissionRate);
    const avgPrice =
      activeProducts > 0
        ? activeList.reduce((sum, p) => sum + (Number(p.price) || 0), 0) / activeProducts
        : 0;

    // Estimated revenue = clicks * 4% avg conversion rate * avg product price * commission rate
    const conversionRate = 0.04;
    const totalConversions = Math.round(totalClicks * conversionRate);
    const estimatedRevenue = Math.round(totalClicks * conversionRate * avgPrice * (commissionRate / 100));

    return {
      totalProducts,
      activeProducts,
      totalImpressions,
      totalClicks,
      totalConversions,
      overallCtr,
      commissionRate,
      estimatedRevenue,
      lastUpdated: s.metrics.lastUpdated || new Date().toISOString(),
    };
  }

  getProducts(
    options: {
      category?: string;
      search?: string;
      dealsOnly?: boolean;
      activeOnly?: boolean;
      region?: string;
      limit?: number;
    } = {}
  ): AmazonAffiliateProduct[] {
    const s = this.loadState();
    const config = s.config;
    let res = [...s.products];

    if (options.activeOnly) {
      res = res.filter((p) => p.isActive !== false);
    }

    if (options.category && options.category !== 'all') {
      const catLower = options.category.toLowerCase();
      res = res.filter((p) => p.category.toLowerCase() === catLower);
    }

    if (options.dealsOnly) {
      res = res.filter((p) => p.isDealOfTheDay || (p.discountPercent && p.discountPercent >= 20));
    }

    if (options.search) {
      const q = options.search.toLowerCase();
      res = res.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.asin.toLowerCase().includes(q) ||
          (p.categoryLabel && p.categoryLabel.toLowerCase().includes(q))
      );
    }

    if (options.region) {
      const targetRegion = normalizeMarketplaceCode(options.region, config.marketplace || 'IN');
      const regionMatched = res.filter((p) => {
        const regions = Array.isArray(p.targetRegions)
          ? p.targetRegions.map((r) => r.toUpperCase())
          : [];
        if (regions.length === 0 || regions.includes('GLOBAL') || regions.includes('ALL')) {
          return true;
        }
        return (
          regions.includes(targetRegion) ||
          (targetRegion === 'UK' && regions.includes('GB')) ||
          Boolean(p.regionalLinks?.[targetRegion])
        );
      });
      // Fall back to full list only if no product matches the visitor's region
      const pool = regionMatched.length > 0 ? regionMatched : res;

      // Prioritize native-region & regional-override products first
      res = pool
        .map((p) => {
          const localized = resolveLocalizedAmazonLink(
            p,
            targetRegion,
            config.marketplace || 'IN',
            config.partnerTag || 'mediabird-21',
            config.partnerTagsByRegion
          );
          const meta = getMarketplaceMeta(targetRegion);
          return {
            ...p,
            affiliateUrl: localized.url,
            resolvedRegion: localized.region,
            resolvedDomain: localized.domain,
            resolvedTag: localized.partnerTag,
            linkType: localized.linkType,
            matchesNativeRegion: localized.matchesNativeRegion,
            ...(localized.formattedPriceOverride
              ? {
                  formattedPrice: localized.formattedPriceOverride,
                  currency: meta.symbol,
                }
              : !localized.matchesNativeRegion
              ? {
                  formattedPrice: `See on ${meta.domain.replace(/^www\./, '')}`,
                  formattedOriginalPrice: undefined,
                }
              : {}),
          };
        })
        .sort((a, b) => Number(b.matchesNativeRegion) - Number(a.matchesNativeRegion));
    }

    if (options.limit && options.limit > 0) {
      res = res.slice(0, options.limit);
    }

    return res;
  }

  getProductByAsin(asin: string): AmazonAffiliateProduct | undefined {
    const s = this.loadState();
    return s.products.find((p) => p.asin.toUpperCase() === asin.toUpperCase() || p.id === asin);
  }

  private getCategoryLabel(category: string): string {
    switch (category) {
      case 'tech-gadgets':
        return 'Tech & AI';
      case 'fashion-style':
        return 'Fashion & Style';
      case 'home-audio':
        return 'Audio & Lifestyle';
      case 'lifestyle-wellness':
        return 'Wellness';
      default:
        return category || 'Featured';
    }
  }

  saveProduct(product: Partial<AmazonAffiliateProduct> & { title: string; asin: string }): AmazonAffiliateProduct {
    const s = this.loadState();
    const config = this.getConfig();
    const cleanAsin = product.asin.trim().toUpperCase();

    const existingIdx = s.products.findIndex(
      (p) => (product.id && p.id === product.id) || p.asin.toUpperCase() === cleanAsin
    );
    const existing = existingIdx >= 0 ? s.products[existingIdx] : undefined;

    const price = Number(product.price) || 0;
    const originalPrice = Number(product.originalPrice) || price;
    const discountPercent =
      originalPrice > price
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : Number(product.discountPercent) || 0;

    const primaryRegion = normalizeMarketplaceCode(
      product.primaryRegion || existing?.primaryRegion || config.marketplace || 'IN',
      config.marketplace || 'IN'
    );
    const meta = getMarketplaceMeta(primaryRegion, config.marketplace || 'IN');
    const currency = product.currency || existing?.currency || meta.symbol;
    const formattedPrice = formatRegionPrice(price, primaryRegion) || `${currency}${price}`;
    const formattedOriginalPrice =
      originalPrice > price
        ? formatRegionPrice(originalPrice, primaryRegion) || `${currency}${originalPrice}`
        : undefined;

    const regionalTag = resolvePartnerTagForRegion(
      primaryRegion,
      config.partnerTag,
      config.partnerTagsByRegion
    );
    const affiliateUrl =
      product.affiliateUrl?.trim() ||
      resolveLocalizedAmazonLink(
        {
          asin: cleanAsin,
          title: product.title,
          brand: product.brand || existing?.brand,
          primaryRegion,
          regionalLinks: product.regionalLinks ?? existing?.regionalLinks,
        },
        primaryRegion,
        config.marketplace || 'IN',
        regionalTag,
        config.partnerTagsByRegion
      ).url;

    const category = product.category || existing?.category || 'tech-gadgets';
    const newProd: AmazonAffiliateProduct = {
      id: existing?.id || product.id || `aff_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      asin: cleanAsin,
      title: product.title.trim(),
      brand: product.brand?.trim() || existing?.brand || 'Featured Brand',
      category,
      categoryLabel: product.categoryLabel || this.getCategoryLabel(category),
      price,
      originalPrice,
      currency,
      formattedPrice,
      formattedOriginalPrice,
      discountPercent,
      imageUrl:
        product.imageUrl?.trim() ||
        existing?.imageUrl ||
        'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80',
      rating: product.rating !== undefined ? Number(product.rating) : existing?.rating ?? 4.5,
      reviewsCount: product.reviewsCount !== undefined ? Number(product.reviewsCount) : existing?.reviewsCount ?? 0,
      isPrime: product.isPrime !== undefined ? Boolean(product.isPrime) : existing?.isPrime ?? true,
      isBestSeller: product.isBestSeller !== undefined ? Boolean(product.isBestSeller) : Boolean(existing?.isBestSeller),
      isDealOfTheDay:
        product.isDealOfTheDay !== undefined ? Boolean(product.isDealOfTheDay) : Boolean(existing?.isDealOfTheDay),
      isActive: product.isActive !== undefined ? Boolean(product.isActive) : existing?.isActive ?? true,
      affiliateUrl,
      primaryRegion,
      targetRegions: Array.isArray(product.targetRegions)
        ? product.targetRegions
        : existing?.targetRegions || ['GLOBAL'],
      regionalLinks: product.regionalLinks !== undefined ? product.regionalLinks : existing?.regionalLinks,
      features: product.features || existing?.features || [],
      lastSyncedAt: new Date().toISOString(),
      clicksCount: existing?.clicksCount ?? product.clicksCount ?? 0,
    };

    if (existingIdx >= 0) {
      s.products[existingIdx] = newProd;
    } else {
      s.products.unshift(newProd);
    }

    this.saveState();
    return newProd;
  }

  updateProduct(id: string, updates: Partial<AmazonAffiliateProduct>): AmazonAffiliateProduct | null {
    const s = this.loadState();
    const idx = s.products.findIndex((p) => p.id === id || p.asin.toUpperCase() === id.toUpperCase());
    if (idx < 0) return null;

    const current = s.products[idx];
    const merged = {
      ...current,
      ...updates,
      id: current.id,
      title: updates.title?.trim() || current.title,
      asin: updates.asin?.trim().toUpperCase() || current.asin,
    };

    return this.saveProduct(merged);
  }

  deleteProduct(idOrAsin: string): boolean {
    const s = this.loadState();
    const prevLen = s.products.length;
    s.products = s.products.filter(
      (p) => p.id !== idOrAsin && p.asin.toUpperCase() !== idOrAsin.toUpperCase()
    );
    if (s.products.length !== prevLen) {
      this.saveState();
      return true;
    }
    return false;
  }

  recordClick(
    asin: string,
    _referrer?: string,
    _userAgent?: string,
    region?: string
  ): { success: boolean; targetUrl: string; region: string } {
    const s = this.loadState();
    const config = this.getConfig();
    const prod = this.getProductByAsin(asin);
    const resolvedRegion = normalizeMarketplaceCode(region || config.marketplace, config.marketplace || 'IN');

    s.metrics.totalClicks = (s.metrics.totalClicks || 0) + 1;
    s.metrics.lastUpdated = new Date().toISOString();

    if (prod) {
      prod.clicksCount = (prod.clicksCount || 0) + 1;
    }

    this.saveState();

    const targetUrl = prod
      ? resolveLocalizedAmazonLink(
          prod,
          resolvedRegion,
          config.marketplace || 'IN',
          config.partnerTag || 'mediabird-21',
          config.partnerTagsByRegion
        ).url
      : this.buildAffiliateUrl(asin, resolvedRegion, resolvePartnerTagForRegion(resolvedRegion, config.partnerTag, config.partnerTagsByRegion));
    return { success: true, targetUrl, region: resolvedRegion };
  }

  buildAffiliateUrl(asin: string, marketplace = 'IN', partnerTag = 'mediabird-21'): string {
    const cleanAsin = asin.trim().toUpperCase();
    const meta = getMarketplaceMeta(marketplace, 'IN');
    const qTag = partnerTag ? `?tag=${encodeURIComponent(partnerTag)}&linkCode=ll1&ref_=as_li_ss_tl` : '';
    return `https://${meta.domain}/dp/${cleanAsin}${qTag}`;
  }

  runAutomatedSync(
    options: {
      category?: string;
      keyword?: string;
      marketplace?: string;
    } = {}
  ): AmazonAffiliateSyncJob {
    const s = this.loadState();
    const config = this.getConfig();
    const jobId = `sync_job_${Date.now()}`;
    const startTime = Date.now();

    let updatedCount = 0;
    s.products = s.products.map((p) => {
      updatedCount++;
      const currency = p.currency || (config.marketplace === 'US' ? '$' : '₹');
      const formattedPrice =
        currency === '₹' ? `₹${p.price.toLocaleString('en-IN')}` : `$${p.price.toFixed(2)}`;

      return {
        ...p,
        formattedPrice,
        lastSyncedAt: new Date().toISOString(),
        affiliateUrl: this.buildAffiliateUrl(p.asin, config.marketplace, config.partnerTag),
      };
    });

    s.config.lastSyncAt = new Date().toISOString();
    s.config.apiStatus = 'CONNECTED';

    const job: AmazonAffiliateSyncJob = {
      id: jobId,
      marketplace: options.marketplace || config.marketplace,
      partnerTag: config.partnerTag,
      status: 'COMPLETED',
      productsDiscovered: s.products.length,
      productsUpdated: updatedCount,
      startedAt: new Date(startTime).toISOString(),
      completedAt: new Date().toISOString(),
      durationMs: Date.now() - startTime,
    };

    s.syncJobs.unshift(job);
    if (s.syncJobs.length > 20) s.syncJobs = s.syncJobs.slice(0, 20);

    this.saveState();
    return job;
  }
}

export const amazonAffiliateStore = new AmazonAffiliateStore();
