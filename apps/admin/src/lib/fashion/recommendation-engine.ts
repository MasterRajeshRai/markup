/**
 * AI Fashion Recommendation Engine
 * 
 * Provides deterministic and attribute-driven outfit & dress recommendations
 * based on explicit user preferences, occasions, style, budget, and similarity.
 */

import { fashionStore } from './store';
import { FashionProduct } from './types';

export interface RecommendationPreferences {
  occasion?: 'wedding' | 'party' | 'office' | 'casual' | 'summer' | 'evening';
  budgetMax?: number;
  colour?: string;
  style?: string;
  categorySlug?: string;
  similarToProductId?: string;
  size?: string;
  limit?: number;
}

export const recommendationEngine = {
  /**
   * Get personalized recommendations matching explicit preferences
   */
  getRecommendations(prefs: RecommendationPreferences): FashionProduct[] {
    const all: FashionProduct[] = fashionStore.getProducts({ isPublished: true, limit: 100 }).data || [];
    const limit = prefs.limit || 8;

    // If similarity lookup
    if (prefs.similarToProductId) {
      const target = fashionStore.getProductByIdOrSlug(prefs.similarToProductId);
      if (target) {
        return all
          .filter((p) => p.id !== target.id)
          .map((p) => ({
            product: p,
            score: this.calculateSimilarityScore(target, p),
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, limit)
          .map((x) => x.product);
      }
    }

    // Attribute scoring
    const scored = all.map((product) => {
      let score = 0;

      // Occasion match
      if (prefs.occasion) {
        const occ = prefs.occasion.toLowerCase();
        const pOcc = (product.attributes?.occasion || '').toLowerCase();
        const pCat = product.categorySlug.toLowerCase();

        if (pOcc.includes(occ) || pCat.includes(occ)) {
          score += 10;
        } else if (
          (occ === 'wedding' && (pCat.includes('maxi') || pCat.includes('ethnic') || pCat.includes('evening'))) ||
          (occ === 'party' && (pCat.includes('cocktail') || pCat.includes('mini') || pCat.includes('bodycon'))) ||
          (occ === 'office' && (pCat.includes('formal') || pCat.includes('shirt') || pCat.includes('midi'))) ||
          (occ === 'casual' && (pCat.includes('casual') || pCat.includes('summer')))
        ) {
          score += 6;
        }
      }

      // Budget match
      if (prefs.budgetMax !== undefined) {
        if ((product.price || 0) <= prefs.budgetMax) {
          score += 8;
        } else {
          score -= 5;
        }
      }

      // Colour match
      if (prefs.colour) {
        const col = prefs.colour.toLowerCase();
        if ((product.colour || '').toLowerCase().includes(col)) {
          score += 8;
        }
      }

      // Style match
      if (prefs.style) {
        const st = prefs.style.toLowerCase();
        if ((product.attributes?.style || '').toLowerCase().includes(st)) {
          score += 5;
        }
      }

      // Category match
      if (prefs.categorySlug) {
        if (product.categorySlug.toLowerCase() === prefs.categorySlug.toLowerCase()) {
          score += 7;
        }
      }

      // Popularity boost
      score += Math.min(5, (product.totalClicks * 0.1) + (product.totalTryOns * 0.2));

      return { product, score };
    });

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((x) => x.product);
  },

  /**
   * Calculate pairwise similarity score between two products
   */
  calculateSimilarityScore(a: FashionProduct, b: FashionProduct): number {
    let score = 0;
    if (a.categorySlug === b.categorySlug) score += 6;
    if (a.brand && b.brand && a.brand === b.brand) score += 4;
    if (a.colour && b.colour && a.colour.toLowerCase() === b.colour.toLowerCase()) score += 3;
    if (a.attributes?.occasion && b.attributes?.occasion && a.attributes.occasion === b.attributes.occasion) score += 4;
    if (a.attributes?.style && b.attributes?.style && a.attributes.style === b.attributes.style) score += 3;

    // Price proximity within 30%
    if (a.price && b.price) {
      const diff = Math.abs(a.price - b.price);
      if (diff / a.price < 0.3) score += 3;
    }

    return score;
  },

  /**
   * Pre-packaged editorial recommendation themes
   */
  getEditorialThemes(): { id: string; title: string; subtitle: string; occasion: RecommendationPreferences['occasion']; budgetMax?: number; products: FashionProduct[] }[] {
    return [
      {
        id: 'theme_wedding',
        title: 'Wedding Guest Elegance',
        subtitle: 'Dramatic maxis, delicate silks, and celebratory colors for wedding ceremonies.',
        occasion: 'wedding',
        products: this.getRecommendations({ occasion: 'wedding', limit: 4 }),
      },
      {
        id: 'theme_cocktail',
        title: 'Cocktails & Golden Hour',
        subtitle: 'Sleek slip dresses, jewel-toned velvets, and striking party silhouettes.',
        occasion: 'party',
        products: this.getRecommendations({ occasion: 'party', limit: 4 }),
      },
      {
        id: 'theme_resort',
        title: 'Sunlit Summer Escapes',
        subtitle: 'Breezy European linen and lightweight florals designed for warm afternoons.',
        occasion: 'summer',
        products: this.getRecommendations({ occasion: 'summer', limit: 4 }),
      },
      {
        id: 'theme_smart_office',
        title: 'Power Silhouettes for Work',
        subtitle: 'Tailored blazer dresses, crisp poplins, and polished daywear for boardroom poise.',
        occasion: 'office',
        products: this.getRecommendations({ occasion: 'office', limit: 4 }),
      },
    ];
  },
};
