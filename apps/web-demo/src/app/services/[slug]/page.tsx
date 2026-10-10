import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldCheck,
  CheckCircle2,
  Calendar,
  ArrowRight,
  Phone,
  Mail,
  Users2,
  Clock,
  HelpCircle,
  FileText,
} from 'lucide-react';
import { cmsClient, DEEVARS_FIRM_INFO } from '@/lib/cms-client';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { FaqAccordion } from '@/components/faq-accordion';

export const dynamic = 'force-dynamic';

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await cmsClient.getService(slug);
  if (!service) {
    return { title: 'Practice Area Not Found' };
  }

  return {
    title: `${service.title} | Deevars Chartered Accountants`,
    description: service.shortDescription,
    keywords: service.seo?.keywords || [service.title, 'CA firm Delhi', 'Deevars'],
    openGraph: {
      title: `${service.title} | Deevars Chartered Accountants`,
      description: service.shortDescription,
      url: `https://deevars.com/services/${service.slug}`,
      type: 'article',
    },
  };
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = await cmsClient.getService(slug);

  if (!service) {
    notFound();
  }

  const allServices = await cmsClient.getServices();
  const relatedServices = allServices.filter((s) => s.slug !== service.slug).slice(0, 3);

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    serviceType: service.category,
    provider: {
      '@type': 'AccountingService',
      name: 'Deevars & Co., Chartered Accountants',
      url: 'https://deevars.com',
      telephone: DEEVARS_FIRM_INFO.phonePrimary,
      address: {
        '@type': 'PostalAddress',
        streetAddress: '74, Street No.54, H-2, Block E-3, Badarpur',
        addressLocality: 'New Delhi',
        postalCode: '110044',
        addressCountry: 'IN',
      },
    },
    description: service.shortDescription,
    areaServed: 'IN',
  };

  return (
    <div className="py-10 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />

      <Breadcrumbs
        items={[
          { label: 'Practice Areas', url: '/services' },
          { label: service.title },
        ]}
      />

      {/* Hero Header */}
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-[#1c2541] via-[#0b132b] to-[#060a17] border border-amber-500/30 space-y-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold tracking-wide uppercase px-3 py-1 rounded-full bg-amber-400/10 text-amber-300 border border-amber-400/30">
            {service.category}
          </span>
          <span className="text-xs font-mono text-slate-400">
            ICAI Compliant Advisory Scope
          </span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight max-w-4xl">
          {service.title}
        </h1>

        <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-3xl">
          {service.fullDescription}
        </p>

        <div className="pt-2 flex flex-wrap items-center gap-4">
          <Link
            href={`/contact?service=${encodeURIComponent(service.title)}`}
            className="px-6 py-3.5 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 transition-all shadow-xl shadow-amber-500/20 flex items-center gap-2"
          >
            <span>Book Practice Consultation</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`}
            className="px-5 py-3.5 rounded-xl text-sm font-semibold border border-slate-700 hover:border-slate-500 text-slate-200 transition-colors flex items-center gap-2"
          >
            <Phone className="h-4 w-4 text-amber-400" />
            <span>Call {DEEVARS_FIRM_INFO.phonePrimary}</span>
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Main Content Body (Left 2 cols) */}
        <div className="lg:col-span-2 space-y-12">
          {/* Section 1: Who Needs This Service */}
          <section className="deevars-card p-8 rounded-2xl space-y-5">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="h-9 w-9 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400">
                <Users2 className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-white">Who Requires This Service</h2>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-300">
              {service.targetAudience.map((aud, idx) => (
                <li
                  key={idx}
                  className="p-3.5 rounded-xl border border-slate-800/80 bg-slate-900/60 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <span className="leading-snug">{aud}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Section 2: Scope of Assistance & Key Deliverables */}
          <section className="deevars-card p-8 rounded-2xl space-y-5">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="h-9 w-9 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400">
                <FileText className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-white">Scope of Assistance & Deliverables</h2>
            </div>
            <div className="grid grid-cols-1 gap-3 text-sm text-slate-300">
              {service.keyDeliverables.map((del, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-slate-800 bg-[#0b132b]/60 flex items-start gap-3"
                >
                  <span className="text-amber-400 font-mono font-bold text-xs pt-0.5">
                    0{idx + 1}.
                  </span>
                  <span className="leading-relaxed">{del}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Section 3: Statutory Process & Client Workflow */}
          <section className="deevars-card p-8 rounded-2xl space-y-5">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="h-9 w-9 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400">
                <Clock className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-white">Step-by-Step Engagement Workflow</h2>
            </div>
            <div className="space-y-4">
              {service.processSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl border border-slate-800 bg-slate-900/50 flex flex-col sm:flex-row sm:items-start gap-4"
                >
                  <div className="h-8 w-8 rounded-lg bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-400 font-mono font-bold text-xs shrink-0">
                    {idx + 1}
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-sm text-white">{step.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 4: Relevant Compliance Considerations */}
          {service.complianceNotes && service.complianceNotes.length > 0 && (
            <section className="p-8 rounded-2xl border border-amber-500/30 bg-amber-950/10 space-y-4">
              <div className="flex items-center gap-3 text-amber-400">
                <Calendar className="h-5 w-5" />
                <h2 className="text-lg font-bold text-white">
                  Statutory Deadlines & Compliance Considerations
                </h2>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                {service.complianceNotes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-amber-400 font-bold">•</span>
                    <span className="leading-relaxed">{note}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Section 5: Practice FAQs */}
          {service.faqs && service.faqs.length > 0 && (
            <section className="space-y-5">
              <div className="flex items-center gap-3">
                <HelpCircle className="h-5 w-5 text-amber-400" />
                <h2 className="text-2xl font-bold text-white">Frequently Asked Questions</h2>
              </div>
              <FaqAccordion items={service.faqs} includeSchema={true} />
            </section>
          )}
        </div>

        {/* Sidebar (Right 1 col) */}
        <aside className="space-y-8">
          {/* Quick Consultation Booking Card */}
          <div className="deevars-card p-6 rounded-2xl border border-amber-500/30 bg-[#0b132b] space-y-5">
            <h3 className="text-lg font-bold text-white">Enquire About This Practice</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Connect directly with our partner to assess your specific documentation, pending filings, or structuring questions.
            </p>

            <div className="space-y-3 pt-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-amber-400" />
                <a href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`} className="hover:text-amber-400 font-mono">
                  {DEEVARS_FIRM_INFO.phonePrimary}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-amber-400" />
                <a href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`} className="hover:text-amber-400">
                  {DEEVARS_FIRM_INFO.emailPrimary}
                </a>
              </div>
            </div>

            <Link
              href={`/contact?service=${encodeURIComponent(service.title)}`}
              className="w-full text-center py-3 rounded-xl font-bold text-xs text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 transition-all shadow-lg shadow-amber-500/20 block"
            >
              Book Consultation Now
            </Link>
          </div>

          {/* Related Practice Areas */}
          <div className="deevars-card p-6 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
              Related Practice Areas
            </h3>
            <div className="space-y-3">
              {relatedServices.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/services/${rel.slug}`}
                  className="p-3 rounded-xl border border-slate-800/80 bg-slate-900/50 hover:bg-[#1c2541] hover:border-amber-500/30 transition-all flex flex-col gap-1 group block"
                >
                  <span className="text-xs font-semibold text-slate-200 group-hover:text-amber-300 transition-colors">
                    {rel.title}
                  </span>
                  <span className="text-[11px] text-slate-400 line-clamp-1">
                    {rel.shortDescription}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
