import { test, describe } from 'node:test';
import assert from 'node:assert';
import { getArticles, getArticleBySlug, getCategories, getPageBySlug } from './lib/cms';
import { ADSENSE_CONFIG, CURATED_AFFILIATE_PRODUCTS } from './lib/monetization';
import { calculateReadingTime, sanitizeEditorialHtml, formatDate } from './lib/utils';
import { EDITORIAL_CATEGORIES } from './data/categories';

describe('Media Bird Magazine Core Implementation Tests', () => {
  test('Category definitions match the core required verticals including technology', () => {
    const slugs = EDITORIAL_CATEGORIES.map((c) => c.slug);
    assert.ok(slugs.includes('culture'), 'Culture vertical missing');
    assert.ok(slugs.includes('leisure'), 'Leisure vertical missing');
    assert.ok(slugs.includes('newscast'), 'Newscast vertical missing');
    assert.ok(slugs.includes('technology'), 'Technology vertical missing');
    assert.ok(slugs.includes('odyssey'), 'Odyssey vertical missing');
    assert.ok(slugs.includes('rendezvous'), 'Rendezvous vertical missing');
    assert.ok(EDITORIAL_CATEGORIES.length >= 6);
  });

  test('AdSense configuration preserves approved credentials', () => {
    assert.strictEqual(ADSENSE_CONFIG.publisherId, 'ca-pub-5273119900162802');
    assert.strictEqual(ADSENSE_CONFIG.hostId, 'ca-host-pub-2644536267352236');
    assert.ok(ADSENSE_CONFIG.slots.homeLeadAfter, 'Missing homeLeadAfter ad slot');
    assert.ok(ADSENSE_CONFIG.slots.articleInContent1, 'Missing in-article ad slot');
  });

  test('Affiliate marketing contains verified recommendation data', () => {
    assert.ok(CURATED_AFFILIATE_PRODUCTS.culture.length > 0);
    assert.ok(CURATED_AFFILIATE_PRODUCTS.leisure.length > 0);
    assert.ok(CURATED_AFFILIATE_PRODUCTS.odyssey.length > 0);
    const prod = CURATED_AFFILIATE_PRODUCTS.culture[0];
    assert.ok(prod.merchantUrl.startsWith('https://'), 'Merchant URL must be secure');
    assert.ok(prod.features && prod.features.length > 0, 'Features must be provided');
  });

  test('Editorial HTML sanitizer strips dangerous scripts and handlers', () => {
    const malicious = '<p>Normal text</p><script>alert("hacked")</script><a href="javascript:steal()" onclick="hack()">Link</a>';
    const sanitized = sanitizeEditorialHtml(malicious);
    assert.ok(!sanitized.includes('<script>'), 'Script tag was not stripped');
    assert.ok(!sanitized.includes('alert('), 'Script contents were not stripped');
    assert.ok(!sanitized.includes('onclick'), 'Inline onclick handler was not stripped');
    assert.ok(!sanitized.includes('javascript:'), 'javascript: URI protocol was not stripped');
    assert.ok(sanitized.includes('<p>Normal text</p>'), 'Safe paragraph content was corrupted');
  });

  test('Editorial HTML sanitizer strips embedded WordPress Table of Contents blocks', () => {
    const wpContentWithToc = `
      <p>Introductory paragraph.</p>
      <div id="ez-toc-container" class="ez-toc-v2_0_88 counter-hierarchy ez-toc-counter ez-toc-grey ez-toc-container-direction">
        <div class="ez-toc-title-container">
          <p class="ez-toc-title">Table of Contents</p>
        </div>
        <nav>
          <ul class="ez-toc-list">
            <li><a href="#Section_1">Section 1</a></li>
          </ul>
        </nav>
      </div>
      <h2>Section 1</h2>
      <p>Body content following the TOC.</p>
    `;
    const sanitized = sanitizeEditorialHtml(wpContentWithToc);
    assert.ok(!sanitized.includes('ez-toc-container'), 'ez-toc-container was not removed');
    assert.ok(!sanitized.includes('ez-toc-title'), 'ez-toc-title was not removed');
    assert.ok(!sanitized.includes('Table of Contents'), 'Table of Contents heading was not removed');
    assert.ok(sanitized.includes('<p>Introductory paragraph.</p>'), 'Intro paragraph was corrupted');
    assert.ok(sanitized.includes('<h2>Section 1</h2>'), 'Headline was corrupted');
    assert.ok(sanitized.includes('<p>Body content following the TOC.</p>'), 'Body content was corrupted');
  });

  test('Reading time calculator produces sensible results', () => {
    const text220Words = 'word '.repeat(220);
    assert.strictEqual(calculateReadingTime(text220Words), 1);
    const text440Words = 'word '.repeat(440);
    assert.strictEqual(calculateReadingTime(text440Words), 2);
  });

  test('CMS client retrieves articles with correct pagination and categories', async () => {
    const res = await getArticles({ limit: 5 });
    assert.ok(res.data.length > 0, 'No articles returned');
    assert.ok(res.meta.total >= 400, `Expected at least 400 articles, got ${res.meta.total}`);
    assert.strictEqual(res.meta.page, 1);
    assert.strictEqual(res.meta.limit, 5);

    const firstArticle = res.data[0];
    assert.ok(firstArticle.slug, 'Article slug missing');
    assert.ok(firstArticle.title, 'Article title missing');
  });

  test('CMS client retrieves single article by slug', async () => {
    const article = await getArticleBySlug('why-are-the-older-cartoons-still-appealing');
    assert.ok(article, 'Article not found by slug');
    assert.strictEqual(article.slug, 'why-are-the-older-cartoons-still-appealing');
    assert.ok(article.title.includes('cartoons'), 'Title does not match');
  });

  test('Institutional pages are accessible and complete', async () => {
    const about = await getPageBySlug('about');
    assert.ok(about, 'About page missing');
    assert.ok(about.content.includes('Telling It Slow, Saying It Right!'));

    const writeForUs = await getPageBySlug('guest-post');
    assert.ok(writeForUs, 'Guest post page missing');
    assert.ok(writeForUs.content.includes('Editorial Standards'));
  });

  test('Top 5 latest posts for Hero Slider are complete and distinct', async () => {
    const res = await getArticles({ limit: 5 });
    assert.strictEqual(res.data.length, 5, 'Should return exactly 5 posts for the hero slider');
    const slugs = new Set(res.data.map((a) => a.slug));
    assert.strictEqual(slugs.size, 5, 'All 5 hero slider articles must have unique slugs');
    for (const post of res.data) {
      assert.ok(post.title, 'Hero slide title is missing');
      assert.ok(post.slug, 'Hero slide slug is missing');
    }
  });

  test('Deleted posts never return and stay deleted across store reloads', () => {
    const {
      createMockContentEntry,
      deleteMockContentEntry,
      getMockContentEntryByIdOrSlug,
      getMockContentEntries,
      getDeletedOrTrashedIds,
    } = require('./lib/mock-content-store');

    const uniqueSlug = 'temp-del-test-' + Date.now();
    const uniqueTitle = 'Unique Deletion Test Post ' + Date.now();

    // 1. Create a test entry
    const created = createMockContentEntry({
      title: uniqueTitle,
      slug: uniqueSlug,
      contentType: 'articles',
      status: 'PUBLISHED',
    });
    assert.strictEqual(created.slug, uniqueSlug);

    // Verify it exists in store
    const found = getMockContentEntryByIdOrSlug(uniqueSlug);
    assert.ok(found, 'Created entry should be found in store');

    // 2. Permanently delete the entry
    const deleted = deleteMockContentEntry(uniqueSlug);
    assert.strictEqual(deleted, true);

    // Verify it is immediately gone
    const foundAfter = getMockContentEntryByIdOrSlug(uniqueSlug);
    assert.strictEqual(foundAfter, null, 'Deleted entry must not be found');

    // 3. Verify it is persisted in deletedIds
    const { deleted: deletedSet } = getDeletedOrTrashedIds();
    assert.ok(deletedSet.has(uniqueSlug), 'Deleted slug must be recorded on disk');

    // 4. Query listing and verify it is not present
    const listRes = getMockContentEntries({ search: uniqueTitle });
    assert.strictEqual(listRes.data.length, 0, 'Deleted post must not appear in listing');
  });

  test('Trashed posts are excluded from active delivery and permanently removed on empty trash', () => {
    const {
      createMockContentEntry,
      updateMockContentEntry,
      getMockContentEntries,
      emptyMockTrash,
      getDeletedOrTrashedIds,
    } = require('./lib/mock-content-store');

    const uniqueSlug = 'temp-trash-test-' + Date.now();
    const uniqueTitle = 'Unique Trash Test Post ' + Date.now();

    // 1. Create entry and move to trash
    createMockContentEntry({
      title: uniqueTitle,
      slug: uniqueSlug,
      contentType: 'articles',
      status: 'PUBLISHED',
    });

    updateMockContentEntry(uniqueSlug, { status: 'TRASH' });

    // Verify excluded from default 'All' non-trash listing
    const nonTrashList = getMockContentEntries({ search: uniqueTitle });
    assert.strictEqual(nonTrashList.data.length, 0, 'Trashed item must not appear in default listing');

    // Verify present in 'TRASH' listing
    const trashList = getMockContentEntries({ search: uniqueTitle, status: 'TRASH' });
    assert.strictEqual(trashList.data.length, 1, 'Trashed item must appear in TRASH listing');

    // 2. Empty trash
    emptyMockTrash('articles');

    // Verify gone from TRASH listing as well
    const trashListAfter = getMockContentEntries({ search: uniqueTitle, status: 'TRASH' });
    assert.strictEqual(trashListAfter.data.length, 0, 'Emptied trash item must be permanently deleted');

    // Verify slug is recorded in deleted tombstones
    const { deleted: deletedSet } = getDeletedOrTrashedIds();
    assert.ok(deletedSet.has(uniqueSlug), 'Emptied trash item must be recorded in deleted tombstones');
  });

  test('Carousel related articles returns up to limit items with clean metadata and stripped blocks', async () => {
    const { getRelatedArticles } = require('./lib/cms');
    const article = await getArticleBySlug('why-are-the-older-cartoons-still-appealing');
    assert.ok(article, 'Base article not found');

    const carousel = await getRelatedArticles(article, 8);
    assert.ok(Array.isArray(carousel), 'Carousel must be an array');
    assert.ok(carousel.length > 0, 'Carousel must return related articles');
    assert.ok(carousel.length <= 8, 'Carousel must not exceed limit');
    assert.ok(!carousel.some((c: any) => c.slug === article.slug), 'Carousel must exclude current article');
    for (const item of carousel) {
      assert.strictEqual(item.blocks.length, 0, 'Carousel article blocks must be empty to minimize payload');
      assert.ok(item.title, 'Carousel article must have a title');
      assert.ok(item.slug, 'Carousel article must have a slug');
    }
  });

  test('Category pagination supports load more across all 5 verticals', async () => {
    for (const slug of ['culture', 'leisure', 'newscast', 'odyssey', 'rendezvous']) {
      const page1 = await getArticles({ category: slug, page: 1, limit: 5 });
      assert.strictEqual(page1.data.length, 5, `Expected 5 articles on page 1 for ${slug}`);
      assert.ok(page1.meta.hasNextPage, `Expected hasNextPage for ${slug}`);
      assert.ok(page1.meta.total > 5, `Expected total > 5 for ${slug}`);

      const page2 = await getArticles({ category: slug, page: 2, limit: 5 });
      assert.strictEqual(page2.data.length, 5, `Expected 5 articles on page 2 for ${slug}`);
      const page1Ids = new Set(page1.data.map((a) => a.id || a.slug));
      assert.ok(!page2.data.some((a) => page1Ids.has(a.id || a.slug)), `Page 2 articles must be distinct from page 1 for ${slug}`);
    }
  });

  test('Articles API route handler (/api/articles) returns paginated data', async () => {
    const { GET } = require('./app/api/articles/route');
    const req = new Request('http://localhost:3001/api/articles?category=culture&page=1&limit=5');
    const res = await GET(req);
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.strictEqual(json.data.length, 5);
    assert.strictEqual(json.meta.page, 1);
    assert.ok(json.meta.hasNextPage);
  });
});
