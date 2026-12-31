import { COMBO_RULES, SCORING_CONFIG, type ThreatType } from '../data/rules';
import type {
  AppFinding,
  ConfidenceLevel,
  RiskBand,
  TextAnalysisResult,
  ThreatFeedResult,
  TriggeredRule,
  UrlFinding,
} from './types';

function logistic(logit: number): number {
  return 1 / (1 + Math.exp(-logit));
}

export function getRiskBand(score: number): RiskBand {
  if (score >= SCORING_CONFIG.bands.critical.min) return 'Critical';
  if (score >= SCORING_CONFIG.bands.high.min) return 'High';
  if (score >= SCORING_CONFIG.bands.medium.min) return 'Medium';
  return 'Low';
}

export interface FusionOutput {
  overallScore: number;
  band: RiskBand;
  confidence: ConfidenceLevel;
  confidenceReason: string;
  primaryThreat: ThreatType | 'none';
  subScores: {
    phishing: number;
    digital_arrest: number;
    malicious_app: number;
    url: number;
    text: number;
    app: number;
  };
  allTriggeredRules: TriggeredRule[];
  topReasons: TriggeredRule[];
  verdictHeadline: string;
}

export function fuseScores(params: {
  urlFindings: UrlFinding[];
  textAnalysis: TextAnalysisResult;
  appAnalysis: AppFinding;
  threatFeedMatches: ThreatFeedResult[];
}): FusionOutput {
  const { urlFindings, textAnalysis, appAnalysis, threatFeedMatches } = params;

  const urlSignals = urlFindings.flatMap((u) => u.signals);
  const comboRules: TriggeredRule[] = [];

  // Hard combination pattern checks
  const hasStrongUrlSignal = urlSignals.some((s) => !s.isWeakSignal);
  const hasUrgencyOrCredentialText = textAnalysis.triggeredRules.some(
    (r) => r.category === 'urgency' || r.category === 'credential_harvesting' || r.category === 'fear_threat'
  );

  if (textAnalysis.isDigitalArrestCombo && !textAnalysis.advisoryContextDetected) {
    comboRules.push({
      ...COMBO_RULES.DIGITAL_ARREST_COMBO,
      isWeakSignal: false,
      evidence: textAnalysis.digitalArrestCategories.map((c) => c.replace('_', ' ')),
    });
  }

  if (hasStrongUrlSignal && hasUrgencyOrCredentialText && !textAnalysis.advisoryContextDetected) {
    comboRules.push({
      ...COMBO_RULES.PHISHING_BRAND_URGENCY_COMBO,
      isWeakSignal: false,
      evidence: ['Suspicious/impersonating URL paired with urgent or credential lure'],
    });
  }

  if (appAnalysis.signals.length > 0 && (textAnalysis.triggeredRules.length > 0 || appAnalysis.dangerousPermissions.length >= 2)) {
    comboRules.push({
      ...COMBO_RULES.MALICIOUS_APK_COMBO,
      isWeakSignal: false,
      evidence: [
        ...appAnalysis.apkFiles,
        ...appAnalysis.dangerousPermissions.slice(0, 2),
      ].filter(Boolean),
    });
  }

  // Deduplicate rules by ID while merging evidence
  const ruleMap = new Map<string, TriggeredRule>();
  const allRaw = [
    ...comboRules,
    ...urlSignals,
    ...textAnalysis.triggeredRules,
    ...appAnalysis.signals,
  ];

  for (const r of allRaw) {
    const existing = ruleMap.get(r.id);
    if (existing) {
      const mergedEvidence = Array.from(new Set([...existing.evidence, ...r.evidence])).slice(0, 5);
      ruleMap.set(r.id, { ...existing, evidence: mergedEvidence });
    } else {
      ruleMap.set(r.id, { ...r });
    }
  }

  const allTriggeredRules = Array.from(ruleMap.values()).sort((a, b) => b.weight - a.weight);

  // Apply advisory dampening if text had educational/news framing and no URL/APK payload fired
  const effectiveRules = textAnalysis.advisoryContextDetected
    ? allTriggeredRules.map((r) => ({ ...r, weight: r.weight * SCORING_CONFIG.advisoryDampeningFactor }))
    : allTriggeredRules;

  const threatFeedBoost = threatFeedMatches.some((m) => m.matched) ? 1.8 : 0;

  // Logistic fusion: P = 1 / (1 + e^-(b + sum(w_i * x_i)))
  const weightSum = effectiveRules.reduce((sum, r) => sum + r.weight, 0) + threatFeedBoost;
  let overallScore =
    effectiveRules.length === 0 && threatFeedBoost === 0
      ? 0
      : Math.round(logistic(SCORING_CONFIG.bias + weightSum) * 100);

  // Hard floor overrides for unmistakable multi-stage combinations
  if (textAnalysis.isDigitalArrestCombo && !textAnalysis.advisoryContextDetected) {
    overallScore = Math.max(overallScore, 86);
  }
  if (appAnalysis.apkFiles.length > 0 && (hasUrgencyOrCredentialText || appAnalysis.dangerousPermissions.length > 0)) {
    overallScore = Math.max(overallScore, 78);
  }
  if (
    urlSignals.some((s) => s.id === 'URL-BRD-01' || s.id === 'URL-BRD-02' || s.id === 'URL-BRD-03' || s.id === 'URL-LEX-03') &&
    hasUrgencyOrCredentialText
  ) {
    overallScore = Math.max(overallScore, 76);
  }
  if (appAnalysis.dangerousPermissions.length >= 2) {
    overallScore = Math.max(overallScore, 72);
  }

  // Standalone malicious URL floors (when users paste a suspicious link without SMS text)
  const urlRuleIds = new Set(urlSignals.map((s) => s.id));
  if (urlRuleIds.has('URL-LEX-03')) {
    overallScore = Math.max(overallScore, 78);
  }
  if (urlRuleIds.has('URL-LEX-01')) {
    overallScore = Math.max(
      overallScore,
      urlRuleIds.has('URL-LEX-08') || urlRuleIds.has('URL-LEX-07') || urlRuleIds.has('URL-LEX-09') ? 76 : 62
    );
  }
  if (urlRuleIds.has('URL-LEX-02')) {
    overallScore = Math.max(overallScore, urlRuleIds.has('URL-BRD-03') ? 82 : 72);
  }
  if (urlRuleIds.has('URL-BRD-01') || urlRuleIds.has('URL-BRD-03')) {
    overallScore = Math.max(overallScore, 72);
  }
  if (urlRuleIds.has('URL-BRD-02')) {
    overallScore = Math.max(
      overallScore,
      urlRuleIds.has('URL-LEX-05') || urlRuleIds.has('URL-LEX-06') || urlRuleIds.has('URL-LEX-08') ? 74 : 66
    );
  }
  if (urlRuleIds.has('URL-BRD-04')) {
    overallScore = Math.max(overallScore, urlRuleIds.has('URL-LEX-08') ? 64 : 48);
  }
  if (urlRuleIds.has('URL-LEX-08')) {
    overallScore = Math.max(
      overallScore,
      urlRuleIds.has('URL-LEX-05') || urlRuleIds.has('URL-LEX-06') || urlRuleIds.has('URL-LEX-09') ? 62 : 46
    );
  }
  if (urlRuleIds.has('URL-LEX-06') && urlSignals.length >= 2) {
    overallScore = Math.max(overallScore, 64);
  }
  if (
    appAnalysis.apkFiles.length > 0 &&
    (urlRuleIds.has('URL-LEX-05') || appAnalysis.signals.some((s) => s.weight >= 1.7))
  ) {
    overallScore = Math.max(overallScore, 70);
  }

  overallScore = Math.max(0, Math.min(100, overallScore));

  // Threat-type sub-scores
  const calcThreatScore = (type: ThreatType): number => {
    const typeRules = effectiveRules.filter((r) => r.threatType === type);
    if (typeRules.length === 0) return 0;
    const sum = typeRules.reduce((acc, r) => acc + r.weight, 0);
    return Math.min(100, Math.round(logistic(-2.0 + sum * 1.25) * 100));
  };

  let phishingScore = calcThreatScore('phishing');
  let digitalArrestScore = calcThreatScore('digital_arrest');
  let maliciousAppScore = calcThreatScore('malicious_app');

  if (textAnalysis.isDigitalArrestCombo && !textAnalysis.advisoryContextDetected) {
    digitalArrestScore = Math.max(digitalArrestScore, overallScore);
  }
  if (appAnalysis.apkFiles.length > 0 || appAnalysis.dangerousPermissions.length >= 2) {
    maliciousAppScore = Math.max(maliciousAppScore, appAnalysis.score);
  }
  if (urlFindings.some((u) => u.signals.length > 0)) {
    phishingScore = Math.max(phishingScore, ...urlFindings.map((u) => u.score));
  }

  const maxUrlScore = urlFindings.length > 0 ? Math.max(...urlFindings.map((u) => u.score)) : 0;

  // Determine primary threat
  let primaryThreat: ThreatType | 'none' = 'none';
  if (overallScore >= 30 || allTriggeredRules.length > 0) {
    const pairs: Array<[ThreatType, number]> = [
      ['digital_arrest', digitalArrestScore],
      ['malicious_app', maliciousAppScore],
      ['phishing', phishingScore],
    ];
    pairs.sort((a, b) => b[1] - a[1]);
    if (pairs[0][1] > 0) {
      primaryThreat = pairs[0][0];
    }
  }

  // Confidence calculation: low when only 1 weak signal fired or zero signals
  const nonWeakCount = allTriggeredRules.filter((r) => !r.isWeakSignal).length;
  const totalCount = allTriggeredRules.length;
  let confidence: ConfidenceLevel = 'High';
  let confidenceReason = 'Multiple corroborating risk indicators were detected across text, links, or app patterns.';

  if (totalCount === 0 || textAnalysis.advisoryContextDetected) {
    confidence = 'Medium';
    confidenceReason = textAnalysis.advisoryContextDetected
      ? 'Input reads like news reporting or an awareness advisory rather than a direct scam attempt.'
      : 'No known scam indicators matched; verify sender independently before acting.';
  } else if (totalCount === 1 && allTriggeredRules[0].isWeakSignal) {
    confidence = 'Low';
    confidenceReason = 'Only one weak indicator (such as a shortened link or TLD) fired without supporting scam cues.';
  } else if (nonWeakCount <= 1 && totalCount <= 2) {
    confidence = 'Medium';
    confidenceReason = 'A limited number of indicators matched; verify the sender through official channels.';
  }

  const band = getRiskBand(overallScore);

  // Never say "safe"! Always use "No significant indicators found" for Low band.
  let verdictHeadline = 'No significant indicators found';
  if (band === 'Critical') {
    verdictHeadline = 'Critical risk indicators detected — treat as likely scam';
  } else if (band === 'High') {
    verdictHeadline = 'High risk indicators detected — do not engage or pay';
  } else if (band === 'Medium') {
    verdictHeadline = 'Moderate risk indicators detected — verify independently';
  }

  const topReasons = textAnalysis.advisoryContextDetected ? [] : allTriggeredRules.slice(0, 6);

  return {
    overallScore,
    band,
    confidence,
    confidenceReason,
    primaryThreat,
    subScores: {
      phishing: phishingScore,
      digital_arrest: digitalArrestScore,
      malicious_app: maliciousAppScore,
      url: maxUrlScore,
      text: textAnalysis.score,
      app: appAnalysis.score,
    },
    allTriggeredRules,
    topReasons,
    verdictHeadline,
  };
}
