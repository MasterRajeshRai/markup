import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  CheckCircle2, Calendar, ArrowRight, Phone, Mail, Users2,
  Clock, HelpCircle, FileText, ShieldCheck, MapPin, Info,
} from 'lucide-react';
import { cmsClient, DEEVARS_FIRM_INFO } from '@/lib/cms-client';
import { getServiceImage } from '@/lib/service-images';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { FaqAccordion } from '@/components/faq-accordion';
import { ServiceCard } from '@/components/service-card';

export const dynamic = 'force-dynamic';

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await cmsClient.getService(slug);
  if (!service) {
    return { title: 'Service Not Found' };
  }
  const image = getServiceImage(service.slug);
  const url = `https://deevars.com/services/${service.slug}`;

  return {
    title: service.seo?.title || `${service.title} | Deevars Chartered Accountants`,
    description: service.seo?.description || service.shortDescription,
    keywords: service.seo?.keywords || [service.title, 'CA firm Delhi', 'Deevars'],
    alternates: { canonical: url },
    openGraph: {
      title: `${service.title} | Deevars Chartered Accountants`,
      description: service.shortDescription,
      url,
      type: 'website',
      images: image ? [{ url: `https://deevars.com${image}`, width: 1200, height: 896 }] : undefined,
    },
  };
}

const NAV = [
  { id: 'overview', label: 'Overview' },
  { id: 'deliverables', label: 'What we do' },
  { id: 'process', label: 'How we work' },
  { id: 'deadlines', label: 'Key dates' },
  { id: 'faq', label: 'FAQ' },
];

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = await cmsClient.getService(slug);
  if (!service) notFound();

  const allServices = await cmsClient.getServices();
  const related = allServices.filter((s) => s.slug !== service.slug).slice(0, 3);
  const image = getServiceImage(service.slug);

  const enquiryHref = `/contact?service=${encodeURIComponent(service.title)}`;
  const tel = `tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`;

  const hasNotes = !!service.complianceNotes?.length;
  const hasFaqs = !!service.faqs?.length;
  const nav = NAV.filter((n) => (n.id === 'deadlines' ? hasNotes : n.id === 'faq' ? hasFaqs : true));

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    serviceType: service.category,
    provider: {
      '@type': 'AccountingService',
      name: DEEVARS_FIRM_INFO.fullName,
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
    <div className="bg-[#F8F9FE] text-[#1e1045] pb-20 md:pb-0">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />

      {/* ───────── HERO ───────── */}
      <section className="bg-white border-b border-purple-100 relative overflow-hidden">
        <div className="absolute inset-0 dot-grid opacity-30 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
          <Breadcrumbs tone="light" items={[{ label: 'Services', url: '/services' }, { label: service.title }]} />

          <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-12 items-center pt-4 pb-14 lg:pb-20">
            <div className="space-y-6">
              <span className="green-badge">{service.category}</span>
              <h1 className="heading-xl !text-[clamp(2rem,4.4vw,3.4rem)] font-display">{service.title}</h1>
              <p className="text-base sm:text-lg text-gray-700 leading-relaxed max-w-xl">{service.shortDescription}</p>

              <div className="flex flex-wrap gap-4 pt-1">
                <Link href={enquiryHref} className="btn-primary !px-7 !py-3.5 shadow-lg shadow-[#3a0ca3]/20">
                  Book a Consultation <ArrowRight className="h-4 w-4" />
                </Link>
                <a href={tel} className="btn-outline !px-7 !py-3.5">
                  <Phone className="h-4 w-4" /> Call {DEEVARS_FIRM_INFO.phonePrimary}
                </a>
              </div>

              <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs text-gray-600">
                <li className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-[#3f37c9]" /> Guided by the ICAI Code of Ethics</li>
                <li className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-[#3f37c9]" /> {DEEVARS_FIRM_INFO.workingHours}</li>
              </ul>
            </div>

            {/* Illustration + floating summary */}
            <div className="relative">
              <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-purple-50">
                {image ? (
                  <Image src={image} alt="" fill priority sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#EDE9FE] to-purple-100" />
                )}
              </div>
              {service.keyDeliverables?.length > 0 && (
                <div className="hidden sm:block absolute -bottom-6 -left-4 lg:-left-8 w-76 bg-white rounded-2xl shadow-xl border border-purple-100 p-5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#3a0ca3] mb-3">What we handle</p>
                  <ul className="space-y-2">
                    {service.keyDeliverables.slice(0, 3).map((d, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#3f37c9] shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ───────── ANCHOR NAV ───────── */}
      <nav aria-label="On this page" className="sticky top-[4.5rem] z-40 bg-white/95 backdrop-blur border-b border-purple-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          <ul className="flex items-center gap-1 overflow-x-auto py-2 -mx-1">
            {nav.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} className="px-3 py-2 rounded-lg text-xs font-bold text-gray-600 hover:text-[#3a0ca3] hover:bg-[#EDE9FE] whitespace-nowrap transition-colors">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <Link href={enquiryHref} className="hidden md:inline-flex items-center gap-1.5 text-xs font-bold text-white bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9] hover:from-[#31098e] hover:to-[#352ea8] px-4 py-2 rounded-lg whitespace-nowrap transition-all shadow-sm">
            Enquire <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </nav>

      {/* ───────── OVERVIEW ───────── */}
      <section id="overview" className="bg-white py-16 lg:py-20 px-4 sm:px-6 scroll-mt-32">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-start">
          <div className="space-y-5">
            <span className="section-label">Overview</span>
            <h2 className="heading-lg font-display">About this service</h2>
            <p className="text-gray-700 leading-relaxed text-base">{service.fullDescription}</p>
            <Link href={enquiryHref} className="inline-flex items-center gap-2 text-sm font-bold text-[#3a0ca3] hover:text-[#3f37c9] hover:gap-3 transition-all">
              Discuss your requirement <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="dv-card p-7 space-y-5 !transform-none border border-purple-100">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#EDE9FE] border border-purple-100 flex items-center justify-center text-[#3a0ca3]">
                <Users2 className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-lg font-display">Who this is for</h3>
            </div>
            <ul className="space-y-3">
              {service.targetAudience.map((a, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                  <CheckCircle2 className="h-4 w-4 text-[#3f37c9] shrink-0 mt-0.5" />
                  <span className="leading-snug">{a}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ───────── DELIVERABLES ───────── */}
      <section id="deliverables" className="bg-[#F8F9FE] py-16 lg:py-20 px-4 sm:px-6 scroll-mt-32">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="max-w-2xl">
            <span className="section-label">Scope of assistance</span>
            <h2 className="heading-lg mt-2 font-display">What we do for you</h2>
          </div>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {service.keyDeliverables.map((d, i) => (
              <li key={i} className="dv-card p-6 flex gap-4 !transform-none">
                <span className="h-9 w-9 rounded-xl bg-gradient-to-tr from-[#3a0ca3] to-[#3f37c9] text-white text-xs font-black flex items-center justify-center shrink-0 shadow-sm">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-sm text-gray-700 leading-relaxed">{d}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── MID CTA ───────── */}
      <section className="px-4 sm:px-6 py-12 bg-white">
        <div className="max-w-7xl mx-auto rounded-3xl bg-gradient-to-r from-[#3a0ca3] via-[#3f37c9] to-[#4361ee] text-white p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-[#3a0ca3]/20">
          <div className="space-y-1.5 text-center md:text-left">
            <h2 className="text-xl sm:text-2xl font-black font-display">Need help with {service.title.toLowerCase()}?</h2>
            <p className="text-sm text-purple-100 max-w-xl">Tell us about your situation and we will explain what is required and how we can help.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href={enquiryHref} className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#3a0ca3] font-bold text-sm hover:bg-purple-50 transition-colors shadow-md">
              Book a Consultation <ArrowRight className="h-4 w-4" />
            </Link>
            <a href={tel} className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border-2 border-white/60 text-white font-bold text-sm hover:bg-white/10 transition-colors">
              <Phone className="h-4 w-4 text-[#4cc9f0]" /> Call Now
            </a>
          </div>
        </div>
      </section>

      {/* ───────── PROCESS ───────── */}
      <section id="process" className="bg-white py-16 lg:py-20 px-4 sm:px-6 scroll-mt-32">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="max-w-2xl">
            <span className="section-label">Our process</span>
            <h2 className="heading-lg mt-2 font-display">How we work with you</h2>
          </div>
          <ol className={`grid gap-5 sm:grid-cols-2 ${service.processSteps.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
            {service.processSteps.map((s, i) => (
              <li key={i} className="relative dv-card p-6 !transform-none">
                <div className="flex items-center gap-3 mb-4">
                  <span className="h-10 w-10 rounded-full bg-gradient-to-tr from-[#3a0ca3] to-[#3f37c9] text-white font-black text-sm flex items-center justify-center shadow-md">{i + 1}</span>
                  {i < service.processSteps.length - 1 && <span className="hidden lg:block flex-1 h-px bg-gradient-to-r from-[#3f37c9]/40 to-transparent" aria-hidden="true" />}
                </div>
                <h3 className="font-bold text-base mb-1.5 font-display">{s.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{s.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── DEADLINES ───────── */}
      {hasNotes && (
        <section id="deadlines" className="bg-[#EDE9FE]/50 py-16 px-4 sm:px-6 scroll-mt-32 border-y border-purple-200">
          <div className="max-w-5xl mx-auto grid md:grid-cols-[auto_1fr] gap-8 items-start">
            <div className="h-14 w-14 rounded-2xl bg-[#3a0ca3] text-white flex items-center justify-center shadow-md">
              <Calendar className="h-7 w-7 text-[#4cc9f0]" />
            </div>
            <div className="space-y-5">
              <div>
                <span className="section-label">Compliance considerations</span>
                <h2 className="heading-lg mt-2 font-display">Key dates and rules to keep in mind</h2>
              </div>
              <ul className="space-y-3">
                {service.complianceNotes.map((n, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-gray-800 leading-relaxed">
                    <CheckCircle2 className="h-4 w-4 text-[#3f37c9] shrink-0 mt-0.5" />
                    <span>{n}</span>
                  </li>
                ))}
              </ul>
              <p className="flex items-start gap-2 text-xs text-gray-600 pt-1">
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#3a0ca3]" />
                Dates and thresholds change with Finance Acts and government notifications. Please confirm the current position with us before relying on them.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ───────── FAQ ───────── */}
      {hasFaqs && (
        <section id="faq" className="bg-[#F8F9FE] py-16 lg:py-20 px-4 sm:px-6 scroll-mt-32">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-[0.8fr_1.2fr] gap-12 items-start">
            <div className="space-y-6 lg:sticky lg:top-40">
              <div>
                <span className="section-label">FAQ</span>
                <h2 className="heading-lg mt-2 font-display">Common questions</h2>
                <p className="text-sm text-gray-600 mt-3 leading-relaxed">
                  General information only. For advice specific to your circumstances, please speak to us.
                </p>
              </div>
              <div className="dv-card p-6 space-y-4 !transform-none border border-purple-100">
                <div className="flex items-center gap-2 font-bold text-sm text-[#1e1045]"><HelpCircle className="h-5 w-5 text-[#3a0ca3]" /> Still have a question?</div>
                <a href={tel} className="flex items-center gap-2 text-sm text-gray-700 hover:text-[#3a0ca3]"><Phone className="h-4 w-4 text-[#3a0ca3]" /> {DEEVARS_FIRM_INFO.phonePrimary}</a>
                <a href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`} className="flex items-center gap-2 text-sm text-gray-700 hover:text-[#3a0ca3] break-all"><Mail className="h-4 w-4 text-[#3a0ca3] shrink-0" /> {DEEVARS_FIRM_INFO.emailPrimary}</a>
                <Link href={enquiryHref} className="btn-primary w-full justify-center">Send an Enquiry <ArrowRight className="h-4 w-4" /></Link>
              </div>
            </div>
            <FaqAccordion items={service.faqs} includeSchema tone="light" />
          </div>
        </section>
      )}

      {/* ───────── RELATED ───────── */}
      {related.length > 0 && (
        <section className="bg-white py-16 lg:py-20 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="section-label">Related services</span>
                <h2 className="heading-lg mt-2 font-display">You may also need</h2>
              </div>
              <Link href="/services" className="text-sm font-bold text-[#3a0ca3] hover:text-[#3f37c9] flex items-center gap-1.5 hover:gap-3 transition-all">
                All services <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {related.map((r) => (
                <ServiceCard key={r.id} service={r} variant="compact" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ───────── FINAL CTA ───────── */}
      <section className="px-4 sm:px-6 pb-16 bg-white">
        <div className="max-w-7xl mx-auto rounded-3xl bg-gradient-to-r from-[#1e1045] via-[#240046] to-[#1e1045] overflow-hidden grid lg:grid-cols-[1.1fr_0.9fr] shadow-2xl">
          <div className="p-8 sm:p-12 space-y-6 relative">
            <div className="absolute -top-20 -left-20 h-64 w-64 rounded-full bg-[#3f37c9]/25 blur-3xl" aria-hidden="true" />
            <div className="relative space-y-5">
              <span className="section-label !text-[#4cc9f0] before:!bg-gradient-to-r before:!from-[#4cc9f0] before:!to-[#3f37c9]">Let&apos;s talk</span>
              <h2 className="heading-lg !text-white font-display">Ready to get started with {service.title}?</h2>
              <p className="text-sm text-purple-200/80 leading-relaxed max-w-md">
                Call or write to us. We will understand your requirement and explain the next step.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href={enquiryHref} className="btn-primary !px-7 !py-3.5">Book a Consultation <ArrowRight className="h-4 w-4" /></Link>
                <a href={tel} className="btn-outline !border-white/30 !text-white !bg-transparent hover:!bg-white/10 !px-7 !py-3.5"><Phone className="h-4 w-4 text-[#4cc9f0]" /> {DEEVARS_FIRM_INFO.phonePrimary}</a>
              </div>
              <p className="flex items-start gap-2 text-xs text-purple-300/70 pt-2"><MapPin className="h-4 w-4 shrink-0 mt-0.5 text-[#4cc9f0]" /> {DEEVARS_FIRM_INFO.registeredOffice}</p>
            </div>
          </div>
          <div className="relative hidden lg:block min-h-[20rem]">
            {image && <Image src={image} alt="" fill sizes="40vw" className="object-cover opacity-95" />}
            <div className="absolute inset-0 bg-gradient-to-r from-[#1e1045] via-[#1e1045]/40 to-transparent" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* ───────── MOBILE STICKY CTA ───────── */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-purple-100 p-3 flex gap-3 shadow-lg">
        <a href={tel} className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-[#3a0ca3] text-[#3a0ca3] font-bold text-sm">
          <Phone className="h-4 w-4" /> Call
        </a>
        <Link href={enquiryHref} className="flex-[1.4] inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9] text-white font-bold text-sm shadow-md">
          Book Consultation <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
