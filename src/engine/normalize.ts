import { SCORING_CONFIG } from '../data/rules';
import type { NormalizedInput } from './types';

// Zero-width and invisible formatting characters commonly used to evade keyword filters
const ZERO_WIDTH_REGEX = /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD]/g;

// ASCII control chars except \n and \t
const CONTROL_CHARS_REGEX = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;

/**
 * Normalizes untrusted user text for deterministic analysis:
 * 1. Enforces max length limit
 * 2. Strips control characters and zero-width characters
 * 3. Applies Unicode NFKC normalization (folds fullwidth/homoglyph compatibility variants)
 * 4. Produces both display-safe text (preserving case/newlines for highlighting) and lowercase collapsed text
 */
export function normalizeInput(rawInput: string, maxLength = SCORING_CONFIG.maxInputLength): NormalizedInput {
  const safeRaw = typeof rawInput === 'string' ? rawInput : '';
  const originalLength = safeRaw.length;
  const truncated = originalLength > maxLength;
  const bounded = truncated ? safeRaw.slice(0, maxLength) : safeRaw;

  const cleaned = bounded
    .normalize('NFKC')
    .replace(ZERO_WIDTH_REGEX, '')
    .replace(CONTROL_CHARS_REGEX, ' ');

  const displaySafeText = cleaned.replace(/\r\n?/g, '\n').trim();
  const normalized = displaySafeText.toLowerCase().replace(/\s+/g, ' ').trim();

  return {
    original: safeRaw,
    normalized,
    displaySafeText,
    truncated,
    originalLength,
  };
}

/**
 * Redacts digits resembling OTPs (4-8 digits) and bank/card account numbers (9-18 digits)
 * so nothing sensitive is ever exposed if the user copies or exports metadata.
 */
export function redactSensitiveNumbers(text: string): string {
  if (!text) return '';
  return text
    // Mask card/account numbers (9 to 18 digits with optional spaces/hyphens)
    .replace(/\b(?:\d[ -]?){9,18}\d\b/g, '[REDACTED-ACCOUNT]')
    // Mask OTP-like 4 to 8 digit codes preceded by OTP/PIN/code cues
    .replace(/\b(otp|pin|code|cvv|mpin)\s*(?:is|:|-)?\s*\d{4,8}\b/gi, '$1 [REDACTED]')
    // Mask standalone 6-digit codes
    .replace(/\b\d{6}\b/g, '[REDACTED-CODE]');
}
