import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Source_Sans_3 } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { BelowNavLeaderboard } from '@/components/monetization/BelowNavLeaderboard';
import { AdUnit } from '@/components/monetization/AdUnit';
import { MobileStickyFooterAd } from '@/components/monetization/MobileStickyFooterAd';
import { StickyFooterBottomAd } from '@/components/monetization/StickyFooterBottomAd';
import { GoogleTagManagerTracker } from '@/components/tracking/GoogleTagManager';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { ADSENSE_CONFIG } from '@/lib/monetization';
import { getMockSiteState } from '@/lib/settings-store';
import { fetchLiveAdsConfig } from '@/lib/ads-service';
import { fetchLiveGtmConfig, isValidGtmId } from '@/lib/gtm';

const sourceSans3 = Source_Sans_3({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.mediabirdmag.com'),
  title: {
    default: 'Media Bird Magazine — Telling It Slow, Saying It Right!',
    template: '%s | Media Bird Magazine',
  },
  description:
    'An independent editorial digital publication committed to slow journalism, cultural inquiry, arts, and intellectual depth across Culture, Leisure, Newscast, Odyssey, and Rendezvous.',
  keywords: [
    'Media Bird Magazine',
    'slow journalism',
    'culture magazine',
    'independent journalism',
    'arts and literature',
    'leisure',
    'newscast',
    'odyssey',
    'rendezvous',
  ],
  authors: [{ name: 'Team Mediabird Magazine', url: 'https://www.mediabirdmag.com' }],
  creator: 'Media Bird Magazine',
  publisher: 'Media Bird Magazine',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://www.mediabirdmag.com',
    siteName: 'Media Bird Magazine',
    title: 'Media Bird Magazine — Telling It Slow, Saying It Right!',
    description:
      'An independent editorial digital publication committed to slow journalism, cultural inquiry, arts, and intellectual depth.',
    images: [
      {
        url: 'https://www.mediabirdmag.com/wp-content/uploads/2024/04/cropped-500x500-NEW-LOGO-1-192x192.png',
        width: 192,
        height: 192,
        alt: 'Media Bird Magazine Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Media Bird Magazine — Telling It Slow, Saying It Right!',
    description:
      'Telling It Slow, Saying It Right! Independent long-form journalism, cultural commentary, and investigative inquiry.',
    creator: '@mediabirdmag',
    site: '@mediabirdmag',
    images: ['https://www.mediabirdmag.com/wp-content/uploads/2024/04/cropped-500x500-NEW-LOGO-1-192x192.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: 'https://www.mediabirdmag.com/wp-content/uploads/2024/04/cropped-500x500-NEW-LOGO-1-32x32.png', sizes: '32x32' },
      { url: 'https://www.mediabirdmag.com/wp-content/uploads/2024/04/cropped-500x500-NEW-LOGO-1-192x192.png', sizes: '192x192' },
    ],
    apple: [
      { url: 'https://www.mediabirdmag.com/wp-content/uploads/2024/04/cropped-500x500-NEW-LOGO-1-180x180.png' },
    ],
  },
  other: {
    'google-adsense-platform-account': ADSENSE_CONFIG.hostId,
    'google-adsense-platform-domain': 'sitekit.withgoogle.com',
    'facebook-domain-verification': 'oeeogphygbasb6bsxhri29580ycm57',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteState = getMockSiteState();
  const [adsBundle, gtmConfig] = await Promise.all([
    fetchLiveAdsConfig().catch(() => null),
    fetchLiveGtmConfig(),
  ]);
  const publisherId = adsBundle?.settings?.publisherId || ADSENSE_CONFIG.publisherId;
  const gtmActive = gtmConfig.gtmEnabled && isValidGtmId(gtmConfig.gtmContainerId);
  const gtmHost = (gtmConfig.serverSideUrl || 'https://www.googletagmanager.com').replace(/\/+$/, '');
  const gtmDl = gtmConfig.dataLayerName || 'dataLayer';
  const gtmDlParam = gtmDl !== 'dataLayer' ? `&l=${encodeURIComponent(gtmDl)}` : '';
  const gtmAuthParam =
    gtmConfig.gtmAuth && gtmConfig.gtmPreview
      ? `&gtm_auth=${encodeURIComponent(gtmConfig.gtmAuth)}&gtm_preview=${encodeURIComponent(gtmConfig.gtmPreview)}&gtm_cookies_win=x`
      : '';
  const shouldLoadDirectGtag =
    (!gtmActive || gtmConfig.keepDirectGtagFallback) &&
    Boolean(gtmConfig.ga4MeasurementId || gtmConfig.googleAdsId);
  const primaryGtagId = gtmConfig.ga4MeasurementId || gtmConfig.googleAdsId;
  const logoUrl = siteState.branding?.logoUrl || (siteState.settings?.site_logo as string) || '';
  const footerLogoUrl =
    siteState.branding?.footerLogoUrl ||
    (siteState.settings?.site_footer_logo as string) ||
    logoUrl;
  const aiFashionEnabled = Boolean(siteState.settings?.ai_fashion_enabled);

  const jsonLdOrg = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['NewsMediaOrganization', 'Organization'],
        '@id': 'https://www.mediabirdmag.com/#organization',
        name: 'Media Bird Magazine',
        url: 'https://www.mediabirdmag.com',
        logo: {
          '@type': 'ImageObject',
          url: 'https://www.mediabirdmag.com/wp-content/uploads/2022/09/logo.png',
        },
        sameAs: [
          'https://www.facebook.com/mediabirdmag',
          'https://x.com/mediabirdmag',
          'https://www.instagram.com/mediabirdmag',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': 'https://www.mediabirdmag.com/#website',
        url: 'https://www.mediabirdmag.com',
        name: 'Media Bird Magazine',
        publisher: { '@id': 'https://www.mediabirdmag.com/#organization' },
        inLanguage: 'en-US',
        potentialAction: {
          '@type': 'SearchAction',
          target: 'https://www.mediabirdmag.com/search?q={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <html lang="en-US" suppressHydrationWarning className={`${sourceSans3.variable} ${sourceSans3.className}`}>
      <head>
        {/* Anti-FOUC Theme Script */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = localStorage.getItem('theme');
                  if (stored === 'dark') {
                    document.documentElement.classList.add('dark');
                    document.documentElement.setAttribute('data-theme', 'dark');
                    document.documentElement.style.colorScheme = 'dark';
                  } else {
                    document.documentElement.classList.remove('dark');
                    document.documentElement.setAttribute('data-theme', 'light');
                    document.documentElement.style.colorScheme = 'light';
                  }
                } catch (e) {}
              })();
            `,
          }}
        />

        {/* Google Fonts direct link for Source Sans 3 fallback insurance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Source+Sans+3:ital,wght@0,300..900;1,300..900&display=swap"
        />

        {/* JSON-LD Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrg) }}
        />

        {/* Google Consent Mode v2 + Global DataLayer Initialization */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window['${gtmDl}'] = window['${gtmDl}'] || [];
              function gtag(){window['${gtmDl}'].push(arguments);}
              ${
                gtmConfig.consentModeV2.enabled
                  ? `gtag('consent', 'default', {
                'analytics_storage': '${gtmConfig.consentModeV2.defaultAnalyticsStorage}',
                'ad_storage': '${gtmConfig.consentModeV2.defaultAdStorage}',
                'ad_user_data': '${gtmConfig.consentModeV2.defaultAdUserData}',
                'ad_personalization': '${gtmConfig.consentModeV2.defaultAdPersonalization}',
                'wait_for_update': ${gtmConfig.consentModeV2.waitForUpdateMs}
              });`
                  : ''
              }
              ${
                gtmConfig.customDataLayerVars.length > 0
                  ? `window['${gtmDl}'].push(${JSON.stringify(
                      Object.fromEntries(gtmConfig.customDataLayerVars.map((v) => [v.key, v.value]))
                    )});`
                  : ''
              }
            `,
          }}
        />

        {/* Google Tag Manager (Head) */}
        {gtmActive && (
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'${gtmHost}/gtm.js?id='+i+dl+'${gtmAuthParam}';f.parentNode.insertBefore(j,f);
})(window,document,'script','${gtmDl}','${gtmConfig.gtmContainerId}');`,
            }}
          />
        )}

        {/* Direct Google Analytics 4 / Google Ads (active when GTM is unconfigured or fallback enabled) */}
        {shouldLoadDirectGtag && primaryGtagId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${primaryGtagId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window['${gtmDl}'] = window['${gtmDl}'] || [];
                function gtag(){window['${gtmDl}'].push(arguments);}
                gtag('js', new Date());
                ${gtmConfig.ga4MeasurementId ? `gtag('config', '${gtmConfig.ga4MeasurementId}');` : ''}
                ${gtmConfig.googleAdsId ? `gtag('config', '${gtmConfig.googleAdsId}');` : ''}
              `}
            </Script>
          </>
        )}

        {/* Google AdSense Head Script (native tag avoids Next.js data-nscript warning) */}
        {publisherId && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisherId}`}
            crossOrigin="anonymous"
          />
        )}

        {/* Google Funding Choices / Consent Framework */}
        <Script
          async
          src={ADSENSE_CONFIG.fundingChoicesUrl}
          strategy="afterInteractive"
        />
      </head>
      <body className="min-h-screen flex flex-col font-sans bg-white dark:bg-[#070b14] text-stone-900 dark:text-slate-100 antialiased selection:bg-editorial-crimson selection:text-white transition-colors duration-200">
        {gtmActive && (
          <noscript>
            <iframe
              src={`${gtmHost}/ns.html?id=${gtmConfig.gtmContainerId}${gtmDlParam}${gtmAuthParam}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        )}
        <Suspense fallback={null}>
          <GoogleTagManagerTracker config={gtmConfig} />
        </Suspense>
        <ThemeProvider>
          <Header initialLogoUrl={logoUrl} initialAiFashionEnabled={aiFashionEnabled} />
          <BelowNavLeaderboard />
          <main className="flex-1">{children}</main>
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <AdUnit
              placementKey="footer_banner"
              slotId={ADSENSE_CONFIG.slots.footerAbove}
              className="my-6"
              minHeight="90px"
              label="Advertisement"
            />
          </div>
          <Footer initialLogoUrl={logoUrl} initialFooterLogoUrl={footerLogoUrl} initialAiFashionEnabled={aiFashionEnabled} />
          <StickyFooterBottomAd />
          <MobileStickyFooterAd />
        </ThemeProvider>
      </body>
    </html>
  );
}
