import { getAllRuleDefinitions, SCORING_CONFIG } from '../engine/rules';

export function HowItWorksPage() {
  const allRules = getAllRuleDefinitions();

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="max-w-3xl space-y-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#D83A1B] dark:text-[#F46642]">
          Architecture
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-950 text-balance sm:text-4xl dark:text-white">
          How CyberShield Works: <span className="text-crimson-gradient">Methodology & Rules</span>
        </h1>
        <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
          CyberShield uses a deterministic, static analysis pipeline running inside your browser. No URLs are fetched, opened, or executed, and every point in a score maps back to an explicit, auditable rule. Uploaded call recordings are transiently transcribed to text and then scored through the exact same rule engine.
        </p>
      </div>

      {/* Architecture Diagram */}
      <section aria-labelledby="arch-heading" className="mt-10 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 dark:border-white/[0.09] dark:bg-[#0E0E11]">
        <h2 id="arch-heading" className="font-display text-xl font-bold text-zinc-950 dark:text-white">
          Static Analysis Pipeline Architecture
        </h2>
        <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
          All modules are decoupled from React UI components and unit-tested independently.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-5">
          {[
            {
              step: '1. Input Sanitizer',
              detail: 'NFKC Unicode folding, zero-width & control char removal, 12k char cap.',
            },
            {
              step: '2. Entity Extractor',
              detail: 'De-obfuscates hxxp/[.]/spaces; extracts URLs, phones, UPI IDs, .apk & package IDs.',
            },
            {
              step: '3. Parallel Analyzers',
              detail: 'URL (Levenshtein, homograph, .co.in), Text (EN/HI/Hinglish), App (APK & permissions).',
            },
            {
              step: '4. Logistic Fusion',
              detail: 'Combines sub-scores + hard multi-stage overrides (Digital Arrest 3+ cues).',
            },
            {
              step: '5. Explainable Report',
              detail: '0–100 score, Low–Critical band, confidence level, safe phrase highlights & PDF.',
            },
          ].map((node, index) => (
            <div
              key={node.step}
              className="relative flex flex-col justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-white/[0.08] dark:bg-[#131317]"
            >
              <div>
                <span className="font-mono text-xs font-semibold text-[#D83A1B] tabular-nums dark:text-[#F46642]">
                  Stage 0{index + 1}
                </span>
                <h3 className="mt-1 font-display text-sm font-bold text-zinc-950 dark:text-white">
                  {node.step}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {node.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Logistic Scoring Methodology */}
      <section aria-labelledby="scoring-heading" className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-6 dark:border-white/[0.09] dark:bg-[#0E0E11]">
          <h2 id="scoring-heading" className="font-display text-xl font-bold text-zinc-950 dark:text-white">
            Scoring Formula & Band Calibration
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
            Triggered rules contribute documented weights combined via a logistic sigmoid function with baseline bias{' '}
            <code className="font-mono text-xs font-semibold text-zinc-950 dark:text-white">
              b = {SCORING_CONFIG.bias}
            </code>
            :
          </p>
          <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-mono text-sm text-zinc-950 dark:border-white/[0.08] dark:bg-[#070709] dark:text-[#FF8A6B]">
            P = 1 / (1 + e^-(b + Σ wᵢxᵢ))
          </div>
          <ul className="mt-4 space-y-2 text-sm text-zinc-600 dark:text-zinc-300">
            <li>
              <strong className="text-zinc-950 dark:text-white">Low (0–29):</strong> No significant indicators found or only a single weak signal (e.g. a shortened link alone).
            </li>
            <li>
              <strong className="text-zinc-950 dark:text-white">Medium (30–59):</strong> Moderate warning signs; verify via official channels.
            </li>
            <li>
              <strong className="text-zinc-950 dark:text-white">High (60–84):</strong> Strong phishing or malicious APK indicators detected.
            </li>
            <li>
              <strong className="text-zinc-950 dark:text-white">Critical (85–100):</strong> Multi-stage scam pattern (such as Digital Arrest co-occurring signals) confirmed.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-6 dark:border-white/[0.09] dark:bg-[#0E0E11]">
          <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
            Known Limitations & False-Positive Safeguards
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
            <li>
              <strong className="text-zinc-950 dark:text-white">No live URL fetching:</strong> Because CyberShield never contacts external servers, it cannot inspect behind a link shortener or analyze dynamically loaded webpage HTML.
            </li>
            <li>
              <strong className="text-zinc-950 dark:text-white">Novel social engineering:</strong> Polite, unscripted conversations without links, APK files, or urgency/credential triggers may score Low even if a scammer builds rapport slowly.
            </li>
            <li>
              <strong className="text-zinc-950 dark:text-white">Advisory & news dampening:</strong> Police advisories and news articles describing scams use the same keywords; CyberShield reduces text weights when third-person reporting cues appear without malicious links/APKs.
            </li>
            <li>
              <strong className="text-zinc-950 dark:text-white">Pluggable threat feeds:</strong> Threat-feed lookups are modeled via an offline-safe plugin interface so optional server-side feeds can be integrated without changing core scoring.
            </li>
          </ul>
        </div>
      </section>

      {/* Rule Catalog Summary Table */}
      <section aria-labelledby="catalog-heading" className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/[0.09] dark:bg-[#0E0E11]">
        <h2 id="catalog-heading" className="font-display text-xl font-bold text-zinc-950 dark:text-white">
          Auditable Rule Catalog ({allRules.length} Rules)
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-xs font-semibold text-zinc-500 dark:border-white/[0.08] dark:text-zinc-400">
                <th className="py-2.5 pr-4">Rule ID</th>
                <th className="py-2.5 pr-4">Threat Type</th>
                <th className="py-2.5 pr-4">Description</th>
                <th className="py-2.5 text-right">Weight</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.06]">
              {allRules.map((rule) => (
                <tr key={rule.id} className="hover:bg-zinc-50 dark:hover:bg-white/[0.03]">
                  <td className="py-2.5 pr-4 font-mono text-xs font-medium text-zinc-950 whitespace-nowrap dark:text-[#FF8A6B]">
                    {rule.id}
                  </td>
                  <td className="py-2.5 pr-4 text-xs text-zinc-600 whitespace-nowrap dark:text-zinc-400">
                    {rule.threatType.replace('_', ' ')}
                  </td>
                  <td className="py-2.5 pr-4 text-xs text-zinc-700 dark:text-zinc-300">
                    <span className="font-semibold text-zinc-950 dark:text-zinc-100">{rule.title}</span> — {rule.explanation}
                  </td>
                  <td className="py-2.5 text-right font-mono text-xs font-semibold text-zinc-950 tabular-nums dark:text-zinc-100">
                    {rule.weight.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
