import { NextRequest, NextResponse } from 'next/server';
import { guard } from '@/lib/security/guard';
import { resolveSiteContext } from '@/lib/site-context';
import {
  listFormsWithStats,
  createForm,
  updateForm,
  deleteForm,
  type FormField,
  type FormItem,
} from '@/lib/forms-store';

export type { FormField, FormItem };

export async function GET(req: NextRequest) {
  const sec = await guard(req, { permission: 'forms.read' });
  if (!sec.ok) return sec.response;
  try {
    const site = await resolveSiteContext(req);
    const siteId = site?.id || 'site_default_01';
    const forms = await listFormsWithStats(siteId);
    return NextResponse.json({
      success: true,
      forms,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to load forms' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const sec = await guard(req, { permission: 'forms.manage' });
  if (!sec.ok) return sec.response;
  try {
    const site = await resolveSiteContext(req);
    const siteId = site?.id || 'site_default_01';
    const body = await req.json();

    if (!body.name || !body.fields || !Array.isArray(body.fields) || body.fields.length === 0) {
      return NextResponse.json({ error: 'Name and at least one field are required' }, { status: 400 });
    }

    const form = await createForm(siteId, body);
    return NextResponse.json({
      success: true,
      form,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create form' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const sec = await guard(req, { permission: 'forms.manage' });
  if (!sec.ok) return sec.response;
  try {
    const body = await req.json();
    const { id, ...rest } = body;

    if (!id) {
      return NextResponse.json({ error: 'Form ID is required' }, { status: 400 });
    }

    const form = await updateForm(id, rest);
    if (!form) {
      return NextResponse.json({ error: 'Form not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, form });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update form' }, { status: 500 });
  }
}

export const PATCH = PUT;

export async function DELETE(req: NextRequest) {
  const sec = await guard(req, { permission: 'forms.manage' });
  if (!sec.ok) return sec.response;
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Form ID is required' }, { status: 400 });
    }

    const deleted = await deleteForm(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Form not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Form deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to delete form' }, { status: 500 });
  }
}
