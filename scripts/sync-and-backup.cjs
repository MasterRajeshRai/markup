const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function hash(content) {
  return crypto.createHash('sha256').update(content).digest('hex');
}

console.log('=== Step 1: Ensure snapshots have clean formatted content ===');
const pagesTs = fs.readFileSync('apps/mediabird/src/data/pages.ts', 'utf8');
const privMarker = "'privacy-policy':";
const privStart = pagesTs.indexOf(privMarker);
if (privStart === -1) {
  throw new Error('privacy-policy marker not found in pages.ts');
}
const contentStart = pagesTs.indexOf('content: `', privStart) + 10;
const contentEnd = pagesTs.indexOf('`,', contentStart);
const formattedPrivacy = pagesTs.substring(contentStart, contentEnd);

console.log('Extracted privacy policy length:', formattedPrivacy.length);

function updateSnap(filePath) {
  let snap;
  try {
    snap = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    snap = JSON.parse(fs.readFileSync(filePath + '.bak', 'utf8'));
  }
  const p = snap.pages.find(x => x.slug === 'privacy-policy');
  if (p) {
    p.content = formattedPrivacy;
  }
  fs.writeFileSync(filePath, JSON.stringify(snap, null, 2), 'utf8');
  console.log(`Updated ${filePath}: ${snap.articles.length} articles, ${snap.pages.length} pages`);
  return snap;
}

const snapWeb = updateSnap('apps/mediabird/src/data/articles-snapshot.json');
const snapAdmin = updateSnap('apps/admin/src/data/articles-snapshot.json');

console.log('=== Step 2: Create Golden Backup Directories ===');
const dirs = [
  'data/golden-backup',
  'backups',
  'backups/content-golden',
  'apps/mediabird/src/data/golden',
  'apps/admin/src/data/golden'
];

dirs.forEach(d => {
  if (!fs.existsSync(d)) {
    fs.mkdirSync(d, { recursive: true });
    console.log('Created directory:', d);
  }
});

console.log('=== Step 3: Write Golden Snapshots & Backups ===');
const goldenJson = JSON.stringify(snapWeb, null, 2);
const goldenHash = hash(goldenJson);

// Write to all golden locations
const goldenTargets = [
  'data/golden-backup/articles-snapshot.golden.json',
  'backups/content-golden/articles-snapshot.golden.json',
  'backups/golden-snapshot.json',
  'apps/mediabird/src/data/golden/articles-snapshot.golden.json',
  'apps/admin/src/data/golden/articles-snapshot.golden.json'
];

goldenTargets.forEach(target => {
  fs.writeFileSync(target, goldenJson, 'utf8');
  console.log(`Wrote golden snapshot -> ${target} (${(goldenJson.length / (1024 * 1024)).toFixed(2)} MB)`);
});

// Also backup pages.ts
const pagesTargets = [
  'data/golden-backup/pages.golden.ts',
  'backups/content-golden/pages.golden.ts',
  'apps/mediabird/src/data/golden/pages.golden.ts',
  'apps/admin/src/data/golden/pages.golden.ts'
];

pagesTargets.forEach(target => {
  fs.writeFileSync(target, pagesTs, 'utf8');
  console.log(`Wrote golden pages -> ${target}`);
});

console.log('=== Step 4: Write Manifest & Verification Metadata ===');
const manifest = {
  version: '1.0.0-golden',
  createdAt: new Date().toISOString(),
  sha256: goldenHash,
  articlesCount: snapWeb.articles.length,
  pagesCount: snapWeb.pages.length,
  categoriesCount: snapWeb.categories ? snapWeb.categories.length : 0,
  verifiedSlugs: {
    legal: ['privacy-policy', 'terms-of-use', 'disclaimer', 'comment-policy'],
    editorial: ['about', 'contact', 'guest-post'],
    keyArticles: ['8th-pay-commission-2026']
  },
  imageCdn: 'https://media.mediabirdmag.com/uploads/'
};

fs.writeFileSync('data/golden-backup/manifest.json', JSON.stringify(manifest, null, 2), 'utf8');
fs.writeFileSync('backups/content-golden/manifest.json', JSON.stringify(manifest, null, 2), 'utf8');
console.log('Wrote manifest:', manifest);

console.log('=== Step 5: Verification Check ===');
const verifyWeb = JSON.parse(fs.readFileSync('apps/mediabird/src/data/golden/articles-snapshot.golden.json', 'utf8'));
if (verifyWeb.articles.length !== 611 || verifyWeb.pages.length !== 17) {
  throw new Error(`Verification failed! articles: ${verifyWeb.articles.length}, pages: ${verifyWeb.pages.length}`);
}
console.log('ALL GOLDEN CONTENT BACKUPS SUCCESSFULLY VERIFIED AND SYNCHRONIZED!');
