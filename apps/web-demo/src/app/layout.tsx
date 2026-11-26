import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { ThemeProvider, themeInitScript } from '@/components/theme-provider';
import { cmsClient, DEEVARS_FIRM_INFO } from '@/lib/cms-client';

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
    { title: 'Insights', url: '/articles' },
    { title: 'Contact', url: '/contact' },
  ];

  try {
    const navRes = await cmsClient.getNavigation('main-navigation');
    if (navRes?.data?.items && navRes.data.items.length > 0) {
      navItems = navRes.data.items.map((item: any) => ({
        title: item.label || item.title,
        url: item.url,
      }));
    }
  } catch {
    // Graceful fallback to default navItems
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
      <body className="min-h-screen bg-[#F8F9FE] dark:bg-[#040e23] text-[#1e1045] dark:text-slate-100 flex flex-col font-sans antialiased selection:bg-[#3f37c9]/20 selection:text-[#3a0ca3] transition-colors duration-300">
        <ThemeProvider>
          <Header navItems={navItems} />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
