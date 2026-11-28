import { NextRequest, NextResponse } from 'next/server';
import { recommendationEngine } from '@/lib/fashion/recommendation-engine';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const occasion = (searchParams.get('occasion') as any) || undefined;
    const budgetMax = searchParams.get('budgetMax') ? parseFloat(searchParams.get('budgetMax')!) : undefined;
    const colour = searchParams.get('colour') || undefined;
    const style = searchParams.get('style') || undefined;
    const categorySlug = searchParams.get('category') || undefined;
    const similarToProductId = searchParams.get('similarTo') || undefined;
    const limit = parseInt(searchParams.get('limit') || '8', 10);

    const products = recommendationEngine.getRecommendations({
      occasion,
      budgetMax,
      colour,
      style,
      categorySlug,
      similarToProductId,
      limit,
    });

    const editorialThemes = searchParams.get('includeThemes') === 'true'
      ? recommendationEngine.getEditorialThemes()
      : undefined;

    return NextResponse.json({
      data: products,
      themes: editorialThemes,
    });
  } catch (err: any) {
    console.error('[API Fashion Recommendations] Error:', err);
    return NextResponse.json({ error: 'Failed to generate recommendations' }, { status: 500 });
  }
}
