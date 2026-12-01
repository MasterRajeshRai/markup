import { NextRequest, NextResponse } from 'next/server';
import { galleryService } from '@/lib/gallery-service';
import { guard, serverError } from '@/lib/security/guard';
import { RATE_LIMITS } from '@/lib/security/rate-limit';
import { resolveSiteContext } from '@/lib/site-context';
import { recordAuditLog } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const sec = await guard(request, { public: true, rate: RATE_LIMITS.api });
  if (!sec.ok) return sec.response;

  try {
    const site = await resolveSiteContext(request);
    const siteId = site?.id || 'site_default_01';
    const { searchParams } = new URL(request.url);
    const albumKey = searchParams.get('album') || searchParams.get('slug') || searchParams.get('id');
    const category = searchParams.get('category');
    const search = searchParams.get('search') || searchParams.get('q');
    const status = searchParams.get('status');

    if (albumKey) {
      const album = await galleryService.getAlbumByIdOrSlug(albumKey, siteId);
      if (!album) {
        return NextResponse.json({ success: false, error: 'Album not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, album });
    }

    let albums = await galleryService.getAllAlbums(siteId);

    if (category && category !== 'all') {
      albums = albums.filter((a) => a.category.toLowerCase() === category.toLowerCase());
    }
    if (status && status !== 'ALL') {
      albums = albums.filter((a) => a.status === status);
    }
    if (search) {
      const q = search.toLowerCase();
      albums = albums.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          (a.subtitle || '').toLowerCase().includes(q) ||
          (a.description || '').toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q)
      );
    }

    return NextResponse.json({
      success: true,
      total: albums.length,
      albums,
    });
  } catch (error) {
    return serverError(error, 'gallery.GET');
  }
}

export async function POST(request: NextRequest) {
  const sec = await guard(request, {
    anyPermission: ['media.update', 'media.upload', 'content.create', 'content.update'],
  });
  if (!sec.ok) return sec.response;

  try {
    const site = await resolveSiteContext(request);
    const siteId = site?.id || 'site_default_01';
    const body = await request.json();

    // Sub-action: add photo to existing album
    if (body.action === 'add_photo') {
      if (!body.albumId) {
        return NextResponse.json({ success: false, error: 'albumId is required' }, { status: 400 });
      }
      const album = await galleryService.addPhoto(body.albumId, body.photo || body, siteId);
      if (!album) {
        return NextResponse.json({ success: false, error: 'Album not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, album }, { status: 201 });
    }

    const title = body.title || body.name;
    if (!title || !String(title).trim()) {
      return NextResponse.json({ success: false, error: 'Album title is required' }, { status: 400 });
    }

    const created = await galleryService.createAlbum({
      siteId,
      title: String(title),
      slug: body.slug,
      category: body.category,
      subtitle: body.subtitle,
      description: body.description,
      coverImageUrl: body.coverImageUrl || body.coverImage,
      eventDate: body.eventDate,
      status: body.status,
      isFeatured: body.isFeatured,
      photos: body.photos,
    });

    await recordAuditLog({
      siteId,
      actorId: sec.session?.user.id,
      action: 'gallery.album.create',
      entityType: 'GalleryAlbum',
      entityId: created.id,
      metadata: { title: created.title, slug: created.slug },
      req: request,
    });

    return NextResponse.json({ success: true, album: created }, { status: 201 });
  } catch (error) {
    return serverError(error, 'gallery.POST');
  }
}

async function handleUpdate(request: NextRequest) {
  const sec = await guard(request, {
    anyPermission: ['media.update', 'content.update'],
  });
  if (!sec.ok) return sec.response;

  try {
    const site = await resolveSiteContext(request);
    const siteId = site?.id || 'site_default_01';
    const body = await request.json();

    if (body.action === 'update_photo') {
      if (!body.photoId) {
        return NextResponse.json({ success: false, error: 'photoId is required' }, { status: 400 });
      }
      const album = await galleryService.updatePhoto(body.photoId, body, siteId);
      if (!album) {
        return NextResponse.json({ success: false, error: 'Photo not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, album });
    }

    if (body.action === 'reorder_photos') {
      if (!body.albumId || !Array.isArray(body.photoIds)) {
        return NextResponse.json({ success: false, error: 'albumId and photoIds[] are required' }, { status: 400 });
      }
      const album = await galleryService.reorderPhotos(body.albumId, body.photoIds, siteId);
      if (!album) {
        return NextResponse.json({ success: false, error: 'Album not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, album });
    }

    if (body.action === 'set_cover') {
      if (!body.albumId || !body.photoId) {
        return NextResponse.json({ success: false, error: 'albumId and photoId are required' }, { status: 400 });
      }
      const album = await galleryService.setAlbumCover(body.albumId, body.photoId, siteId);
      if (!album) {
        return NextResponse.json({ success: false, error: 'Photo or album not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, album });
    }

    const key = body.id || body.slug;
    if (!key) {
      return NextResponse.json({ success: false, error: 'Album id or slug is required' }, { status: 400 });
    }

    const updated = await galleryService.updateAlbum(key, body, siteId);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Album not found' }, { status: 404 });
    }

    await recordAuditLog({
      siteId,
      actorId: sec.session?.user.id,
      action: 'gallery.album.update',
      entityType: 'GalleryAlbum',
      entityId: updated.id,
      metadata: { title: updated.title, status: updated.status, isFeatured: updated.isFeatured },
      req: request,
    });

    return NextResponse.json({ success: true, album: updated });
  } catch (error) {
    return serverError(error, 'gallery.PUT');
  }
}

export async function PUT(request: NextRequest) {
  return handleUpdate(request);
}

export async function PATCH(request: NextRequest) {
  return handleUpdate(request);
}

export async function DELETE(request: NextRequest) {
  const sec = await guard(request, {
    anyPermission: ['media.update', 'media.delete', 'content.delete'],
  });
  if (!sec.ok) return sec.response;

  try {
    const site = await resolveSiteContext(request);
    const siteId = site?.id || 'site_default_01';
    const { searchParams } = new URL(request.url);
    const photoId = searchParams.get('photoId');
    const idOrSlug = searchParams.get('id') || searchParams.get('slug');

    if (photoId) {
      const album = await galleryService.deletePhoto(photoId, siteId);
      if (!album) {
        return NextResponse.json({ success: false, error: 'Photo not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, album });
    }

    if (!idOrSlug) {
      return NextResponse.json({ success: false, error: 'Album id/slug or photoId is required' }, { status: 400 });
    }

    const deleted = await galleryService.deleteAlbum(idOrSlug, siteId);
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Album not found' }, { status: 404 });
    }

    await recordAuditLog({
      siteId,
      actorId: sec.session?.user.id,
      action: 'gallery.album.delete',
      entityType: 'GalleryAlbum',
      entityId: idOrSlug,
      req: request,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return serverError(error, 'gallery.DELETE');
  }
}
