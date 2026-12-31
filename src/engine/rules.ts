import {
  APP_RULES,
  COMBO_RULES,
  SCORING_CONFIG,
  TEXT_RULES,
  URL_RULES,
  type RuleDefinition,
} from '../data/rules';
import type { ThreatFeedProvider } from './types';

export { APP_RULES, COMBO_RULES, SCORING_CONFIG, TEXT_RULES, URL_RULES };

export function getAllRuleDefinitions(): RuleDefinition[] {
  return [
    ...TEXT_RULES,
    ...Object.values(URL_RULES),
    ...Object.values(APP_RULES),
    ...Object.values(COMBO_RULES),
  ];
}

/**
 * Optional pluggable threat feed interface (disabled/no-op by default so zero external network calls happen).
 */
export const NOOP_THREAT_FEED: ThreatFeedProvider = {
  name: 'Local Offline Mode',
  lookupIndicators: () => [],
};
