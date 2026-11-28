import { NextRequest, NextResponse } from 'next/server';
import { getArticles, getArticleBySlug, getRelatedArticles } from '@/lib/cms';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const currentSlug = searchParams.get('slug') || '';
    const category = searchParams.get('category') || '';
    const excludeParam = searchParams.get('exclude') || '';
    const excludeSet = new Set(
      [currentSlug, ...excludeParam.split(',')]
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    );

    // 1. First attempt to fetch the next article in the same category
    let nextArticle = null;
    if (category) {
      const { data: catArticles } = await getArticles({
        category,
        limit: 10,
      });

      const candidate = catArticles.find(
        (a) => !excludeSet.has(a.slug.toLowerCase())
      );

      if (candidate) {
        nextArticle = await getArticleBySlug(candidate.slug);
      }
    }

    // 2. Fallback to latest overall published articles if no category candidate
    if (!nextArticle) {
      const { data: latestArticles } = await getArticles({ limit: 15 });
      const candidate = latestArticles.find(
        (a) => !excludeSet.has(a.slug.toLowerCase())
      );
      if (candidate) {
        nextArticle = await getArticleBySlug(candidate.slug);
      }
    }

    if (!nextArticle) {
      return NextResponse.json({ article: null, relatedArticles: [], message: 'No more articles' });
    }

    const relatedArticles = await getRelatedArticles(nextArticle, 5);

    return NextResponse.json({ article: nextArticle, relatedArticles });
  } catch (error: any) {
    console.error('Error fetching next article:', error);
    return NextResponse.json(
      { error: 'Failed to fetch next article' },
      { status: 500 }
    );
  }
}
