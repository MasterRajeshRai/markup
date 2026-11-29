import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { updateMockSiteState, getMockSiteState } from '@/lib/settings-store';
import { addMockMedia } from '@/lib/mock-media-store';
import { resolveSiteContext } from '@/lib/site-context';
import { prisma, SettingCategory, Prisma } from '@headless/database';
import { CloudflareR2Storage } from '@headless/core/server';

export const dynamic = 'force-dynamic';

const ALLOWED_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif']);
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function GET(req: NextRequest) {
  try {
    const isFooter = req.nextUrl.searchParams.get('target') === 'footer';
    const state = getMockSiteState();
    const logoUrl = isFooter
      ? state.branding?.footerLogoUrl || (state.settings?.site_footer_logo as string) || ''
      : state.branding?.logoUrl || (state.settings?.site_logo as string) || '';

    return NextResponse.json({
      success: true,
      data: { logoUrl, target: isFooter ? 'footer' : 'header' },
      logoUrl,
      footerLogoUrl: state.branding?.footerLogoUrl || (state.settings?.site_footer_logo as string) || '',
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch logo' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = (formData.get('file') || formData.get('logo')) as File | null;
    const target = (formData.get('target') || req.nextUrl.searchParams.get('target')) as string | null;
    const isFooter = target === 'footer';

    if (!file) {
      return NextResponse.json({ error: 'No logo file provided in request.' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'Logo file exceeds the 10MB maximum size limit.' },
        { status: 400 }
      );
    }

    const originalName = file.name || 'logo.png';
    const ext = path.extname(originalName).toLowerCase() || '.png';

    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: `Unsupported image format (${ext}). Please upload PNG, JPG, WebP, SVG, or GIF.` },
        { status: 400 }
      );
    }

    const timestamp = Date.now();
    const prefix = isFooter ? 'site-footer-logo' : 'site-logo';
    const fileName = `${prefix}-${timestamp}${ext}`;
    const canonicalName = `${prefix}${ext}`;
    const localPublicUrl = `/uploads/branding/${fileName}`;

    const buffer = Buffer.from(await file.arrayBuffer());

    // Determine monorepo root reliably
    let repoRoot = process.cwd();
    if (fs.existsSync(path.join(repoRoot, '..', '..', 'pnpm-workspace.yaml'))) {
      repoRoot = path.resolve(repoRoot, '..', '..');
    } else if (fs.existsSync(path.join(repoRoot, '..', 'pnpm-workspace.yaml'))) {
      repoRoot = path.resolve(repoRoot, '..');
    }

    // Target storage directories across monorepo workspaces and Docker volumes
    const targetDirs = [
      path.join(repoRoot, 'uploads', 'branding'),
      path.join(process.cwd(), 'uploads', 'branding'),
      path.join(repoRoot, 'apps', 'admin', 'public', 'uploads', 'branding'),
      path.join(repoRoot, 'apps', 'mediabird', 'public', 'uploads', 'branding'),
      path.join(repoRoot, 'public', 'uploads', 'branding'),
      path.join(process.cwd(), 'public', 'uploads', 'branding'),
      path.join('/app', 'uploads', 'branding'),
    ];

    for (const dir of targetDirs) {
      try {
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        // Write timestamped file (cache-busting)
        fs.writeFileSync(path.join(dir, fileName), buffer);
        // Write canonical copy
        fs.writeFileSync(path.join(dir, canonicalName), buffer);
      } catch (writeErr) {
        // Silently skip read-only or non-existent directories in container environments
      }
    }

    // Upload directly to Cloudflare R2 when credentials are present
    let publicUrl = localPublicUrl;
    try {
      const r2 = new CloudflareR2Storage();
      if (!r2.isMockMode()) {
        const r2Key = `branding/${fileName}`;
        const uploadResult = await r2.upload(buffer, r2Key, file.type || 'image/png');
        if (uploadResult && uploadResult.publicUrl) {
          publicUrl = uploadResult.publicUrl;
        }
        // Also upload canonical key to R2 for persistent CDN reference
        await r2.upload(buffer, `branding/${canonicalName}`, file.type || 'image/png').catch(() => {});
      }
    } catch (r2Err) {
      console.warn('[LogoUpload] Cloudflare R2 upload warning (falling back to persistent local storage):', r2Err);
    }

    // Update in-memory and disk settings store
    if (isFooter) {
      updateMockSiteState({
        branding: {
          footerLogoUrl: publicUrl,
        },
        settings: {
          site_footer_logo: publicUrl,
        },
      });
    } else {
      updateMockSiteState({
        branding: {
          logoUrl: publicUrl,
        },
        settings: {
          site_logo: publicUrl,
        },
      });
    }

    // Register uploaded branding asset into the Media Library gallery
    try {
      addMockMedia({
        id: `med_logo_${timestamp}`,
        filename: fileName,
        originalName: originalName || fileName,
        seoName: prefix,
        mimeType: file.type || (ext === '.png' ? 'image/png' : 'image/webp'),
        size: file.size || buffer.length,
        publicUrl,
        storageDriver: 'cloudflare_r2',
        storageBucket: 'mediabird-media',
        storageKey: `branding/${fileName}`,
        folderId: 'fld_branding',
        folder: { id: 'fld_branding', name: 'Branding & Logos', slug: 'branding' },
        altText: isFooter ? 'Site Footer Logo' : 'Site Logo',
        title: isFooter ? 'Site Footer Logo' : 'Site Logo',
        usageCount: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        variants: [],
        mediaVariants: [],
      });
    } catch (mediaErr) {
      console.warn('[LogoUpload] Non-fatal media store registration warning:', mediaErr);
    }

    // Mirror to shared data directories if accessible
    const candidateDataPaths = [
      path.join(repoRoot, 'data', 'site-settings.json'),
      path.join(repoRoot, 'apps', 'admin', 'src', 'data', 'site-settings.json'),
      path.join(process.cwd(), 'src', 'data', 'site-settings.json'),
      path.join(process.cwd(), 'data', 'site-settings.json'),
    ];
    for (const p of candidateDataPaths) {
      try {
        if (fs.existsSync(p)) {
          const raw = fs.readFileSync(p, 'utf8');
          const parsed = JSON.parse(raw);
          parsed.branding = parsed.branding || {};
          parsed.settings = parsed.settings || {};
          if (isFooter) {
            parsed.branding.footerLogoUrl = publicUrl;
            parsed.settings.site_footer_logo = publicUrl;
          } else {
            parsed.branding.logoUrl = publicUrl;
            parsed.settings.site_logo = publicUrl;
          }
          parsed.updatedAt = new Date().toISOString();
          fs.writeFileSync(p, JSON.stringify(parsed, null, 2), 'utf8');
        }
      } catch {}
    }

    // Persist to database if available
    try {
      const site = await resolveSiteContext(req);
      const activeSiteId = site?.id || 'site_default_01';
      const settingKey = isFooter ? 'site_footer_logo' : 'site_logo';

      await prisma.site.update({
        where: { id: activeSiteId },
        data: {
          branding: (isFooter
            ? { footerLogoUrl: publicUrl }
            : { logoUrl: publicUrl }) as Prisma.InputJsonValue,
        },
      }).catch(() => {});

      await prisma.setting.upsert({
        where: { siteId_key: { siteId: activeSiteId, key: settingKey } },
        update: { value: publicUrl },
        create: {
          siteId: activeSiteId,
          key: settingKey,
          value: publicUrl,
          category: SettingCategory.GENERAL,
          isPublic: true,
        },
      }).catch(() => {});
    } catch {
      // Database optional
    }

    return NextResponse.json({
      success: true,
      message: isFooter
        ? 'Footer logo uploaded and activated successfully.'
        : 'Site logo uploaded and activated successfully.',
      logoUrl: publicUrl,
      footerLogoUrl: isFooter ? publicUrl : undefined,
      filename: fileName,
      target: isFooter ? 'footer' : 'header',
    });
  } catch (err: any) {
    console.error('[LogoUpload] Error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to upload site logo.' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const isFooter = req.nextUrl.searchParams.get('target') === 'footer';

    if (isFooter) {
      updateMockSiteState({
        branding: {
          footerLogoUrl: '',
        },
        settings: {
          site_footer_logo: '',
        },
      });
    } else {
      updateMockSiteState({
        branding: {
          logoUrl: '',
        },
        settings: {
          site_logo: '',
        },
      });
    }

    // Mirror to shared data directories
    let repoRoot = process.cwd();
    if (fs.existsSync(path.join(repoRoot, '..', '..', 'pnpm-workspace.yaml'))) {
      repoRoot = path.resolve(repoRoot, '..', '..');
    } else if (fs.existsSync(path.join(repoRoot, '..', 'pnpm-workspace.yaml'))) {
      repoRoot = path.resolve(repoRoot, '..');
    }

    const candidateDataPaths = [
      path.join(repoRoot, 'data', 'site-settings.json'),
      path.join(repoRoot, 'apps', 'admin', 'src', 'data', 'site-settings.json'),
      path.join(process.cwd(), 'src', 'data', 'site-settings.json'),
      path.join(process.cwd(), 'data', 'site-settings.json'),
    ];
    for (const p of candidateDataPaths) {
      try {
        if (fs.existsSync(p)) {
          const raw = fs.readFileSync(p, 'utf8');
          const parsed = JSON.parse(raw);
          if (parsed.branding) {
            if (isFooter) parsed.branding.footerLogoUrl = '';
            else parsed.branding.logoUrl = '';
          }
          if (parsed.settings) {
            if (isFooter) parsed.settings.site_footer_logo = '';
            else parsed.settings.site_logo = '';
          }
          parsed.updatedAt = new Date().toISOString();
          fs.writeFileSync(p, JSON.stringify(parsed, null, 2), 'utf8');
        }
      } catch {}
    }

    try {
      const site = await resolveSiteContext(req);
      const activeSiteId = site?.id || 'site_default_01';
      const settingKey = isFooter ? 'site_footer_logo' : 'site_logo';

      await prisma.setting.upsert({
        where: { siteId_key: { siteId: activeSiteId, key: settingKey } },
        update: { value: '' },
        create: {
          siteId: activeSiteId,
          key: settingKey,
          value: '',
          category: SettingCategory.GENERAL,
          isPublic: true,
        },
      }).catch(() => {});
    } catch {}

    return NextResponse.json({
      success: true,
      message: isFooter
        ? 'Footer logo removed. Reverted to header logo or text fallback.'
        : 'Site logo removed. Reverted to text masthead.',
      logoUrl: '',
      target: isFooter ? 'footer' : 'header',
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete logo.' }, { status: 500 });
  }
}
