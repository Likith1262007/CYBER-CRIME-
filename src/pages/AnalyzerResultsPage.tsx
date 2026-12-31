import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  Info,
  PhoneCall,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { HighlightedText } from '../components/HighlightedText';
import { RiskGauge } from '../components/RiskGauge';
import type { Translations } from '../data/i18n';
import type { AnalysisResult } from '../engine/types';
import { buildAnalysisPdfBlob, buildPlainTextReport } from '../utils/pdfExport';

export interface AnalysisSourceMeta {
  kind: 'text' | 'audio';
  fileName?: string;
  audioUrl?: string | null;
}

interface AnalyzerResultsPageProps {
  result: AnalysisResult;
  analyzedText: string;
  analysisSource?: AnalysisSourceMeta;
  onAnalyzeAnother: () => void;
  t: Translations;
}

const FEEDBACK_STORAGE_KEY = 'cybershield_local_feedback_stats_v1';

export function AnalyzerResultsPage({
  result,
  analyzedText,
  analysisSource,
  onAnalyzeAnother,
  t,
}: AnalyzerResultsPageProps) {
  const [copied, setCopied] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [feedbackVote, setFeedbackVote] = useState<'up' | 'down' | null>(null);

  useEffect(() => {
    setCopied(false);
    setCheckedSteps({});
    setFeedbackVote(null);
  }, [result]);

  const handleCopyReport = async () => {
    const reportText = buildPlainTextReport(result);
    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = reportText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownloadPdf = () => {
    const blob = buildAnalysisPdfBlob(result);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cybershield-report-${result.band.toLowerCase()}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleFeedback = (vote: 'up' | 'down') => {
    setFeedbackVote(vote);
    try {
      const existingRaw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
      const parsed = existingRaw ? (JSON.parse(existingRaw) as { up: number; down: number }) : { up: 0, down: 0 };
      const updated = {
        up: parsed.up + (vote === 'up' ? 1 : 0),
        down: parsed.down + (vote === 'down' ? 1 : 0),
      };
      localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage failures in restricted contexts
    }
  };

  const actionChecklist = [
    t.recommendations.doNotClick,
    t.recommendations.doNotPay,
    t.recommendations.doNotShareOtp,
    t.recommendations.verifyOfficial,
    t.recommendations.endVideoCall,
    t.recommendations.doNotInstallApk,
  ];

  const localizedVerdict = t.verdicts[result.band];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onAnalyzeAnother}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-white/[0.12] dark:bg-[#0E0E11] dark:text-zinc-200 dark:hover:bg-white/[0.08]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.results.analyzeAnother}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyReport}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-white/[0.12] dark:bg-[#0E0E11] dark:text-zinc-200 dark:hover:bg-white/[0.08]"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-500" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            <span>{copied ? t.results.copied : t.results.copyReport}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#EF4423] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#D83A1B]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{t.results.downloadPdf}</span>
          </button>
        </div>
      </div>

      {/* Primary Summary Grid */}
      <section aria-label="Risk summary" className="mt-6 grid gap-5 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-4">
          <RiskGauge
            score={result.overallScore}
            band={result.band}
            bandLabel={t.bands[result.band]}
            scoreLabel={t.results.riskScoreLabel}
          />
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-8 dark:border-white/[0.09] dark:bg-[#0E0E11]">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>
                {t.results.confidenceLabel}: <strong className="text-zinc-900 dark:text-zinc-100">{result.confidence}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>{result.inputSummary.analyzedLength.toLocaleString()} chars analyzed</span>
              {analysisSource?.kind === 'audio' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-zinc-700 dark:text-zinc-200">
                    {t.results.audioSourceLabel}: {analysisSource.fileName || 'Audio file'}
                  </span>
                </>
              )}
              {result.inputSummary.truncated && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-700 dark:text-amber-400">Input truncated to 12,000 characters</span>
                </>
              )}
            </div>

            <h1 className="font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
              {localizedVerdict}
            </h1>

            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              {result.confidenceReason}
            </p>
          </div>

          {/* Disclaimer */}
          <div className="mt-6 flex items-start gap-2.5 border-t border-zinc-200 pt-4 text-xs leading-relaxed text-zinc-600 dark:border-white/[0.08] dark:text-zinc-400">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
            <span>{result.disclaimer}</span>
          </div>
        </div>
      </section>

      {/* Breakdown Cards: Phishing/URL, Digital Arrest/Text, Malicious App */}
      <section aria-labelledby="breakdown-heading" className="mt-8">
        <h2 id="breakdown-heading" className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
          {t.results.subScoresHeading}
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {[
            {
              title: t.results.phishingRisk,
              score: result.subScores.phishing,
              detail: `URL analyzer score: ${result.subScores.url}/100 · ${result.entities.urls.length} link(s) found`,
            },
            {
              title: t.results.digitalArrestRisk,
              score: result.subScores.digital_arrest,
              detail: result.textAnalysis.isDigitalArrestCombo
                ? `Multi-stage pattern: ${result.textAnalysis.digitalArrestCategories.length} categories co-occurring`
                : `Text analyzer score: ${result.subScores.text}/100`,
            },
            {
              title: t.results.maliciousAppRisk,
              score: result.subScores.malicious_app,
              detail: `App analyzer score: ${result.subScores.app}/100 · ${result.appAnalysis.apkFiles.length} APK(s), ${result.appAnalysis.dangerousPermissions.length} risky permission(s)`,
            },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/[0.09] dark:bg-[#0E0E11]"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{card.title}</h3>
                <span className="font-mono text-lg font-bold text-zinc-950 tabular-nums dark:text-white">
                  {card.score}
                  <span className="text-xs font-normal text-zinc-500">/100</span>
                </span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-white/[0.08]">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    card.score >= 85
                      ? 'bg-[#EF4423]'
                      : card.score >= 60
                      ? 'bg-orange-500'
                      : card.score >= 30
                      ? 'bg-amber-500'
                      : 'bg-emerald-600'
                  }`}
                  style={{ width: `${card.score === 0 ? 0 : Math.max(4, card.score)}%` }}
                />
              </div>
              <p className="mt-3 text-xs text-zinc-600 dark:text-zinc-400">{card.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why This Score + Highlighted Text */}
      <section className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-6 dark:border-white/[0.09] dark:bg-[#0E0E11]">
          <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
            {t.results.whyThisScore}
          </h2>

          {result.topReasons.length === 0 ? (
            <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
              {t.results.noIndicatorsFound}. No phishing URLs, digital arrest combinations, or malicious APK rules fired on this input.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-zinc-200 dark:divide-white/[0.08]">
              {result.topReasons.map((rule) => (
                <li key={rule.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                      {rule.title}
                    </span>
                    <span className="font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                      {rule.id} · weight {rule.weight.toFixed(2)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">{rule.explanation}</p>
                  {rule.evidence.length > 0 && (
                    <p className="mt-1.5 font-mono text-xs text-[#C22E1D] dark:text-[#FF8A6B]">
                      Matched: {rule.evidence.join(' · ')}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-6 lg:col-span-6">
          {/* Highlighted Submitted Text / Call Transcript */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/[0.09] dark:bg-[#0E0E11]">
            <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
              {analysisSource?.kind === 'audio'
                ? t.results.audioTranscriptHeading
                : t.results.highlightedInput}
            </h2>
            {analysisSource?.kind === 'audio' && analysisSource.audioUrl && (
              <div className="mt-3">
                <p className="mb-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {t.results.audioPlaybackHeading}
                </p>
                <audio
                  controls
                  preload="metadata"
                  src={analysisSource.audioUrl}
                  className="w-full"
                  aria-label={t.results.audioPlaybackHeading}
                />
              </div>
            )}
            <div className="mt-4 border-t border-zinc-200 pt-4 dark:border-white/[0.08]">
              <HighlightedText text={analyzedText} highlights={result.highlights} />
            </div>
          </div>

          {/* Extracted Technical Indicators */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/[0.09] dark:bg-[#0E0E11]">
            <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-white">
              {t.results.extractedIndicators}
            </h2>
            <dl className="mt-3 space-y-2.5 text-xs">
              <div className="flex justify-between gap-4 border-b border-zinc-100 pb-2 dark:border-white/[0.07]">
                <dt className="font-medium text-zinc-500 dark:text-zinc-400">URLs / Domains</dt>
                <dd className="text-right font-mono text-zinc-900 dark:text-zinc-200">
                  {result.urlFindings.length > 0
                    ? result.urlFindings
                        .map((u) => `${u.hostname}${u.isAllowlisted ? ' (official)' : ''}`)
                        .join(', ')
                    : 'None'}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-zinc-100 pb-2 dark:border-white/[0.07]">
                <dt className="font-medium text-zinc-500 dark:text-zinc-400">Phone Numbers</dt>
                <dd className="text-right font-mono text-zinc-900 dark:text-zinc-200">
                  {result.entities.phones.length > 0 ? result.entities.phones.join(', ') : 'None'}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-zinc-100 pb-2 dark:border-white/[0.07]">
                <dt className="font-medium text-zinc-500 dark:text-zinc-400">UPI IDs / Emails</dt>
                <dd className="text-right font-mono text-zinc-900 dark:text-zinc-200">
                  {[...result.entities.upiIds, ...result.entities.emails].join(', ') || 'None'}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="font-medium text-zinc-500 dark:text-zinc-400">APK Files / Packages</dt>
                <dd className="text-right font-mono text-zinc-900 dark:text-zinc-200">
                  {[...result.appAnalysis.apkFiles, ...result.entities.packageIds].join(', ') || 'None'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* What To Do Now Checklist + Report Actions */}
      <section className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-7 dark:border-white/[0.09] dark:bg-[#0E0E11]">
          <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
            {t.results.whatToDoNow}
          </h2>
          <ul className="mt-4 space-y-2.5">
            {actionChecklist.map((item, idx) => (
              <li key={idx}>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl p-2 transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.04]">
                  <input
                    type="checkbox"
                    checked={Boolean(checkedSteps[idx])}
                    onChange={() =>
                      setCheckedSteps((prev) => ({
                        ...prev,
                        [idx]: !prev[idx],
                      }))
                    }
                    className="mt-1 h-4 w-4 rounded border-zinc-300 text-[#EF4423] accent-[#EF4423] focus:ring-[#EF4423]"
                  />
                  <span
                    className={`text-sm leading-relaxed ${
                      checkedSteps[idx]
                        ? 'text-zinc-400 line-through dark:text-zinc-500'
                        : 'text-zinc-700 dark:text-zinc-200'
                    }`}
                  >
                    {item}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-between gap-6 rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-5 dark:border-white/[0.09] dark:bg-[#0E0E11]">
          <div>
            <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
              {t.results.reportButtonsHeading}
            </h2>
            <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-300">
              In India, fast reporting within the first 1–2 hours helps banks freeze fraudulent transfers.
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <a
                href="tel:1930"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#EF4423] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D83A1B]"
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                <span>{t.results.call1930}</span>
              </a>
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-white/[0.14] dark:bg-[#141418] dark:text-zinc-100 dark:hover:bg-[#1E1E24]"
              >
                <span>{t.results.openCybercrime}</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Local-only accuracy feedback */}
          <div className="border-t border-zinc-200 pt-4 dark:border-white/[0.08]">
            <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              {t.results.feedbackQuestion}
            </p>
            {feedbackVote ? (
              <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {t.results.feedbackThanks}
              </p>
            ) : (
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleFeedback('up')}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-zinc-200 px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-white/[0.12] dark:text-zinc-200 dark:hover:bg-white/[0.08]"
                >
                  <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.results.feedbackYes}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleFeedback('down')}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-zinc-200 px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-white/[0.12] dark:text-zinc-200 dark:hover:bg-white/[0.08]"
                >
                  <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.results.feedbackNo}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
