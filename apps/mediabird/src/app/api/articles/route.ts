import { NextRequest, NextResponse } from 'next/server';
import { getArticles } from '@/lib/cms';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || undefined;
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.max(1, Math.min(50, parseInt(searchParams.get('limit') || '5', 10)));
    const search = searchParams.get('q') || searchParams.get('search') || undefined;
    const tag = searchParams.get('tag') || undefined;

    const result = await getArticles({
      category,
      page,
      limit,
      search,
      tag,
    });

    return NextResponse.json({
      data: result.data,
      meta: result.meta,
    });
  } catch (error: any) {
    console.error('API /api/articles error:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch articles',
        data: [],
        meta: {
          total: 0,
          page: 1,
          limit: 5,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      },
      { status: 500 }
    );
  }
}
