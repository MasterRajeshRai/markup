import { NextRequest, NextResponse } from 'next/server';
import { amazonAffiliateStore } from '@/lib/affiliate/store';
import { guard } from '@/lib/security/guard';
import { recordAuditLog } from '@/lib/audit';
import { resolveSiteContext } from '@/lib/site-context';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const g = await guard(req, { public: true });
  if (!g.ok) return g.response;

  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || undefined;
    const search = searchParams.get('q') || undefined;
    const dealsOnly = searchParams.get('dealsOnly') === 'true';
    const activeOnly = searchParams.get('activeOnly') === 'true';
    const region = searchParams.get('region') || undefined;
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!, 10) : undefined;

    const site = await resolveSiteContext(req);
    await amazonAffiliateStore.loadConfigFromDb(site?.id || 'site_default_01');

    const products = amazonAffiliateStore.getProducts({ category, search, dealsOnly, activeOnly, region, limit });
    return NextResponse.json({
      success: true,
      data: products,
      total: products.length,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const g = await guard(req, {
    anyPermission: ['affiliate.manage', 'settings.manage', 'content.create', 'content.update'],
  });
  if (!g.ok) return g.response;

  try {
    const body = await req.json();
    if (!body.title || !body.asin) {
      return NextResponse.json({ error: 'Title and ASIN are required' }, { status: 400 });
    }

    const site = await resolveSiteContext(req);
    await amazonAffiliateStore.loadConfigFromDb(site?.id || 'site_default_01');
    const saved = amazonAffiliateStore.saveProduct(body);
    await amazonAffiliateStore.persistProductsToDb(site?.id || 'site_default_01');
    await recordAuditLog({
      siteId: site?.id,
      actorId: g.session?.user.id,
      action: 'affiliate.product.create',
      entityType: 'AffiliateProduct',
      entityId: saved.id,
      metadata: { asin: saved.asin, title: saved.title },
      req,
    });

    return NextResponse.json({ success: true, data: saved }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to save product' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const g = await guard(req, {
    anyPermission: ['affiliate.manage', 'settings.manage', 'content.update'],
  });
  if (!g.ok) return g.response;

  try {
    const body = await req.json();
    const id = body.id || body.asin;
    if (!id) {
      return NextResponse.json({ error: 'Product id or ASIN is required' }, { status: 400 });
    }

    const site = await resolveSiteContext(req);
    await amazonAffiliateStore.loadConfigFromDb(site?.id || 'site_default_01');
    const updated = amazonAffiliateStore.updateProduct(id, body);
    if (!updated) {
      return NextResponse.json({ error: 'Affiliate product not found' }, { status: 404 });
    }
    await amazonAffiliateStore.persistProductsToDb(site?.id || 'site_default_01');
    await recordAuditLog({
      siteId: site?.id,
      actorId: g.session?.user.id,
      action: 'affiliate.product.update',
      entityType: 'AffiliateProduct',
      entityId: updated.id,
      metadata: { asin: updated.asin, title: updated.title, isActive: updated.isActive },
      req,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const g = await guard(req, {
    anyPermission: ['affiliate.manage', 'settings.manage', 'content.delete', 'content.update'],
  });
  if (!g.ok) return g.response;

  try {
    const { searchParams } = new URL(req.url);
    let id = searchParams.get('id') || searchParams.get('asin') || '';
    if (!id) {
      try {
        const body = await req.json();
        id = body.id || body.asin || '';
      } catch {
        // No JSON body
      }
    }

    if (!id) {
      return NextResponse.json({ error: 'Product id or ASIN is required' }, { status: 400 });
    }

    const site = await resolveSiteContext(req);
    await amazonAffiliateStore.loadConfigFromDb(site?.id || 'site_default_01');
    const deleted = amazonAffiliateStore.deleteProduct(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Affiliate product not found' }, { status: 404 });
    }
    await amazonAffiliateStore.persistProductsToDb(site?.id || 'site_default_01');
    await recordAuditLog({
      siteId: site?.id,
      actorId: g.session?.user.id,
      action: 'affiliate.product.delete',
      entityType: 'AffiliateProduct',
      entityId: id,
      req,
    });

    return NextResponse.json({ success: true, deletedId: id });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete product' }, { status: 500 });
  }
}
