import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Phone, Mail, MapPin, Clock, MessageSquare, FileSearch, ClipboardCheck } from 'lucide-react';
import { cmsClient, DEEVARS_FIRM_INFO } from '@/lib/cms-client';
import { getServiceImage } from '@/lib/service-images';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { ServicesFilter } from '@/components/services-filter';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Chartered Accountancy Practice Areas & Services | Deevars',
  description:
    'Chartered Accountancy services in New Delhi: income tax advisory, GST compliance, audit, accounting, company incorporation, ROC filings, payroll and TDS, financial advisory and startup support.',
  openGraph: {
    title: 'Chartered Accountancy Practice Areas & Services | Deevars',
    description:
      'Explore the practice areas of Deevars & Co., Chartered Accountants: taxation, audit, corporate compliance and business advisory.',
    url: 'https://deevars.com/services',
  },
  alternates: { canonical: 'https://deevars.com/services' },
};

const STEPS = [
  { icon: MessageSquare, title: 'Tell us what you need', desc: 'Call, email or use the enquiry form. Share your situation in plain words.' },
  { icon: FileSearch, title: 'We review and scope', desc: 'We look at your records and agree what work is required and what information we need.' },
  { icon: ClipboardCheck, title: 'We deliver and support', desc: 'We carry out the work and remain available for queries as the engagement continues.' },
];

export default async function ServicesPage() {
  const services = await cmsClient.getServices();
  const heroImages = services
    .map((s) => ({ slug: s.slug, title: s.title, src: getServiceImage(s.slug) }))
    .filter((s) => s.src)
    .slice(0, 3);

  return (
    <div className="bg-[#F8F9FE] dark:bg-[#040e23] text-[#1e1045] dark:text-[#f1f0fb] transition-colors duration-300">
      {/* HERO */}
      <section className="bg-white dark:bg-[#040e23] border-b border-purple-100 dark:border-purple-900/40 relative overflow-hidden">
        <div className="absolute inset-0 dot-grid opacity-30 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
          <Breadcrumbs tone="light" items={[{ label: 'Services' }]} />
          <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center pt-6 pb-16 lg:pb-20">
            <div className="space-y-6">
              <span className="section-label">Our Services</span>
              <h1 className="heading-xl font-display">
                Tax, audit and compliance,{' '}
                <span className="text-[#3f37c9] block mt-1">under one roof</span>
              </h1>
              <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-xl">
                From return filing to statutory audit, Deevars supports individuals, startups and
                businesses with {services.length} practice areas. Choose a service to see what we do,
                who it is for and how we work.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/contact" className="btn-primary !px-7 !py-3.5">
                  Book a Consultation <ArrowRight className="h-4 w-4" />
                </Link>
                <a href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`} className="btn-outline !px-7 !py-3.5">
                  <Phone className="h-4 w-4" /> {DEEVARS_FIRM_INFO.phonePrimary}
                </a>
              </div>
            </div>

            {/* Image collage */}
            <div className="relative h-[22rem] sm:h-[26rem] hidden md:block" aria-hidden="true">
              {heroImages.map((img, i) => (
                <div
                  key={img.slug}
                  className="absolute rounded-2xl overflow-hidden shadow-2xl border-4 border-white bg-purple-50"
                  style={{
                    width: i === 0 ? '62%' : '52%',
                    aspectRatio: '4 / 3',
                    top: ['0%', '34%', '58%'][i],
                    left: ['0%', '46%', '8%'][i],
                    transform: `rotate(${[-3, 3, -2][i]}deg)`,
                    zIndex: 3 - i,
                  }}
                >
                  <Image src={img.src!} alt="" fill sizes="(min-width: 1024px) 28vw, 50vw" className="object-cover" priority={i === 0} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* GRID */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <span className="section-label">Practice Areas</span>
            <h2 className="heading-lg mt-2 font-display">Find the service you need</h2>
          </div>
          <ServicesFilter services={services} />
        </div>
      </section>

      {/* PROCESS */}
      <section className="bg-white dark:bg-[#040e23] py-16 px-4 sm:px-6 border-y border-purple-100 dark:border-purple-900/40">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="section-label">How it works</span>
            <h2 className="heading-lg mt-2 font-display">Getting started is simple</h2>
          </div>
          <ol className="grid md:grid-cols-3 gap-6">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <li key={s.title} className="dv-card p-7 relative">
                  <span className="absolute top-5 right-6 text-5xl font-black text-purple-100 select-none leading-none font-display">0{i + 1}</span>
                  <div className="h-12 w-12 rounded-2xl bg-[#EDE9FE] border border-purple-100 flex items-center justify-center text-[#3a0ca3] mb-4">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-bold text-lg mb-1.5 font-display">{s.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{s.desc}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto rounded-3xl bg-gradient-to-r from-[#1e1045] via-[#240046] to-[#1e1045] p-8 sm:p-12 relative overflow-hidden shadow-2xl">
          <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#3f37c9]/30 blur-3xl" aria-hidden="true" />
          <div className="relative grid lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-5">
              <span className="section-label !text-[#4cc9f0] before:!bg-gradient-to-r before:!from-[#4cc9f0] before:!to-[#3f37c9]">Not sure where to start?</span>
              <h2 className="heading-lg !text-white font-display">Tell us your requirement and we will point you to the right service.</h2>
              <p className="text-sm text-purple-200/80 leading-relaxed max-w-md">
                If your needs span several areas, we can scope a combined engagement for you.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/contact" className="btn-primary">Request a Consultation <ArrowRight className="h-4 w-4" /></Link>
                <a href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`} className="btn-outline !border-white/30 !text-white !bg-transparent hover:!bg-white/10">
                  <Mail className="h-4 w-4" /> Email Us
                </a>
              </div>
            </div>
            <ul className="space-y-4 text-sm text-purple-200/90">
              <li className="flex gap-3"><Phone className="h-4 w-4 text-[#4cc9f0] mt-0.5" /> {DEEVARS_FIRM_INFO.phonePrimary} · {DEEVARS_FIRM_INFO.phoneLandline}</li>
              <li className="flex gap-3"><Mail className="h-4 w-4 text-[#4cc9f0] mt-0.5" /> {DEEVARS_FIRM_INFO.emailPrimary}</li>
              <li className="flex gap-3"><MapPin className="h-4 w-4 text-[#4cc9f0] mt-0.5" /> {DEEVARS_FIRM_INFO.registeredOffice}</li>
              <li className="flex gap-3"><Clock className="h-4 w-4 text-[#4cc9f0] mt-0.5" /> {DEEVARS_FIRM_INFO.workingHours}</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
