import { prisma } from '@headless/database';

export interface GalleryPhotoDto {
  id: string;
  albumId: string;
  title: string;
  caption: string | null;
  altText: string | null;
  url: string;
  imageUrl: string;
  r2Key: string | null;
  width: number | null;
  height: number | null;
  fileSize: number | null;
  sortOrder: number;
  order: number;
  createdAt: string;
}

export interface GalleryAlbumDto {
  id: string;
  siteId: string;
  title: string;
  name: string;
  slug: string;
  subtitle: string | null;
  description: string | null;
  category: string;
  eventDate: string | null;
  coverImageUrl: string | null;
  coverImage: string;
  status: 'PUBLISHED' | 'DRAFT' | 'ARCHIVED';
  isFeatured: boolean;
  sortOrder: number;
  photoCount: number;
  photos: GalleryPhotoDto[];
  createdAt: string;
  updatedAt: string;
}

// Keep legacy type aliases exported for backward compatibility
export type GalleryPhoto = GalleryPhotoDto;
export type GalleryAlbum = GalleryAlbumDto;

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `album-${Date.now()}`
  );
}

function mapPhoto(p: {
  id: string;
  albumId: string;
  title: string;
  caption: string | null;
  altText: string | null;
  url: string;
  r2Key: string | null;
  width: number | null;
  height: number | null;
  fileSize: number | null;
  sortOrder: number;
  createdAt: Date;
}): GalleryPhotoDto {
  return {
    id: p.id,
    albumId: p.albumId,
    title: p.title,
    caption: p.caption,
    altText: p.altText,
    url: p.url,
    imageUrl: p.url,
    r2Key: p.r2Key,
    width: p.width,
    height: p.height,
    fileSize: p.fileSize,
    sortOrder: p.sortOrder,
    order: p.sortOrder,
    createdAt: p.createdAt.toISOString(),
  };
}

function mapAlbum(
  a: {
    id: string;
    siteId: string;
    title: string;
    slug: string;
    subtitle: string | null;
    description: string | null;
    category: string;
    eventDate: string | null;
    coverImageUrl: string | null;
    status: string;
    isFeatured: boolean;
    sortOrder: number;
    createdAt: Date;
    updatedAt: Date;
    photos: Array<{
      id: string;
      albumId: string;
      title: string;
      caption: string | null;
      altText: string | null;
      url: string;
      r2Key: string | null;
      width: number | null;
      height: number | null;
      fileSize: number | null;
      sortOrder: number;
      createdAt: Date;
    }>;
  }
): GalleryAlbumDto {
  const photos = a.photos.map(mapPhoto);
  const cover = a.coverImageUrl || photos[0]?.url || '';
  return {
    id: a.id,
    siteId: a.siteId,
    title: a.title,
    name: a.title,
    slug: a.slug,
    subtitle: a.subtitle,
    description: a.description,
    category: a.category,
    eventDate: a.eventDate,
    coverImageUrl: a.coverImageUrl,
    coverImage: cover,
    status: (a.status as GalleryAlbumDto['status']) || 'PUBLISHED',
    isFeatured: a.isFeatured,
    sortOrder: a.sortOrder,
    photoCount: photos.length,
    photos,
    createdAt: a.createdAt.toISOString(),
    updatedAt: a.updatedAt.toISOString(),
  };
}

export const galleryService = {
  async getAllAlbums(siteId = 'site_default_01'): Promise<GalleryAlbumDto[]> {
    const rows = await prisma.galleryAlbum.findMany({
      where: { siteId },
      include: {
        photos: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] },
      },
      orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
    return rows.map(mapAlbum);
  },

  async getAlbumByIdOrSlug(idOrSlug: string, siteId = 'site_default_01'): Promise<GalleryAlbumDto | null> {
    const row = await prisma.galleryAlbum.findFirst({
      where: {
        siteId,
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        photos: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] },
      },
    });
    return row ? mapAlbum(row) : null;
  },

  async getAlbumBySlug(slug: string, siteId = 'site_default_01'): Promise<GalleryAlbumDto | null> {
    return this.getAlbumByIdOrSlug(slug, siteId);
  },

  async createAlbum(input: {
    siteId?: string;
    title?: string;
    name?: string;
    slug?: string;
    category?: string;
    subtitle?: string;
    description?: string;
    coverImageUrl?: string;
    coverImage?: string;
    eventDate?: string;
    status?: 'PUBLISHED' | 'DRAFT' | 'ARCHIVED';
    isFeatured?: boolean;
    photos?: Array<{
      title?: string;
      caption?: string;
      altText?: string;
      url?: string;
      imageUrl?: string;
      r2Key?: string;
      width?: number;
      height?: number;
      fileSize?: number;
    }>;
  }): Promise<GalleryAlbumDto> {
    const siteId = input.siteId || 'site_default_01';
    const title = (input.title || input.name || '').trim();
    if (!title) throw new Error('Album title is required');

    const baseSlug = slugify(input.slug || title);
    const existingSlug = await prisma.galleryAlbum.findUnique({
      where: { siteId_slug: { siteId, slug: baseSlug } },
    });
    const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

    const photosToCreate = (input.photos || [])
      .filter((p) => Boolean(p.url || p.imageUrl))
      .map((p, idx) => ({
        title: (p.title || `Photo ${idx + 1}`).trim(),
        caption: p.caption?.trim() || null,
        altText: p.altText?.trim() || p.title?.trim() || null,
        url: (p.url || p.imageUrl || '').trim(),
        r2Key: p.r2Key || null,
        width: p.width ?? null,
        height: p.height ?? null,
        fileSize: p.fileSize ?? null,
        sortOrder: idx,
      }));

    const coverUrl =
      (input.coverImageUrl || input.coverImage || photosToCreate[0]?.url || '').trim() || null;

    const created = await prisma.galleryAlbum.create({
      data: {
        siteId,
        title,
        slug: finalSlug,
        subtitle: input.subtitle?.trim() || null,
        description: input.description?.trim() || null,
        category: input.category?.trim() || 'Editorial',
        eventDate: input.eventDate?.trim() || null,
        coverImageUrl: coverUrl,
        status: input.status || 'PUBLISHED',
        isFeatured: Boolean(input.isFeatured),
        photos: photosToCreate.length > 0 ? { create: photosToCreate } : undefined,
      },
      include: {
        photos: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] },
      },
    });

    return mapAlbum(created);
  },

  async updateAlbum(
    idOrSlug: string,
    updates: {
      title?: string;
      name?: string;
      slug?: string;
      subtitle?: string | null;
      description?: string | null;
      category?: string;
      eventDate?: string | null;
      coverImageUrl?: string | null;
      coverImage?: string | null;
      status?: 'PUBLISHED' | 'DRAFT' | 'ARCHIVED';
      isFeatured?: boolean;
      sortOrder?: number;
    },
    siteId = 'site_default_01'
  ): Promise<GalleryAlbumDto | null> {
    const existing = await prisma.galleryAlbum.findFirst({
      where: {
        siteId,
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
    });
    if (!existing) return null;

    const nextTitle = updates.title ?? updates.name;
    const nextCover = updates.coverImageUrl !== undefined ? updates.coverImageUrl : updates.coverImage;

    const updated = await prisma.galleryAlbum.update({
      where: { id: existing.id },
      data: {
        ...(nextTitle !== undefined ? { title: nextTitle.trim() } : {}),
        ...(updates.slug !== undefined && updates.slug.trim() ? { slug: slugify(updates.slug) } : {}),
        ...(updates.subtitle !== undefined ? { subtitle: updates.subtitle?.trim() || null } : {}),
        ...(updates.description !== undefined ? { description: updates.description?.trim() || null } : {}),
        ...(updates.category !== undefined ? { category: updates.category.trim() } : {}),
        ...(updates.eventDate !== undefined ? { eventDate: updates.eventDate?.trim() || null } : {}),
        ...(nextCover !== undefined ? { coverImageUrl: nextCover?.trim() || null } : {}),
        ...(updates.status !== undefined ? { status: updates.status } : {}),
        ...(updates.isFeatured !== undefined ? { isFeatured: Boolean(updates.isFeatured) } : {}),
        ...(updates.sortOrder !== undefined ? { sortOrder: Number(updates.sortOrder) } : {}),
      },
      include: {
        photos: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] },
      },
    });

    return mapAlbum(updated);
  },

  async deleteAlbum(idOrSlug: string, siteId = 'site_default_01'): Promise<boolean> {
    const existing = await prisma.galleryAlbum.findFirst({
      where: {
        siteId,
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
    });
    if (!existing) return false;

    await prisma.galleryAlbum.delete({ where: { id: existing.id } });
    return true;
  },

  async addPhoto(
    albumId: string,
    input: {
      title?: string;
      caption?: string;
      altText?: string;
      url?: string;
      imageUrl?: string;
      r2Key?: string | null;
      width?: number | null;
      height?: number | null;
      fileSize?: number | null;
    },
    siteId = 'site_default_01'
  ): Promise<GalleryAlbumDto | null> {
    const album = await prisma.galleryAlbum.findFirst({
      where: { siteId, OR: [{ id: albumId }, { slug: albumId }] },
      include: { photos: { select: { sortOrder: true } } },
    });
    if (!album) return null;

    const url = (input.url || input.imageUrl || '').trim();
    if (!url) throw new Error('Photo URL is required');

    const maxOrder = album.photos.reduce((m: number, p: { sortOrder: number }) => Math.max(m, p.sortOrder), -1);

    await prisma.galleryPhoto.create({
      data: {
        albumId: album.id,
        title: (input.title || `Photo ${album.photos.length + 1}`).trim(),
        caption: input.caption?.trim() || null,
        altText: input.altText?.trim() || input.title?.trim() || null,
        url,
        r2Key: input.r2Key || null,
        width: input.width ?? null,
        height: input.height ?? null,
        fileSize: input.fileSize ?? null,
        sortOrder: maxOrder + 1,
      },
    });

    // If album had no cover yet, set this photo as cover
    if (!album.coverImageUrl) {
      await prisma.galleryAlbum.update({
        where: { id: album.id },
        data: { coverImageUrl: url },
      });
    }

    return this.getAlbumByIdOrSlug(album.id, siteId);
  },

  async updatePhoto(
    photoId: string,
    updates: {
      title?: string;
      caption?: string | null;
      altText?: string | null;
      sortOrder?: number;
    },
    siteId = 'site_default_01'
  ): Promise<GalleryAlbumDto | null> {
    const photo = await prisma.galleryPhoto.findUnique({
      where: { id: photoId },
      include: { album: true },
    });
    if (!photo || photo.album.siteId !== siteId) return null;

    await prisma.galleryPhoto.update({
      where: { id: photoId },
      data: {
        ...(updates.title !== undefined ? { title: updates.title.trim() } : {}),
        ...(updates.caption !== undefined ? { caption: updates.caption?.trim() || null } : {}),
        ...(updates.altText !== undefined ? { altText: updates.altText?.trim() || null } : {}),
        ...(updates.sortOrder !== undefined ? { sortOrder: Number(updates.sortOrder) } : {}),
      },
    });

    return this.getAlbumByIdOrSlug(photo.albumId, siteId);
  },

  async reorderPhotos(albumId: string, photoIds: string[], siteId = 'site_default_01'): Promise<GalleryAlbumDto | null> {
    const album = await prisma.galleryAlbum.findFirst({
      where: { siteId, OR: [{ id: albumId }, { slug: albumId }] },
    });
    if (!album) return null;

    await prisma.$transaction(
      photoIds.map((pid, idx) =>
        prisma.galleryPhoto.updateMany({
          where: { id: pid, albumId: album.id },
          data: { sortOrder: idx },
        })
      )
    );

    return this.getAlbumByIdOrSlug(album.id, siteId);
  },

  async deletePhoto(photoId: string, siteId = 'site_default_01'): Promise<GalleryAlbumDto | null> {
    const photo = await prisma.galleryPhoto.findUnique({
      where: { id: photoId },
      include: { album: true },
    });
    if (!photo || photo.album.siteId !== siteId) return null;

    await prisma.galleryPhoto.delete({ where: { id: photoId } });
    return this.getAlbumByIdOrSlug(photo.albumId, siteId);
  },

  async setAlbumCover(albumId: string, photoId: string, siteId = 'site_default_01'): Promise<GalleryAlbumDto | null> {
    const photo = await prisma.galleryPhoto.findUnique({
      where: { id: photoId },
      include: { album: true },
    });
    if (!photo || photo.album.siteId !== siteId || (photo.albumId !== albumId && photo.album.slug !== albumId)) {
      return null;
    }

    await prisma.galleryAlbum.update({
      where: { id: photo.albumId },
      data: { coverImageUrl: photo.url },
    });

    return this.getAlbumByIdOrSlug(photo.albumId, siteId);
  },
};
