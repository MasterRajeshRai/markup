/**
 * Enterprise Ad Code Snippet Parser & Auto-Detector
 * 
 * Automatically parses raw ad snippets (Google AdSense, Google Ad Manager / GAM,
 * Direct Sponsors, Affiliate HTML, Custom Scripts) and extracts:
 * - Ad Provider / Network
 * - Slot ID / Ad Unit ID
 * - Publisher ID (ca-pub-...)
 * - Format & Dimensions (728x90, 300x250, 300x600, 320x50, Responsive, Multiplex)
 * - Optimal Recommended Placement (Header, In-Article, Sidebar, Mobile Sticky, etc.)
 * - Device Targeting recommendation
 * - Auto-generated clean Title / Name
 */

export interface ParsedAdCodeResult {
  detected: boolean;
  provider: 'adsense' | 'gam' | 'direct_sponsor' | 'affiliate' | 'custom_script';
  providerLabel: string;
  slotId: string;
  publisherId?: string;
  format: string;
  formatLabel: string;
  placement: string;
  placementLabel: string;
  deviceTargeting: 'all' | 'desktop_only' | 'mobile_only' | 'tablet_only';
  suggestedName: string;
  dimensions?: string;
  isResponsive: boolean;
  targetUrl?: string;
  imageUrl?: string;
  confidence: 'high' | 'medium' | 'low';
  detectedAttributes: Array<{ key: string; value: string }>;
  extractedCode?: string;
}

export const AD_PLACEMENT_OPTIONS = [
  {
    key: 'below_nav_leaderboard',
    name: 'Below Navigation Leaderboard',
    location: 'Global Site Header (Below Navigation)',
    description: 'High-visibility leaderboard positioned directly below the main navigation bar.',
    typicalDimensions: '970×250 / 970×90 / 728×90',
    device: 'all',
    icon: 'Layers',
  },
  {
    key: 'hero_section_between_slides',
    name: 'Hero Section Beween Slides',
    location: 'Homepage Hero Slider (Slide #3)',
    description: 'Large, uncluttered Google AdSense responsive ad displayed as the 3rd slide inside the homepage hero carousel.',
    typicalDimensions: 'Responsive Large (Auto)',
    device: 'all',
    icon: 'Sparkles',
  },
  {
    key: 'home_lead_after',
    name: 'Homepage After Lead Hero',
    location: 'Homepage (Below Lead Story)',
    description: 'Horizontal display unit placed directly below the homepage hero section.',
    typicalDimensions: '970×250 / 728×90 / Responsive',
    device: 'all',
    icon: 'Zap',
  },
  {
    key: 'home_section_breaks',
    name: 'Homepage Section Breaks',
    location: 'Homepage Inter-Section Dividers',
    description: 'Native horizontal divider units between Culture, Newscast, Rendezvous, Odyssey, Leisure.',
    typicalDimensions: 'Responsive In-Feed Fluid',
    device: 'all',
    icon: 'Layers',
  },
  {
    key: 'home_sidebar_sticky',
    name: 'Homepage Sticky Sidebar (300×600)',
    location: 'Homepage Right Rail (Sticky)',
    description: 'Sticky sidebar unit displayed alongside homepage editorial columns.',
    typicalDimensions: '300×600 / 300×250',
    device: 'desktop_only',
    icon: 'SlidersHorizontal',
  },
  {
    key: 'article_top',
    name: 'Article Header Top',
    location: 'Article Page (Above Body)',
    description: 'Top-of-article display unit positioned above the story body.',
    typicalDimensions: '728×90 / Responsive',
    device: 'all',
    icon: 'ArrowUp',
  },
  {
    key: 'in_article',
    name: 'In-Article Paragraph #1 (Primary)',
    location: 'Article Body (Mid-Content)',
    description: 'High-visibility native unit placed between paragraphs in long-form articles.',
    typicalDimensions: 'Responsive Fluid Native',
    device: 'all',
    icon: 'FileText',
  },
  {
    key: 'article_in_content_2',
    name: 'In-Article Paragraph #2 (End of Body)',
    location: 'Article Body (Lower / End)',
    description: 'Secondary engagement slot placed near the end of article body before author bio.',
    typicalDimensions: 'Responsive / 300×250 / 728×90',
    device: 'all',
    icon: 'FileText',
  },
  {
    key: 'article_bottom',
    name: 'Article Footer Bottom',
    location: 'Article End (Above Comments)',
    description: 'Catch readers right as they finish reading the piece before comment discussions.',
    typicalDimensions: '300×250 / 728×90 / Multiplex',
    device: 'all',
    icon: 'ArrowDown',
  },
  {
    key: 'article_sidebar',
    name: 'Article Sticky Sidebar (300×600)',
    location: 'Desktop Article Sidebar (Sticky)',
    description: 'High-impact sticky rail unit that accompanies readers as they scroll through stories.',
    typicalDimensions: '300×600 / 300×250',
    device: 'desktop_only',
    icon: 'SlidersHorizontal',
  },
  {
    key: 'sidebar_rectangle',
    name: 'Sidebar Top Rectangle (300×250)',
    location: 'Global Sidebar (Top)',
    description: 'Standard medium rectangle (MPU) embedded at the top of the right sidebar.',
    typicalDimensions: '300×250 Medium Rectangle',
    device: 'desktop_only',
    icon: 'Sliders',
  },
  {
    key: 'sidebar_sticky',
    name: 'Global Sticky Sidebar (300×600)',
    location: 'Global Sticky Sidebar',
    description: 'Tall sticky half-page unit for desktop sidebars.',
    typicalDimensions: '300×600 Half-Page',
    device: 'desktop_only',
    icon: 'SlidersHorizontal',
  },
  {
    key: 'category_in_feed',
    name: 'Category, Archive & Search In-Feed',
    location: 'Category, Articles & Search Listings',
    description: 'In-feed placement between grid and list sections on category, archive, and search pages.',
    typicalDimensions: 'Responsive Fluid / 970×250',
    device: 'all',
    icon: 'Sparkles',
  },
  {
    key: 'footer_banner',
    name: 'Global Above-Footer Banner',
    location: 'Global Site Footer (Above Footer)',
    description: 'Full-width leaderboard positioned right above the main site footer across all pages.',
    typicalDimensions: '970×90 Large Leaderboard',
    device: 'all',
    icon: 'ArrowDown',
  },
  {
    key: 'sticky_footer_bottom',
    name: 'Sticky Footer Bottom',
    location: 'Viewport Bottom (Fixed Anchor)',
    description: 'Dismissible bottom anchor banner pinned to the bottom of desktop and tablet viewports.',
    typicalDimensions: '970×90 / 728×90 / Responsive',
    device: 'desktop_tablet',
    icon: 'ArrowDown',
  },
  {
    key: 'mobile_sticky_footer',
    name: 'Mobile Sticky Footer',
    location: 'Mobile Viewport Bottom (Fixed Anchor)',
    description: 'Dismissible bottom anchor banner shown exclusively on mobile viewports.',
    typicalDimensions: '320×50 Mobile Footer',
    device: 'mobile_only',
    icon: 'Smartphone',
  },
];

export const AD_FORMAT_OPTIONS = [
  {
    key: 'responsive',
    name: 'Responsive Fluid (Auto Sizing)',
    dimensions: 'Dynamic / Fluid',
    description: 'Automatically adapts dimensions based on available viewport width.',
    isFixed: false,
    width: undefined,
    height: undefined,
  },
  {
    key: 'fixed_728x90',
    name: 'Leaderboard (728×90)',
    dimensions: '728 × 90 px',
    description: 'Standard desktop IAB display banner for headers and section breaks.',
    isFixed: true,
    width: 728,
    height: 90,
  },
  {
    key: 'fixed_970x250',
    name: 'Billboard / Super Leaderboard (970×250)',
    dimensions: '970 × 250 px',
    description: 'Premium high-impact large canvas for top-of-page brand campaigns.',
    isFixed: true,
    width: 970,
    height: 250,
  },
  {
    key: 'fixed_970x90',
    name: 'Large Leaderboard (970×90)',
    dimensions: '970 × 90 px',
    description: 'Extended width banner ideal for widescreen desktop containers.',
    isFixed: true,
    width: 970,
    height: 90,
  },
  {
    key: 'fixed_300x250',
    name: 'Medium Rectangle / MPU (300×250)',
    dimensions: '300 × 250 px',
    description: 'Universal high-performing ad unit for sidebars, grids, and mobile articles.',
    isFixed: true,
    width: 300,
    height: 250,
  },
  {
    key: 'fixed_300x600',
    name: 'Half-Page / Large Skyscraper (300×600)',
    dimensions: '300 × 600 px',
    description: 'High viewability vertical unit ideal for sticky sidebar rails.',
    isFixed: true,
    width: 300,
    height: 600,
  },
  {
    key: 'fixed_160x600',
    name: 'Wide Skyscraper (160×600)',
    dimensions: '160 × 600 px',
    description: 'Classic vertical banner for narrow sidebars and gutter rails.',
    isFixed: true,
    width: 160,
    height: 600,
  },
  {
    key: 'fixed_320x50',
    name: 'Mobile Banner / Anchor (320×50)',
    dimensions: '320 × 50 px',
    description: 'Standard smartphone anchor banner for sticky viewport footers.',
    isFixed: true,
    width: 320,
    height: 50,
  },
  {
    key: 'fixed_320x100',
    name: 'Large Mobile Banner (320×100)',
    dimensions: '320 × 100 px',
    description: 'Double-height mobile banner offering 2x advertiser canvas on phones.',
    isFixed: true,
    width: 320,
    height: 100,
  },
  {
    key: 'multiplex',
    name: 'Multiplex / Recommendation Grid',
    dimensions: 'Native Grid (Fluid)',
    description: 'Multi-tile content recommendation widget matching editorial look.',
    isFixed: false,
    width: undefined,
    height: undefined,
  },
  {
    key: 'fluid_native',
    name: 'In-Feed Native Editorial Card',
    dimensions: 'Card / Fluid',
    description: 'Seamless native ad unit matching article cards in feeds and archives.',
    isFixed: false,
    width: undefined,
    height: undefined,
  },
];

export function parseAdCodeSnippet(raw: string): ParsedAdCodeResult {
  const code = (raw || '').trim();

  const defaultResult: ParsedAdCodeResult = {
    detected: false,
    provider: 'custom_script',
    providerLabel: 'Custom Script',
    slotId: '',
    format: 'responsive',
    formatLabel: 'Responsive Fluid',
    placement: 'in_article',
    placementLabel: 'In-Article Paragraph #2 (Primary)',
    deviceTargeting: 'all',
    suggestedName: '',
    isResponsive: true,
    confidence: 'low',
    detectedAttributes: [],
    extractedCode: code,
  };

  if (!code) return defaultResult;

  const detectedAttrs: Array<{ key: string; value: string }> = [];

  // Extract HTML comment name if present (e.g. <!-- Top Header Leaderboard -->)
  const commentMatch = code.match(/<!--\s*([a-zA-Z0-9_\-–—,\. ]{3,60})\s*-->/);
  const commentTitle = commentMatch ? commentMatch[1].trim() : '';
  if (commentTitle) {
    detectedAttrs.push({ key: 'HTML Comment', value: commentTitle });
  }

  // Check 1: Google AdSense Snippet
  const isAdSense =
    code.includes('adsbygoogle') ||
    code.includes('pagead2.googlesyndication.com') ||
    /data-ad-client/i.test(code) ||
    /data-ad-slot/i.test(code);

  if (isAdSense) {
    // Extract Slot ID
    let slotId = '';
    const slotMatch = code.match(/data-ad-slot=["'](\d+)["']/i) || code.match(/slot=["'](\d+)["']/i);
    if (slotMatch) {
      slotId = slotMatch[1];
      detectedAttrs.push({ key: 'Ad Slot ID', value: slotId });
    }

    // Extract Publisher ID
    let publisherId = '';
    const pubMatch =
      code.match(/data-ad-client=["'](ca-pub-\d+)["']/i) ||
      code.match(/client=(ca-pub-\d+)/i) ||
      code.match(/["'](ca-pub-\d+)["']/i);
    if (pubMatch) {
      publisherId = pubMatch[1];
      detectedAttrs.push({ key: 'Publisher ID', value: publisherId });
    }

    // Extract dimensions from style (e.g. width: 728px; height: 90px) or width/height attributes
    const widthMatch = code.match(/width:\s*(\d+)px/i) || code.match(/width=["'](\d+)["']/i);
    const heightMatch = code.match(/height:\s*(\d+)px/i) || code.match(/height=["'](\d+)["']/i);
    const width = widthMatch ? parseInt(widthMatch[1], 10) : 0;
    const height = heightMatch ? parseInt(heightMatch[1], 10) : 0;

    let format = 'responsive';
    let formatLabel = 'Responsive Fluid (Auto Sizing)';
    let placement = 'in_article';
    let placementLabel = 'In-Article Paragraph #2 (Primary)';
    let deviceTargeting: 'all' | 'desktop_only' | 'mobile_only' | 'tablet_only' = 'all';
    let dimensions = 'Fluid Auto';
    let isResponsive = true;
    let suggestedName = '';

    if (width === 728 && height === 90) {
      format = 'fixed_728x90';
      formatLabel = 'Leaderboard (728×90)';
      placement = 'header_leaderboard';
      placementLabel = 'Top Header Leaderboard';
      deviceTargeting = 'desktop_only';
      dimensions = '728 × 90 px';
      isResponsive = false;
      suggestedName = commentTitle || `Top Header Leaderboard (728×90)${slotId ? ` - Slot ${slotId}` : ''}`;
    } else if (width === 970 && height === 250) {
      format = 'fixed_970x250';
      formatLabel = 'Billboard / Super Leaderboard (970×250)';
      placement = 'header_leaderboard';
      placementLabel = 'Top Header Leaderboard';
      deviceTargeting = 'desktop_only';
      dimensions = '970 × 250 px';
      isResponsive = false;
      suggestedName = commentTitle || `Top Billboard (970×250)${slotId ? ` - Slot ${slotId}` : ''}`;
    } else if (width === 970 && height === 90) {
      format = 'fixed_970x90';
      formatLabel = 'Large Leaderboard (970×90)';
      placement = 'footer_banner';
      placementLabel = 'Global Above-Footer Banner';
      deviceTargeting = 'desktop_only';
      dimensions = '970 × 90 px';
      isResponsive = false;
      suggestedName = commentTitle || `Above-Footer Leaderboard (970×90)${slotId ? ` - Slot ${slotId}` : ''}`;
    } else if (width === 300 && height === 250) {
      format = 'fixed_300x250';
      formatLabel = 'Medium Rectangle / MPU (300×250)';
      placement = 'sidebar_rectangle';
      placementLabel = 'Sidebar Top Rectangle (300×250)';
      deviceTargeting = 'all';
      dimensions = '300 × 250 px';
      isResponsive = false;
      suggestedName = commentTitle || `Sidebar Medium Rectangle (300×250)${slotId ? ` - Slot ${slotId}` : ''}`;
    } else if (width === 300 && height === 600) {
      format = 'fixed_300x600';
      formatLabel = 'Half-Page / Large Skyscraper (300×600)';
      placement = 'sidebar_sticky';
      placementLabel = 'Sidebar Sticky Half-Page (300×600)';
      deviceTargeting = 'desktop_only';
      dimensions = '300 × 600 px';
      isResponsive = false;
      suggestedName = commentTitle || `Sidebar Sticky Half-Page (300×600)${slotId ? ` - Slot ${slotId}` : ''}`;
    } else if (width === 160 && height === 600) {
      format = 'fixed_160x600';
      formatLabel = 'Wide Skyscraper (160×600)';
      placement = 'sidebar_sticky';
      placementLabel = 'Sidebar Sticky Half-Page (300×600)';
      deviceTargeting = 'desktop_only';
      dimensions = '160 × 600 px';
      isResponsive = false;
      suggestedName = commentTitle || `Sidebar Skyscraper (160×600)${slotId ? ` - Slot ${slotId}` : ''}`;
    } else if (width === 320 && (height === 50 || height === 100)) {
      format = height === 100 ? 'fixed_320x100' : 'fixed_320x50';
      formatLabel = height === 100 ? 'Large Mobile Banner (320×100)' : 'Mobile Banner / Anchor (320×50)';
      placement = 'mobile_sticky_footer';
      placementLabel = 'Mobile Sticky Footer Anchor';
      deviceTargeting = 'mobile_only';
      dimensions = `${width} × ${height} px`;
      isResponsive = false;
      suggestedName = commentTitle || `Mobile Sticky Bottom Anchor (${width}×${height})${slotId ? ` - Slot ${slotId}` : ''}`;
    } else if (/autorelaxed/i.test(code) || /multiplex/i.test(code)) {
      format = 'multiplex';
      formatLabel = 'Multiplex / Recommendation Grid';
      placement = 'article_bottom';
      placementLabel = 'Article Footer (Before Comments)';
      dimensions = 'Native Grid';
      isResponsive = true;
      suggestedName = commentTitle || `Article End Multiplex Grid${slotId ? ` - Slot ${slotId}` : ''}`;
    } else if (/in-article/i.test(code) || /data-ad-layout=["']in-article["']/i.test(code)) {
      format = 'responsive';
      formatLabel = 'Responsive Fluid (In-Article)';
      placement = 'in_article';
      placementLabel = 'In-Article Paragraph #2 (Primary)';
      dimensions = 'In-Article Fluid';
      isResponsive = true;
      suggestedName = commentTitle || `In-Article Native Unit${slotId ? ` - Slot ${slotId}` : ''}`;
    } else {
      format = 'responsive';
      formatLabel = 'Responsive Fluid (Auto Sizing)';
      placement = 'in_article';
      placementLabel = 'In-Article Paragraph #2 (Primary)';
      dimensions = 'Responsive Fluid';
      isResponsive = true;
      suggestedName = commentTitle || `Google AdSense Responsive Unit${slotId ? ` - Slot ${slotId}` : ''}`;
    }

    if (dimensions !== 'Fluid Auto') {
      detectedAttrs.push({ key: 'Dimensions', value: dimensions });
    }

    return {
      detected: true,
      provider: 'adsense',
      providerLabel: 'Google AdSense',
      slotId: slotId || `slot_${Date.now()}`,
      publisherId,
      format,
      formatLabel,
      placement,
      placementLabel,
      deviceTargeting,
      suggestedName,
      dimensions,
      isResponsive,
      confidence: slotId ? 'high' : 'medium',
      detectedAttributes: detectedAttrs,
      extractedCode: code,
    };
  }

  // Check 2: Google Ad Manager (GAM / GPT)
  const isGAM = /googletag|gpt-ad|div-gpt-ad/i.test(code);
  if (isGAM) {
    const gamSlotMatch = code.match(/div-gpt-ad-([a-zA-Z0-9_\-]+)/i) || code.match(/defineSlot\(['"]([^'"]+)['"]/i);
    const gamSlot = gamSlotMatch ? gamSlotMatch[1] : `gam_${Date.now()}`;
    detectedAttrs.push({ key: 'GAM Slot ID', value: gamSlot });

    return {
      detected: true,
      provider: 'gam',
      providerLabel: 'Google Ad Manager (GAM)',
      slotId: gamSlot,
      format: 'responsive',
      formatLabel: 'Responsive Fluid',
      placement: 'header_leaderboard',
      placementLabel: 'Top Header Leaderboard',
      deviceTargeting: 'all',
      suggestedName: commentTitle || `GAM Ad Unit (${gamSlot})`,
      isResponsive: true,
      confidence: 'high',
      detectedAttributes: detectedAttrs,
      extractedCode: code,
    };
  }

  // Check 3: Direct Sponsor Banner (anchor + image tag)
  const hasAnchor = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>/i.exec(code);
  const hasImg = /<img\s+[^>]*src=["']([^"']+)["'][^>]*>/i.exec(code);

  if (hasAnchor && hasImg) {
    const targetUrl = hasAnchor[1];
    const imageUrl = hasImg[1];
    detectedAttrs.push({ key: 'Target URL', value: targetUrl });
    detectedAttrs.push({ key: 'Banner Creative', value: imageUrl });

    // Look for alt text
    const altMatch = code.match(/alt=["']([^"']+)["']/i);
    const altText = altMatch ? altMatch[1] : '';

    return {
      detected: true,
      provider: 'direct_sponsor',
      providerLabel: 'Direct Brand Sponsor',
      slotId: `sponsor_${Date.now().toString().slice(-6)}`,
      format: 'responsive',
      formatLabel: 'Direct Sponsor Banner',
      placement: 'header_leaderboard',
      placementLabel: 'Top Header Leaderboard',
      deviceTargeting: 'all',
      suggestedName: commentTitle || altText || 'Direct Brand Sponsor Banner',
      targetUrl,
      imageUrl,
      isResponsive: true,
      confidence: 'high',
      detectedAttributes: detectedAttrs,
      extractedCode: code,
    };
  }

  // Check 4: General Script or HTML embed
  return {
    detected: code.length > 10,
    provider: 'custom_script',
    providerLabel: 'Custom HTML / Script',
    slotId: `custom_${Date.now().toString().slice(-6)}`,
    format: 'responsive',
    formatLabel: 'Custom HTML Embed',
    placement: 'custom',
    placementLabel: 'Custom Container / Shortcode',
    deviceTargeting: 'all',
    suggestedName: commentTitle || 'Custom Embedded Ad Unit',
    isResponsive: true,
    confidence: 'low',
    detectedAttributes: detectedAttrs,
    extractedCode: code,
  };
}
