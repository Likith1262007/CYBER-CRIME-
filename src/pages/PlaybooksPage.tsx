import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { SCAM_PLAYBOOKS } from '../data/playbooks';

export function PlaybooksPage() {
  const [activeId, setActiveId] = useState<string>(SCAM_PLAYBOOKS[0].id);
  const activePlaybook = SCAM_PLAYBOOKS.find((p) => p.id === activeId) ?? SCAM_PLAYBOOKS[0];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="max-w-3xl space-y-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#D83A1B] dark:text-[#F46642]">
          Scam Playbooks
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-950 text-balance sm:text-4xl dark:text-white">
          Step-by-Step <span className="text-crimson-gradient">Scam Anatomy</span>
        </h1>
        <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
          Understanding the exact script scammers follow makes it easier to spot manipulation early and walk away.
        </p>
      </div>

      {/* Playbook Selector Tabs */}
      <div
        role="tablist"
        aria-label="Scam playbook categories"
        className="mt-8 flex flex-wrap gap-2 border-b border-zinc-200 pb-4 dark:border-white/[0.08]"
      >
        {SCAM_PLAYBOOKS.map((pb) => {
          const selected = pb.id === activePlaybook.id;
          return (
            <button
              key={pb.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveId(pb.id)}
              className={`min-h-10 rounded-full px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                selected
                  ? 'bg-[#EF4423] text-white'
                  : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-white/[0.10] dark:bg-[#0E0E11] dark:text-zinc-200 dark:hover:bg-white/[0.07]'
              }`}
            >
              {pb.threatType}: {pb.title.split('(')[0].trim()}
            </button>
          );
        })}
      </div>

      {/* Active Playbook Detail */}
      <section aria-label={activePlaybook.title} className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 dark:border-white/[0.09] dark:bg-[#0E0E11]">
        <div className="space-y-2">
          <p className="font-mono text-xs font-semibold text-[#D83A1B] dark:text-[#F46642]">{activePlaybook.threatType}</p>
          <h2 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
            {activePlaybook.title}
          </h2>
          <p className="max-w-3xl text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
            {activePlaybook.summary}
          </p>
          <p className="pt-2 text-sm text-zinc-500 dark:text-zinc-400">
            <strong className="text-zinc-900 dark:text-zinc-200">Common opening hook:</strong>{' '}
            {activePlaybook.typicalVictimHook}
          </p>
        </div>

        <ol className="mt-8 space-y-6 border-t border-zinc-200 pt-6 dark:border-white/[0.08]">
          {activePlaybook.steps.map((step) => (
            <li key={step.stepNumber} className="grid gap-3 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <span className="font-mono text-xs font-semibold text-zinc-500 tabular-nums dark:text-zinc-400">
                  Stage 0{step.stepNumber}
                </span>
                <h3 className="mt-0.5 font-display text-base font-semibold text-zinc-950 dark:text-white">
                  {step.stage}
                </h3>
              </div>
              <div className="space-y-2 sm:col-span-8">
                <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{step.tactic}</p>
                <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                  Red flag: {step.redFlag}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900/70 dark:bg-emerald-950/30">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">Golden Defense Rule</p>
            <p className="mt-0.5 text-sm text-emerald-800 dark:text-emerald-300">{activePlaybook.defenseRule}</p>
          </div>
        </div>
      </section>
    </main>
  );
}
