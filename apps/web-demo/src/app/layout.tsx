import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { ThemeProvider, themeInitScript } from '@/components/theme-provider';
import { cmsClient, DEEVARS_FIRM_INFO, resolveCmsMediaUrl } from '@/lib/cms-client';

export const metadata: Metadata = {
  metadataBase: new URL('https://deevars.com'),
  title: {
    default: 'Deevars | Chartered Accountants — Premium Tax, Audit & Advisory Services in Delhi',
    template: '%s | Deevars Chartered Accountants',
  },
  description:
    'Deevars is an established Chartered Accountancy firm in New Delhi providing income tax advisory, GST compliance, statutory audit under Companies Act 2013, company incorporation, and corporate governance.',
  keywords: [
    'Deevars',
    'Chartered Accountants Delhi',
    'CA Firm Badarpur',
    'income tax filing',
    'GST compliance',
    'statutory audit',
    'company incorporation',
    'Deepesh Varshney CA',
    'tax consultant Delhi',
    'TDS return filing',
    'virtual CFO',
  ],
  authors: [{ name: 'Deepesh Varshney, FCA', url: 'https://deevars.com' }],
  creator: 'Deevars & Co., Chartered Accountants',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://deevars.com',
    siteName: 'Deevars Chartered Accountants',
    title: 'Deevars | Chartered Accountants — Premium Tax, Audit & Advisory in Delhi',
    description:
      'Trusted financial clarity, strategic direct tax planning, GST reconciliation, statutory audit, and corporate governance for modern businesses and individuals.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Deevars | Chartered Accountants',
    description:
      'Professional Chartered Accountancy firm in New Delhi offering direct tax, GST, audit, and corporate advisory services.',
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
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let navItems = [
    { title: 'Home', url: '/' },
    { title: 'Services', url: '/services' },
    { title: 'About Firm', url: '/about' },
    { title: 'Insights', url: '/insights' },
    { title: 'Contact', url: '/contact' },
  ];

  let logoUrl = '';
  let logoDarkUrl = '';
  let searchData: {
    services?: { slug: string; title: string; category: string; shortDescription: string; faqs?: { question: string; answer: string }[] }[];
    articles?: { slug: string; title: string; category: string; summary: string }[];
  } = {};

  try {
    const [navRes, settingsRes, servicesRes, articlesRes] = await Promise.all([
      cmsClient.getNavigation('main-navigation').catch(() => null),
      cmsClient.getSettings().catch(() => null),
      cmsClient.getServices().catch(() => []),
      cmsClient.getArticles().catch(() => []),
    ]);

    if (servicesRes?.length || articlesRes?.length) {
      searchData = {
        services: (servicesRes || []).map((s) => ({
          slug: s.slug,
          title: s.title,
          category: s.category,
          shortDescription: s.shortDescription,
          faqs: s.faqs,
        })),
        articles: (articlesRes || []).map((a) => ({
          slug: a.slug,
          title: a.title,
          category: a.category,
          summary: a.summary,
        })),
      };
    }

    if (navRes?.data?.items && navRes.data.items.length > 0) {
      navItems = navRes.data.items.map((item: any) => ({
        title: item.label || item.title,
        url: typeof item.url === 'string' && item.url.startsWith('/articles')
          ? item.url.replace(/^\/articles/, '/insights')
          : item.url,
      }));
    }

    if (settingsRes) {
      const rawLight =
        settingsRes.site?.branding?.logoUrl ||
        settingsRes.branding?.logoUrl ||
        settingsRes.settings?.site_logo ||
        '';
      const rawDark =
        settingsRes.site?.branding?.logoDarkUrl ||
        settingsRes.branding?.logoDarkUrl ||
        settingsRes.settings?.site_logo_dark ||
        '';
      logoUrl = resolveCmsMediaUrl(typeof rawLight === 'string' ? rawLight : '');
      logoDarkUrl = resolveCmsMediaUrl(typeof rawDark === 'string' ? rawDark : '');
    }
  } catch {
    // Graceful fallback to defaults
  }

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': ['AccountingService', 'ProfessionalService', 'Organization'],
    name: 'Deevars & Co., Chartered Accountants',
    alternateName: 'Deevars',
    url: 'https://deevars.com',
    telephone: DEEVARS_FIRM_INFO.phonePrimary,
    email: DEEVARS_FIRM_INFO.emailPrimary,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '74, Street No.54, H-2, Block E-3, Badarpur',
      addressLocality: 'New Delhi',
      postalCode: '110044',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: '28.5020',
      longitude: '77.3015',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '09:30',
        closes: '18:30',
      },
    ],
    founder: {
      '@type': 'Person',
      name: DEEVARS_FIRM_INFO.founder,
      jobTitle: 'Chartered Accountant & Principal Partner',
    },
    priceRange: '₹₹',
    areaServed: 'IN',
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body className="min-h-screen overflow-x-clip bg-[#F8F9FE] dark:bg-[#0d0e11] text-[#00296b] dark:text-slate-100 flex flex-col font-sans antialiased selection:bg-[#003f88]/20 selection:text-[#00296b] transition-colors duration-300">
        <ThemeProvider>
          <Header navItems={navItems} logoUrl={logoUrl} logoDarkUrl={logoDarkUrl} searchData={searchData} />
          <main className="flex-1">{children}</main>
          <Footer logoUrl={logoUrl} logoDarkUrl={logoDarkUrl} />
        </ThemeProvider>
      </body>
    </html>
  );
}
