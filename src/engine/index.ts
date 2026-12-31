import { SCORING_CONFIG } from '../data/rules';
import { analyzeAppIndicators } from './appAnalyzer';
import { extractEntities } from './extractor';
import { normalizeInput, redactSensitiveNumbers } from './normalize';
import { NOOP_THREAT_FEED } from './rules';
import { fuseScores } from './scoring';
import { analyzeText } from './textAnalyzer';
import type { AnalysisRequest, AnalysisResult } from './types';
import { analyzeUrls } from './urlAnalyzer';

export type { AnalysisRequest, AnalysisResult } from './types';
export { normalizeInput, redactSensitiveNumbers } from './normalize';
export { extractEntities, deobfuscateUrlCandidate } from './extractor';
export { analyzeUrl, analyzeUrls, levenshteinDistance, parseDomainParts } from './urlAnalyzer';
export { analyzeText } from './textAnalyzer';
export { analyzeAppIndicators } from './appAnalyzer';
export { fuseScores, getRiskBand } from './scoring';
export { getAllRuleDefinitions, NOOP_THREAT_FEED } from './rules';

const DISCLAIMER =
  'Automated static analysis cannot guarantee safety. Scammers constantly invent new scripts and domains. Always verify independently via official bank/government channels.';

function buildRecommendedActions(band: AnalysisResult['band'], primaryThreat: AnalysisResult['primaryThreat']): string[] {
  const base = [
    'Do not click any link or reply to the sender directly.',
    'Never share OTP, ATM PIN, UPI PIN, CVV, or Aadhaar OTP with anyone.',
    'Verify independently by calling the official number on the back of your bank card or typing the official website address manually.',
  ];

  if (primaryThreat === 'digital_arrest' || band === 'Critical' || band === 'High') {
    return [
      'End the video or phone call immediately — Indian police, CBI, ED, and TRAI never conduct "digital arrests" or demand money on video calls.',
      'Do not transfer money to any "RBI verification", "escrow", or "safe custody" account.',
      ...base,
      'Report immediately by calling 1930 or filing a complaint at cybercrime.gov.in.',
    ];
  }

  if (primaryThreat === 'malicious_app') {
    return [
      'Do not download or install any .apk file received via WhatsApp, SMS, or Telegram.',
      'Never install screen-sharing apps (AnyDesk, TeamViewer, QuickSupport) for someone calling about KYC, refunds, or challans.',
      'If already installed, switch your phone to Airplane Mode, uninstall the unknown app, and run a security scan.',
      ...base,
    ];
  }

  return base;
}

/**
 * Main deterministic static analysis entrypoint.
 * Never fetches, opens, or executes any submitted URL or file.
 */
export function analyzeInput(request: AnalysisRequest): AnalysisResult {
  const norm = normalizeInput(request.text, SCORING_CONFIG.maxInputLength);
  const permNorm = normalizeInput(request.permissionsText ?? '', 4000);

  if (!norm.normalized && !permNorm.normalized) {
    return {
      inputSummary: {
        analyzedLength: 0,
        truncated: false,
        isEmpty: true,
        redactedPreview: '',
      },
      overallScore: 0,
      band: 'Low',
      confidence: 'Low',
      confidenceReason: 'No message, URL, or permission text was provided to analyze.',
      primaryThreat: 'none',
      subScores: {
        phishing: 0,
        digital_arrest: 0,
        malicious_app: 0,
        url: 0,
        text: 0,
        app: 0,
      },
      verdictHeadline: 'No significant indicators found',
      disclaimer: DISCLAIMER,
      topReasons: [],
      allTriggeredRules: [],
      entities: { urls: [], phones: [], upiIds: [], emails: [], apkFiles: [], packageIds: [] },
      urlFindings: [],
      textAnalysis: {
        score: 0,
        triggeredRules: [],
        highlights: [],
        digitalArrestCategories: [],
        isDigitalArrestCombo: false,
        advisoryContextDetected: false,
      },
      appAnalysis: {
        apkFiles: [],
        packageIds: [],
        dangerousPermissions: [],
        signals: [],
        score: 0,
      },
      highlights: [],
      threatFeedMatches: [],
      recommendedActions: [
        'Paste a suspicious SMS, WhatsApp message, URL, or Android permission list to inspect risk indicators.',
      ],
    };
  }

  // Extract entities on normalized text (and preserve displaySafeText positions for highlighting)
  const entities = extractEntities(norm.displaySafeText);
  const urlFindings = analyzeUrls(entities.urls);
  const appAnalysis = analyzeAppIndicators(entities, urlFindings, permNorm.displaySafeText);

  const hasMaliciousUrlOrApk =
    urlFindings.some((u) => u.signals.some((s) => !s.isWeakSignal)) || appAnalysis.apkFiles.length > 0;

  const textAnalysis = analyzeText(norm.displaySafeText, hasMaliciousUrlOrApk);

  const threatProvider = request.threatFeed ?? NOOP_THREAT_FEED;
  const indicatorsToLookup = [
    ...urlFindings.map((u) => u.hostname),
    ...entities.phones,
    ...entities.upiIds,
  ];
  const threatFeedMatches = threatProvider.lookupIndicators(indicatorsToLookup);

  const fusion = fuseScores({
    urlFindings,
    textAnalysis,
    appAnalysis,
    threatFeedMatches,
  });

  const redacted = redactSensitiveNumbers(norm.displaySafeText);
  const redactedPreview = redacted.length > 220 ? `${redacted.slice(0, 220)}…` : redacted;

  // Merge flagged non-allowlisted URL spans with text highlights so URL-only inputs highlight properly
  const urlHighlights = urlFindings
    .filter((finding) => !finding.isAllowlisted && finding.signals.length > 0)
    .map((finding) => {
      const entity = entities.urls.find((u) => u.raw === finding.raw && u.canonical === finding.canonical);
      if (!entity) return null;
      const topRule = finding.signals.reduce((best, curr) => (curr.weight > best.weight ? curr : best), finding.signals[0]);
      return {
        start: entity.startIndex,
        end: entity.endIndex,
        text: entity.raw,
        ruleId: topRule.id,
        category: topRule.category,
        threatType: topRule.threatType,
      };
    })
    .filter((h): h is NonNullable<typeof h> => h !== null);

  const combinedHighlights = [...textAnalysis.highlights, ...urlHighlights]
    .sort((a, b) => a.start - b.start || b.end - a.end);
  const mergedHighlights: typeof combinedHighlights = [];
  for (const span of combinedHighlights) {
    const last = mergedHighlights[mergedHighlights.length - 1];
    if (!last || span.start >= last.end) {
      mergedHighlights.push(span);
    }
  }

  return {
    inputSummary: {
      analyzedLength: norm.displaySafeText.length,
      truncated: norm.truncated,
      isEmpty: false,
      redactedPreview,
    },
    overallScore: fusion.overallScore,
    band: fusion.band,
    confidence: fusion.confidence,
    confidenceReason: fusion.confidenceReason,
    primaryThreat: fusion.primaryThreat,
    subScores: fusion.subScores,
    verdictHeadline: fusion.verdictHeadline,
    disclaimer: DISCLAIMER,
    topReasons: fusion.topReasons,
    allTriggeredRules: fusion.allTriggeredRules,
    entities,
    urlFindings,
    textAnalysis,
    appAnalysis,
    highlights: textAnalysis.advisoryContextDetected ? [] : mergedHighlights,
    threatFeedMatches,
    recommendedActions: buildRecommendedActions(fusion.band, fusion.primaryThreat),
  };
}

/**
 * Simple deterministic sliding-window client-side rate limiter.
 */
export class ClientRateLimiter {
  private timestamps: number[] = [];
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests = 20, windowMs = 10_000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  public allow(now = Date.now()): boolean {
    this.timestamps = this.timestamps.filter((t) => now - t < this.windowMs);
    if (this.timestamps.length >= this.maxRequests) {
      return false;
    }
    this.timestamps.push(now);
    return true;
  }
}
