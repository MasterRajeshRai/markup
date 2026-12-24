import React from 'react';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  url?: string;
}

export function Breadcrumbs({
  items,
  tone = 'dark',
}: {
  items: BreadcrumbItem[];
  tone?: 'dark' | 'light';
}) {
  const schemaItems = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: 'https://deevars.com',
    },
    ...items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 2,
      name: item.label,
      item: item.url ? `https://deevars.com${item.url}` : undefined,
    })),
  ];

  const light = tone === 'light';

  return (
    <>
      {/* Schema.org BreadcrumbList */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: schemaItems,
          }),
        }}
      />

      <nav aria-label="Breadcrumb" className={`py-4 text-xs ${light ? 'text-gray-500 dark:text-slate-400' : 'text-slate-400'}`}>
        <ol className="flex items-center flex-wrap gap-1.5">
          <li className="flex items-center">
            <Link
              href="/"
              className={`flex items-center gap-1 transition-colors ${light ? 'hover:text-[#00296b] dark:hover:text-white' : 'hover:text-white'}`}
            >
              <Home className="h-3.5 w-3.5" />
              <span className="sr-only">Home</span>
            </Link>
          </li>

          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            return (
              <li key={idx} className="flex items-center gap-1.5">
                <ChevronRight className={`h-3 w-3 shrink-0 ${light ? 'text-gray-300 dark:text-slate-600' : 'text-slate-600'}`} />
                {item.url && !isLast ? (
                  <Link
                    href={item.url}
                    className={`transition-colors ${light ? 'hover:text-[#00296b] dark:hover:text-white' : 'hover:text-white'}`}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    className={`font-semibold line-clamp-1 ${light ? 'text-[#00296b] dark:text-white' : 'text-slate-200'}`}
                    aria-current="page"
                  >
                    {item.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
