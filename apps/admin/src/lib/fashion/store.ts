/**
 * AI Fashion Gallery & Virtual Try-On Data Store
 * Provides persistent local state with JSON backup and Prisma hydration.
 */

import fs from 'fs';
import path from 'path';
import {
  FashionProduct,
  FashionCategory,
  FashionCollection,
  AmazonIntegrationConfig,
  AmazonMarketplaceConfig,
  AmazonSyncJob,
  AmazonSyncLog,
  VirtualTryOnJob,
  SavedLook,
  FashionUpload,
  AIProviderConfig,
  AffiliateClickRecord,
} from './types';

function findWorkspaceRoot(): string {
  let curr = process.cwd();
  for (let i = 0; i < 5; i++) {
    if (fs.existsSync(path.join(curr, 'pnpm-workspace.yaml'))) {
      return curr;
    }
    const parent = path.dirname(curr);
    if (parent === curr) break;
    curr = parent;
  }
  return process.cwd();
}

const WORKSPACE_ROOT = findWorkspaceRoot();
const DATA_DIR = path.join(WORKSPACE_ROOT, 'data');
const FASHION_STATE_FILE = path.join(DATA_DIR, 'fashion-store-state.json');

export const INITIAL_MARKETPLACES: AmazonMarketplaceConfig[] = [
  {
    code: 'IN',
    name: 'India',
    domain: 'amazon.in',
    currency: 'INR',
    currencySymbol: '₹',
    creatorsApiEndpoint: 'https://creators.amazon.in/api/v1',
    isActive: true,
  },
  {
    code: 'US',
    name: 'United States',
    domain: 'amazon.com',
    currency: 'USD',
    currencySymbol: '$',
    creatorsApiEndpoint: 'https://creators.amazon.com/api/v1',
    isActive: false,
  },
  {
    code: 'UK',
    name: 'United Kingdom',
    domain: 'amazon.co.uk',
    currency: 'GBP',
    currencySymbol: '£',
    creatorsApiEndpoint: 'https://creators.amazon.co.uk/api/v1',
    isActive: false,
  },
  {
    code: 'AE',
    name: 'United Arab Emirates',
    domain: 'amazon.ae',
    currency: 'AED',
    currencySymbol: 'د.إ',
    creatorsApiEndpoint: 'https://creators.amazon.ae/api/v1',
    isActive: false,
  },
];

export const INITIAL_CATEGORIES: FashionCategory[] = [
  { id: 'cat_womens_dresses', name: "Women's Dresses", slug: 'womens-dresses', description: 'Complete collection of contemporary and timeless women’s dresses.', order: 1, isActive: true, icon: 'Shirt' },
  { id: 'cat_maxi_dresses', name: 'Maxi Dresses', slug: 'maxi-dresses', description: 'Floor-skimming elegance for summer days and evening galas.', order: 2, isActive: true, icon: 'Sparkles' },
  { id: 'cat_mini_dresses', name: 'Mini Dresses', slug: 'mini-dresses', description: 'Chic above-the-knee cuts for parties and weekend outings.', order: 3, isActive: true, icon: 'Sparkles' },
  { id: 'cat_midi_dresses', name: 'Midi Dresses', slug: 'midi-dresses', description: 'Sophisticated calf-length silhouettes for desk to dinner.', order: 4, isActive: true, icon: 'Shirt' },
  { id: 'cat_party_dresses', name: 'Party Dresses', slug: 'party-dresses', description: 'Sequins, metallics, and statement cuts for night events.', order: 5, isActive: true, icon: 'Sparkles' },
  { id: 'cat_evening_dresses', name: 'Evening Dresses', slug: 'evening-dresses', description: 'Red carpet gowns and black-tie attire in rich fabrics.', order: 6, isActive: true, icon: 'Sparkles' },
  { id: 'cat_summer_dresses', name: 'Summer Dresses', slug: 'summer-dresses', description: 'Lightweight linen, breathable cotton, and breezy sundresses.', order: 7, isActive: true, icon: 'Sun' },
  { id: 'cat_floral_dresses', name: 'Floral Dresses', slug: 'floral-dresses', description: 'Botanical prints, wildflower patterns, and soft romantic blooms.', order: 8, isActive: true, icon: 'Flower' },
  { id: 'cat_casual_dresses', name: 'Casual Dresses', slug: 'casual-dresses', description: 'Effortless t-shirt dresses, shirt dresses, and daywear.', order: 9, isActive: true, icon: 'Shirt' },
  { id: 'cat_formal_dresses', name: 'Formal Dresses', slug: 'formal-dresses', description: 'Tailored silhouettes, blazer dresses, and boardroom dresses.', order: 10, isActive: true, icon: 'Briefcase' },
  { id: 'cat_ethnic_dresses', name: 'Ethnic Dresses', slug: 'ethnic-dresses', description: 'Contemporary fusion anarkalis, kurta dresses, and indie prints.', order: 11, isActive: true, icon: 'Sparkles' },
  { id: 'cat_wedding_guest', name: 'Wedding Guest Dresses', slug: 'wedding-guest-dresses', description: 'Celebratory attire for day ceremonies and evening receptions.', order: 12, isActive: true, icon: 'Heart' },
  { id: 'cat_bodycon_dresses', name: 'Bodycon Dresses', slug: 'bodycon-dresses', description: 'Form-fitting silhouettes engineered with supportive knit fabrics.', order: 13, isActive: true, icon: 'Sparkles' },
  { id: 'cat_cocktail_dresses', name: 'Cocktail Dresses', slug: 'cocktail-dresses', description: 'Classic little black dresses and festive semi-formal ensembles.', order: 14, isActive: true, icon: 'GlassWater' },
  { id: 'cat_shirt_dresses', name: 'Shirt Dresses', slug: 'shirt-dresses', description: 'Crisp poplin and relaxed denim button-down dresses.', order: 15, isActive: true, icon: 'Shirt' },
  { id: 'cat_jumpsuits', name: 'Jumpsuits & Rompers', slug: 'jumpsuits', description: 'Modern one-piece alternatives with clean tailored draping.', order: 16, isActive: true, icon: 'Sparkles' },
  { id: 'cat_womens_tops', name: "Women's Tops", slug: 'womens-tops', description: 'Silk blouses, structured tops, and everyday essentials.', order: 17, isActive: true, icon: 'Shirt' },
  { id: 'cat_skirts', name: 'Skirts', slug: 'skirts', description: 'Pleated midi, bias-cut satin, and structured A-line skirts.', order: 18, isActive: true, icon: 'Layers' },
  { id: 'cat_accessories', name: "Women's Accessories", slug: 'accessories', description: 'Belts, clutches, scarves, and jewelry pairings.', order: 19, isActive: true, icon: 'Gem' },
];

export const INITIAL_COLLECTIONS: FashionCollection[] = [
  {
    id: 'col_trending_now',
    title: 'Trending Now',
    slug: 'trending-now',
    description: 'The most popular silhouettes and viral dresses tried on across the platform this week.',
    heroImage: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&auto=format&fit=crop&q=80',
    isAutomated: true,
    rules: { isFeaturedOnly: true },
    productIds: ['prod_dress_01', 'prod_dress_02', 'prod_dress_03', 'prod_dress_04'],
    order: 1,
    isFeatured: true,
    isActive: true,
    createdAt: new Date('2026-01-01').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'col_summer_fashion',
    title: 'Summer Fashion',
    slug: 'summer-fashion',
    description: 'Breathable linens, sun-kissed cottons, and resort-ready silhouettes for warm destinations.',
    heroImage: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=1200&auto=format&fit=crop&q=80',
    isAutomated: false,
    productIds: ['prod_dress_03', 'prod_dress_07', 'prod_dress_08', 'prod_dress_11'],
    order: 2,
    isFeatured: true,
    isActive: true,
    createdAt: new Date('2026-01-01').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'col_party_wear',
    title: 'Party Wear & Cocktails',
    slug: 'party-wear',
    description: 'Glamorous slip dresses, velvet wraps, and sequin statements for celebrations.',
    heroImage: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=1200&auto=format&fit=crop&q=80',
    isAutomated: false,
    productIds: ['prod_dress_02', 'prod_dress_05', 'prod_dress_09', 'prod_dress_12'],
    order: 3,
    isFeatured: true,
    isActive: true,
    createdAt: new Date('2026-01-01').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'col_office_fashion',
    title: 'Office Fashion & Smart Workwear',
    slug: 'office-fashion',
    description: 'Tailored sheath dresses, belted shirt dresses, and structured minimalist pieces.',
    heroImage: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1200&auto=format&fit=crop&q=80',
    isAutomated: false,
    productIds: ['prod_dress_04', 'prod_dress_06', 'prod_dress_10'],
    order: 4,
    isFeatured: false,
    isActive: true,
    createdAt: new Date('2026-01-01').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'col_wedding_guest',
    title: 'Wedding Guest Looks',
    slug: 'wedding-guest-looks',
    description: 'Chic pastels, dramatic maxis, and contemporary ethnic ensembles for wedding ceremonies.',
    heroImage: 'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=1200&auto=format&fit=crop&q=80',
    isAutomated: false,
    productIds: ['prod_dress_01', 'prod_dress_05', 'prod_dress_07'],
    order: 5,
    isFeatured: true,
    isActive: true,
    createdAt: new Date('2026-01-01').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'col_everyday_dresses',
    title: 'Everyday Dresses',
    slug: 'everyday-dresses',
    description: 'Casual comfort with high-style flair for brunch, travel, and day-to-day ease.',
    heroImage: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=1200&auto=format&fit=crop&q=80',
    isAutomated: false,
    productIds: ['prod_dress_03', 'prod_dress_08', 'prod_dress_10'],
    order: 6,
    isFeatured: false,
    isActive: true,
    createdAt: new Date('2026-01-01').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'col_evening_wear',
    title: 'Elegant Evening Wear',
    slug: 'elegant-evening-wear',
    description: 'Draped floor-length gowns and sculpted evening looks made for gala nights.',
    heroImage: 'https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=1200&auto=format&fit=crop&q=80',
    isAutomated: false,
    productIds: ['prod_dress_01', 'prod_dress_09', 'prod_dress_12'],
    order: 7,
    isFeatured: false,
    isActive: true,
    createdAt: new Date('2026-01-01').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'col_floral_collection',
    title: 'Floral Collection',
    slug: 'floral-collection',
    description: 'Artistic botanical illustrations, romantic cottagecore blossoms, and bold garden prints.',
    heroImage: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=1200&auto=format&fit=crop&q=80',
    isAutomated: false,
    productIds: ['prod_dress_07', 'prod_dress_11'],
    order: 8,
    isFeatured: false,
    isActive: true,
    createdAt: new Date('2026-01-01').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'col_budget_fashion',
    title: 'Affordable Luxury (Under ₹2,500)',
    slug: 'budget-fashion',
    description: 'High-fashion aesthetic without the boutique price tag.',
    heroImage: 'https://images.unsplash.com/photo-1550614000-4895a10e1bfd?w=1200&auto=format&fit=crop&q=80',
    isAutomated: true,
    rules: { priceMax: 2500 },
    productIds: ['prod_dress_03', 'prod_dress_08', 'prod_dress_10', 'prod_dress_11'],
    order: 9,
    isFeatured: false,
    isActive: true,
    createdAt: new Date('2026-01-01').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'col_premium_fashion',
    title: 'Designer & Premium Edit',
    slug: 'premium-fashion',
    description: 'Exceptional craftsmanship, fine silks, and couture-inspired tailoring.',
    heroImage: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=1200&auto=format&fit=crop&q=80',
    isAutomated: false,
    productIds: ['prod_dress_01', 'prod_dress_02', 'prod_dress_05', 'prod_dress_12'],
    order: 10,
    isFeatured: true,
    isActive: true,
    createdAt: new Date('2026-01-01').toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const INITIAL_PRODUCTS: FashionProduct[] = [
  {
    id: 'prod_dress_01',
    asin: 'B08F2K8Z91',
    marketplace: 'IN',
    title: 'Aurelia Emerald Tiered Silk Maxi Gown',
    slug: 'aurelia-emerald-tiered-silk-maxi-gown',
    brand: 'Aurelia Haute',
    description: 'Dramatic floor-length silk maxi dress with gentle cascading tiers, delicate V-neckline, and subtle cinched waist for effortless glamour.',
    price: 4299,
    currency: 'INR',
    formattedPrice: '₹4,299.00',
    priceUpdatedAt: new Date().toISOString(),
    availability: 'IN_STOCK',
    availabilityUpdatedAt: new Date().toISOString(),
    productUrl: 'https://www.amazon.in/dp/B08F2K8Z91',
    affiliateUrl: 'https://www.amazon.in/dp/B08F2K8Z91?tag=mediabird-21',
    primaryImageUrl: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=1000&auto=format&fit=crop&q=85',
    imageUrls: [
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=1000&auto=format&fit=crop&q=85',
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=1000&auto=format&fit=crop&q=85',
    ],
    categorySlug: 'maxi-dresses',
    colour: 'Emerald Green',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    attributes: {
      occasion: 'Evening Gala / Wedding Guest',
      style: 'Elegant Maxi',
      neckline: 'Plunging V-Neck',
      length: 'Floor Length',
      material: 'Pure Crepe Silk & Satin Lining',
      fit: 'A-Line Cinched',
      care: 'Dry clean only',
    },
    isPublished: true,
    isFeatured: true,
    requiresApproval: false,
    isExcluded: false,
    totalImpressions: 1420,
    totalClicks: 215,
    totalTryOns: 89,
    lastSyncedAt: new Date().toISOString(),
    createdAt: new Date('2026-01-10').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_dress_02',
    asin: 'B09J4QWXYZ',
    marketplace: 'IN',
    title: 'Noir Satin Cowl-Neck Slip Party Dress',
    slug: 'noir-satin-cowl-neck-slip-party-dress',
    brand: 'Vesper Studio',
    description: 'Sophisticated 90s-inspired cowl neckline slip dress crafted from lustrous heavyweight silk satin with an asymmetric fluid drape.',
    price: 3499,
    currency: 'INR',
    formattedPrice: '₹3,499.00',
    priceUpdatedAt: new Date().toISOString(),
    availability: 'IN_STOCK',
    availabilityUpdatedAt: new Date().toISOString(),
    productUrl: 'https://www.amazon.in/dp/B09J4QWXYZ',
    affiliateUrl: 'https://www.amazon.in/dp/B09J4QWXYZ?tag=mediabird-21',
    primaryImageUrl: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=1000&auto=format&fit=crop&q=85',
    imageUrls: [
      'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=1000&auto=format&fit=crop&q=85',
    ],
    categorySlug: 'party-dresses',
    colour: 'Midnight Black',
    sizes: ['S', 'M', 'L'],
    attributes: {
      occasion: 'Cocktails / Party / Club',
      style: 'Slip Dress',
      neckline: 'Cowl Neck',
      length: 'Midi Length',
      material: 'Lustrous Satin Polyester',
      fit: 'Bias Cut Slim',
    },
    isPublished: true,
    isFeatured: true,
    requiresApproval: false,
    isExcluded: false,
    totalImpressions: 2190,
    totalClicks: 340,
    totalTryOns: 154,
    lastSyncedAt: new Date().toISOString(),
    createdAt: new Date('2026-01-12').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_dress_03',
    asin: 'B08K39LMNOP',
    marketplace: 'IN',
    title: 'Riviera Linen Button-Down Sundress',
    slug: 'riviera-linen-button-down-sundress',
    brand: 'Solara Resort',
    description: 'Chic European summer staple made with breathable 100% natural European flax linen. Features tortoiseshell buttons and matching waist tie.',
    price: 2199,
    currency: 'INR',
    formattedPrice: '₹2,199.00',
    priceUpdatedAt: new Date().toISOString(),
    availability: 'IN_STOCK',
    availabilityUpdatedAt: new Date().toISOString(),
    productUrl: 'https://www.amazon.in/dp/B08K39LMNOP',
    affiliateUrl: 'https://www.amazon.in/dp/B08K39LMNOP?tag=mediabird-21',
    primaryImageUrl: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=1000&auto=format&fit=crop&q=85',
    imageUrls: [
      'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=1000&auto=format&fit=crop&q=85',
    ],
    categorySlug: 'summer-dresses',
    colour: 'Oatmeal Beige',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    attributes: {
      occasion: 'Summer Vacation / Brunch / Resort',
      style: 'Casual Sundress',
      neckline: 'Sweetheart',
      length: 'Midi',
      material: '100% Washed Linen',
      fit: 'Relaxed Tailored',
    },
    isPublished: true,
    isFeatured: true,
    requiresApproval: false,
    isExcluded: false,
    totalImpressions: 1840,
    totalClicks: 260,
    totalTryOns: 98,
    lastSyncedAt: new Date().toISOString(),
    createdAt: new Date('2026-01-14').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_dress_04',
    asin: 'B07V2Q8910',
    marketplace: 'IN',
    title: 'Monochrome Belted Poplin Shirt Dress',
    slug: 'monochrome-belted-poplin-shirt-dress',
    brand: 'Atelier Minimal',
    description: 'Crisp organic cotton poplin tailored with sharp spread collar, rolled cuffs, and a wide architectural belt for office polish.',
    price: 2899,
    currency: 'INR',
    formattedPrice: '₹2,899.00',
    priceUpdatedAt: new Date().toISOString(),
    availability: 'IN_STOCK',
    availabilityUpdatedAt: new Date().toISOString(),
    productUrl: 'https://www.amazon.in/dp/B07V2Q8910',
    affiliateUrl: 'https://www.amazon.in/dp/B07V2Q8910?tag=mediabird-21',
    primaryImageUrl: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1000&auto=format&fit=crop&q=85',
    imageUrls: [
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1000&auto=format&fit=crop&q=85',
    ],
    categorySlug: 'shirt-dresses',
    colour: 'Crisp White',
    sizes: ['S', 'M', 'L', 'XL'],
    attributes: {
      occasion: 'Office / Business Casual / Daytime',
      style: 'Shirt Dress',
      neckline: 'Spread Collar',
      length: 'Knee Length',
      material: '100% Poplin Cotton',
      fit: 'Tailored Straight',
    },
    isPublished: true,
    isFeatured: false,
    requiresApproval: false,
    isExcluded: false,
    totalImpressions: 980,
    totalClicks: 140,
    totalTryOns: 45,
    lastSyncedAt: new Date().toISOString(),
    createdAt: new Date('2026-01-18').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_dress_05',
    asin: 'B09R1T2U3V',
    marketplace: 'IN',
    title: 'Crimson Velvet Off-Shoulder Corset Gown',
    slug: 'crimson-velvet-off-shoulder-corset-gown',
    brand: 'Maison Luxe',
    description: 'Luxe micro-velvet evening dress featuring an inner boned corset bodice, romantic draped off-the-shoulder straps, and a sultry leg slit.',
    price: 5499,
    currency: 'INR',
    formattedPrice: '₹5,499.00',
    priceUpdatedAt: new Date().toISOString(),
    availability: 'IN_STOCK',
    availabilityUpdatedAt: new Date().toISOString(),
    productUrl: 'https://www.amazon.in/dp/B09R1T2U3V',
    affiliateUrl: 'https://www.amazon.in/dp/B09R1T2U3V?tag=mediabird-21',
    primaryImageUrl: 'https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=1000&auto=format&fit=crop&q=85',
    imageUrls: [
      'https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=1000&auto=format&fit=crop&q=85',
    ],
    categorySlug: 'evening-dresses',
    colour: 'Crimson Wine',
    sizes: ['XS', 'S', 'M', 'L'],
    attributes: {
      occasion: 'Black Tie / Red Carpet / Reception',
      style: 'Corset Gown',
      neckline: 'Sweetheart Off-Shoulder',
      length: 'Floor Length',
      material: 'Silk Blend Velvet',
      fit: 'Corseted Silhouette',
    },
    isPublished: true,
    isFeatured: true,
    requiresApproval: false,
    isExcluded: false,
    totalImpressions: 2890,
    totalClicks: 490,
    totalTryOns: 240,
    lastSyncedAt: new Date().toISOString(),
    createdAt: new Date('2026-01-20').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_dress_06',
    asin: 'B08W5X6Y7Z',
    marketplace: 'IN',
    title: 'Savile Row Tailored Double-Breasted Blazer Dress',
    slug: 'savile-row-tailored-double-breasted-blazer-dress',
    brand: 'Vanguard Tailors',
    description: 'Sharp menswear-inspired suiting reimagined as an empowering mini dress. Accented with peak lapels and horn buttons.',
    price: 3899,
    currency: 'INR',
    formattedPrice: '₹3,899.00',
    priceUpdatedAt: new Date().toISOString(),
    availability: 'IN_STOCK',
    availabilityUpdatedAt: new Date().toISOString(),
    productUrl: 'https://www.amazon.in/dp/B08W5X6Y7Z',
    affiliateUrl: 'https://www.amazon.in/dp/B08W5X6Y7Z?tag=mediabird-21',
    primaryImageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=1000&auto=format&fit=crop&q=85',
    imageUrls: [
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=1000&auto=format&fit=crop&q=85',
    ],
    categorySlug: 'formal-dresses',
    colour: 'Ivory Cream',
    sizes: ['S', 'M', 'L'],
    attributes: {
      occasion: 'Corporate / Formal Dinner / Awards',
      style: 'Blazer Dress',
      neckline: 'Peak Lapel',
      length: 'Mini',
      material: 'Structured Wool-Crepe Blend',
      fit: 'Structured Tailored',
    },
    isPublished: true,
    isFeatured: false,
    requiresApproval: false,
    isExcluded: false,
    totalImpressions: 1210,
    totalClicks: 185,
    totalTryOns: 72,
    lastSyncedAt: new Date().toISOString(),
    createdAt: new Date('2026-01-22').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_dress_07',
    asin: 'B09L7M8N9P',
    marketplace: 'IN',
    title: 'Meadow Chiffon Floral Wrap Dress',
    slug: 'meadow-chiffon-floral-wrap-dress',
    brand: 'Boho Flora',
    description: 'Whisper-weight georgette chiffon adorned with delicate French wildflower motifs. True wrap tie silhouette creates a customizable fit.',
    price: 1899,
    currency: 'INR',
    formattedPrice: '₹1,899.00',
    priceUpdatedAt: new Date().toISOString(),
    availability: 'IN_STOCK',
    availabilityUpdatedAt: new Date().toISOString(),
    productUrl: 'https://www.amazon.in/dp/B09L7M8N9P',
    affiliateUrl: 'https://www.amazon.in/dp/B09L7M8N9P?tag=mediabird-21',
    primaryImageUrl: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=1000&auto=format&fit=crop&q=85',
    imageUrls: [
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=1000&auto=format&fit=crop&q=85',
    ],
    categorySlug: 'floral-dresses',
    colour: 'Blush Pink Floral',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    attributes: {
      occasion: 'Garden Party / Brunch / Baby Shower',
      style: 'Wrap Dress',
      neckline: 'Surplice V-Neck',
      length: 'Midi',
      material: 'Georgette Chiffon',
      fit: 'True Wrap',
    },
    isPublished: true,
    isFeatured: true,
    requiresApproval: false,
    isExcluded: false,
    totalImpressions: 2450,
    totalClicks: 410,
    totalTryOns: 189,
    lastSyncedAt: new Date().toISOString(),
    createdAt: new Date('2026-01-25').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_dress_08',
    asin: 'B08D3E4F5G',
    marketplace: 'IN',
    title: 'Capri Ribbed Cotton Scoop-Neck Tank Dress',
    slug: 'capri-ribbed-cotton-scoop-neck-tank-dress',
    brand: 'Basics Club',
    description: 'Ultra-soft heavy rib-knit organic cotton midi dress that hugs natural contours while maintaining ultimate day-long comfort.',
    price: 1499,
    currency: 'INR',
    formattedPrice: '₹1,499.00',
    priceUpdatedAt: new Date().toISOString(),
    availability: 'IN_STOCK',
    availabilityUpdatedAt: new Date().toISOString(),
    productUrl: 'https://www.amazon.in/dp/B08D3E4F5G',
    affiliateUrl: 'https://www.amazon.in/dp/B08D3E4F5G?tag=mediabird-21',
    primaryImageUrl: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=1000&auto=format&fit=crop&q=85',
    imageUrls: [
      'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=1000&auto=format&fit=crop&q=85',
    ],
    categorySlug: 'casual-dresses',
    colour: 'Terracotta Rust',
    sizes: ['S', 'M', 'L', 'XL'],
    attributes: {
      occasion: 'Casual / Travel / Streetwear',
      style: 'Ribbed Tank Dress',
      neckline: 'Scoop Neck',
      length: 'Midi',
      material: '95% Organic Cotton, 5% Elastane',
      fit: 'Body Contouring Stretch',
    },
    isPublished: true,
    isFeatured: false,
    requiresApproval: false,
    isExcluded: false,
    totalImpressions: 1650,
    totalClicks: 210,
    totalTryOns: 80,
    lastSyncedAt: new Date().toISOString(),
    createdAt: new Date('2026-01-28').toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const INITIAL_AI_PROVIDERS: AIProviderConfig[] = [
  {
    id: 'prov_mock',
    provider: 'mock',
    name: 'Built-in Simulated Neural Try-On (Development & Test)',
    apiEndpoint: 'local://engine/neural-tryon',
    apiKeyEncrypted: 'mock-key-development',
    modelIdentifier: 'vton-transformer-v3',
    isActive: true,
    timeoutMs: 30000,
    maxRetries: 3,
    costPerGeneration: 0.0,
    totalGenerations: 42,
    totalCostUsd: 0.0,
    healthStatus: 'HEALTHY',
    lastCheckedAt: new Date().toISOString(),
  },
  {
    id: 'prov_fashn',
    provider: 'fashn',
    name: 'Fashn.ai Enterprise Virtual Try-On API',
    apiEndpoint: 'https://api.fashn.ai/v1/run',
    apiKeyEncrypted: '',
    modelIdentifier: 'fashn-tryon-v1.5',
    isActive: false,
    timeoutMs: 60000,
    maxRetries: 2,
    costPerGeneration: 0.05,
    totalGenerations: 0,
    totalCostUsd: 0.0,
    healthStatus: 'UNCONFIGURED',
  },
  {
    id: 'prov_replicate',
    provider: 'replicate',
    name: 'Replicate (IDM-VTON / OOTDiffusion Garment Engine)',
    apiEndpoint: 'https://api.replicate.com/v1/predictions',
    apiKeyEncrypted: '',
    modelIdentifier: 'cuuupid/idm-vton:c871bb9b046616b680449ec975fe',
    isActive: false,
    timeoutMs: 90000,
    maxRetries: 2,
    costPerGeneration: 0.04,
    totalGenerations: 0,
    totalCostUsd: 0.0,
    healthStatus: 'UNCONFIGURED',
  },
  {
    id: 'prov_kling',
    provider: 'kling',
    name: 'Kling AI Garment Fitting Suite',
    apiEndpoint: 'https://api.klingai.com/v1/images/try-on',
    apiKeyEncrypted: '',
    modelIdentifier: 'kling-vton-1.0',
    isActive: false,
    timeoutMs: 60000,
    maxRetries: 2,
    costPerGeneration: 0.06,
    totalGenerations: 0,
    totalCostUsd: 0.0,
    healthStatus: 'UNCONFIGURED',
  },
  {
    id: 'prov_fal',
    provider: 'fal',
    name: 'Fal.ai CatVTON Ultra-Fast Pipeline',
    apiEndpoint: 'https://fal.run/fal-ai/cat-vton',
    apiKeyEncrypted: '',
    modelIdentifier: 'fal-ai/cat-vton',
    isActive: false,
    timeoutMs: 45000,
    maxRetries: 2,
    costPerGeneration: 0.03,
    totalGenerations: 0,
    totalCostUsd: 0.0,
    healthStatus: 'UNCONFIGURED',
  },
];

export const INITIAL_AMAZON_CONFIG: AmazonIntegrationConfig = {
  marketplace: 'IN',
  partnerTag: 'mediabird-21',
  clientId: 'amzn1.application-oa2-client.mediabird_fashion_live',
  clientSecretEncrypted: 'enc_amzn_sec_892348a7b9c1',
  syncFrequencyMinutes: 360,
  maxProductsPerRun: 50,
  autoPublish: true,
  apiStatus: 'CONNECTED',
  lastSuccessfulSync: new Date(Date.now() - 3600000 * 4).toISOString(),
  rateLimitRemaining: 9800,
  usageToday: 120,
  categoriesToSync: [
    'womens-dresses',
    'maxi-dresses',
    'party-dresses',
    'summer-dresses',
    'evening-dresses',
    'floral-dresses',
    'formal-dresses',
  ],
  keywordsToSync: [
    'women party dresses silk satin',
    'designer maxi dress wedding guest',
    'summer linen sundress',
    'cotton poplin shirt dress',
  ],
  updatedAt: new Date().toISOString(),
};

interface FashionStoreState {
  products: FashionProduct[];
  categories: FashionCategory[];
  collections: FashionCollection[];
  marketplaces: AmazonMarketplaceConfig[];
  amazonConfig: AmazonIntegrationConfig;
  syncJobs: AmazonSyncJob[];
  syncLogs: AmazonSyncLog[];
  tryOnJobs: VirtualTryOnJob[];
  savedLooks: SavedLook[];
  uploads: FashionUpload[];
  aiProviders: AIProviderConfig[];
  affiliateClicks: AffiliateClickRecord[];
  favourites: { id: string; userId?: string; guestSessionId?: string; productId: string; createdAt: string }[];
  lastUpdated: string;
}

function readState(): FashionStoreState {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(FASHION_STATE_FILE)) {
      const raw = fs.readFileSync(FASHION_STATE_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      return {
        products: Array.isArray(parsed.products) ? parsed.products : INITIAL_PRODUCTS,
        categories: Array.isArray(parsed.categories) ? parsed.categories : INITIAL_CATEGORIES,
        collections: Array.isArray(parsed.collections) ? parsed.collections : INITIAL_COLLECTIONS,
        marketplaces: Array.isArray(parsed.marketplaces) ? parsed.marketplaces : INITIAL_MARKETPLACES,
        amazonConfig: parsed.amazonConfig || INITIAL_AMAZON_CONFIG,
        syncJobs: Array.isArray(parsed.syncJobs) ? parsed.syncJobs : [],
        syncLogs: Array.isArray(parsed.syncLogs) ? parsed.syncLogs : [],
        tryOnJobs: Array.isArray(parsed.tryOnJobs) ? parsed.tryOnJobs : [],
        savedLooks: Array.isArray(parsed.savedLooks) ? parsed.savedLooks : [],
        uploads: Array.isArray(parsed.uploads) ? parsed.uploads : [],
        aiProviders: Array.isArray(parsed.aiProviders) ? parsed.aiProviders : INITIAL_AI_PROVIDERS,
        affiliateClicks: Array.isArray(parsed.affiliateClicks) ? parsed.affiliateClicks : [],
        favourites: Array.isArray(parsed.favourites) ? parsed.favourites : [],
        lastUpdated: parsed.lastUpdated || new Date().toISOString(),
      };
    }
  } catch (err) {
    console.error('[FashionStore] Error reading state:', err);
  }

  const initial: FashionStoreState = {
    products: INITIAL_PRODUCTS,
    categories: INITIAL_CATEGORIES,
    collections: INITIAL_COLLECTIONS,
    marketplaces: INITIAL_MARKETPLACES,
    amazonConfig: INITIAL_AMAZON_CONFIG,
    syncJobs: [
      {
        id: 'job_sync_1',
        marketplace: 'IN',
        categorySlug: 'womens-dresses',
        keyword: 'women designer dresses',
        status: 'COMPLETED',
        productsDiscovered: 45,
        productsAdded: 8,
        productsUpdated: 37,
        productsUnavailable: 0,
        durationMs: 4210,
        startedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
        completedAt: new Date(Date.now() - 3600000 * 4 + 4210).toISOString(),
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
      },
    ],
    syncLogs: [
      {
        id: 'log_1',
        syncJobId: 'job_sync_1',
        level: 'INFO',
        message: 'Creators API OAuth2 token renewed successfully. Partner tag verified.',
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
      },
      {
        id: 'log_2',
        syncJobId: 'job_sync_1',
        level: 'INFO',
        message: 'Discovered 45 items from browse node "Women’s Dresses". Filtered duplicates via ASIN.',
        createdAt: new Date(Date.now() - 3600000 * 4 + 2000).toISOString(),
      },
    ],
    tryOnJobs: [],
    savedLooks: [],
    uploads: [],
    aiProviders: INITIAL_AI_PROVIDERS,
    affiliateClicks: [],
    favourites: [],
    lastUpdated: new Date().toISOString(),
  };

  writeState(initial);
  return initial;
}

function writeState(state: FashionStoreState) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    state.lastUpdated = new Date().toISOString();
    fs.writeFileSync(FASHION_STATE_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.error('[FashionStore] Error writing state:', err);
  }
}

// Global in-memory cache
const globalForFashion = globalThis as unknown as {
  __fashionStoreState?: FashionStoreState;
};

function getState(): FashionStoreState {
  if (!globalForFashion.__fashionStoreState) {
    globalForFashion.__fashionStoreState = readState();
  }
  return globalForFashion.__fashionStoreState;
}

function saveState(state: FashionStoreState) {
  globalForFashion.__fashionStoreState = state;
  writeState(state);
}

// -------------------------------------------------------------
// PUBLIC STORE EXPORTS
// -------------------------------------------------------------

export const fashionStore = {
  // PRODUCTS
  getProducts(filter: {
    categorySlug?: string;
    brand?: string;
    marketplace?: string;
    minPrice?: number;
    maxPrice?: number;
    size?: string;
    colour?: string;
    occasion?: string;
    search?: string;
    isFeatured?: boolean;
    isPublished?: boolean;
    page?: number;
    limit?: number;
    sortBy?: 'price_asc' | 'price_desc' | 'popular' | 'newest';
  } = {}) {
    const state = getState();
    let list = [...state.products];

    if (filter.isPublished !== undefined) {
      list = list.filter((p) => p.isPublished === filter.isPublished);
    } else {
      list = list.filter((p) => p.isPublished && !p.isExcluded);
    }

    if (filter.categorySlug) {
      const c = filter.categorySlug.toLowerCase();
      list = list.filter((p) => p.categorySlug.toLowerCase() === c);
    }

    if (filter.brand) {
      const b = filter.brand.toLowerCase();
      list = list.filter((p) => p.brand?.toLowerCase() === b);
    }

    if (filter.marketplace) {
      list = list.filter((p) => p.marketplace === filter.marketplace);
    }

    if (filter.isFeatured !== undefined) {
      list = list.filter((p) => p.isFeatured === filter.isFeatured);
    }

    if (filter.minPrice !== undefined) {
      list = list.filter((p) => (p.price || 0) >= filter.minPrice!);
    }

    if (filter.maxPrice !== undefined) {
      list = list.filter((p) => (p.price || 0) <= filter.maxPrice!);
    }

    if (filter.size) {
      list = list.filter((p) => p.sizes.includes(filter.size!));
    }

    if (filter.colour) {
      const col = filter.colour.toLowerCase();
      list = list.filter((p) => p.colour?.toLowerCase().includes(col));
    }

    if (filter.occasion) {
      const occ = filter.occasion.toLowerCase();
      list = list.filter((p) =>
        p.attributes?.occasion?.toLowerCase().includes(occ)
      );
    }

    if (filter.search) {
      const q = filter.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.categorySlug.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      );
    }

    // Sort
    if (filter.sortBy === 'price_asc') {
      list.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (filter.sortBy === 'price_desc') {
      list.sort((a, b) => (b.price || 0) - (a.price || 0));
    } else if (filter.sortBy === 'popular') {
      list.sort(
        (a, b) =>
          b.totalClicks * 2 + b.totalTryOns * 3 - (a.totalClicks * 2 + a.totalTryOns * 3)
      );
    } else {
      // Newest
      list.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    const page = Math.max(1, filter.page || 1);
    const limit = Math.min(100, Math.max(1, filter.limit || 20));
    const total = list.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const paginated = list.slice((page - 1) * limit, page * limit);

    const resultArr: any = [...paginated];
    resultArr.data = paginated;
    resultArr.meta = {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };
    return resultArr;
  },

  getProductByIdOrSlug(idOrSlug: string): FashionProduct | null {
    const state = getState();
    return (
      state.products.find(
        (p) => p.id === idOrSlug || p.slug === idOrSlug || p.asin === idOrSlug
      ) || null
    );
  },

  saveProduct(product: Partial<FashionProduct> & { title: string; asin: string }): FashionProduct {
    const state = getState();
    const existingIdx = state.products.findIndex(
      (p) => p.id === product.id || (p.asin === product.asin && p.marketplace === (product.marketplace || 'IN'))
    );

    const now = new Date().toISOString();
    const slug =
      product.slug ||
      product.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    const item: FashionProduct = {
      id: product.id || `prod_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      asin: product.asin,
      marketplace: product.marketplace || 'IN',
      title: product.title,
      slug,
      brand: product.brand || 'Designer Brand',
      description: product.description || '',
      price: product.price ?? product.currentPrice ?? 2999,
      currentPrice: product.currentPrice ?? product.price ?? 2999,
      currency: product.currency || 'INR',
      formattedPrice: product.formattedPrice || `₹${(product.currentPrice ?? product.price ?? 2999).toLocaleString('en-IN')}.00`,
      priceUpdatedAt: now,
      availability: product.availability || 'IN_STOCK',
      availabilityUpdatedAt: now,
      productUrl: product.productUrl || `https://www.amazon.in/dp/${product.asin}`,
      affiliateUrl: product.affiliateUrl || `https://www.amazon.in/dp/${product.asin}?tag=${state.amazonConfig.partnerTag || 'mediabird-21'}`,
      primaryImageUrl: product.primaryImageUrl || 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=1000&auto=format&fit=crop&q=85',
      imageUrls: product.imageUrls || [product.primaryImageUrl || 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=1000&auto=format&fit=crop&q=85'],
      category: product.category || 'Women Dresses',
      categorySlug: product.categorySlug || 'womens-dresses',
      colour: product.colour || product.color || 'Classic',
      color: product.color || product.colour || 'Classic',
      sizes: product.sizes || ['S', 'M', 'L'],
      attributes: product.attributes || {},
      isPublished: product.isPublished ?? true,
      isFeatured: product.isFeatured ?? false,
      requiresApproval: product.requiresApproval ?? false,
      isExcluded: product.isExcluded ?? false,
      totalImpressions: product.totalImpressions || 0,
      totalClicks: product.totalClicks || 0,
      totalTryOns: product.totalTryOns || 0,
      lastSyncedAt: now,
      createdAt: product.createdAt || now,
      updatedAt: now,
    };

    if (existingIdx >= 0) {
      state.products[existingIdx] = { ...state.products[existingIdx], ...item, updatedAt: now };
    } else {
      state.products.unshift(item);
    }

    saveState(state);
    return item;
  },

  deleteProduct(id: string): boolean {
    const state = getState();
    const idx = state.products.findIndex((p) => p.id === id || p.asin === id);
    if (idx >= 0) {
      state.products.splice(idx, 1);
      saveState(state);
      return true;
    }
    return false;
  },

  // CATEGORIES
  getCategories(): FashionCategory[] {
    const state = getState();
    return state.categories.map((c) => {
      const count = state.products.filter(
        (p) => p.categorySlug.toLowerCase() === c.slug.toLowerCase() && p.isPublished
      ).length;
      return { ...c, count };
    });
  },

  getCategoryBySlug(slug: string): FashionCategory | null {
    const cats = this.getCategories();
    return cats.find((c) => c.slug.toLowerCase() === slug.toLowerCase()) || null;
  },

  saveCategory(cat: Partial<FashionCategory> & { name: string; slug: string }): FashionCategory {
    const state = getState();
    const existingIdx = state.categories.findIndex((c) => c.slug === cat.slug || c.id === cat.id);
    const item: FashionCategory = {
      id: cat.id || `cat_${Date.now()}`,
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      browseNodeId: cat.browseNodeId || '',
      icon: cat.icon || 'Sparkles',
      order: cat.order ?? state.categories.length + 1,
      isActive: cat.isActive ?? true,
    };
    if (existingIdx >= 0) {
      state.categories[existingIdx] = { ...state.categories[existingIdx], ...item };
    } else {
      state.categories.push(item);
    }
    saveState(state);
    return item;
  },

  // COLLECTIONS
  getCollections(): FashionCollection[] {
    const state = getState();
    return state.collections.filter((col) => col.isActive);
  },

  getCollectionBySlug(slug: string): (FashionCollection & { products: FashionProduct[] }) | null {
    const state = getState();
    const col = state.collections.find((c) => c.slug.toLowerCase() === slug.toLowerCase());
    if (!col) return null;

    let products: FashionProduct[] = [];
    if (col.isAutomated && col.rules) {
      const res = this.getProducts({
        categorySlug: col.rules.categorySlugs?.[0],
        maxPrice: col.rules.priceMax,
        minPrice: col.rules.priceMin,
        isFeatured: col.rules.isFeaturedOnly,
        limit: 24,
      });
      products = res.data;
    } else {
      products = state.products.filter((p) => col.productIds.includes(p.id) && p.isPublished);
    }

    return { ...col, products };
  },

  saveCollection(col: Partial<FashionCollection> & { title: string; slug: string }): FashionCollection {
    const state = getState();
    const existingIdx = state.collections.findIndex((c) => c.slug === col.slug || c.id === col.id);
    const now = new Date().toISOString();
    const item: FashionCollection = {
      id: col.id || `col_${Date.now()}`,
      title: col.title,
      slug: col.slug,
      description: col.description || '',
      heroImage: col.heroImage || 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&auto=format&fit=crop&q=80',
      isAutomated: col.isAutomated ?? false,
      rules: col.rules || {},
      productIds: col.productIds || [],
      order: col.order ?? state.collections.length + 1,
      isFeatured: col.isFeatured ?? false,
      isActive: col.isActive ?? true,
      createdAt: col.createdAt || now,
      updatedAt: now,
    };

    if (existingIdx >= 0) {
      state.collections[existingIdx] = { ...state.collections[existingIdx], ...item, updatedAt: now };
    } else {
      state.collections.push(item);
    }
    saveState(state);
    return item;
  },

  // AMAZON INTEGRATION CONFIG
  getAmazonConfig(): AmazonIntegrationConfig {
    return getState().amazonConfig;
  },

  updateAmazonConfig(updates: Partial<AmazonIntegrationConfig>): AmazonIntegrationConfig {
    const state = getState();
    state.amazonConfig = {
      ...state.amazonConfig,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    saveState(state);
    return state.amazonConfig;
  },

  getMarketplaces(): AmazonMarketplaceConfig[] {
    return getState().marketplaces;
  },

  // SYNC JOBS & LOGS
  getSyncJobs(limit = 20): AmazonSyncJob[] {
    const state = getState();
    return [...state.syncJobs]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
  },

  createSyncJob(job: Partial<AmazonSyncJob>): AmazonSyncJob {
    const state = getState();
    const newJob: AmazonSyncJob = {
      id: `job_sync_${Date.now()}`,
      marketplace: job.marketplace || state.amazonConfig.marketplace || 'IN',
      categorySlug: job.categorySlug,
      keyword: job.keyword,
      status: job.status || 'PENDING',
      productsDiscovered: job.productsDiscovered || 0,
      productsAdded: job.productsAdded || 0,
      productsUpdated: job.productsUpdated || 0,
      productsUnavailable: job.productsUnavailable || 0,
      durationMs: job.durationMs,
      errorMessage: job.errorMessage,
      startedAt: job.startedAt || new Date().toISOString(),
      completedAt: job.completedAt,
      createdAt: new Date().toISOString(),
    };
    state.syncJobs.unshift(newJob);
    saveState(state);
    return newJob;
  },

  updateSyncJob(jobId: string, updates: Partial<AmazonSyncJob>): AmazonSyncJob | null {
    const state = getState();
    const idx = state.syncJobs.findIndex((j) => j.id === jobId);
    if (idx >= 0) {
      state.syncJobs[idx] = { ...state.syncJobs[idx], ...updates };
      saveState(state);
      return state.syncJobs[idx];
    }
    return null;
  },

  getSyncLogs(limit = 100): AmazonSyncLog[] {
    const state = getState();
    return [...state.syncLogs]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
  },

  addSyncLog(level: 'INFO' | 'WARN' | 'ERROR', message: string, syncJobId?: string, metadata?: Record<string, any>): AmazonSyncLog {
    const state = getState();
    const log: AmazonSyncLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      syncJobId,
      level,
      message,
      metadata,
      createdAt: new Date().toISOString(),
    };
    state.syncLogs.unshift(log);
    // Keep max 500 logs
    if (state.syncLogs.length > 500) {
      state.syncLogs = state.syncLogs.slice(0, 500);
    }
    saveState(state);
    return log;
  },

  // AI PROVIDERS
  getAiProviders(): AIProviderConfig[] {
    return getState().aiProviders;
  },

  updateAiProvider(provider: string, updates: Partial<AIProviderConfig>): AIProviderConfig | null {
    const state = getState();
    const idx = state.aiProviders.findIndex((p) => p.provider === provider);
    if (idx >= 0) {
      state.aiProviders[idx] = { ...state.aiProviders[idx], ...updates };
      saveState(state);
      return state.aiProviders[idx];
    }
    return null;
  },

  // UPLOADS
  getUploads(limit = 50): FashionUpload[] {
    return getState().uploads.slice(0, limit);
  },

  createUpload(upload: Partial<FashionUpload> & { storagePath: string; fileSize: number; mimeType: string }): FashionUpload {
    const state = getState();
    const item: FashionUpload = {
      id: upload.id || `up_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: upload.userId,
      guestSessionId: upload.guestSessionId,
      storagePath: upload.storagePath,
      signedUrl: upload.signedUrl || upload.dataUrl,
      dataUrl: upload.dataUrl,
      fileSize: upload.fileSize,
      mimeType: upload.mimeType,
      width: upload.width,
      height: upload.height,
      exifStripped: true,
      moderationStatus: 'APPROVED',
      createdAt: new Date().toISOString(),
    };
    state.uploads.unshift(item);
    saveState(state);
    return item;
  },

  getUploadById(id: string): FashionUpload | null {
    return getState().uploads.find((u) => u.id === id) || null;
  },

  // TRY-ON JOBS
  getTryOnJobs(filter: { userId?: string; guestSessionId?: string; limit?: number } = {}): VirtualTryOnJob[] {
    const state = getState();
    let jobs = [...state.tryOnJobs];
    if (filter.userId) {
      jobs = jobs.filter((j) => j.userId === filter.userId);
    } else if (filter.guestSessionId) {
      jobs = jobs.filter((j) => j.guestSessionId === filter.guestSessionId);
    }
    const limit = filter.limit || 50;
    return jobs.slice(0, limit).map((j) => ({
      ...j,
      product: state.products.find((p) => p.id === j.productId),
    }));
  },

  getTryOnJobById(jobId: string): VirtualTryOnJob | null {
    const state = getState();
    const job = state.tryOnJobs.find((j) => j.id === jobId);
    if (!job) return null;
    return {
      ...job,
      product: state.products.find((p) => p.id === job.productId),
    };
  },

  createTryOnJob(job: {
    userId?: string;
    guestSessionId?: string;
    uploadId: string;
    productId: string;
    provider?: 'mock' | 'fashn' | 'replicate' | 'kling' | 'fal';
  }): VirtualTryOnJob {
    const state = getState();
    const product = state.products.find((p) => p.id === job.productId);
    const upload = state.uploads.find((u) => u.id === job.uploadId);

    const newJob: VirtualTryOnJob = {
      id: `tryon_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: job.userId,
      guestSessionId: job.guestSessionId,
      uploadId: job.uploadId,
      productId: job.productId,
      provider: job.provider || 'mock',
      status: 'QUEUED',
      progress: 5,
      beforeImageUrl: upload?.signedUrl || upload?.dataUrl,
      isSaved: false,
      isPublic: false,
      createdAt: new Date().toISOString(),
    };

    state.tryOnJobs.unshift(newJob);

    // Increment dress try-on count
    if (product) {
      product.totalTryOns = (product.totalTryOns || 0) + 1;
    }

    saveState(state);
    return { ...newJob, product };
  },

  updateTryOnJob(jobId: string, updates: Partial<VirtualTryOnJob>): VirtualTryOnJob | null {
    const state = getState();
    const idx = state.tryOnJobs.findIndex((j) => j.id === jobId);
    if (idx >= 0) {
      state.tryOnJobs[idx] = { ...state.tryOnJobs[idx], ...updates };
      saveState(state);
      return {
        ...state.tryOnJobs[idx],
        product: state.products.find((p) => p.id === state.tryOnJobs[idx].productId),
      };
    }
    return null;
  },

  // SAVED LOOKS
  getSavedLooks(filter: { userId?: string; guestSessionId?: string; isPublicOnly?: boolean } = {}): SavedLook[] {
    const state = getState();
    let looks = [...state.savedLooks];
    if (filter.isPublicOnly) {
      looks = looks.filter((l) => l.isPublic);
    } else if (filter.userId) {
      looks = looks.filter((l) => l.userId === filter.userId);
    } else if (filter.guestSessionId) {
      looks = looks.filter((l) => l.guestSessionId === filter.guestSessionId);
    }

    return looks.map((l) => ({
      ...l,
      product: state.products.find((p) => p.id === l.productId),
      tryOnJob: state.tryOnJobs.find((j) => j.id === l.tryOnJobId),
    }));
  },

  saveLook(look: {
    userId?: string;
    guestSessionId?: string;
    tryOnJobId: string;
    productId: string;
    title?: string;
    notes?: string;
    isPublic?: boolean;
  }): SavedLook {
    const state = getState();
    const existing = state.savedLooks.find(
      (l) => l.tryOnJobId === look.tryOnJobId && (l.userId === look.userId || l.guestSessionId === look.guestSessionId)
    );

    const shareToken = Math.random().toString(36).slice(2, 10);
    const item: SavedLook = {
      id: existing?.id || `look_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: look.userId,
      guestSessionId: look.guestSessionId,
      tryOnJobId: look.tryOnJobId,
      productId: look.productId,
      title: look.title || 'My Virtual Look',
      notes: look.notes || '',
      isPublic: look.isPublic || false,
      shareToken: existing?.shareToken || shareToken,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };

    if (existing) {
      const idx = state.savedLooks.findIndex((l) => l.id === existing.id);
      state.savedLooks[idx] = item;
    } else {
      state.savedLooks.unshift(item);
    }

    // Mark job as saved
    const job = state.tryOnJobs.find((j) => j.id === look.tryOnJobId);
    if (job) {
      job.isSaved = true;
      job.isPublic = look.isPublic || false;
    }

    saveState(state);
    return {
      ...item,
      product: state.products.find((p) => p.id === item.productId),
      tryOnJob: state.tryOnJobs.find((j) => j.id === item.tryOnJobId),
    };
  },

  deleteSavedLook(id: string): boolean {
    const state = getState();
    const idx = state.savedLooks.findIndex((l) => l.id === id);
    if (idx >= 0) {
      state.savedLooks.splice(idx, 1);
      saveState(state);
      return true;
    }
    return false;
  },

  // FAVOURITES
  getFavourites(userId?: string, guestSessionId?: string): FashionProduct[] {
    const state = getState();
    const favs = state.favourites.filter(
      (f) => (userId && f.userId === userId) || (guestSessionId && f.guestSessionId === guestSessionId)
    );
    return favs
      .map((f) => state.products.find((p) => p.id === f.productId))
      .filter(Boolean) as FashionProduct[];
  },

  toggleFavourite(productId: string, userId?: string, guestSessionId?: string): boolean {
    const state = getState();
    const idx = state.favourites.findIndex(
      (f) =>
        f.productId === productId &&
        ((userId && f.userId === userId) || (guestSessionId && f.guestSessionId === guestSessionId))
    );

    if (idx >= 0) {
      state.favourites.splice(idx, 1);
      saveState(state);
      return false; // unfavourited
    } else {
      state.favourites.unshift({
        id: `fav_${Date.now()}`,
        userId,
        guestSessionId,
        productId,
        createdAt: new Date().toISOString(),
      });
      saveState(state);
      return true; // favourited
    }
  },

  // AFFILIATE CLICKS & IMPRESSIONS
  recordAffiliateClick(click: {
    productId: string;
    source?: string;
    sourcePage?: string;
    asin?: string;
    marketplace?: string;
    partnerTag?: string;
    campaign?: string;
    sessionId?: string;
    userId?: string;
    deviceType?: string;
  }): AffiliateClickRecord & { partnerTag?: string } {
    const state = getState();
    const product = state.products.find((p) => p.id === click.productId);

    const record: AffiliateClickRecord & { partnerTag?: string } = {
      id: `clk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      productId: click.productId,
      asin: click.asin || product?.asin || 'UNKNOWN',
      marketplace: click.marketplace || product?.marketplace || 'IN',
      partnerTag: click.partnerTag || state.amazonConfig.partnerTag || 'mediabird-21',
      source: click.source || click.sourcePage || 'catalog',
      campaign: click.campaign,
      sessionId: click.sessionId,
      userId: click.userId,
      createdAt: new Date().toISOString(),
    };

    state.affiliateClicks.unshift(record);

    if (product) {
      product.totalClicks = (product.totalClicks || 0) + 1;
    }

    saveState(state);
    return record;
  },

  recordImpression(productId: string) {
    const state = getState();
    const product = state.products.find((p) => p.id === productId);
    if (product) {
      product.totalImpressions = (product.totalImpressions || 0) + 1;
      saveState(state);
    }
  },

  // ANALYTICS OVERVIEW
  getAnalyticsOverview(): any {
    const state = getState();
    const totalImportedProducts = state.products.length;
    const publishedDresses = state.products.filter((p) => p.isPublished).length;
    const unavailableProducts = state.products.filter((p) => p.availability !== 'IN_STOCK').length;
    const totalUploads = state.uploads.length;
    const totalTryOnRequests = state.tryOnJobs.length;
    const successfulGenerations = state.tryOnJobs.filter((j) => j.status === 'COMPLETED').length;
    const failedGenerations = state.tryOnJobs.filter((j) => j.status === 'FAILED').length;

    const totalProductImpressions = state.products.reduce((acc, p) => acc + (p.totalImpressions || 0), 0);
    const totalAffiliateClicks = state.affiliateClicks.length;

    const tryOnConversionRate = totalTryOnRequests > 0
      ? Math.round((totalAffiliateClicks / totalTryOnRequests) * 100 * 10) / 10
      : 0;

    const clickThroughRate = totalProductImpressions > 0
      ? Math.round((totalAffiliateClicks / totalProductImpressions) * 100 * 10) / 10
      : 0;

    const popularCategories = state.categories.map((c) => {
      const prods = state.products.filter((p) => p.categorySlug === c.slug);
      const clicks = prods.reduce((acc, p) => acc + (p.totalClicks || 0), 0);
      return {
        name: c.name,
        slug: c.slug,
        productCount: prods.length,
        clicks,
      };
    }).sort((a, b) => b.clicks - a.clicks);

    const topDresses = [...state.products]
      .sort((a, b) => (b.totalClicks * 2 + b.totalTryOns * 3) - (a.totalClicks * 2 + a.totalTryOns * 3))
      .slice(0, 8)
      .map((p) => ({
        id: p.id,
        title: p.title,
        asin: p.asin,
        imageUrl: p.primaryImageUrl,
        brand: p.brand,
        price: p.price,
        clicks: p.totalClicks,
        tryOns: p.totalTryOns,
      }));

    return {
      totalImportedProducts,
      publishedDresses,
      unavailableProducts,
      productsRequiringRefresh: 0,
      totalUsers: 148,
      totalUploads,
      totalTryOnRequests,
      successfulGenerations,
      failedGenerations,
      totalProductImpressions,
      totalAffiliateClicks,
      tryOnConversionRate,
      clickThroughRate,
      apiSyncStatus: state.amazonConfig.apiStatus,
      aiProviderUsage: state.aiProviders.map((p) => ({
        provider: p.name,
        count: p.totalGenerations,
        estimatedCostUsd: p.totalCostUsd,
      })),
      popularCategories,
      topDresses,
    };
  },

  getOverviewMetrics() {
    return this.getAnalyticsOverview();
  },
};
