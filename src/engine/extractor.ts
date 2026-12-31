import type { ExtractedEntities, ExtractedUrl } from './types';

/**
 * De-obfuscates common scammer/defanged URL tricks:
 * - hxxp:// or hxxps:// -> http:// or https://
 * - h t t p s : / / -> https://
 * - [.] or (.) or {.} or [dot] -> .
 * - [:] -> :
 * - spaces inside domain/path fragments around dots or slashes
 */
export function deobfuscateUrlCandidate(raw: string): { canonical: string; wasObfuscated: boolean } {
  let candidate = raw.trim();
  const initial = candidate;

  // Collapse spaced-out scheme like "h t t p s : / /"
  candidate = candidate.replace(/h\s*t\s*t\s*p\s*(s?)\s*:\s*\/\s*\//gi, 'http$1://');
  // Replace hxxp/hxxps
  candidate = candidate.replace(/^hxxp(s?):\/\//i, 'http$1://');
  candidate = candidate.replace(/hxxp(s?):\/\//gi, 'http$1://');
  // Replace bracketed dots and colons
  candidate = candidate.replace(/\[\.\]|\(\.\)|\{\.\}|\[dot\]|\(dot\)/gi, '.');
  candidate = candidate.replace(/\[:\]|\(:\)/g, ':');
  // Remove spaces immediately around dots or slashes in URL-like strings
  candidate = candidate.replace(/\s*\.\s*/g, '.').replace(/:\/\/\s+/g, '://');
  // Trim trailing punctuation
  candidate = candidate.replace(/[),.;!?'"\]]+$/g, '');

  const wasObfuscated =
    candidate.toLowerCase() !== initial.toLowerCase().replace(/[),.;!?'"\]]+$/g, '') ||
    /hxxp|\[\.\]|\(\.\)|\{\.\}|\[dot\]|\(dot\)|h\s+t\s+t\s+p|\s\.\s/i.test(raw);

  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `http://${candidate}`;
  }

  return { canonical: candidate, wasObfuscated };
}

function addUnique(list: string[], value: string): void {
  const cleaned = value.trim();
  if (cleaned && !list.includes(cleaned)) {
    list.push(cleaned);
  }
}

/**
 * Extracts standard URLs, obfuscated URLs, bare domains, phones, UPI IDs, emails, .apk filenames, and package IDs.
 */
export function extractEntities(text: string): ExtractedEntities {
  const urls: ExtractedUrl[] = [];
  const seenCanonical = new Set<string>();
  const phones: string[] = [];
  const upiIds: string[] = [];
  const emails: string[] = [];
  const apkFiles: string[] = [];
  const packageIds: string[] = [];

  if (!text) {
    return { urls, phones, upiIds, emails, apkFiles, packageIds };
  }

  // 1. Explicit URLs & obfuscated scheme URLs (including spaced schemes or [.] dots)
  const explicitUrlRegex =
    /(?:h\s*t\s*t\s*p\s*s?|hxxps?|https?)\s*(?:\[:\]|:)\s*\/\s*\/[^\s<>"{}|\\^`]+(?:\s*(?:\[\.\]|\(\.\)|\{\.\}|\[dot\]|\.)\s*[a-z0-9-]+(?:\/[^\s<>"{}|\\^`]*)?)*/gi;

  for (const match of text.matchAll(explicitUrlRegex)) {
    let raw = match[0];
    // Trim accidental trailing prose captured after " . Word" when not part of a path/domain
    raw = raw.replace(/\s+\.\s+[A-Z][a-z]+.*$/, '');
    raw = raw.replace(/[),.;!?'"\]]+$/g, '');
    const startIndex = match.index ?? 0;
    const { canonical, wasObfuscated } = deobfuscateUrlCandidate(raw);
    const key = canonical.toLowerCase();
    if (!seenCanonical.has(key)) {
      seenCanonical.add(key);
      urls.push({
        raw,
        canonical,
        wasObfuscated,
        startIndex,
        endIndex: startIndex + raw.length,
      });
    }
  }

  // 2. Obfuscated or bare domain URLs (e.g., sbi-kyc[.]xyz/login, bit.ly/3xYz, sbi.co.in@evil.xyz, sbi-kyc.app)
  const bareOrDefangedDomainRegex =
    /\b(?:[a-z0-9-]{1,63}@)?(?:[a-z0-9-]{1,63}(?:\s*(?:\[\.\]|\(\.\)|\{\.\}|\[dot\]|\.)\s*))+(?:com|in|org|net|gov|edu|co|info|xyz|top|tk|ml|ga|cf|gq|click|loan|buzz|icu|vip|work|support|cam|rest|bar|cfd|sbs|cyou|pw|club|online|site|shop|store|live|ly|me|to|gd|ru|cn|br|de|uk|au|ca|sg|pk|bd|lk|np|id|sbi|bank|app|dev|cc|biz|us|io|pro|tv|zip|mov|link|space|fun|lol|bond|quest|lat|mom|autos|website|today|email|money|finance|tax|pages|web)(?:\.[a-z]{2,4})?(?:@[a-z0-9.-]+\.[a-z]{2,10})?(?::\d{2,5})?(?:\/[^\s<>"{}|\\^`]*)?/gi;

  for (const match of text.matchAll(bareOrDefangedDomainRegex)) {
    const raw = match[0].replace(/[),.;!?'"\]]+$/g, '');
    const startIndex = match.index ?? 0;
    const endIndex = startIndex + raw.length;

    // Skip if inside an email address (preceded by @) or part of an already-captured URL
    const charBefore = startIndex > 0 ? text[startIndex - 1] : '';
    if (charBefore === '@') continue;

    // Skip obvious Android package names like com.sbi.kyc or in.gov.uidai (starts with com./in./net./org. and has no slash or port)
    if (/^(?:com|in|net|org|cris)\.[a-z0-9_]+(?:\.[a-z0-9_]+)+$/i.test(raw) && !raw.includes('/')) {
      continue;
    }

    // Skip .apk filenames matched as domain-like strings
    if (/\.apk$/i.test(raw)) continue;

    const overlapsExisting = urls.some((u) => startIndex < u.endIndex && endIndex > u.startIndex);
    if (overlapsExisting) continue;

    const { canonical, wasObfuscated } = deobfuscateUrlCandidate(raw);
    const key = canonical.toLowerCase();
    if (!seenCanonical.has(key)) {
      seenCanonical.add(key);
      urls.push({
        raw,
        canonical,
        wasObfuscated,
        startIndex,
        endIndex: startIndex + raw.length,
      });
    }
  }

  // 2b. Bare domains containing Cyrillic/Greek lookalike characters
  const homographBareRegex =
    /(?:^|\s)([a-zA-Z0-9\u0400-\u04FF\u0370-\u03FF-]{2,63}\.[a-zA-Z0-9\u0400-\u04FF\u0370-\u03FF.-]{2,20}(?:\/[^\s<>"{}|\\^`]*)?)/g;
  for (const match of text.matchAll(homographBareRegex)) {
    const raw = match[1];
    if (!/[\u0400-\u04FF\u0370-\u03FF]/.test(raw)) continue;
    const startIndex = (match.index ?? 0) + (match[0].length - raw.length);
    const overlapsExisting = urls.some((u) => startIndex >= u.startIndex && startIndex < u.endIndex);
    if (overlapsExisting) continue;
    const { canonical, wasObfuscated } = deobfuscateUrlCandidate(raw);
    const key = canonical.toLowerCase();
    if (!seenCanonical.has(key)) {
      seenCanonical.add(key);
      urls.push({
        raw,
        canonical,
        wasObfuscated,
        startIndex,
        endIndex: startIndex + raw.length,
      });
    }
  }

  // 3. Raw IPv4 URLs without scheme (e.g., 103.24.55.12:8080/update.apk)
  const ipUrlRegex = /\b(?:\d{1,3}\.){3}\d{1,3}(?::\d{2,5})?(?:\/[^\s<>"{}|\\^`]*)?/g;
  for (const match of text.matchAll(ipUrlRegex)) {
    const raw = match[0];
    const startIndex = match.index ?? 0;
    const overlapsExisting = urls.some((u) => startIndex >= u.startIndex && startIndex < u.endIndex);
    if (overlapsExisting) continue;

    const octets = raw.split(/[/:]/)[0].split('.').map(Number);
    if (octets.some((o) => Number.isNaN(o) || o > 255)) continue;

    const { canonical, wasObfuscated } = deobfuscateUrlCandidate(raw);
    const key = canonical.toLowerCase();
    if (!seenCanonical.has(key)) {
      seenCanonical.add(key);
      urls.push({
        raw,
        canonical,
        wasObfuscated,
        startIndex,
        endIndex: startIndex + raw.length,
      });
    }
  }

  // 4. Emails and UPI IDs (distinguish via TLD presence after @)
  const handleRegex = /\b[a-z0-9._%+-]{2,}@[a-z0-9.-]{2,}\b/gi;
  for (const match of text.matchAll(handleRegex)) {
    const token = match[0];
    const domainPart = token.split('@')[1] ?? '';
    if (domainPart.includes('.')) {
      addUnique(emails, token);
    } else {
      addUnique(upiIds, token);
    }
  }

  // 5. Indian phone numbers (+91, 10-digit mobile 6-9xxxxxxxxx, or 1800 toll-free)
  const phoneRegex = /(?:\+91[\s-]?)?(?:[6-9]\d{4}[\s-]?\d{5}|1800[\s-]?\d{3}[\s-]?\d{3,4})\b/g;
  for (const match of text.matchAll(phoneRegex)) {
    addUnique(phones, match[0]);
  }

  // 6. .apk filenames (including spaced or hyphenated names like "RTO challan.apk" or "PM_Kisan.apk")
  const apkRegex = /\b[a-z0-9_-]+(?:[ _-][a-z0-9_-]+){0,3}\.apk\b/gi;
  for (const match of text.matchAll(apkRegex)) {
    addUnique(apkFiles, match[0]);
  }

  // 7. Android package names (e.g. com.rto.challan, in.gov.pmkisan.app)
  const packageRegex = /\b(?:com|in|org|net|cris)\.[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*){1,4}\b/gi;
  for (const match of text.matchAll(packageRegex)) {
    const pkg = match[0];
    // Avoid mistaking domains like sbi.co.in
    if (!/\.(?:co\.in|gov\.in|nic\.in|com|org|net)$/i.test(pkg)) {
      addUnique(packageIds, pkg);
    }
  }

  return { urls, phones, upiIds, emails, apkFiles, packageIds };
}
