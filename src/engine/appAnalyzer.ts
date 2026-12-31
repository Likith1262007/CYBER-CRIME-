import { PROTECTED_BRANDS } from '../data/brands';
import { APP_RULES } from '../data/rules';
import { APK_LURE_KEYWORDS, NON_OFFICIAL_APK_HOSTS } from '../data/tlds';
import type { AppFinding, ExtractedEntities, TriggeredRule, UrlFinding } from './types';

interface PermissionPattern {
  label: string;
  regex: RegExp;
}

const HIGH_RISK_PERMISSIONS: PermissionPattern[] = [
  {
    label: 'SMS Read / Receive (READ_SMS / RECEIVE_SMS)',
    regex: /\b(?:read_sms|receive_sms|send_sms|sms[\s_-]*read|read\s+otp|sms\s+permission)\b/i,
  },
  {
    label: 'Accessibility Service (BIND_ACCESSIBILITY_SERVICE)',
    regex: /\b(?:bind_accessibility_service|accessibility[\s_-]*service|accessibility)\b/i,
  },
  {
    label: 'Screen Overlay (SYSTEM_ALERT_WINDOW)',
    regex: /\b(?:system_alert_window|display\s+over\s+other\s+apps|screen\s+overlay|draw\s+over)\b/i,
  },
  {
    label: 'Device Administrator (BIND_DEVICE_ADMIN)',
    regex: /\b(?:bind_device_admin|device[\s_-]*admin|device\s+administrator)\b/i,
  },
  {
    label: 'Call Forwarding / Call Log (CALL_PHONE / PROCESS_OUTGOING_CALLS)',
    regex: /\b(?:call[\s_-]*forwarding|process_outgoing_calls|call_phone|read_call_log|answer_phone_calls)\b/i,
  },
  {
    label: 'Install Packages (REQUEST_INSTALL_PACKAGES)',
    regex: /\b(?:request_install_packages|install\s+unknown\s+apps)\b/i,
  },
];

export function analyzeAppIndicators(
  entities: ExtractedEntities,
  urlFindings: UrlFinding[],
  permissionsText = ''
): AppFinding {
  const signals: TriggeredRule[] = [];
  const allOfficialPackages = new Set(PROTECTED_BRANDS.flatMap((b) => b.officialPackages.map((p) => p.toLowerCase())));

  // 1. APK filenames & URLs ending with .apk
  const apkMatches = new Set<string>(entities.apkFiles);
  for (const url of urlFindings) {
    if (/\.apk(?:$|[?#])/i.test(url.canonical)) {
      apkMatches.add(url.raw);
    }
  }

  if (apkMatches.size > 0) {
    const apkList = Array.from(apkMatches);
    const hasLureName = apkList.some((name) =>
      APK_LURE_KEYWORDS.some((kw) => name.toLowerCase().includes(kw))
    );
    signals.push({
      ...APP_RULES.APP_APK_LURE,
      weight: hasLureName ? APP_RULES.APP_APK_LURE.weight + 0.35 : APP_RULES.APP_APK_LURE.weight,
      isWeakSignal: false,
      evidence: apkList,
    });
  }

  // 2. Non-official APK distribution hosts
  const nonOfficialUrls = urlFindings.filter((u) => {
    const isApkContext = apkMatches.size > 0 || /apk|download|app|install/i.test(u.canonical);
    return (
      !u.isAllowlisted &&
      isApkContext &&
      NON_OFFICIAL_APK_HOSTS.some((host) => u.hostname === host || u.hostname.endsWith(`.${host}`))
    );
  });

  if (nonOfficialUrls.length > 0) {
    signals.push({
      ...APP_RULES.APP_NON_OFFICIAL_HOST,
      isWeakSignal: false,
      evidence: nonOfficialUrls.map((u) => u.hostname),
    });
  }

  // 3. Brand-impersonating or suspicious Android package names
  const suspiciousPackages = entities.packageIds.filter((pkg) => {
    const lower = pkg.toLowerCase();
    if (allOfficialPackages.has(lower)) return false;
    return (
      PROTECTED_BRANDS.some((b) => b.tokens.some((tok) => lower.includes(tok))) ||
      APK_LURE_KEYWORDS.some((kw) => lower.includes(kw))
    );
  });

  if (suspiciousPackages.length > 0) {
    signals.push({
      ...APP_RULES.APP_BRAND_PACKAGE,
      isWeakSignal: false,
      evidence: suspiciousPackages,
    });
  }

  // 4. Optional pasted Android permission list
  const dangerousPermissions: string[] = [];
  if (permissionsText.trim().length > 0) {
    for (const perm of HIGH_RISK_PERMISSIONS) {
      if (perm.regex.test(permissionsText)) {
        dangerousPermissions.push(perm.label);
      }
    }
    if (dangerousPermissions.length > 0) {
      const extraWeight = dangerousPermissions.length >= 2 ? 0.55 : 0;
      signals.push({
        ...APP_RULES.APP_DANGEROUS_PERMISSIONS,
        weight: APP_RULES.APP_DANGEROUS_PERMISSIONS.weight + extraWeight,
        isWeakSignal: false,
        evidence: dangerousPermissions,
      });
    }
  }

  const rawWeight = signals.reduce((sum, s) => sum + s.weight, 0);
  const appScore =
    signals.length === 0
      ? 0
      : Math.min(100, Math.round((1 / (1 + Math.exp(-(-1.8 + rawWeight * 1.35)))) * 100));

  return {
    apkFiles: Array.from(apkMatches),
    packageIds: entities.packageIds,
    dangerousPermissions,
    signals,
    score: appScore,
  };
}
