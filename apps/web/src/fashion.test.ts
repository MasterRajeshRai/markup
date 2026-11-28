import { describe, it } from 'node:test';
import assert from 'node:assert';
import { fashionStore, tryOnEngine, recommendationEngine } from './lib/fashion';

describe('Fashion Gallery & Virtual Try-On Engine Tests', { timeout: 20000 }, () => {
  it('fashionStore.getProducts returns valid Array iterable for React components', async () => {
    const products = await fashionStore.getProducts({ isPublished: true, limit: 10 });
    assert.strictEqual(Array.isArray(products), true, 'getProducts must return a true array');
    assert.ok(products.length > 0, 'Must contain seeded fashion products');
    assert.ok(products[0].id, 'Product must have an id');
    assert.ok(products[0].primaryImageUrl, 'Product must have an image URL');
  });

  it('tryOnEngine.validateUpload validates allowed mime types and size constraints', () => {
    const valid = tryOnEngine.validateUpload({ mimeType: 'image/jpeg', size: 1024 * 1024 });
    assert.strictEqual(valid.valid, true);

    const invalidMime = tryOnEngine.validateUpload({ mimeType: 'application/pdf', size: 1024 });
    assert.strictEqual(invalidMime.valid, false);

    const tooLarge = tryOnEngine.validateUpload({ mimeType: 'image/png', size: 20 * 1024 * 1024 });
    assert.strictEqual(tooLarge.valid, false);
  });

  it('tryOnEngine.queueTryOn completes neural try-on job with realistic resultImageUrl', async () => {
    const products = await fashionStore.getProducts({ limit: 1 });
    assert.ok(products.length > 0);

    const sampleDress = products[0];
    const job = await tryOnEngine.queueTryOn({
      productId: sampleDress.id,
      provider: 'mock',
      consentConfirmed: true,
      photoPreview: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
      waitForCompletion: true,
    });

    assert.ok(job.id, 'Job must have a generated ID');
    assert.strictEqual(job.status, 'COMPLETED', 'Mock try-on job must complete');
    assert.strictEqual(job.progress, 100);
    assert.ok(job.resultImageUrl, 'Job must provide a result image URL');
    assert.ok(job.resultImageUrl.startsWith('http'), 'Result image URL must be a valid URL');
  });

  it('fashionStore.saveLook creates persistent look with association to try-on job', async () => {
    const products = await fashionStore.getProducts({ limit: 1 });
    const product = products[0];

    const job = await tryOnEngine.queueTryOn({
      productId: product.id,
      provider: 'mock',
      consentConfirmed: true,
      waitForCompletion: true,
    });

    const look = fashionStore.saveLook({
      tryOnJobId: job.id,
      productId: product.id,
      title: 'Emerald Gala Fit',
      isPublic: true,
    });

    assert.ok(look.id);
    assert.strictEqual(look.title, 'Emerald Gala Fit');
    assert.strictEqual(look.isPublic, true);
    assert.ok(look.resultImageUrl);
  });

  it('recommendationEngine returns themed editorial recommendations', () => {
    const themes = recommendationEngine.getEditorialThemes();
    assert.strictEqual(themes.length, 3);
    assert.ok(themes.find((t) => t.id === 'theme_wedding'));
    assert.ok(themes.find((t) => t.id === 'theme_party'));
    assert.ok(themes.find((t) => t.id === 'theme_summer'));
  });
});
