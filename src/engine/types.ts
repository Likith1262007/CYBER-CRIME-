import type { RuleCategory, ThreatType } from '../data/rules';

export type RiskBand = 'Low' | 'Medium' | 'High' | 'Critical';
export type ConfidenceLevel = 'Low' | 'Medium' | 'High';

export interface NormalizedInput {
  original: string;
  normalized: string;
  displaySafeText: string;
  truncated: boolean;
  originalLength: number;
}

export interface ExtractedUrl {
  raw: string;
  canonical: string;
  wasObfuscated: boolean;
  startIndex: number;
  endIndex: number;
}

export interface ExtractedEntities {
  urls: ExtractedUrl[];
  phones: string[];
  upiIds: string[];
  emails: string[];
  apkFiles: string[];
  packageIds: string[];
}

export interface HighlightSpan {
  start: number;
  end: number;
  text: string;
  ruleId: string;
  category: RuleCategory;
  threatType: ThreatType;
}

export interface TriggeredRule {
  id: string;
  category: RuleCategory;
  threatType: ThreatType;
  weight: number;
  isWeakSignal: boolean;
  title: string;
  explanation: string;
  evidence: string[];
}

export interface UrlLexicalFeatures {
  length: number;
  dotCount: number;
  hyphenCount: number;
  subdomainDepth: number;
  hasAtSymbol: boolean;
  isIpHost: boolean;
  hasNonStandardPort: boolean;
  domainEntropy: number;
  digitRatio: number;
}

export interface UrlFinding {
  raw: string;
  canonical: string;
  hostname: string;
  registeredDomain: string;
  tld: string;
  isAllowlisted: boolean;
  wasObfuscated: boolean;
  lexical: UrlLexicalFeatures;
  matchedBrand?: string;
  signals: TriggeredRule[];
  score: number;
}

export interface TextAnalysisResult {
  score: number;
  triggeredRules: TriggeredRule[];
  highlights: HighlightSpan[];
  digitalArrestCategories: string[];
  isDigitalArrestCombo: boolean;
  advisoryContextDetected: boolean;
}

export interface AppFinding {
  apkFiles: string[];
  packageIds: string[];
  dangerousPermissions: string[];
  signals: TriggeredRule[];
  score: number;
}

export interface ThreatFeedResult {
  indicator: string;
  matched: boolean;
  providerName: string;
  label?: string;
}

export interface ThreatFeedProvider {
  name: string;
  lookupIndicators(indicators: string[]): ThreatFeedResult[];
}

export interface AnalysisRequest {
  text: string;
  permissionsText?: string;
  threatFeed?: ThreatFeedProvider;
}

export interface AnalysisResult {
  inputSummary: {
    analyzedLength: number;
    truncated: boolean;
    isEmpty: boolean;
    redactedPreview: string;
  };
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
  verdictHeadline: string;
  disclaimer: string;
  topReasons: TriggeredRule[];
  allTriggeredRules: TriggeredRule[];
  entities: ExtractedEntities;
  urlFindings: UrlFinding[];
  textAnalysis: TextAnalysisResult;
  appAnalysis: AppFinding;
  highlights: HighlightSpan[];
  threatFeedMatches: ThreatFeedResult[];
  recommendedActions: string[];
}
