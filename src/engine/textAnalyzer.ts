import { TEXT_RULES } from '../data/rules';
import type { HighlightSpan, TextAnalysisResult, TriggeredRule } from './types';

// Educational, news reporting, or official awareness framing cues
const ADVISORY_CONTEXT_PATTERNS: RegExp[] = [
  /\b(?:cyber\s+police|police\s+warn|issued\s+(?:an\s+)?advisory|citizens?\s+(?:are\s+)?warned|scammers?\s+(?:often|typically|usually|impersonate)|fraudsters?\s+(?:impersonate|pretend|use)|victims?\s+(?:lost|reported)|beware\s+of|how\s+to\s+stay\s+safe|awareness\s+campaign|news\s+report|according\s+to\s+police|never\s+share\s+(?:your\s+)?otp|do\s+not\s+install\s+unknown\s+apk|report\s+(?:such\s+)?(?:calls|incidents|scams)\s+(?:to|at|on)\s+(?:1930|cybercrime\.gov\.in))\b/gi,
  /\b(?:saavdhan\s+rahein|jagrukta|cyber\s+jaagrukta)\b/gi,
];

// Official benign transaction alert markers
const BENIGN_ALERT_PATTERNS: RegExp[] = [
  /\b(?:debited\s+from\s+a\/c|credited\s+to\s+a\/c|avl\s*bal|available\s+balance)\b/gi,
  /\b(?:if\s+not\s+done\s+by\s+you|if\s+not\s+you)\b[^.!?\n]{0,40}\b(?:call\s+1800|block\s+card\s+via|visit\s+(?:sbi|hdfcbank|icicibank)\.(?:co\.in|com))\b/gi,
];

export function analyzeText(displaySafeText: string, hasMaliciousUrlOrApk: boolean): TextAnalysisResult {
  if (!displaySafeText) {
    return {
      score: 0,
      triggeredRules: [],
      highlights: [],
      digitalArrestCategories: [],
      isDigitalArrestCombo: false,
      advisoryContextDetected: false,
    };
  }

  const triggeredRules: TriggeredRule[] = [];
  const highlights: HighlightSpan[] = [];

  for (const rule of TEXT_RULES) {
    const evidenceSet = new Set<string>();

    for (const pattern of rule.patterns) {
      const regex = new RegExp(pattern.source, pattern.flags);
      for (const match of displaySafeText.matchAll(regex)) {
        const matchedText = match[0];
        const start = match.index ?? 0;
        const end = start + matchedText.length;
        if (matchedText.trim().length > 0) {
          evidenceSet.add(matchedText.trim());
          highlights.push({
            start,
            end,
            text: matchedText,
            ruleId: rule.id,
            category: rule.category,
            threatType: rule.threatType,
          });
        }
      }
    }

    if (evidenceSet.size > 0) {
      triggeredRules.push({
        id: rule.id,
        category: rule.category,
        threatType: rule.threatType,
        weight: rule.weight,
        isWeakSignal: Boolean(rule.isWeakSignal),
        title: rule.title,
        explanation: rule.explanation,
        evidence: Array.from(evidenceSet).slice(0, 4),
      });
    }
  }

  // Merge overlapping highlight spans deterministically (keep earliest/longest)
  highlights.sort((a, b) => a.start - b.start || b.end - a.end);
  const mergedHighlights: HighlightSpan[] = [];
  for (const span of highlights) {
    const last = mergedHighlights[mergedHighlights.length - 1];
    if (!last || span.start >= last.end) {
      mergedHighlights.push(span);
    }
  }

  // Digital Arrest multi-stage detection:
  // Authority impersonation, fear/legal threat, secrecy/isolation, video call pressure, financial demand
  const daBuckets = new Set<string>();
  for (const r of triggeredRules) {
    if (r.id === 'TXT-AUTH-01') daBuckets.add('authority_claim');
    if (r.id === 'TXT-FEAR-01') daBuckets.add('alleged_crime');
    if (r.id === 'TXT-SEC-01') daBuckets.add('secrecy_isolation');
    if (r.id === 'TXT-AUTH-02') daBuckets.add('video_call');
    if (r.id === 'TXT-FIN-01') daBuckets.add('payment_demand');
  }

  const digitalArrestCategories = Array.from(daBuckets);
  const isDigitalArrestCombo = digitalArrestCategories.length >= 3;

  // Check for journalistic/educational/official benign framing ONLY when no malicious URL or APK exists
  const advisoryHits = ADVISORY_CONTEXT_PATTERNS.reduce((count, rx) => {
    const matches = displaySafeText.match(new RegExp(rx.source, rx.flags));
    return count + (matches ? matches.length : 0);
  }, 0);

  const benignAlertHits = BENIGN_ALERT_PATTERNS.reduce((count, rx) => {
    const matches = displaySafeText.match(new RegExp(rx.source, rx.flags));
    return count + (matches ? matches.length : 0);
  }, 0);

  const advisoryContextDetected = !hasMaliciousUrlOrApk && (advisoryHits >= 2 || benignAlertHits >= 1);

  const rawWeightSum = triggeredRules.reduce((sum, r) => sum + r.weight, 0) + (isDigitalArrestCombo ? 1.45 : 0);
  const effectiveWeight = advisoryContextDetected ? rawWeightSum * 0.25 : rawWeightSum;

  const textScore =
    triggeredRules.length === 0
      ? 0
      : Math.min(100, Math.round((1 / (1 + Math.exp(-(-1.95 + effectiveWeight * 1.15)))) * 100));

  return {
    score: textScore,
    triggeredRules,
    highlights: advisoryContextDetected ? [] : mergedHighlights,
    digitalArrestCategories,
    isDigitalArrestCombo,
    advisoryContextDetected,
  };
}
