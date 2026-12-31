import {
  ALLOWLIST_DOMAINS,
  MULTI_PART_PUBLIC_SUFFIXES,
  PROTECTED_BRANDS,
} from '../data/brands';
import { URL_RULES } from '../data/rules';
import {
  COMBOSQUAT_KEYWORDS,
  FREE_HOSTING_DOMAINS,
  PHISHING_PATH_KEYWORDS,
  SUSPICIOUS_TLDS,
  URL_SHORTENERS,
} from '../data/tlds';
import type { ExtractedUrl, TriggeredRule, UrlFinding, UrlLexicalFeatures } from './types';

/**
 * Computes Levenshtein edit distance between two lowercase strings.
 */
export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);

  for (let j = 0; j <= b.length; j++) {
    prev[j] = j;
  }

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        curr[j - 1] + 1,
        prev[j] + 1,
        prev[j - 1] + cost
      );
    }
    for (let j = 0; j <= b.length; j++) {
      prev[j] = curr[j];
    }
  }

  return prev[b.length];
}

/**
 * Computes Shannon entropy of a string (bits per character).
 */
export function shannonEntropy(input: string): number {
  if (!input) return 0;
  const counts = new Map<string, number>();
  for (const ch of input) {
    counts.set(ch, (counts.get(ch) ?? 0) + 1);
  }
  let entropy = 0;
  const len = input.length;
  for (const count of counts.values()) {
    const p = count / len;
    entropy -= p * Math.log2(p);
  }
  return Number(entropy.toFixed(3));
}

/**
 * Extracts registered domain and subdomain accounting for multi-part public suffixes (.co.in, .gov.in, etc.).
 */
export function parseDomainParts(hostname: string): {
  registeredDomain: string;
  subdomain: string;
  sld: string;
  tld: string;
} {
  const cleanHost = hostname.toLowerCase().replace(/\.+$/, '');
  const parts = cleanHost.split('.').filter(Boolean);
  if (parts.length < 2) {
    return { registeredDomain: cleanHost, subdomain: '', sld: cleanHost, tld: '' };
  }

  const lastTwo = `${parts[parts.length - 2]}.${parts[parts.length - 1]}`;
  if (parts.length >= 3 && MULTI_PART_PUBLIC_SUFFIXES.has(lastTwo)) {
    const registeredDomain = parts.slice(-3).join('.');
    const subdomain = parts.slice(0, -3).join('.');
    const sld = parts[parts.length - 3];
    return { registeredDomain, subdomain, sld, tld: lastTwo };
  }

  const registeredDomain = parts.slice(-2).join('.');
  const subdomain = parts.slice(0, -2).join('.');
  const sld = parts[parts.length - 2];
  const tld = parts[parts.length - 1];
  return { registeredDomain, subdomain, sld, tld };
}

function isIpV4(host: string): boolean {
  const parts = host.split('.');
  if (parts.length !== 4) return false;
  return parts.every((p) => /^\d{1,3}$/.test(p) && Number(p) >= 0 && Number(p) <= 255);
}

function hasMixedUnicodeScripts(host: string): boolean {
  const hasLatin = /[a-zA-Z]/.test(host);
  const hasCyrillicOrGreek = /[\u0400-\u04FF\u0370-\u03FF\u0530-\u058F]/.test(host);
  return (hasLatin && hasCyrillicOrGreek) || /[\u0400-\u04FF\u0370-\u03FF]/.test(host);
}

function normalizeLookalikes(token: string): string {
  return token
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w');
}

function isAllowlistedHost(hostname: string, registeredDomain: string): boolean {
  const hostLower = hostname.toLowerCase();
  return ALLOWLIST_DOMAINS.some(
    (allowed) => hostLower === allowed || hostLower.endsWith(`.${allowed}`) || registeredDomain === allowed
  );
}

function matchesBrandToken(text: string, token: string): boolean {
  const lower = text.toLowerCase();
  if (!lower) return false;
  if (token.length >= 5) {
    return lower.includes(token);
  }
  // For short tokens (e.g., sbi, pnb, axis, hdfc), match as a standalone segment
  // or directly attached to a phishing/combosquat keyword (e.g., sbikyc, hdfclogin)
  const segments = lower.split(/[^a-z0-9]+/).filter(Boolean);
  if (segments.includes(token)) return true;
  return segments.some((seg) => {
    if (!seg.includes(token)) return false;
    const remainder = seg.replace(token, '');
    return COMBOSQUAT_KEYWORDS.some((kw) => remainder.includes(kw));
  });
}

function findPhishingKeywords(text: string): string[] {
  const lower = text.toLowerCase();
  const segments = new Set(lower.split(/[^a-z0-9]+/).filter(Boolean));
  const found: string[] = [];
  for (const kw of PHISHING_PATH_KEYWORDS) {
    if (segments.has(kw) || (kw.length >= 5 && lower.includes(kw))) {
      found.push(kw);
    }
  }
  return Array.from(new Set(found));
}

// Short brand tokens that collide with common English words should not trigger edit-distance typosquatting.
const TYPOSQUAT_SKIP_TOKENS = new Set(['axis', 'bob', 'epfo']);

function isFreeHostingDomain(registeredDomain: string, hostname: string): boolean {
  return FREE_HOSTING_DOMAINS.some(
    (d) => registeredDomain === d || hostname === d || hostname.endsWith(`.${d}`)
  );
}

export function analyzeUrl(extracted: ExtractedUrl): UrlFinding {
  const signals: TriggeredRule[] = [];
  let parsedUrl: URL | null = null;

  try {
    parsedUrl = new URL(extracted.canonical);
  } catch {
    parsedUrl = null;
  }

  // Extract raw hostname before punycode normalization to inspect mixed scripts
  const rawAfterScheme = extracted.canonical.replace(/^https?:\/\//i, '').split(/[/?#]/)[0];
  const hasAtSymbol = rawAfterScheme.includes('@');
  const rawUserInfo = hasAtSymbol ? rawAfterScheme.split('@').slice(0, -1).join('@').toLowerCase() : '';
  const rawHostPort = hasAtSymbol ? rawAfterScheme.split('@').pop() ?? rawAfterScheme : rawAfterScheme;
  const rawHostOnly = rawHostPort.split(':')[0].toLowerCase();

  const hostname = (parsedUrl?.hostname || rawHostOnly).toLowerCase();
  const port = parsedUrl?.port || (rawHostPort.includes(':') ? rawHostPort.split(':')[1] : '');
  const pathname = (parsedUrl?.pathname ?? '').toLowerCase();
  const search = (parsedUrl?.search ?? '').toLowerCase();
  const pathAndQuery = `${pathname}${search}`;
  const { registeredDomain, subdomain, sld, tld } = parseDomainParts(hostname);

  const isIpHost = isIpV4(hostname);
  const hasNonStandardPort = Boolean(port && port !== '80' && port !== '443');
  const dotCount = (hostname.match(/\./g) ?? []).length;
  const hyphenCount = (hostname.match(/-/g) ?? []).length;
  const subdomainDepth = subdomain ? subdomain.split('.').filter(Boolean).length : 0;
  const digitsCount = (hostname.match(/\d/g) ?? []).length;
  const digitRatio = hostname.length > 0 ? Number((digitsCount / hostname.length).toFixed(3)) : 0;
  const domainEntropy = shannonEntropy(sld);

  const lexical: UrlLexicalFeatures = {
    length: extracted.canonical.length,
    dotCount,
    hyphenCount,
    subdomainDepth,
    hasAtSymbol,
    isIpHost,
    hasNonStandardPort,
    domainEntropy,
    digitRatio,
  };

  const allowlisted = !hasAtSymbol && !isIpHost && isAllowlistedHost(hostname, registeredDomain);

  if (extracted.wasObfuscated && !allowlisted) {
    signals.push({
      ...URL_RULES.URL_OBFUSCATED,
      isWeakSignal: false,
      evidence: [extracted.raw],
    });
  }

  if (isIpHost) {
    signals.push({
      ...URL_RULES.URL_IP_HOST,
      isWeakSignal: false,
      evidence: [hostname],
    });
  }

  if (hasAtSymbol) {
    signals.push({
      ...URL_RULES.URL_AT_SYMBOL,
      isWeakSignal: false,
      evidence: [rawAfterScheme],
    });
  }

  if (hostname.includes('xn--') || hasMixedUnicodeScripts(rawHostOnly)) {
    signals.push({
      ...URL_RULES.URL_HOMOGRAPH,
      isWeakSignal: false,
      evidence: [rawHostOnly !== hostname ? `${rawHostOnly} (${hostname})` : hostname],
    });
  }

  if (allowlisted) {
    return {
      raw: extracted.raw,
      canonical: extracted.canonical,
      hostname,
      registeredDomain,
      tld,
      isAllowlisted: true,
      wasObfuscated: extracted.wasObfuscated,
      lexical,
      signals: [],
      score: 0,
    };
  }

  // URL shortener check
  if (URL_SHORTENERS.has(registeredDomain) || URL_SHORTENERS.has(hostname)) {
    signals.push({
      ...URL_RULES.URL_SHORTENER,
      isWeakSignal: true,
      evidence: [hostname],
    });
  }

  // Suspicious TLD check (weak signal only)
  const leafTld = tld.split('.').pop() ?? tld;
  if (SUSPICIOUS_TLDS.has(leafTld)) {
    signals.push({
      ...URL_RULES.URL_SUSPICIOUS_TLD,
      isWeakSignal: true,
      evidence: [`.${leafTld}`],
    });
  }

  // Lexical anomaly check
  if (
    lexical.length > 75 ||
    lexical.hyphenCount >= 3 ||
    lexical.subdomainDepth >= 3 ||
    lexical.hasNonStandardPort ||
    lexical.domainEntropy > 3.8 ||
    lexical.digitRatio > 0.3
  ) {
    const reasons: string[] = [];
    if (lexical.length > 75) reasons.push(`length ${lexical.length}`);
    if (lexical.hyphenCount >= 3) reasons.push(`${lexical.hyphenCount} hyphens`);
    if (lexical.subdomainDepth >= 3) reasons.push(`${lexical.subdomainDepth} subdomains`);
    if (lexical.hasNonStandardPort) reasons.push(`port ${port}`);
    if (lexical.domainEntropy > 3.8) reasons.push(`high entropy ${lexical.domainEntropy}`);
    if (lexical.digitRatio > 0.3) reasons.push(`digit ratio ${lexical.digitRatio}`);

    signals.push({
      ...URL_RULES.URL_LEXICAL_ANOMALY,
      isWeakSignal: true,
      evidence: [reasons.join(', ')],
    });
  }

  // Brand-based detections (Brand-in-subdomain/userinfo, Combosquatting, Typosquatting, Brand-in-path)
  let matchedBrand: string | undefined;
  const sldParts = sld.split('-').filter(Boolean);
  const fullPathAndHost = `${hostname}${pathAndQuery}`;
  const isFreeHost = isFreeHostingDomain(registeredDomain, hostname);

  // Check if userinfo before "@" or subdomain contains a full trusted official domain (e.g., sbi.co.in@evil.xyz or google.com.evil.xyz)
  const embeddedSubdomainDomain = ALLOWLIST_DOMAINS.find(
    (d) =>
      (subdomain && (subdomain === d || subdomain.includes(d))) ||
      (rawUserInfo && rawUserInfo.includes(d))
  );

  if (embeddedSubdomainDomain) {
    signals.push({
      ...URL_RULES.URL_BRAND_SUBDOMAIN,
      isWeakSignal: false,
      evidence: [`"${embeddedSubdomainDomain}" inside ${rawAfterScheme}`],
    });
  } else {
    for (const brand of PROTECTED_BRANDS) {
      // 1. Brand in subdomain or deceptive userinfo while registered domain is NOT official
      const brandInSubdomain =
        (subdomain && brand.tokens.some((tok) => matchesBrandToken(subdomain, tok))) ||
        (rawUserInfo && brand.tokens.some((tok) => matchesBrandToken(rawUserInfo, tok)));

      if (brandInSubdomain) {
        matchedBrand = brand.name;
        signals.push({
          ...URL_RULES.URL_BRAND_SUBDOMAIN,
          isWeakSignal: false,
          evidence: [`"${subdomain || rawUserInfo}" in ${hostname}`],
        });
        break;
      }

      // 2. Combosquatting: brand token + lure keyword or unofficial domain
      const sldHasBrand = brand.tokens.some((tok) => matchesBrandToken(sld, tok));
      const hasLureKeyword = COMBOSQUAT_KEYWORDS.some((kw) => fullPathAndHost.includes(kw));
      if (sldHasBrand && (hasLureKeyword || sldParts.length > 1 || !brand.officialDomains.includes(registeredDomain))) {
        matchedBrand = brand.name;
        signals.push({
          ...URL_RULES.URL_COMBOSQUAT,
          isWeakSignal: false,
          evidence: [registeredDomain],
        });
        break;
      }

      // 3. Typosquatting via Levenshtein distance on SLD or hyphenated segments
      let isTyposquat = false;
      const candidates = [sld, normalizeLookalikes(sld), ...sldParts, ...sldParts.map(normalizeLookalikes)];

      for (const tok of brand.tokens) {
        if (TYPOSQUAT_SKIP_TOKENS.has(tok)) continue;
        for (const candidate of candidates) {
          if (!candidate || candidate === tok) continue;
          if (tok.length <= 4) {
            const dist = levenshteinDistance(candidate, tok);
            const sharesPrefixOrChars =
              candidate.startsWith(tok.slice(0, 2)) || candidate.endsWith(tok.slice(-2));
            if (dist === 1 && sharesPrefixOrChars && Math.abs(candidate.length - tok.length) <= 1) {
              isTyposquat = true;
              break;
            }
          } else {
            const maxDist = tok.length >= 7 ? 2 : 1;
            const dist = levenshteinDistance(candidate, tok);
            if (dist > 0 && dist <= maxDist) {
              isTyposquat = true;
              break;
            }
          }
        }
        if (isTyposquat) break;
      }

      if (isTyposquat) {
        matchedBrand = brand.name;
        signals.push({
          ...URL_RULES.URL_TYPOSQUAT,
          isWeakSignal: false,
          evidence: [`${registeredDomain} mimics ${brand.name}`],
        });
        break;
      }
    }
  }

  // 4. Brand or official domain referenced inside path or query string on an unofficial site
  // (e.g., evil-site.com/sbi-kyc-login or evil.com/verify?url=sbi.co.in)
  if (!matchedBrand && !embeddedSubdomainDomain) {
    for (const brand of PROTECTED_BRANDS) {
      const pathHasBrandToken = brand.tokens.some((tok) => matchesBrandToken(pathAndQuery, tok));
      const pathHasOfficialDomain = brand.officialDomains.some((dom) => pathAndQuery.includes(dom));
      if (pathHasBrandToken || pathHasOfficialDomain) {
        matchedBrand = brand.name;
        signals.push({
          ...URL_RULES.URL_BRAND_PATH,
          isWeakSignal: false,
          evidence: [`${brand.name} in ${pathAndQuery}`],
        });
        break;
      }
    }
  }

  // 5. Generic phishing / credential keyword density on non-allowlisted URL
  const phishingKeywords = findPhishingKeywords(fullPathAndHost);
  if (phishingKeywords.length >= 2 || (isFreeHost && phishingKeywords.length >= 1)) {
    signals.push({
      ...URL_RULES.URL_PHISHING_PATH,
      isWeakSignal: false,
      evidence: phishingKeywords.slice(0, 5),
    });
  }

  // 6. Plain unencrypted HTTP explicitly provided on a login/verification/credential URL
  const hadExplicitHttp = /^h\s*t\s*t\s*p\s*(?:\[:\]|:)\s*\/\s*\/|^hxxp:\/\//i.test(extracted.raw.trim());
  const hasCredentialPath = phishingKeywords.some((kw) =>
    ['login', 'signin', 'sign-in', 'log-in', 'verify', 'kyc', 'rekyc', 'password', 'otp', 'mpin', 'cvv', 'netbanking', 'bank', 'account', 'payment', 'billing'].includes(kw)
  );
  if (hadExplicitHttp && (hasCredentialPath || isIpHost)) {
    signals.push({
      ...URL_RULES.URL_INSECURE_CREDENTIAL,
      isWeakSignal: true,
      evidence: ['http:// used for sensitive action'],
    });
  }

  const rawWeightSum = signals.reduce((sum, s) => sum + s.weight, 0);
  const normalizedUrlScore =
    signals.length === 0
      ? 0
      : Math.min(100, Math.round((1 / (1 + Math.exp(-(-1.55 + rawWeightSum * 1.45)))) * 100));

  return {
    raw: extracted.raw,
    canonical: extracted.canonical,
    hostname,
    registeredDomain,
    tld,
    isAllowlisted: false,
    wasObfuscated: extracted.wasObfuscated,
    lexical,
    matchedBrand,
    signals,
    score: normalizedUrlScore,
  };
}

export function analyzeUrls(urls: ExtractedUrl[]): UrlFinding[] {
  return urls.map(analyzeUrl);
}
