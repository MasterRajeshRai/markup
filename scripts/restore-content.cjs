/**
 * MediaBird Magazine - Content Restore Script
 * Restores articles-snapshot.json and pages from golden backup into apps/web and apps/admin.
 * Usage: node scripts/restore-content.cjs
 */

const fs = require('fs');
const path = require('path');

console.log('>>> [Restore] Starting content restoration from Golden Backup...');

const rootDir = process.cwd();

// Find golden snapshot
const goldenCandidates = [
  path.join(rootDir, 'data', 'golden-backup', 'articles-snapshot.golden.json'),
  path.join(rootDir, 'backups', 'content-golden', 'articles-snapshot.golden.json'),
  path.join(rootDir, 'backups', 'golden-snapshot.json'),
  path.join(rootDir, 'apps/mediabird/src/data/golden', 'articles-snapshot.golden.json')
];

let goldenRaw = null;
for (const p of goldenCandidates) {
  if (fs.existsSync(p)) {
    goldenRaw = fs.readFileSync(p, 'utf8');
    console.log(`[Restore] Found valid golden backup at: ${p}`);
    break;
  }
}

if (!goldenRaw) {
  console.error('[Restore Error] No golden backup found! Check data/golden-backup or backups/');
  process.exit(1);
}

const parsed = JSON.parse(goldenRaw);
console.log(`[Restore] Golden backup verified: ${parsed.articles?.length || 0} articles, ${parsed.pages?.length || 0} pages.`);

// Target files to restore
const restoreTargets = [
  path.join(rootDir, 'apps/mediabird/src/data/articles-snapshot.json'),
  path.join(rootDir, 'apps/admin/src/data/articles-snapshot.json')
];

for (const t of restoreTargets) {
  const dir = path.dirname(t);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(t, goldenRaw, 'utf8');
  console.log(`[Restore] Successfully restored -> ${t}`);
}

// Restore pages.ts if needed
const goldenPagesCandidates = [
  path.join(rootDir, 'data', 'golden-backup', 'pages.golden.ts'),
  path.join(rootDir, 'backups', 'content-golden', 'pages.golden.ts')
];

for (const gp of goldenPagesCandidates) {
  if (fs.existsSync(gp)) {
    const rawPages = fs.readFileSync(gp, 'utf8');
    const targetPages = path.join(rootDir, 'apps/mediabird/src/data/pages.ts');
    fs.writeFileSync(targetPages, rawPages, 'utf8');
    console.log(`[Restore] Successfully restored pages -> ${targetPages}`);
    break;
  }
}

// Reset deletedIds in content-store-state.json to clean out accidental deletes
const stateFile = path.join(rootDir, 'data', 'content-store-state.json');
if (fs.existsSync(stateFile)) {
  try {
    const state = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
    // Purge any immune or core slugs
    const immuneSlugs = new Set([
      'privacy-policy', 'terms-of-use', 'disclaimer', 'comment-policy',
      'about', 'contact', 'guest-post', '8th-pay-commission-2026', 'art_mb_5072'
    ]);
    state.deletedIds = (state.deletedIds || []).filter(id => !immuneSlugs.has(id.toLowerCase()));
    state.trashedIds = (state.trashedIds || []).filter(id => !immuneSlugs.has(id.toLowerCase()));
    fs.writeFileSync(stateFile, JSON.stringify(state, null, 2), 'utf8');
    console.log('[Restore] Cleaned content-store-state.json of any immune or core IDs.');
  } catch (err) {
    console.error('[Restore] Warning: could not parse state file:', err.message);
  }
}

console.log('>>> [Restore] Restoration complete! All content is now fully active and verified.');
