import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  analyzeAppIndicators,
  analyzeInput,
  analyzeUrl,
  ClientRateLimiter,
  deobfuscateUrlCandidate,
  extractEntities,
  getRiskBand,
  levenshteinDistance,
  normalizeInput,
  parseDomainParts,
  redactSensitiveNumbers,
} from '../src/engine/index';
import type { ThreatFeedProvider } from '../src/engine/types';

const samplesPath = path.resolve(process.cwd(), 'tests/samples/samples.json');
const samples = JSON.parse(fs.readFileSync(samplesPath, 'utf-8')) as {
  malicious: Array<{ id: string; label: string; expectedMinScore: number; text: string }>;
  benign: Array<{ id: string; label: string; expectedMaxScore: number; text: string }>;
};

// 1-6: Normalization & Input Handling
test('01. normalizeInput handles empty string cleanly', () => {
  const res = normalizeInput('');
  assert.equal(res.normalized, '');
  assert.equal(res.truncated, false);
});

test('02. normalizeInput applies NFKC normalization to fullwidth characters', () => {
  const res = normalizeInput('ｈｔｔｐ：／／ｓｂｉ－ｋｙｃ．ｘｙｚ');
  assert.equal(res.normalized, 'http://sbi-kyc.xyz');
});

test('03. normalizeInput strips zero-width characters', () => {
  const res = normalizeInput('s\u200Bb\u200Ci\uFEFF-kyc.xyz');
  assert.equal(res.normalized, 'sbi-kyc.xyz');
});

test('04. normalizeInput collapses excess whitespace and strips control characters', () => {
  const res = normalizeInput('Urgent\x00\x07   KYC    update\n\tnow');
  assert.equal(res.normalized, 'urgent kyc update now');
});

test('05. normalizeInput enforces max length truncation', () => {
  const huge = 'a'.repeat(15000);
  const res = normalizeInput(huge, 12000);
  assert.equal(res.truncated, true);
  assert.equal(res.displaySafeText.length, 12000);
});

test('06. redactSensitiveNumbers masks OTPs and account numbers', () => {
  const masked = redactSensitiveNumbers('Your OTP is 482910 for account 123456789012');
  assert.equal(masked.includes('482910'), false);
  assert.equal(masked.includes('123456789012'), false);
  assert.match(masked, /\[REDACTED/);
});

// 7-14: Entity Extraction & Obfuscated URLs
test('07. deobfuscateUrlCandidate converts hxxp and [.]', () => {
  const out = deobfuscateUrlCandidate('hxxps://sbi-verify[.]xyz/kyc');
  assert.equal(out.canonical, 'https://sbi-verify.xyz/kyc');
  assert.equal(out.wasObfuscated, true);
});

test('08. deobfuscateUrlCandidate handles spaces inside scheme and dots', () => {
  const out = deobfuscateUrlCandidate('h t t p : / / sbi . kyc-update . top/login');
  assert.equal(out.canonical, 'http://sbi.kyc-update.top/login');
  assert.equal(out.wasObfuscated, true);
});

test('09. extractEntities captures bare domains and obfuscated URLs', () => {
  const ent = extractEntities('Visit example[.]com/login or hxxp://paytm-kyc.xyz');
  assert.equal(ent.urls.length, 2);
});

test('10. extractEntities captures IPv4 URLs', () => {
  const ent = extractEntities('Download update at 103.24.19.88:8080/app.apk');
  assert.equal(ent.urls.length, 1);
  assert.equal(ent.urls[0].canonical, 'http://103.24.19.88:8080/app.apk');
});

test('11. extractEntities captures Indian phone numbers', () => {
  const ent = extractEntities('Call +91 9876543210 or 9811122233 immediately');
  assert.equal(ent.phones.length, 2);
});

test('12. extractEntities distinguishes UPI IDs from emails', () => {
  const ent = extractEntities('Pay to fraud@okicici or email support@hdfcbank-help.xyz');
  assert.deepEqual(ent.upiIds, ['fraud@okicici']);
  assert.deepEqual(ent.emails, ['support@hdfcbank-help.xyz']);
});

test('13. extractEntities captures .apk filenames including spaces', () => {
  const ent = extractEntities('Open RTO challan.apk and PM_Kisan.apk now');
  assert.equal(ent.apkFiles.length, 2);
});

test('14. extractEntities captures Android package IDs', () => {
  const ent = extractEntities('Package com.sbi.kyc.update detected');
  assert.deepEqual(ent.packageIds, ['com.sbi.kyc.update']);
});

// 15-26: URL Analyzer
test('15. parseDomainParts handles .co.in and .gov.in multi-part TLDs', () => {
  const p1 = parseDomainParts('retail.onlinesbi.sbi');
  assert.equal(p1.registeredDomain, 'onlinesbi.sbi');
  const p2 = parseDomainParts('sbi.verify-login.co.in');
  assert.equal(p2.registeredDomain, 'verify-login.co.in');
  assert.equal(p2.subdomain, 'sbi');
  const p3 = parseDomainParts('myaadhaar.uidai.gov.in');
  assert.equal(p3.registeredDomain, 'uidai.gov.in');
  assert.equal(p3.subdomain, 'myaadhaar');
});

test('16. levenshteinDistance computes edit distance accurately', () => {
  assert.equal(levenshteinDistance('paytm', 'paytn'), 1);
  assert.equal(levenshteinDistance('amazon', 'arnazon'), 2);
});

test('17. URL analyzer flags raw IP host', () => {
  const res = analyzeUrl({
    raw: 'http://192.168.10.5/login',
    canonical: 'http://192.168.10.5/login',
    wasObfuscated: false,
    startIndex: 0,
    endIndex: 25,
  });
  assert.ok(res.signals.some((s) => s.id === 'URL-LEX-01'));
});

test('18. URL analyzer flags @ symbol authority deception', () => {
  const res = analyzeUrl({
    raw: 'https://sbi.co.in@evil-phish.xyz/login',
    canonical: 'https://sbi.co.in@evil-phish.xyz/login',
    wasObfuscated: false,
    startIndex: 0,
    endIndex: 38,
  });
  assert.ok(res.signals.some((s) => s.id === 'URL-LEX-02'));
});

test('19. URL analyzer detects punycode homograph domains', () => {
  const res = analyzeUrl({
    raw: 'https://xn--sb-7qa.com/login',
    canonical: 'https://xn--sb-7qa.com/login',
    wasObfuscated: false,
    startIndex: 0,
    endIndex: 28,
  });
  assert.ok(res.signals.some((s) => s.id === 'URL-LEX-03'));
});

test('20. URL analyzer detects mixed-script Cyrillic homograph domains', () => {
  // Using Cyrillic small letter і (\u0456) in sbі.com
  const res = analyzeUrl({
    raw: 'https://sb\u0456.com/login',
    canonical: 'https://sb\u0456.com/login',
    wasObfuscated: false,
    startIndex: 0,
    endIndex: 21,
  });
  assert.ok(res.signals.some((s) => s.id === 'URL-LEX-03'));
});

test('21. URL analyzer detects brand typosquatting (paytn, fl1pkart)', () => {
  const r1 = analyzeUrl({
    raw: 'https://paytn.com/kyc',
    canonical: 'https://paytn.com/kyc',
    wasObfuscated: false,
    startIndex: 0,
    endIndex: 21,
  });
  assert.ok(r1.signals.some((s) => s.id === 'URL-BRD-01'));

  const r2 = analyzeUrl({
    raw: 'https://fl1pkart.xyz',
    canonical: 'https://fl1pkart.xyz',
    wasObfuscated: false,
    startIndex: 0,
    endIndex: 20,
  });
  assert.ok(r2.signals.some((s) => s.id === 'URL-BRD-01'));
});

test('22. URL analyzer detects combosquatting (brand + kyc/verify)', () => {
  const res = analyzeUrl({
    raw: 'https://hdfc-kyc-update.com/verify',
    canonical: 'https://hdfc-kyc-update.com/verify',
    wasObfuscated: false,
    startIndex: 0,
    endIndex: 34,
  });
  assert.ok(res.signals.some((s) => s.id === 'URL-BRD-02'));
});

test('23. URL analyzer detects brand-in-subdomain with .co.in registered domain', () => {
  const res = analyzeUrl({
    raw: 'https://sbi.secure-portal.co.in/login',
    canonical: 'https://sbi.secure-portal.co.in/login',
    wasObfuscated: false,
    startIndex: 0,
    endIndex: 37,
  });
  assert.ok(res.signals.some((s) => s.id === 'URL-BRD-03'));
});

test('24. URL analyzer allows official allowlisted domains without false positives', () => {
  const official = ['https://www.sbi.co.in', 'https://myaadhaar.uidai.gov.in', 'https://www.irctc.co.in'];
  for (const url of official) {
    const res = analyzeUrl({
      raw: url,
      canonical: url,
      wasObfuscated: false,
      startIndex: 0,
      endIndex: url.length,
    });
    assert.equal(res.isAllowlisted, true);
    assert.equal(res.score, 0);
  }
});

test('25. URL analyzer treats suspicious TLD alone as weak signal with Low confidence', () => {
  const res = analyzeInput({ text: 'Check my blog at mynotes.xyz' });
  assert.equal(res.band, 'Low');
  assert.equal(res.confidence, 'Low');
});

test('26. URL analyzer treats shortener alone as weak signal with Low confidence', () => {
  const res = analyzeInput({ text: 'https://bit.ly/3AbCdEf' });
  assert.equal(res.band, 'Low');
  assert.equal(res.confidence, 'Low');
});

// 27-33: Text Analyzer (English, Hindi, Hinglish, Digital Arrest)
test('27. Text analyzer detects Hinglish banking KYC phishing', () => {
  const res = analyzeInput({
    text: 'Aapka account block ho jayega! Turant kyc verify karein aur apna OTP share karo: hxxp://sbi-kyc[.]top',
  });
  assert.ok(res.overallScore >= 60);
  assert.ok(['High', 'Critical'].includes(res.band));
});

test('28. Text analyzer detects Hindi Devanagari phishing scam', () => {
  const res = analyzeInput({
    text: 'आपका खाता बंद हो जाएगा। तुरंत केवाईसी अपडेट करें और अपना ओटीपी भेजें।',
  });
  assert.ok(res.overallScore >= 45);
  assert.ok(res.allTriggeredRules.length >= 2);
});

test('29. Text analyzer triggers Digital Arrest combination bonus when 3+ stages co-occur', () => {
  const res = analyzeInput({
    text: 'I am CBI officer calling about an illegal parcel with drugs. A non-bailable arrest warrant is issued. Stay on Skype video call and do not tell anyone. Transfer Rs 50,000 to RBI verification account.',
  });
  assert.equal(res.textAnalysis.isDigitalArrestCombo, true);
  assert.equal(res.band, 'Critical');
  assert.ok(res.overallScore >= 85);
  assert.equal(res.primaryThreat, 'digital_arrest');
});

test('30. Text analyzer detects Hindi Devanagari Digital Arrest script', () => {
  const res = analyzeInput({
    text: 'सीबीआई से बोल रहा हूं। आपके नाम पर अवैध पार्सल और गिरफ्तारी वारंट है। वीडियो कॉल पर बने रहें और किसी को मत बताएं। आरबीआई खाते में पैसे जमा करें।',
  });
  assert.equal(res.textAnalysis.isDigitalArrestCombo, true);
  assert.ok(res.overallScore >= 85);
});

test('31. Text analyzer flags prize/lottery lure + UPI collect fee', () => {
  const res = analyzeInput({
    text: 'Congratulations, you won KBC lottery Rs 25 lakh! Enter your UPI PIN to receive money and pay Rs 500 processing fee.',
  });
  assert.ok(res.overallScore >= 50);
  assert.ok(res.allTriggeredRules.some((r) => r.category === 'prize_reward'));
});

test('32. Text analyzer highlights matched risky phrases accurately without HTML injection', () => {
  const malicious = '<script>alert(1)</script> Your SBI account will be blocked today! Share OTP.';
  const res = analyzeInput({ text: malicious });
  assert.ok(res.highlights.length >= 2);
  for (const h of res.highlights) {
    assert.equal(malicious.slice(h.start, h.end), h.text);
  }
});

test('33. Text analyzer flags AnyDesk / TeamViewer screen-sharing app lures', () => {
  const res = analyzeInput({
    text: 'Install AnyDesk immediately to unlock your blocked netbanking and share your OTP.',
  });
  assert.ok(res.overallScore >= 60);
  assert.ok(res.allTriggeredRules.some((r) => r.category === 'app_install'));
});

// 34-37: App Analyzer
test('34. App analyzer flags RTO challan.apk and unofficial host', () => {
  const ent = extractEntities('Download RTO_challan.apk from https://t.me/rtochallan/RTO_challan.apk');
  const appRes = analyzeAppIndicators(ent, []);
  assert.ok(appRes.score >= 50);
  assert.ok(appRes.signals.some((s) => s.id === 'APP-APK-01'));
});

test('35. App analyzer flags brand-impersonating package IDs while allowing official ones', () => {
  const fakeEnt = extractEntities('App ID: com.sbi.kyc.update');
  const fakeRes = analyzeAppIndicators(fakeEnt, []);
  assert.ok(fakeRes.signals.some((s) => s.id === 'APP-PKG-01'));

  const realEnt = extractEntities('Official app: com.phonepe.app');
  const realRes = analyzeAppIndicators(realEnt, []);
  assert.equal(realRes.signals.length, 0);
});

test('36. App analyzer scores dangerous Android permissions as high risk', () => {
  const res = analyzeInput({
    text: 'PM_Kisan.apk',
    permissionsText: 'android.permission.READ_SMS, BIND_ACCESSIBILITY_SERVICE, SYSTEM_ALERT_WINDOW, BIND_DEVICE_ADMIN',
  });
  assert.ok(res.overallScore >= 75);
  assert.equal(res.appAnalysis.dangerousPermissions.length, 4);
  assert.equal(res.primaryThreat, 'malicious_app');
});

test('37. App analyzer scores permissions-only submission properly', () => {
  const res = analyzeInput({
    text: '',
    permissionsText: 'READ_SMS, SYSTEM_ALERT_WINDOW, call forwarding',
  });
  assert.ok(res.overallScore >= 70);
  assert.equal(res.appAnalysis.dangerousPermissions.length, 3);
});

// 38-45: Scoring, Edge Cases, False Positives, Samples, Determinism, Security
test('38. Scoring is strictly deterministic for identical inputs', () => {
  const input = 'URGENT: Your HDFC KYC is suspended. Update at hxxp://hdfc-kyc[.]xyz and share OTP.';
  const r1 = analyzeInput({ text: input });
  const r2 = analyzeInput({ text: input });
  assert.deepEqual(r1, r2);
});

test('39. Empty input returns 0 score, Low band, and never says "safe"', () => {
  const res = analyzeInput({ text: '   \n  ' });
  assert.equal(res.overallScore, 0);
  assert.equal(res.band, 'Low');
  assert.equal(res.inputSummary.isEmpty, true);
  assert.equal(res.verdictHeadline.toLowerCase().includes('safe'), false);
  assert.ok(res.verdictHeadline.toLowerCase().includes('no significant indicators'));
});

test('40. Huge input (50,000 chars) is bounded safely without crashing', () => {
  const huge = 'Hello world. '.repeat(4000);
  const res = analyzeInput({ text: huge });
  assert.equal(res.inputSummary.truncated, true);
  assert.equal(res.inputSummary.analyzedLength <= 12000, true);
  assert.equal(res.band, 'Low');
});

test('41. Benign real-bank transaction alert must score Low', () => {
  const bankSample = samples.benign.find((s) => s.id === 'BEN-BANK-01')!;
  const res = analyzeInput({ text: bankSample.text });
  assert.equal(res.band, 'Low');
  assert.ok(res.overallScore <= bankSample.expectedMaxScore);
});

test('42. News article / police advisory about scams must score Low', () => {
  const newsSample = samples.benign.find((s) => s.id === 'BEN-NEWS-01')!;
  const res = analyzeInput({ text: newsSample.text });
  assert.equal(res.band, 'Low');
  assert.ok(res.overallScore <= newsSample.expectedMaxScore);
});

test('43. All labeled samples in tests/samples/samples.json match expected score thresholds', () => {
  for (const mal of samples.malicious) {
    const res = analyzeInput({ text: mal.text });
    assert.ok(
      res.overallScore >= mal.expectedMinScore,
      `${mal.id} scored ${res.overallScore}, expected >= ${mal.expectedMinScore}`
    );
  }
  for (const ben of samples.benign) {
    const res = analyzeInput({ text: ben.text });
    assert.ok(
      res.overallScore <= ben.expectedMaxScore,
      `${ben.id} scored ${res.overallScore}, expected <= ${ben.expectedMaxScore}`
    );
  }
});

test('44. getRiskBand maps thresholds 0-29 Low, 30-59 Medium, 60-84 High, 85-100 Critical', () => {
  assert.equal(getRiskBand(0), 'Low');
  assert.equal(getRiskBand(29), 'Low');
  assert.equal(getRiskBand(30), 'Medium');
  assert.equal(getRiskBand(59), 'Medium');
  assert.equal(getRiskBand(60), 'High');
  assert.equal(getRiskBand(84), 'High');
  assert.equal(getRiskBand(85), 'Critical');
  assert.equal(getRiskBand(100), 'Critical');
});

test('45. Pluggable ThreatFeedProvider boosts score when indicator matches', () => {
  const mockFeed: ThreatFeedProvider = {
    name: 'Test Feed',
    lookupIndicators: (inds) =>
      inds.map((i) => ({
        indicator: i,
        matched: i.includes('custom-bad-domain.com'),
        providerName: 'Test Feed',
        label: 'Known Phishing Infrastructure',
      })),
  };
  const baseline = analyzeInput({ text: 'Visit https://custom-bad-domain.com' });
  const boosted = analyzeInput({ text: 'Visit https://custom-bad-domain.com', threatFeed: mockFeed });
  assert.ok(boosted.overallScore > baseline.overallScore);
  assert.equal(boosted.threatFeedMatches.some((m) => m.matched), true);
});

test('46. ClientRateLimiter blocks bursts exceeding quota', () => {
  const limiter = new ClientRateLimiter(3, 1000);
  assert.equal(limiter.allow(100), true);
  assert.equal(limiter.allow(200), true);
  assert.equal(limiter.allow(300), true);
  assert.equal(limiter.allow(400), false);
  assert.equal(limiter.allow(1200), true);
});

// 47-55: New Hinglish Scam Patterns
test('47. Hinglish PAN/Aadhaar/FASTag expiry + KYC nahi kiya toh band warning', () => {
  const res = analyzeInput({
    text: 'Antim chetavni: Aapka PAN card band ho jayega. KYC update nahi kiya toh aaj raat se account band. Turant update karein aur mobile par aaya OTP batao.',
  });
  assert.ok(res.overallScore >= 60);
  assert.ok(res.allTriggeredRules.some((r) => r.id === 'TXT-URG-01'));
  assert.ok(res.allTriggeredRules.some((r) => r.id === 'TXT-URG-02'));
  assert.ok(res.allTriggeredRules.some((r) => r.id === 'TXT-CRED-01'));
});

test('48. Hinglish Digital Arrest full script (CBI/Crime Branch + Aadhaar misuse + video call + isolation + RBI safe account)', () => {
  const res = analyzeInput({
    text: 'Main Mumbai Crime Branch se bol raha hoon. Aapke Aadhaar se hawala aur illegal kaam hua hai, giraftari warrant jaari ho gaya hai. Skype par bayan verification hoga, video call par bane raho aur call mat kaatna. Kamra band kar lo, family ko bhi mat batana. RBI safe account mein paise transfer karo, baad mein wapas mil jayenge.',
  });
  assert.equal(res.textAnalysis.isDigitalArrestCombo, true);
  assert.equal(res.band, 'Critical');
  assert.ok(res.overallScore >= 85);
  assert.equal(res.primaryThreat, 'digital_arrest');
});

test('49. Hinglish TRAI SIM disconnection + bail/case rafa dafa demand', () => {
  const res = analyzeInput({
    text: 'TRAI dwara aapka number 2 ghante mein band kar diya jayega. Aapke sim se fraud case hua hai, camera on rakho aur case rafa dafa karne ke liye jama karo. Kisi ko bhi mat batana ye gopniya jaanch hai.',
  });
  assert.equal(res.textAnalysis.isDigitalArrestCombo, true);
  assert.ok(res.overallScore >= 85);
});

test('50. Hinglish electricity disconnection + pending challan threat', () => {
  const res = analyzeInput({
    text: 'Aakhri mauka: Aaj raat aapka bijli connection kaat diya jayega aur pending challan jama karo turant at bit.ly/bijli-pay-99',
  });
  assert.ok(res.allTriggeredRules.some((r) => r.id === 'TXT-FEAR-02'));
  assert.ok(res.allTriggeredRules.some((r) => r.id === 'TXT-URG-02'));
  assert.equal(res.band, 'Medium');
  assert.ok(res.overallScore >= 40);
});

test('51. Hinglish QR scan / UPI collect + processing fee lure', () => {
  const res = analyzeInput({
    text: 'Paise lene ke liye QR code scan karein aur UPI request accept karo. Pehle Rs 500 registration charge jama karein.',
  });
  assert.ok(res.allTriggeredRules.some((r) => r.id === 'TXT-FIN-02'));
  assert.ok(res.overallScore >= 30);
});

test('52. Hinglish KBC lottery + PM Kisan / muft recharge lure with OTP', () => {
  const res = analyzeInput({
    text: 'Badhai ho aapne KBC lottery mein 25 lakh jeeta hai! PM Kisan yojana ke paise khate mein pane ke liye click karein aur mobile par aaya OTP share karo.',
  });
  assert.ok(res.allTriggeredRules.some((r) => r.id === 'TXT-PRZ-01'));
  assert.ok(res.allTriggeredRules.some((r) => r.id === 'TXT-CRED-01'));
  assert.ok(res.overallScore >= 55);
});

test('53. Hinglish WhatsApp APK + AnyDesk 9-digit code lure', () => {
  const res = analyzeInput({
    text: 'WhatsApp par bheji gayi challan file kholo aur install karo, ya AnyDesk download karke 9 digit code batao, apna OTP bhejo.',
  });
  assert.ok(res.allTriggeredRules.some((r) => r.id === 'TXT-APP-01'));
  assert.ok(res.allTriggeredRules.some((r) => r.id === 'TXT-CRED-01'));
  assert.ok(res.overallScore >= 60);
});

test('54. Hinglish benign casual chat does not trigger false positives', () => {
  const res = analyzeInput({
    text: 'Bhai aaj shaam ko 6 baje chai pe milte hain, office ka kaam khatam karke call karna.',
  });
  assert.equal(res.band, 'Low');
  assert.equal(res.overallScore, 0);
});

test('55. Hinglish awareness warning message scores Low due to advisory context', () => {
  const res = analyzeInput({
    text: 'Cyber police warn citizens: Fraudsters say aapka account band ho jayega or threaten giraftari warrant jaari. Never share your OTP and report at 1930 or cybercrime.gov.in.',
  });
  assert.equal(res.band, 'Low');
  assert.ok(res.overallScore <= 29);
});

// 56-62: Standalone URL analyzer regression tests
test('56. Standalone combosquatting and global brand phishing URLs score High and highlight URL', () => {
  const samplesToCheck = [
    'http://sbi-kyc-update.xyz/verify',
    'http://sbi-update.app/kyc',
    'https://www.paypal-secure-verify.com/login',
    'https://amaz0n-verify.com/signin',
    'http://hdfc-verify.cc/login',
  ];
  for (const url of samplesToCheck) {
    const res = analyzeInput({ text: url });
    assert.ok(res.overallScore >= 60, `Expected High+ for ${url}, got ${res.overallScore}`);
    assert.ok(['High', 'Critical'].includes(res.band));
    assert.ok(res.highlights.length >= 1, `Expected URL highlight for ${url}`);
  }
});

test('57. Standalone generic banking phishing URL with multiple lure keywords scores High', () => {
  const res = analyzeInput({ text: 'http://secure-bank-login.tk/update-kyc' });
  assert.ok(res.allTriggeredRules.some((r) => r.id === 'URL-LEX-08'));
  assert.ok(res.overallScore >= 60);
});

test('58. Embedded trusted domain in subdomain and @ userinfo trick score High', () => {
  const r1 = analyzeInput({ text: 'http://google.com.evil.xyz/login' });
  assert.ok(r1.allTriggeredRules.some((r) => r.id === 'URL-BRD-03'));
  assert.ok(r1.overallScore >= 60);

  const r2 = analyzeInput({ text: 'https://sbi.co.in@evil-domain.xyz/login' });
  assert.ok(r2.allTriggeredRules.some((r) => r.id === 'URL-LEX-02'));
  assert.ok(r2.overallScore >= 75);
});

test('59. Brand phishing hosted on free static hosts or URL paths scores Medium/High', () => {
  const r1 = analyzeInput({ text: 'https://phish-page.pages.dev/hdfc-kyc' });
  assert.ok(r1.allTriggeredRules.some((r) => r.id === 'URL-BRD-04'));
  assert.ok(r1.overallScore >= 60);

  const r2 = analyzeInput({ text: 'https://evil-site.com/sbi-kyc-login' });
  assert.ok(r2.overallScore >= 60);

  const r3 = analyzeInput({ text: 'https://evil.com/verify?url=sbi.co.in' });
  assert.ok(r3.overallScore >= 45);
});

test('60. Lure APK direct download URL on suspicious TLD scores High', () => {
  const res = analyzeInput({ text: 'https://evil-site.xyz/download/rto_challan.apk' });
  assert.ok(res.overallScore >= 60);
  assert.equal(res.band, 'High');
});

test('61. Benign dictionary word domain (taxis.com) does not falsely match Axis Bank', () => {
  const res = analyzeInput({ text: 'https://taxis.com/book' });
  assert.equal(res.band, 'Low');
  assert.equal(res.overallScore, 0);
});

test('62. explicitUrlRegex stops before trailing prose sentence', () => {
  const ent = extractEntities('http://evil.com . This is a normal sentence.');
  assert.equal(ent.urls.length, 1);
  assert.equal(ent.urls[0].canonical, 'http://evil.com');
});
