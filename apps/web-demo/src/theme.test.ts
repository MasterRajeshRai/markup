import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  cmsClient,
  FALLBACK_HOME,
  FALLBACK_ARTICLES,
  FALLBACK_SERVICES,
  DEEVARS_FIRM_INFO,
} from './lib/cms-client';

describe('Deevars CA Firm Frontend Client & Contract', () => {
  it('delivers home entry with visual block structure and metadata', async () => {
    const res = await cmsClient.getEntry('home');
    assert.ok(res.data);
    assert.strictEqual(res.data.slug, 'home');
    assert.ok(Array.isArray(res.data.blocks));
    assert.ok(res.data.blocks.length >= 4);

    const heroBlock = res.data.blocks.find((b: any) => b.type === 'hero');
    assert.ok(heroBlock);
    assert.ok(heroBlock.data.title);
    assert.ok(heroBlock.data.primaryCta);
  });

  it('delivers articles with taxonomy tagging and summaries', async () => {
    const res = await cmsClient.getEntries('articles');
    assert.ok(res.data);
    assert.ok(res.data.length > 0);

    const first = res.data[0];
    assert.ok(first.slug);
    assert.ok(first.title);
    assert.ok(first.summary || first.data?.summary);
    assert.ok(Array.isArray(first.taxonomies));
  });

  it('delivers 9 practice areas with comprehensive deliverables and processes', async () => {
    const services = await cmsClient.getServices();
    assert.ok(Array.isArray(services));
    assert.strictEqual(services.length, 9);

    const itax = await cmsClient.getService('income-tax-advisory');
    assert.ok(itax);
    assert.strictEqual(itax?.slug, 'income-tax-advisory');
    assert.ok(itax?.keyDeliverables.length > 0);
    assert.ok(itax?.processSteps.length > 0);
    assert.ok(itax?.complianceNotes.length > 0);
  });

  it('delivers navigation menu items for header navigation', async () => {
    const nav = await cmsClient.getNavigation('main-navigation');
    assert.ok(nav.data?.items);
    assert.ok(nav.data.items.length >= 4);
    assert.strictEqual(nav.data.items[0].url, '/');
  });

  it('fetches single article by slug with blocks', async () => {
    const res = await cmsClient.getEntry('navigating-new-vs-old-tax-regime-guide');
    assert.ok(res.data);
    assert.strictEqual(res.data.slug, 'navigating-new-vs-old-tax-regime-guide');
    assert.ok(Array.isArray(res.data.blocks));
  });

  it('preserves verified Deevars firm contact credentials', () => {
    assert.strictEqual(DEEVARS_FIRM_INFO.name, 'Deevars');
    assert.strictEqual(DEEVARS_FIRM_INFO.founder, 'Deepesh Varshney');
    assert.ok(DEEVARS_FIRM_INFO.registeredOffice.includes('Badarpur, New Delhi'));
    assert.strictEqual(DEEVARS_FIRM_INFO.phonePrimary, '+91 95825 37692');
    assert.strictEqual(DEEVARS_FIRM_INFO.emailPrimary, 'deepesh.varshney@deevars.com');
  });
});
