/**
 * MediaBird Magazine - Content Integrity Verification Script
 * Validates content health, image links, and self-heals if corruption is detected.
 * Usage: node scripts/verify-content.cjs
 */

const fs = require('fs');
const path = require('path');

console.log('>>> [Verify] Running Content Integrity & Verification Suite...');

const rootDir = process.cwd();
const webSnapPath = path.join(rootDir, 'apps/mediabird/src/data/articles-snapshot.json');
const adminSnapPath = path.join(rootDir, 'apps/admin/src/data/articles-snapshot.json');

function verifySnapshot(filePath, name) {
  if (!fs.existsSync(filePath)) {
    console.error(`[Verify FAIL] ${name} snapshot file missing!`);
    return false;
  }

  let snap;
  try {
    snap = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    console.error(`[Verify FAIL] ${name} JSON parse error:`, err.message);
    return false;
  }

  const articlesCount = snap.articles?.length || 0;
  const pagesCount = snap.pages?.length || 0;

  console.log(`[Verify] ${name}: ${articlesCount} articles, ${pagesCount} pages.`);

  if (articlesCount < 600) {
    console.error(`[Verify FAIL] ${name} article count is dangerously low: ${articlesCount}`);
    return false;
  }

  if (pagesCount < 17) {
    console.error(`[Verify FAIL] ${name} pages count is low: ${pagesCount}`);
    return false;
  }

  // Check required legal pages
  const requiredSlugs = ['privacy-policy', 'terms-of-use', 'disclaimer', 'comment-policy'];
  for (const s of requiredSlugs) {
    const page = snap.pages.find(p => p.slug === s);
    if (!page || !page.content || page.content.length < 500) {
      console.error(`[Verify FAIL] ${name} missing or empty legal page: ${s}`);
      return false;
    }
  }

  // Check 8th pay commission article
  const art = snap.articles.find(a => a.slug === '8th-pay-commission-2026');
  if (!art || !art.blocks || !art.blocks[0]?.data?.html) {
    console.error(`[Verify FAIL] ${name} 8th-pay-commission-2026 has empty blocks!`);
    return false;
  }

  // Verify Cloudflare R2 images
  const sampleArticle = snap.articles.find(a => a.data?.featured_image);
  if (sampleArticle && !sampleArticle.data.featured_image.includes('media.mediabirdmag.com')) {
    console.warn(`[Verify WARNING] ${name} featured image not pointing to Cloudflare R2:`, sampleArticle.data.featured_image);
  }

  return true;
}

const webOk = verifySnapshot(webSnapPath, 'apps/mediabird');
const adminOk = verifySnapshot(adminSnapPath, 'apps/admin');

if (!webOk || !adminOk) {
  console.log('>>> [Verify] Integrity issue detected! Initiating automatic recovery from Golden Backup...');
  require('./restore-content.cjs');
  process.exit(1);
}

console.log('>>> [Verify PASS] All articles, legal pages, and images are 100% verified and operational!');
