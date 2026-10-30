import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  CalendarCheck,
  Users2,
  UserCheck,
  Rocket,
  Building,
  Landmark,
  Calculator,
  Receipt,
  BookOpen,
  Shield,
  Building2,
  Briefcase,
  Users,
  TrendingUp,
  FileCheck2,
} from 'lucide-react';

const ICON_MAP: Record<string, any> = {
  CheckCircle2,
  Lock,
  CalendarCheck,
  Users2,
  UserCheck,
  Rocket,
  Building,
  Landmark,
  Calculator,
  Receipt,
  BookOpen,
  Shield,
  Building2,
  Briefcase,
  Users,
  TrendingUp,
  FileCheck2,
};

export function BlockRenderer({ block }: { block: any }) {
  if (!block || !block.type) return null;

  switch (block.type) {
    case 'hero':
      return (
        <section className="relative py-12 md:py-16 px-4 sm:px-6 overflow-hidden rounded-3xl bg-gradient-to-br from-white via-[#F8F9FE] to-[#EDE9FE] border border-purple-100 shadow-sm my-6">
          <div className="max-w-4xl mx-auto text-center space-y-5 relative z-10">
            {block.data.badge && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/30">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3f37c9]" />
                <span>{block.data.badge}</span>
              </div>
            )}

            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-[#1e1045] leading-[1.2] font-display">
              {block.data.title}
            </h1>

            <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
              {block.data.subtitle}
            </p>

            <div className="flex flex-wrap justify-center gap-3 pt-3">
              {block.data.primaryCta?.label && (
                <Link
                  href={block.data.primaryCta.url || '/contact'}
                  className="btn-primary !px-6 !py-3 !text-sm flex items-center gap-2"
                >
                  <span>{block.data.primaryCta.label}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              {block.data.secondaryCta?.label && (
                <Link
                  href={block.data.secondaryCta.url || '/services'}
                  className="btn-outline !px-6 !py-3 !text-sm"
                >
                  {block.data.secondaryCta.label}
                </Link>
              )}
            </div>
          </div>
        </section>
      );

    case 'stats':
      return (
        <section className="py-8 px-4 sm:px-6 max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {((block.data.items as any[]) || []).map((item, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl border border-purple-100 bg-white text-center space-y-1 hover:border-[#3f37c9]/50 hover:shadow-sm transition-all"
              >
                <div className="text-3xl sm:text-4xl font-extrabold text-[#3a0ca3] font-mono tracking-tight">
                  {item.number}
                </div>
                <div className="font-bold text-sm text-[#1e1045] pt-1 font-display">{item.label}</div>
                {item.description && (
                  <p className="text-xs text-gray-500 leading-snug">{item.description}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      );

    case 'cards':
      return (
        <section className="py-12 px-4 sm:px-6 max-w-7xl mx-auto space-y-8">
          {(block.data.title || block.data.badge) && (
            <div className="text-center max-w-2xl mx-auto space-y-2">
              {block.data.badge && (
                <span className="section-label">
                  {block.data.badge}
                </span>
              )}
              {block.data.title && (
                <h2 className="heading-lg text-[#1e1045] font-display">
                  {block.data.title}
                </h2>
              )}
              {block.data.subtitle && (
                <p className="text-sm text-gray-600 leading-relaxed">
                  {block.data.subtitle}
                </p>
              )}
            </div>
          )}

          <div
            className={`grid grid-cols-1 ${
              block.data.columns === 2
                ? 'md:grid-cols-2'
                : 'md:grid-cols-2 lg:grid-cols-3'
            } gap-6`}
          >
            {((block.data.items as any[]) || []).map((card, idx) => {
              const Icon = ICON_MAP[card.icon] || Briefcase;
              return (
                <div
                  key={idx}
                  className="bg-white border border-purple-100 rounded-2xl p-6 flex flex-col justify-between group hover:border-[#3f37c9] hover:shadow-md transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="h-10 w-10 rounded-xl bg-[#EDE9FE] border border-purple-100 flex items-center justify-center text-[#3a0ca3]">
                        <Icon className="h-5 w-5" />
                      </div>
                      {card.category && (
                        <span className="text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full bg-purple-50 text-[#3a0ca3] border border-purple-100">
                          {card.category}
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-lg text-[#1e1045] group-hover:text-[#3a0ca3] transition-colors font-display">
                      {card.title}
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                  {card.url && (
                    <div className="pt-4 mt-3 border-t border-purple-50">
                      <Link
                        href={card.url}
                        className="text-xs font-bold text-[#3a0ca3] hover:text-[#3f37c9] flex items-center gap-1.5 transition-colors"
                      >
                        <span>Learn More</span>
                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      );

    case 'audience':
      return (
        <section className="py-12 px-4 sm:px-6 max-w-7xl mx-auto space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            {block.data.badge && (
              <span className="section-label">
                {block.data.badge}
              </span>
            )}
            <h2 className="heading-lg text-[#1e1045] font-display">
              {block.data.title}
            </h2>
            {block.data.subtitle && (
              <p className="text-sm text-gray-600 leading-relaxed">{block.data.subtitle}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {((block.data.items as any[]) || []).map((item, idx) => {
              const Icon = ICON_MAP[item.icon] || UserCheck;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl border border-purple-100 bg-white hover:border-[#3f37c9]/60 hover:shadow-md transition-all space-y-3"
                >
                  <div className="h-10 w-10 rounded-xl bg-[#EDE9FE] border border-purple-100 flex items-center justify-center text-[#3a0ca3]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-base text-[#1e1045] font-display">{item.title}</h3>
                  <p className="text-xs text-gray-600 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </section>
      );

    case 'features':
      return (
        <section className="py-12 px-4 sm:px-6 max-w-7xl mx-auto space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            {block.data.badge && (
              <span className="section-label">
                {block.data.badge}
              </span>
            )}
            <h2 className="heading-lg text-[#1e1045] font-display">
              {block.data.title}
            </h2>
            {block.data.subtitle && (
              <p className="text-sm text-gray-600 leading-relaxed">{block.data.subtitle}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {((block.data.items as any[]) || []).map((feat, idx) => {
              const Icon = ICON_MAP[feat.icon] || CheckCircle2;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl border border-purple-100 bg-white hover:border-[#3f37c9]/50 hover:shadow-md transition-all space-y-3"
                >
                  <div className="h-10 w-10 rounded-xl bg-[#EDE9FE] border border-purple-100 flex items-center justify-center text-[#3a0ca3]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-base text-[#1e1045] font-display">{feat.title}</h3>
                  <p className="text-xs text-gray-600 leading-relaxed">{feat.description}</p>
                </div>
              );
            })}
          </div>
        </section>
      );

    case 'process':
      return (
        <section className="py-12 px-4 sm:px-6 max-w-7xl mx-auto space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            {block.data.badge && (
              <span className="section-label">
                {block.data.badge}
              </span>
            )}
            <h2 className="heading-lg text-[#1e1045] font-display">
              {block.data.title}
            </h2>
            {block.data.subtitle && (
              <p className="text-sm text-gray-600 leading-relaxed">{block.data.subtitle}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {((block.data.steps as any[]) || []).map((step, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl border border-purple-100 bg-white relative space-y-3 hover:border-[#3f37c9] hover:shadow-md transition-all"
              >
                <div className="text-2xl font-black font-mono text-[#3a0ca3]">
                  {step.step}
                </div>
                <h3 className="font-bold text-base text-[#1e1045] font-display">{step.title}</h3>
                <p className="text-xs text-gray-600 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </section>
      );

    case 'quote':
      return (
        <section className="py-8 px-4 sm:px-6 max-w-4xl mx-auto text-center my-6">
          <div className="p-8 sm:p-10 rounded-3xl border border-purple-200 bg-gradient-to-br from-white to-[#EDE9FE]/50 space-y-4 shadow-sm">
            <blockquote className="text-lg sm:text-xl italic font-serif text-[#1e1045] leading-relaxed">
              “{block.data.quote}”
            </blockquote>
            <div className="pt-2 text-sm">
              <span className="font-bold text-[#3a0ca3] block sm:inline">
                {block.data.author}
              </span>
              {block.data.role && (
                <span className="text-gray-500 text-xs sm:text-sm sm:before:content-['•_'] sm:before:mx-1 block sm:inline">
                  {block.data.role}
                </span>
              )}
            </div>
          </div>
        </section>
      );

    case 'cta':
      return (
        <section className="py-10 px-4 sm:px-6 max-w-5xl mx-auto my-6">
          <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-[#1e1045] via-[#240046] to-[#1e1045] text-white text-center space-y-5 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-[#3f37c9]/25 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight font-display">
                {block.data.title}
              </h2>
              <p className="text-sm sm:text-base text-purple-100 max-w-2xl mx-auto leading-relaxed">
                {block.data.description}
              </p>
              <div className="pt-2">
                <Link
                  href={block.data.buttonUrl || '/contact'}
                  className="btn-primary !px-8 !py-3.5 inline-flex items-center gap-2"
                >
                  <span>{block.data.buttonText || 'Book a Consultation'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      );

    case 'accordion':
      return (
        <section className="py-10 px-4 sm:px-6 max-w-4xl mx-auto space-y-6">
          {(block.data.title || block.data.badge) && (
            <div className="text-center space-y-2 mb-6">
              {block.data.badge && (
                <span className="section-label">
                  {block.data.badge}
                </span>
              )}
              {block.data.title && (
                <h2 className="text-2xl sm:text-3xl font-bold text-[#1e1045] font-display">
                  {block.data.title}
                </h2>
              )}
            </div>
          )}

          <div className="space-y-3">
            {((block.data.items as any[]) || []).map((item, idx) => (
              <details
                key={idx}
                className="group p-5 rounded-2xl border border-purple-100 bg-white open:border-[#3f37c9]/60 open:shadow-sm transition-all"
              >
                <summary className="font-bold text-sm sm:text-base text-[#1e1045] cursor-pointer select-none flex items-center justify-between font-display">
                  <span>{item.title}</span>
                  <span className="text-[#3f37c9] text-lg font-bold group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-xs sm:text-sm text-gray-600 leading-relaxed pl-3 border-l-2 border-[#3a0ca3]">
                  {item.content}
                </p>
              </details>
            ))}
          </div>
        </section>
      );

    case 'columns':
      return (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {(block.children || []).map((col: any, idx: number) => (
            <div key={idx}>
              <BlockRenderer block={col} />
            </div>
          ))}
        </section>
      );

    case 'paragraph':
      return (
        <p className="text-base text-gray-700 leading-relaxed my-4">
          {block.data.text}
        </p>
      );

    case 'heading':
      const level = block.data.level || 2;
      if (level === 2) {
        return (
          <h2 className="text-xl sm:text-2xl font-bold text-[#1e1045] tracking-tight mt-8 mb-4 border-b border-purple-100 pb-2 font-display">
            {block.data.text}
          </h2>
        );
      }
      return (
        <h3 className="text-lg font-bold text-[#1e1045] tracking-tight mt-6 mb-3 font-display">
          {block.data.text}
        </h3>
      );

    case 'list':
      const isOrdered = block.data.ordered;
      if (isOrdered) {
        return (
          <ol className="list-decimal pl-6 space-y-2 text-sm text-gray-700 my-4 leading-relaxed">
            {((block.data.items as string[]) || []).map((it, idx) => (
              <li key={idx} className="pl-1">{it}</li>
            ))}
          </ol>
        );
      }
      return (
        <ul className="space-y-2.5 my-4 text-sm text-gray-700">
          {((block.data.items as string[]) || []).map((it, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#3f37c9] shrink-0 mt-0.5" />
              <span>{it}</span>
            </li>
          ))}
        </ul>
      );

    default:
      return null;
  }
}
