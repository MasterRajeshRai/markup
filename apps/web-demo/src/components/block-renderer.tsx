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
};

export function BlockRenderer({ block }: { block: any }) {
  if (!block || !block.type) return null;

  switch (block.type) {
    case 'hero':
      return (
        <section className="relative py-20 md:py-28 px-4 sm:px-6 overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-amber-500/5 blur-[120px] rounded-full pointer-events-none" />

          <div className="max-w-5xl mx-auto text-center space-y-6 relative z-10">
            {block.data.badge && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-400/10 text-amber-300 border border-amber-400/30">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                <span>{block.data.badge}</span>
              </div>
            )}

            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-[1.15]">
              {block.data.title}
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-3xl mx-auto leading-relaxed">
              {block.data.subtitle}
            </p>

            <div className="flex flex-wrap justify-center gap-4 pt-4">
              {block.data.primaryCta?.label && (
                <Link
                  href={block.data.primaryCta.url || '/contact'}
                  className="px-7 py-3.5 rounded-xl text-sm font-bold text-slate-950 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:from-amber-300 hover:to-amber-400 transition-all shadow-xl shadow-amber-500/20 flex items-center gap-2"
                >
                  <span>{block.data.primaryCta.label}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              {block.data.secondaryCta?.label && (
                <Link
                  href={block.data.secondaryCta.url || '/services'}
                  className="px-7 py-3.5 rounded-xl border border-slate-700 hover:border-slate-500 hover:bg-slate-900/60 text-slate-200 font-semibold text-sm transition-all"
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
        <section className="py-10 px-4 sm:px-6 max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {((block.data.items as any[]) || []).map((item, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl border border-slate-800 bg-[#0b132b]/50 backdrop-blur-sm text-center space-y-1 hover:border-slate-700 transition-colors"
              >
                <div className="text-3xl sm:text-4xl font-extrabold text-amber-400 font-mono tracking-tight">
                  {item.number}
                </div>
                <div className="font-bold text-sm text-white pt-1">{item.label}</div>
                {item.description && (
                  <p className="text-xs text-slate-400 leading-snug">{item.description}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      );

    case 'cards':
      return (
        <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto space-y-10">
          {(block.data.title || block.data.badge) && (
            <div className="text-center max-w-2xl mx-auto space-y-2">
              {block.data.badge && (
                <span className="text-xs font-semibold tracking-wider uppercase text-amber-400 font-mono">
                  {block.data.badge}
                </span>
              )}
              {block.data.title && (
                <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                  {block.data.title}
                </h2>
              )}
              {block.data.subtitle && (
                <p className="text-sm text-slate-400 leading-relaxed">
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
                  className="deevars-card p-6 rounded-2xl flex flex-col justify-between group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="h-10 w-10 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400">
                        <Icon className="h-5 w-5" />
                      </div>
                      {card.category && (
                        <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                          {card.category}
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-lg text-white group-hover:text-amber-300 transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                  {card.url && (
                    <div className="pt-4 mt-2 border-t border-slate-800/80">
                      <Link
                        href={card.url}
                        className="text-xs font-bold text-amber-400 group-hover:text-amber-300 flex items-center gap-1.5 transition-colors"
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
        <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            {block.data.badge && (
              <span className="text-xs font-semibold tracking-wider uppercase text-amber-400 font-mono">
                {block.data.badge}
              </span>
            )}
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              {block.data.title}
            </h2>
            {block.data.subtitle && (
              <p className="text-sm text-slate-400 leading-relaxed">{block.data.subtitle}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {((block.data.items as any[]) || []).map((item, idx) => {
              const Icon = ICON_MAP[item.icon] || UserCheck;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl border border-slate-800 bg-[#0b132b]/50 hover:border-amber-500/30 hover:bg-[#1c2541]/40 transition-all space-y-3"
                >
                  <div className="h-10 w-10 rounded-xl bg-amber-400/10 border border-amber-400/25 flex items-center justify-center text-amber-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-base text-white">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </section>
      );

    case 'features':
      return (
        <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            {block.data.badge && (
              <span className="text-xs font-semibold tracking-wider uppercase text-amber-400 font-mono">
                {block.data.badge}
              </span>
            )}
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              {block.data.title}
            </h2>
            {block.data.subtitle && (
              <p className="text-sm text-slate-400 leading-relaxed">{block.data.subtitle}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {((block.data.items as any[]) || []).map((feat, idx) => {
              const Icon = ICON_MAP[feat.icon] || CheckCircle2;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl border border-slate-800 bg-[#0b132b]/60 hover:border-slate-700 transition-colors space-y-3"
                >
                  <div className="h-10 w-10 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-base text-white">{feat.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{feat.description}</p>
                </div>
              );
            })}
          </div>
        </section>
      );

    case 'process':
      return (
        <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            {block.data.badge && (
              <span className="text-xs font-semibold tracking-wider uppercase text-amber-400 font-mono">
                {block.data.badge}
              </span>
            )}
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              {block.data.title}
            </h2>
            {block.data.subtitle && (
              <p className="text-sm text-slate-400 leading-relaxed">{block.data.subtitle}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {((block.data.steps as any[]) || []).map((step, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl border border-slate-800 bg-[#0b132b]/40 relative space-y-3"
              >
                <div className="text-2xl font-black font-mono text-amber-400/60">
                  {step.step}
                </div>
                <h3 className="font-bold text-base text-white">{step.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </section>
      );

    case 'quote':
      return (
        <section className="py-14 px-4 sm:px-6 max-w-4xl mx-auto text-center">
          <div className="p-8 sm:p-12 rounded-3xl border border-amber-500/20 bg-gradient-to-b from-[#0b132b] to-[#060a17] space-y-4">
            <blockquote className="text-lg sm:text-2xl italic font-serif text-slate-200 leading-relaxed">
              “{block.data.quote}”
            </blockquote>
            <div className="pt-2 text-sm">
              <span className="font-bold text-amber-400 block sm:inline">
                {block.data.author}
              </span>
              {block.data.role && (
                <span className="text-slate-400 text-xs sm:text-sm sm:before:content-['•_'] sm:before:mx-1 block sm:inline">
                  {block.data.role}
                </span>
              )}
            </div>
          </div>
        </section>
      );

    case 'cta':
      return (
        <section className="py-12 px-4 sm:px-6 max-w-5xl mx-auto">
          <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-[#1c2541] via-[#0b132b] to-[#060a17] border border-amber-500/30 text-center space-y-5 shadow-2xl shadow-black/80">
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              {block.data.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              {block.data.description}
            </p>
            <div className="pt-3">
              <Link
                href={block.data.buttonUrl || '/contact'}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 transition-all shadow-xl shadow-amber-500/20"
              >
                <span>{block.data.buttonText || 'Book a Consultation'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      );

    case 'accordion':
      return (
        <section className="py-14 px-4 sm:px-6 max-w-4xl mx-auto space-y-6">
          {(block.data.title || block.data.badge) && (
            <div className="text-center space-y-2 mb-6">
              {block.data.badge && (
                <span className="text-xs font-semibold tracking-wider uppercase text-amber-400 font-mono">
                  {block.data.badge}
                </span>
              )}
              {block.data.title && (
                <h2 className="text-2xl sm:text-3xl font-bold text-white">
                  {block.data.title}
                </h2>
              )}
            </div>
          )}

          <div className="space-y-3">
            {((block.data.items as any[]) || []).map((item, idx) => (
              <details
                key={idx}
                className="group p-5 rounded-2xl border border-slate-800 bg-[#0b132b]/60 open:bg-[#0b132b] open:border-slate-700 transition-colors"
              >
                <summary className="font-bold text-sm sm:text-base text-white cursor-pointer select-none flex items-center justify-between">
                  <span>{item.title}</span>
                  <span className="text-amber-400 text-lg group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed pl-2 border-l-2 border-amber-400/50">
                  {item.content}
                </p>
              </details>
            ))}
          </div>
        </section>
      );

    case 'columns':
      return (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {(block.children || []).map((col: any, idx: number) => (
            <div key={idx}>
              <BlockRenderer block={col} />
            </div>
          ))}
        </section>
      );

    case 'paragraph':
      return (
        <p className="text-base text-slate-300 leading-relaxed my-4">
          {block.data.text}
        </p>
      );

    case 'heading':
      const level = block.data.level || 2;
      if (level === 2) {
        return (
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-8 mb-4">
            {block.data.text}
          </h2>
        );
      }
      return (
        <h3 className="text-xl font-bold text-white tracking-tight mt-6 mb-3">
          {block.data.text}
        </h3>
      );

    case 'list':
      const isOrdered = block.data.ordered;
      if (isOrdered) {
        return (
          <ol className="list-decimal pl-6 space-y-2 text-sm text-slate-300 my-4 leading-relaxed">
            {((block.data.items as string[]) || []).map((it, idx) => (
              <li key={idx}>{it}</li>
            ))}
          </ol>
        );
      }
      return (
        <ul className="space-y-2.5 my-4 text-sm text-slate-300">
          {((block.data.items as string[]) || []).map((it, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{it}</span>
            </li>
          ))}
        </ul>
      );

    default:
      return null;
  }
}
