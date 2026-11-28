import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getAllModules, getModuleForRoute } from './lib/modules-service';
import {
  fashionStore,
  amazonCreatorsApi,
  tryOnEngine,
  recommendationEngine,
} from './lib/fashion';

describe('AI Fashion Gallery & Virtual Try-On Platform Suite', { timeout: 20000 }, () => {
  // 1. Module Registration
  describe('Module Architecture & Registration', () => {
    it('registers fashion_gallery as a native CMS module', async () => {
      const modules = await getAllModules();
      const fashionMod = modules.find((m) => m.id === 'fashion_gallery');

      assert.ok(fashionMod, 'fashion_gallery module must be registered in CMS');
      assert.equal(fashionMod?.name, 'AI Fashion Gallery & Virtual Try-On');
      assert.equal(fashionMod?.category, 'marketing');
      assert.ok(fashionMod?.routes?.includes('/admin/fashion'));
    });

    it('resolves correct module for fashion routes', async () => {
      const adminRouteMod = await getModuleForRoute('/admin/fashion/dresses');
      assert.equal(adminRouteMod?.id, 'fashion_gallery');

      const tryOnRouteMod = await getModuleForRoute('/admin/fashion/try-on');
      assert.equal(tryOnRouteMod?.id, 'fashion_gallery');
    });
  });

  // 2. Amazon Creators API Integration & Compliance
  describe('Amazon Creators API Integration', () => {
    it('generates compliant affiliate URLs with Associates Partner Tag', () => {
      const asin = 'B08XYZ1234';
      const affiliateUrl = amazonCreatorsApi.buildAffiliateUrl(asin, 'IN', 'mediabird-21');

      assert.ok(affiliateUrl.includes('amazon.in'), 'Must target correct marketplace');
      assert.ok(affiliateUrl.includes('/dp/B08XYZ1234'), 'Must link to canonical ASIN DP');
      assert.ok(affiliateUrl.includes('tag=mediabird-21'), 'Must include partner tag');
    });

    it('returns official Amazon pricing disclaimer statement', () => {
      const disclaimer = amazonCreatorsApi.getPricingDisclaimer();
      assert.ok(disclaimer.includes('Product prices and availability are accurate as of'), 'Must include exact accuracy clause');
      assert.ok(disclaimer.includes('Any price and availability information displayed on Amazon at the time of purchase'), 'Must state Amazon checkout terms');
    });

    it('manages settings and connection status', () => {
      const settings = amazonCreatorsApi.getSettings();
      assert.ok(settings, 'Settings must be defined');
      assert.equal(settings.marketplace, 'IN');
      assert.ok(settings.partnerTag, 'Must have a partner tag configured');
      assert.ok(Array.isArray(settings.categoriesToSync), 'Must have categories configured to sync');
    });

    it('executes product search and extracts permitted product metadata', async () => {
      const searchResult = await amazonCreatorsApi.searchItems({
        keywords: 'velvet party dress',
        category: 'Women Dresses',
        marketplace: 'IN',
        itemCount: 4,
      });

      assert.ok(searchResult.length > 0, 'Must return discovered products');
      const first = searchResult[0];
      assert.ok(first.asin, 'Item must have an ASIN');
      assert.ok(first.title, 'Item must have a title');
      assert.ok(first.primaryImageUrl, 'Item must have a permitted primary image URL');
      assert.ok(first.detailPageUrl.includes('/dp/'), 'Item must have a valid Amazon detail URL');
      assert.ok(first.price && first.price > 0, 'Item must have a valid price');
    });
  });

  // 3. Fashion Store & Catalog Persistence
  describe('Fashion Store & Data Management', () => {
    it('retrieves pre-seeded fashion categories and lookbook collections', async () => {
      const categories = await fashionStore.getCategories();
      assert.ok(categories.length >= 15, 'Must contain standard dress categories');

      const collections = await fashionStore.getCollections();
      assert.ok(collections.length >= 5, 'Must contain curated lookbooks');
      const partyCollection = collections.find((c) => c.slug === 'party-wear');
      assert.ok(partyCollection, 'Party wear collection must exist');
    });

    it('retrieves and filters dress products', async () => {
      const allDresses = await fashionStore.getProducts({ isPublished: true });
      assert.ok(allDresses.length >= 5, 'Should have published dresses in catalog');

      // Test lookup by ID and by slug
      const first = allDresses[0];
      const byId = fashionStore.getProductByIdOrSlug(first.id);
      assert.equal(byId?.id, first.id);

      if (first.slug) {
        const bySlug = fashionStore.getProductByIdOrSlug(first.slug);
        assert.equal(bySlug?.id, first.id);
      }
    });

    it('creates, saves, and updates a new dress product', async () => {
      const newProduct = fashionStore.saveProduct({
        title: 'Celestial Starry Night Chiffon Gown',
        brand: 'Lumina Couture',
        asin: 'B0TESTASIN99',
        marketplace: 'IN',
        category: 'Evening Dresses',
        categorySlug: 'evening-dresses',
        currentPrice: 4299,
        currency: 'INR',
        color: 'Midnight Blue',
        sizes: ['S', 'M', 'L'],
        primaryImageUrl: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80',
        isPublished: true,
      });

      assert.ok(newProduct.id, 'Must generate an ID');
      assert.equal(newProduct.asin, 'B0TESTASIN99');

      // Verify retrieved
      const fetched = fashionStore.getProductByIdOrSlug(newProduct.id);
      assert.equal(fetched?.title, 'Celestial Starry Night Chiffon Gown');
      assert.equal(fetched?.currentPrice, 4299);
    });
  });

  // 4. AI Virtual Try-On Engine
  describe('AI Virtual Try-On Engine & Image Validation', () => {
    it('validates uploaded photographs and enforces size/type constraints', () => {
      // Valid photograph
      const valid = tryOnEngine.validateUserPhoto({
        dataUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
        mimeType: 'image/jpeg',
        size: 2 * 1024 * 1024,
      });
      assert.equal(valid.isValid, true);

      // Invalid format (e.g. PDF)
      const invalidMime = tryOnEngine.validateUserPhoto({
        dataUrl: 'data:application/pdf;base64,JVBERi0xLjc=',
        mimeType: 'application/pdf',
        size: 1024,
      });
      assert.equal(invalidMime.isValid, false);
      assert.ok(invalidMime.error?.includes('format'));

      // Oversized (>15MB)
      const oversized = tryOnEngine.validateUserPhoto({
        dataUrl: 'data:image/jpeg;base64,abc',
        mimeType: 'image/jpeg',
        size: 20 * 1024 * 1024,
      });
      assert.equal(oversized.isValid, false);
      assert.ok(oversized.error?.includes('limit'));
    });

    it('executes end-to-end async try-on fitting with mock provider', async () => {
      const allDresses = await fashionStore.getProducts({ isPublished: true });
      const targetDress = allDresses[0];

      const job = await tryOnEngine.processTryOn({
        userPhotoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
        garmentImageUrl: targetDress.primaryImageUrl || 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80',
        productId: targetDress.id,
        preferredProvider: 'mock',
        category: 'dresses',
      });

      assert.ok(job.id, 'Job must have a generated ID');
      assert.equal(job.status, 'COMPLETED', 'Mock try-on job should complete successfully');
      assert.ok(job.resultImageUrl, 'Job must produce a photorealistic result image URL');
      assert.ok(job.latencyMs && job.latencyMs > 0, 'Must record latency');
      assert.equal(job.provider, 'mock');
    });
  });

  // 5. Outfit Recommendation Engine
  describe('Recommendation Engine', () => {
    it('computes personalized dress recommendations based on occasion and budget', () => {
      const recommendations = recommendationEngine.getRecommendations({
        occasion: 'party',
        budgetMax: 5000,
        limit: 4,
      });

      assert.ok(recommendations.length > 0, 'Should return matching party dresses');
      for (const rec of recommendations) {
        if (rec.currentPrice) {
          assert.ok(rec.currentPrice <= 5000, 'Price must satisfy budget threshold');
        }
      }
    });

    it('computes visually similar dresses for a given product', async () => {
      const allDresses = await fashionStore.getProducts({ isPublished: true });
      const baseDress = allDresses[0];

      const similar = recommendationEngine.getRecommendations({
        similarToProductId: baseDress.id,
        limit: 3,
      });

      assert.ok(similar.length > 0, 'Should find similar dresses');
      // Must not recommend itself
      assert.ok(!similar.some((s) => s.id === baseDress.id), 'Similar dresses must exclude source dress');
    });

    it('provides editorial curated themes', () => {
      const themes = recommendationEngine.getEditorialThemes();
      assert.ok(themes.length >= 3, 'Must offer curated editorial themes');
      assert.ok(themes.some((t) => t.occasion === 'wedding'));
      assert.ok(themes.some((t) => t.occasion === 'summer'));
    });
  });

  // 6. Affiliate Monetization & Telemetry
  describe('Affiliate Monetization & Analytics', () => {
    it('tracks outbound affiliate clicks with source attribution', async () => {
      const clickEvent = fashionStore.recordAffiliateClick({
        productId: 'prod_dress_01',
        asin: 'B09W2XYZ01',
        marketplace: 'IN',
        partnerTag: 'mediabird-21',
        sourcePage: '/fashion/dresses/emerald-evening-maxi-gown',
        deviceType: 'desktop',
      });

      assert.ok(clickEvent.id, 'Must record click event ID');
      assert.equal(clickEvent.partnerTag, 'mediabird-21');
      assert.equal(clickEvent.asin, 'B09W2XYZ01');

      // Verify overview metrics reflect try-ons and activity
      const overview = await fashionStore.getOverviewMetrics();
      assert.ok(overview.totalImportedProducts >= 1);
      assert.ok(overview.totalTryOnRequests >= 1);
      assert.ok(overview.totalAffiliateClicks >= 1);
    });
  });
});
