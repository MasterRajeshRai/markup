import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  IMMUNE_CONTENT_SLUGS,
  isImmuneSlug,
  filterImmuneFromDeleted,
  validateContentPayload,
} from './content-guardian';

describe('Content Guardian & Immunity Engine', () => {
  it('correctly identifies immune legal pages and cornerstone articles', () => {
    assert.strictEqual(isImmuneSlug('privacy-policy'), true);
    assert.strictEqual(isImmuneSlug('/privacy-policy/'), true);
    assert.strictEqual(isImmuneSlug('terms-of-use'), true);
    assert.strictEqual(isImmuneSlug('disclaimer'), true);
    assert.strictEqual(isImmuneSlug('comment-policy'), true);
    assert.strictEqual(isImmuneSlug('about'), true);
    assert.strictEqual(isImmuneSlug('contact'), true);
    assert.strictEqual(isImmuneSlug('guest-post'), true);
    assert.strictEqual(isImmuneSlug('8th-pay-commission-2026'), true);
    assert.strictEqual(isImmuneSlug('art_mb_5072'), true);

    // Non-immune random slug
    assert.strictEqual(isImmuneSlug('random-test-post-123'), false);
    assert.strictEqual(isImmuneSlug(''), false);
    assert.strictEqual(isImmuneSlug(null), false);
  });

  it('filters immune slugs out of deletion list', () => {
    const rawDeleted = [
      'temp-post-1',
      'privacy-policy',
      'spam-casino-post',
      'terms-of-use',
      '8th-pay-commission-2026',
      'disclaimer',
      'comment-policy',
    ];

    const cleaned = filterImmuneFromDeleted(rawDeleted);
    assert.deepStrictEqual(cleaned, ['temp-post-1', 'spam-casino-post']);
  });

  it('validates content payload completeness', () => {
    assert.strictEqual(
      validateContentPayload({
        slug: 'test',
        blocks: [{ type: 'html', data: { html: '<p>Content</p>' } }],
      }),
      true
    );

    assert.strictEqual(
      validateContentPayload({
        slug: 'test',
        content: 'Direct content string',
      }),
      true
    );

    assert.strictEqual(
      validateContentPayload({
        slug: 'test',
        data: { content: 'Data content string' },
      }),
      true
    );

    assert.strictEqual(
      validateContentPayload({
        slug: 'test',
        blocks: [],
      }),
      false
    );

    assert.strictEqual(validateContentPayload(null as any), false);
  });
});
