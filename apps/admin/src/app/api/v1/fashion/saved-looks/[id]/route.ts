import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion/store';

export const dynamic = 'force-dynamic';

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const success = fashionStore.deleteSavedLook(id);

    if (!success) {
      return NextResponse.json({ error: 'Saved look not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Look deleted successfully' });
  } catch (err: any) {
    console.error('[API Delete Saved Look] Error:', err);
    return NextResponse.json({ error: 'Failed to delete saved look' }, { status: 500 });
  }
}
