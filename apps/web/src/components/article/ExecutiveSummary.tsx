import React from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';

interface ExecutiveSummaryProps {
  summary?: string;
  title: string;
  category: string;
}

export function ExecutiveSummary({
  summary,
  title,
  category,
}: ExecutiveSummaryProps) {
  // Generate structured takeaways from summary or title
  const takeaways: string[] = [];

  if (summary && summary.trim().length > 0) {
    // If summary has multiple sentences, split into bullet takeaways
    const sentences = summary
      .split(/(?<=[.?!])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 15);

    if (sentences.length >= 2) {
      takeaways.push(...sentences.slice(0, 3));
    } else {
      takeaways.push(summary);
    }
  }

  // Ensure at least 2-3 structured points
  if (takeaways.length < 2) {
    takeaways.push(
      `An in-depth exploration of core developments and cultural perspectives within ${category}.`,
      `Critical insights, practical context, and slow editorial analysis for intentional readers.`
    );
  }

  return (
    <section
      aria-label="Executive Summary"
      className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-6 sm:p-7 shadow-xs dark:shadow-xl relative overflow-hidden backdrop-blur-sm mb-10 transition-colors"
    >
      {/* Decorative ambient aura */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-60 h-60 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-60 h-60 bg-editorial-crimson/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header with Badges */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-stone-100 dark:border-slate-800/80 relative z-10">
        <div className="flex items-center space-x-2.5">
          <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shadow-2xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <h3 className="font-sans text-base sm:text-lg font-black tracking-tight text-stone-900 dark:text-white">
            AI Executive Summary
          </h3>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-slate-800/80 border border-stone-200 dark:border-slate-700/60 text-stone-700 dark:text-slate-300 font-sans text-[10px] uppercase font-bold tracking-wider">
            Core CIS AI
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-400 font-sans text-[10px] uppercase font-bold tracking-wider">
            Verified Read
          </span>
        </div>
      </div>

      {/* Takeaway Points List */}
      <div className="space-y-3 relative z-10">
        {takeaways.map((point, idx) => (
          <div key={idx} className="flex items-start space-x-3 group">
            <div className="mt-1 shrink-0 w-4 h-4 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/30 flex items-center justify-center">
              <CheckCircle2 className="w-3 h-3" />
            </div>
            <p className="font-sans text-sm sm:text-[15px] text-stone-700 dark:text-slate-300 leading-relaxed group-hover:text-stone-950 dark:group-hover:text-white transition-colors">
              {point}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
