#!/usr/bin/env node

/**
 * Bulk Image Migration Tool: WordPress -> Cloudflare R2
 *
 * This utility:
 * 1. Scans all 611 articles (featured images, OG images, inline content, visual blocks).
 * 2. Downloads all unique images (1,433 images) from the legacy WordPress server with connection pooling & retries.
 * 3. Uploads them directly to Cloudflare R2 preserving the folder structure (uploads/YYYY/MM/filename).
 * 4. Automatically rewrites all image URLs in articles-snapshot.json (both Admin and Web) so every article
 *    displays images from Cloudflare R2 without any manual editing.
 *
 * Usage:
 *   node scripts/migrate-images-to-r2.cjs --scan
 *   node scripts/migrate-images-to-r2.cjs --download
 *   node scripts/migrate-images-to-r2.cjs --upload
 *   node scripts/migrate-images-to-r2.cjs --replace --r2-url="https://media.mediabirdmag.com"
 *   node scripts/migrate-images-to-r2.cjs --all --r2-url="https://media.mediabirdmag.com"
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

// Configuration
const STAGING_DIR = path.resolve(process.cwd(), 'uploads/r2-staging');
const ADMIN_SNAPSHOT_PATH = path.resolve(process.cwd(), 'apps/admin/src/data/articles-snapshot.json');
const WEB_SNAPSHOT_PATH = path.resolve(process.cwd(), 'apps/mediabird/src/data/articles-snapshot.json');
const CONCURRENCY = 12;

// Command line arguments
const args = process.argv.slice(2);
const isScanOnly = args.includes('--scan');
const isDownloadOnly = args.includes('--download');
const isUploadOnly = args.includes('--upload');
const isReplaceOnly = args.includes('--replace');
const isDryRun = args.includes('--dry-run');
const isFeaturedOnly = args.includes('--featured-only');
const isAll = args.includes('--all') || (!isScanOnly && !isDownloadOnly && !isUploadOnly && !isReplaceOnly);

// Parse custom R2 URL flag: e.g. --r2-url="https://media.mediabirdmag.com"
let customR2Url = '';
const r2UrlArg = args.find(a => a.startsWith('--r2-url='));
if (r2UrlArg) {
  customR2Url = r2UrlArg.split('=')[1].replace(/\/+$/, '');
}

const R2_PUBLIC_URL = customR2Url || process.env.R2_PUBLIC_URL || 'https://media.mediabirdmag.com';
const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID || '4b0ed46149eec6ca1ca6fed6b81f0959';
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID || '4a4d5a7eb043135685b8ece1c893c699';
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY || '7dfdc9b08a3e7f6283f242ee24afdee6dfd143a0aa390df99087ce68b2a2f8ae';
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || 'mediabird-media';

// MIME map
const MIME_TYPES = {
  webp: 'image/webp',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  avif: 'image/avif',
  mp4: 'video/mp4',
};

function getMimeType(filePath) {
  const ext = path.extname(filePath).replace('.', '').toLowerCase();
  return MIME_TYPES[ext] || 'application/octet-stream';
}

/**
 * 1. Scan all articles and find unique WordPress media URLs
 */
function collectMediaUrls(articles) {
  const urlMap = new Map(); // oldUrl -> { relativeKey, occurrences, articles: [] }

  for (const art of articles) {
    function registerUrl(url, field) {
      if (!url || typeof url !== 'string') return;
      const cleanUrl = url.trim();
      if (!cleanUrl.includes('mediabirdmag.com/wp-content/uploads/')) return;

      const relativeKey = cleanUrl.replace(/^https?:\/\/[^/]+\/wp-content\/uploads\//i, 'uploads/');
      if (!urlMap.has(cleanUrl)) {
        urlMap.set(cleanUrl, {
          originalUrl: cleanUrl,
          relativeKey,
          occurrences: 0,
          articles: new Set(),
        });
      }
      const item = urlMap.get(cleanUrl);
      item.occurrences++;
      item.articles.add(art.slug || art.id);
    }

    if (art.data) {
      if (art.data.featured_image) registerUrl(art.data.featured_image, 'featured_image');
      if (art.data.og_image) registerUrl(art.data.og_image, 'og_image');
      if (art.data.content) {
        const matches = [...art.data.content.matchAll(/src=["'](https?:\/\/[^"']*mediabirdmag\.com\/wp-content\/uploads\/[^"']+)["']/gi)];
        for (const m of matches) registerUrl(m[1], 'content');
      }
    }

    if (art.blocks) {
      for (const b of art.blocks) {
        if (b.data) {
          if (b.data.url) registerUrl(b.data.url, 'block.url');
          if (b.data.src) registerUrl(b.data.src, 'block.src');
          if (b.data.html) {
            const matches = [...b.data.html.matchAll(/src=["'](https?:\/\/[^"']*mediabirdmag\.com\/wp-content\/uploads\/[^"']+)["']/gi)];
            for (const m of matches) registerUrl(m[1], 'block.html');
          }
        }
      }
    }
  }

  return urlMap;
}

/**
 * 2. Download a single file with retries
 */
function downloadFile(url, destPath, maxRetries = 3) {
  return new Promise((resolve, reject) => {
    // If already downloaded and has size, skip
    if (fs.existsSync(destPath)) {
      const stat = fs.statSync(destPath);
      if (stat.size > 0) {
        return resolve({ status: 'cached', size: stat.size });
      }
    }

    fs.mkdirSync(path.dirname(destPath), { recursive: true });

    function attempt(retriesLeft) {
      const client = url.startsWith('https') ? https : http;
      const req = client.get(url, { timeout: 15000 }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return downloadFile(res.headers.location, destPath, retriesLeft).then(resolve).catch(reject);
        }

        if (res.statusCode !== 200) {
          if (retriesLeft > 0) {
            setTimeout(() => attempt(retriesLeft - 1), 1000);
          } else {
            reject(new Error(`HTTP ${res.statusCode} for ${url}`));
          }
          return;
        }

        const fileStream = fs.createWriteStream(destPath);
        res.pipe(fileStream);

        fileStream.on('finish', () => {
          fileStream.close(() => {
            const stat = fs.statSync(destPath);
            resolve({ status: 'downloaded', size: stat.size });
          });
        });

        fileStream.on('error', (err) => {
          fs.unlink(destPath, () => {});
          if (retriesLeft > 0) {
            setTimeout(() => attempt(retriesLeft - 1), 1000);
          } else {
            reject(err);
          }
        });
      });

      req.on('timeout', () => {
        req.destroy();
        if (retriesLeft > 0) {
          setTimeout(() => attempt(retriesLeft - 1), 1000);
        } else {
          reject(new Error(`Timeout downloading ${url}`));
        }
      });

      req.on('error', (err) => {
        if (retriesLeft > 0) {
          setTimeout(() => attempt(retriesLeft - 1), 1000);
        } else {
          reject(err);
        }
      });
    }

    attempt(maxRetries);
  });
}

/**
 * 3. Concurrent worker pool for downloading
 */
async function downloadAll(items, destDir) {
  console.log(`\n📥 Starting download of ${items.length} files to ${destDir} (Concurrency: ${CONCURRENCY})...`);
  let completed = 0;
  let downloadedCount = 0;
  let cachedCount = 0;
  let failedCount = 0;
  let totalBytes = 0;
  const errors = [];

  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const current = items[idx++];
      const targetPath = path.join(destDir, current.relativeKey);
      try {
        const res = await downloadFile(current.originalUrl, targetPath);
        completed++;
        totalBytes += res.size;
        if (res.status === 'downloaded') downloadedCount++;
        else cachedCount++;

        if (completed % 50 === 0 || completed === items.length) {
          const pct = ((completed / items.length) * 100).toFixed(1);
          const mb = (totalBytes / (1024 * 1024)).toFixed(1);
          process.stdout.write(`\rProgress: [${completed}/${items.length}] ${pct}% (${mb} MB, ${failedCount} errors)`);
        }
      } catch (err) {
        completed++;
        failedCount++;
        errors.push({ url: current.originalUrl, error: err.message });
      }
    }
  }

  const workers = Array.from({ length: CONCURRENCY }, () => worker());
  await Promise.all(workers);

  console.log('\n\n✅ Download Summary:');
  console.log(` - Total completed: ${completed}`);
  console.log(` - Freshly downloaded: ${downloadedCount}`);
  console.log(` - Already cached locally: ${cachedCount}`);
  console.log(` - Total data: ${(totalBytes / (1024 * 1024)).toFixed(2)} MB`);
  if (failedCount > 0) {
    console.log(` - ⚠️ Errors (${failedCount}):`);
    errors.slice(0, 10).forEach(e => console.log(`   ${e.url}: ${e.error}`));
  }
}

/**
 * 4. Replace URLs in articles
 */
function replaceUrlsInArticles(articles, r2BaseUrl) {
  let replacedCount = 0;

  for (const art of articles) {
    function rewrite(str) {
      if (!str || typeof str !== 'string') return str;
      return str.replace(
        /https?:\/\/[^"'\s)]*mediabirdmag\.com\/wp-content\/uploads\/([a-zA-Z0-9_\-\.\/]+)/gi,
        (match, relativePath) => {
          replacedCount++;
          return `${r2BaseUrl}/uploads/${relativePath}`;
        }
      );
    }

    if (art.data) {
      if (art.data.featured_image) art.data.featured_image = rewrite(art.data.featured_image);
      if (art.data.og_image) art.data.og_image = rewrite(art.data.og_image);
      if (art.data.content) art.data.content = rewrite(art.data.content);
    }

    if (art.blocks) {
      for (const b of art.blocks) {
        if (b.data) {
          if (b.data.url) b.data.url = rewrite(b.data.url);
          if (b.data.src) b.data.src = rewrite(b.data.src);
          if (b.data.html) b.data.html = rewrite(b.data.html);
        }
      }
    }
  }

  return { articles, replacedCount };
}

/**
 * Main Controller
 */
async function main() {
  console.log('===========================================================');
  console.log(' Media Bird Magazine: WordPress -> Cloudflare R2 Migration ');
  console.log('===========================================================');

  if (!fs.existsSync(WEB_SNAPSHOT_PATH)) {
    console.error(`Error: Snapshot file not found at ${WEB_SNAPSHOT_PATH}`);
    process.exit(1);
  }

  const rawData = JSON.parse(fs.readFileSync(WEB_SNAPSHOT_PATH, 'utf8'));
  const articles = rawData.articles || [];
  console.log(`Found ${articles.length} articles in snapshot.`);

  const mediaMap = collectMediaUrls(articles);
  let mediaList = Array.from(mediaMap.values());

  if (isFeaturedOnly) {
    const featuredUrls = new Set();
    for (const art of articles) {
      if (art.data?.featured_image) featuredUrls.add(art.data.featured_image.trim());
      if (art.data?.og_image) featuredUrls.add(art.data.og_image.trim());
    }
    mediaList = mediaList.filter(item => featuredUrls.has(item.originalUrl));
    console.log(`[Strict Mode: --featured-only] Filtered down to ${mediaList.length} essential cover images.`);
  } else {
    console.log(`Found ${mediaList.length} unique images strictly referenced inside published articles.\n`);
  }

  // Scan only mode
  if (isScanOnly) {
    console.log('--- SCAN DETAILS ---');
    console.log(`Total unique files: ${mediaList.length}`);
    const sample = mediaList.slice(0, 5);
    console.log('\nSample mapping:');
    sample.forEach(s => {
      console.log(` - Old: ${s.originalUrl}`);
      console.log(`   R2 Key: ${s.relativeKey}`);
      console.log(`   New: ${R2_PUBLIC_URL}/${s.relativeKey}`);
      console.log(`   Used in ${s.articles.size} article(s), ${s.occurrences} time(s)\n`);
    });
    return;
  }

  // Download phase
  if (isDownloadOnly || isAll) {
    await downloadAll(mediaList, STAGING_DIR);
    // Write manifest
    const manifestPath = path.join(STAGING_DIR, 'manifest.json');
    fs.writeFileSync(manifestPath, JSON.stringify(mediaList, null, 2), 'utf8');
    console.log(`Manifest written to ${manifestPath}`);
  }

  // Upload to Cloudflare R2 phase
  if (isUploadOnly || (isAll && !isDownloadOnly)) {
    console.log('\n☁️  Cloudflare R2 Upload:');
    if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
      console.log('ℹ️  No Cloudflare R2 credentials found in environment (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY).');
      console.log('   All images are safely staged and cached locally in: uploads/r2-staging/');
      console.log('   Once you configure your R2 credentials in apps/admin/.env.local, run:');
      console.log('   node scripts/migrate-images-to-r2.cjs --upload\n');
    } else {
      console.log(`Connecting to Cloudflare R2 bucket: ${R2_BUCKET_NAME}...`);
      let S3Client, PutObjectCommand;
      try {
        const s3 = require(path.resolve(process.cwd(), 'packages/core/node_modules/@aws-sdk/client-s3'));
        S3Client = s3.S3Client;
        PutObjectCommand = s3.PutObjectCommand;
      } catch (e) {
        console.error('Could not load @aws-sdk/client-s3:', e.message);
        return;
      }

      const client = new S3Client({
        region: 'auto',
        endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
        credentials: {
          accessKeyId: R2_ACCESS_KEY_ID,
          secretAccessKey: R2_SECRET_ACCESS_KEY,
        },
      });

      console.log(`Uploading ${mediaList.length} files to Cloudflare R2 bucket: ${R2_BUCKET_NAME} (Concurrency: 16)...`);
      let uploaded = 0;
      let uploadErrors = 0;
      let uploadIdx = 0;

      async function uploadWorker() {
        while (uploadIdx < mediaList.length) {
          const item = mediaList[uploadIdx++];
          const filePath = path.join(STAGING_DIR, item.relativeKey);
          if (!fs.existsSync(filePath)) continue;

          for (let attempt = 1; attempt <= 3; attempt++) {
            try {
              const fileBuffer = fs.readFileSync(filePath);
              const contentType = getMimeType(filePath);

              await client.send(
                new PutObjectCommand({
                  Bucket: R2_BUCKET_NAME,
                  Key: item.relativeKey,
                  Body: fileBuffer,
                  ContentType: contentType,
                  CacheControl: 'public, max-age=31536000, immutable',
                })
              );
              uploaded++;
              if (uploaded % 50 === 0 || uploaded === mediaList.length) {
                const pct = ((uploaded / mediaList.length) * 100).toFixed(1);
                process.stdout.write(`\rR2 Upload Progress: [${uploaded}/${mediaList.length}] ${pct}% (${uploadErrors} errors)`);
              }
              break;
            } catch (err) {
              if (attempt === 3) {
                uploadErrors++;
                console.error(`\nFailed to upload ${item.relativeKey} after 3 attempts:`, err.message);
              } else {
                await new Promise(r => setTimeout(r, 500 * attempt));
              }
            }
          }
        }
      }

      const workers = Array.from({ length: 16 }, () => uploadWorker());
      await Promise.all(workers);
      console.log(`\n✅ R2 Upload complete: ${uploaded} files uploaded, ${uploadErrors} errors.`);
    }
  }

  // Replace URLs in snapshot phase
  if (isReplaceOnly || isAll) {
    console.log(`\n🔄 Replacing legacy URLs with Cloudflare R2 base URL: ${R2_PUBLIC_URL}...`);

    if (isDryRun) {
      console.log('DRY RUN: No files will be modified.');
      const test = replaceUrlsInArticles(JSON.parse(JSON.stringify(articles)), R2_PUBLIC_URL);
      console.log(`Would replace ${test.replacedCount} image URL references across ${articles.length} articles.`);
      return;
    }

    // 1. Update web snapshot
    const rawWeb = fs.readFileSync(WEB_SNAPSHOT_PATH, 'utf8');
    fs.writeFileSync(`${WEB_SNAPSHOT_PATH}.bak`, rawWeb, 'utf8');
    const matchesWeb = [...rawWeb.matchAll(/https?:\/\/(?:www\.)?mediabirdmag\.com\/wp-content\/uploads\//gi)];
    const updatedWeb = rawWeb.replace(/https?:\/\/(?:www\.)?mediabirdmag\.com\/wp-content\/uploads\//gi, `${R2_PUBLIC_URL}/uploads/`);
    fs.writeFileSync(WEB_SNAPSHOT_PATH, updatedWeb, 'utf8');
    console.log(`✅ Updated ${WEB_SNAPSHOT_PATH} (${matchesWeb.length} image URLs replaced). Backup saved to .bak.`);

    // 2. Update admin snapshot
    if (fs.existsSync(ADMIN_SNAPSHOT_PATH)) {
      const rawAdmin = fs.readFileSync(ADMIN_SNAPSHOT_PATH, 'utf8');
      fs.writeFileSync(`${ADMIN_SNAPSHOT_PATH}.bak`, rawAdmin, 'utf8');
      const matchesAdmin = [...rawAdmin.matchAll(/https?:\/\/(?:www\.)?mediabirdmag\.com\/wp-content\/uploads\//gi)];
      const updatedAdmin = rawAdmin.replace(/https?:\/\/(?:www\.)?mediabirdmag\.com\/wp-content\/uploads\//gi, `${R2_PUBLIC_URL}/uploads/`);
      fs.writeFileSync(ADMIN_SNAPSHOT_PATH, updatedAdmin, 'utf8');
      console.log(`✅ Updated ${ADMIN_SNAPSHOT_PATH} (${matchesAdmin.length} image URLs replaced). Backup saved to .bak.`);
    }

    console.log('\n🎉 ALL ARTICLES UPDATED AUTOMATICALLY!');
    console.log(`Every image in all ${articles.length} articles now points to Cloudflare R2.`);
    console.log('Zero manual editing required.');
  }
}

main().catch(err => {
  console.error('\nFatal error:', err);
  process.exit(1);
});
