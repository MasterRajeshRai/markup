import { NextRequest, NextResponse } from 'next/server';
import { voteComment } from '@/lib/comments-store';
import { guard } from '@/lib/security/guard';
import { RATE_LIMITS } from '@/lib/security/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const sec = await guard(req, { public: true, rate: RATE_LIMITS.publicWrite });
  if (!sec.ok) return sec.response;
  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));

    let delta = 1;
    if (typeof body.delta === 'number') {
      delta = body.delta;
    } else if (body.action === 'downvote') {
      delta = -1;
    } else {
      delta = 1;
    }

    const updated = await voteComment(id, delta);
    if (!updated) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      votesCount: updated.votesCount,
      upvotes: updated.upvotes,
      downvotes: updated.downvotes,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to vote on comment' },
      { status: 500 }
    );
  }
}
