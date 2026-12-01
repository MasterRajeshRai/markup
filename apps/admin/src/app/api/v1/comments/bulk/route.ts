import { NextRequest, NextResponse } from 'next/server';
import { bulkUpdateStatus, bulkDeleteComments } from '@/lib/comments-store';
import { CommentStatus } from '@headless/core';
import { guard } from '@/lib/security/guard';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const sec = await guard(req, { permission: 'comments.manage' });
  if (!sec.ok) return sec.response;
  try {
    const body = await req.json();
    const { ids, status, action } = body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: 'ids (array) is required' },
        { status: 400 }
      );
    }

    if (action === 'DELETE' || status === 'DELETE') {
      const count = await bulkDeleteComments(ids);
      return NextResponse.json({ success: true, count, action: 'DELETE' });
    }

    if (!status) {
      return NextResponse.json(
        { error: 'status (string) is required' },
        { status: 400 }
      );
    }

    const count = await bulkUpdateStatus(ids, status as CommentStatus);
    return NextResponse.json({ success: true, count, status });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to perform bulk comment update' },
      { status: 500 }
    );
  }
}
