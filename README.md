# CyberShield Awareness Platform

CyberShield is a privacy-first, browser-only scam detection and citizen awareness platform built for non-technical Indian users. Users can paste suspicious SMS messages, WhatsApp forwards, URLs, call scripts, or Android APK permission lists and receive an explainable 0–100 risk score across three threat vectors:

1. **Phishing** (fake bank/KYC/OTP alerts, typosquatting, homographs, combosquatting, obfuscated links)
2. **Digital Arrest Scams** (fake CBI/ED/Police/TRAI/Customs impersonation, video-call coercion, secrecy/isolation, escrow demands)
3. **Malicious Apps** (`.apk` lures such as `RTO_challan.apk` or `PM_Kisan.apk`, unofficial file-sharing hosts, risky Android permissions)

All analysis runs strictly in-browser as static string inspection. **No submitted URL is ever fetched, opened, or executed.**

## Setup Instructions

```bash
npm install
npm run dev
```

Run the 46 analysis engine unit tests:

```bash
npx --yes tsx --test tests/engine.test.ts
```

Build for production:

```bash
npm run build
```

## Folder Structure

```text
├── index.html
├── metadata.json
├── package.json
├── README.md
├── src/
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   ├── components/
│   │   ├── Footer.tsx
│   │   ├── Header.tsx
│   │   ├── HighlightedText.tsx
│   │   ├── PreferencesBar.tsx
│   │   └── RiskGauge.tsx
│   ├── data/
│   │   ├── brands.ts
│   │   ├── examples.ts
│   │   ├── i18n.ts
│   │   ├── playbooks.ts
│   │   ├── quiz.ts
│   │   ├── rules.ts
│   │   └── tlds.ts
│   ├── engine/
│   │   ├── appAnalyzer.ts
│   │   ├── extractor.ts
│   │   ├── index.ts
│   │   ├── normalize.ts
│   │   ├── rules.ts
│   │   ├── scoring.ts
│   │   ├── textAnalyzer.ts
│   │   ├── types.ts
│   │   └── urlAnalyzer.ts
│   ├── pages/
│   │   ├── AnalyzerResultsPage.tsx
│   │   ├── HomePage.tsx
│   │   ├── HowItWorksPage.tsx
│   │   ├── PlaybooksPage.tsx
│   │   ├── PrivacyPage.tsx
│   │   ├── QuizPage.tsx
│   │   └── ReportHelpPage.tsx
│   └── utils/
│       └── pdfExport.ts
└── tests/
    ├── engine.test.ts
    └── samples/
        └── samples.json
```

## Architecture Diagram

```text
[ User Input (Text + Optional Permissions) ]
                    |
                    v
      [ 1. Input Sanitizer (normalize.ts) ]
      NFKC · Strip Zero-Width · Cap 12k chars
                    |
                    v
      [ 2. Entity Extractor (extractor.ts) ]
      De-obfuscate hxxp/[.]/spaces · Phones · UPI · APKs
                    |
       +------------+------------+
       |            |            |
       v            v            v
[URL Analyzer] [Text Analyzer] [App Analyzer]
Levenshtein,   EN/HI/Hinglish   APK lures,
Homographs,    rules + Digital  Unofficial hosts,
.co.in/.gov.in Arrest Combo     SMS/Overlay/Admin
       |            |            |
       +------------+------------+
                    |
                    v
       [ 3. Logistic Fusion (scoring.ts) ]
       P = 1 / (1 + e^-(b + Σ wᵢxᵢ)) + Overrides
                    |
                    v
   [ 4. Explainable Output & PDF Report ]
```

## Scoring Methodology

- **Logistic Fusion**: `P = 1 / (1 + e^-(b + Σ wᵢxᵢ))` with baseline bias `b = -2.05` configured in `src/data/rules.ts`.
- **Bands**:
  - `0–29`: **Low** ("No significant indicators found")
  - `30–59`: **Medium**
  - `60–84`: **High**
  - `85–100`: **Critical**
- **Combination Overrides**:
  - Digital Arrest Combo (`CMB-DA-01`): When 3 or more co-occurring categories (`authority_claim`, `alleged_crime`, `secrecy_isolation`, `video_call`, `payment_demand`) fire, a combination bonus and minimum Critical band floor (`>= 86`) apply.
  - Brand URL + Urgency/OTP (`CMB-PH-01`): Sets minimum High floor (`>= 76`).
  - Malicious APK + Lure/Permissions (`CMB-AP-01`): Sets minimum High floor (`>= 78`).
- **False-Positive Mitigation**:
  - Allowlist of official Indian banking & government domains (`sbi.co.in`, `hdfcbank.com`, `uidai.gov.in`, `irctc.co.in`, etc.) with multi-part suffix awareness (`.co.in`, `.gov.in`).
  - Advisory & News Context Dampening: Reduces text weights when journalistic or police awareness framing appears without malicious URLs or APKs.
  - Confidence indicator drops to `Low` when only one weak signal (such as a bare shortened link or suspicious TLD alone) triggers.

## Rule Catalog Summary

| Rule ID | Category | Threat Type | Weight |
| :--- | :--- | :--- | :---: |
| `TXT-URG-01` | Urgency | Phishing | 0.85 |
| `TXT-URG-02` | Urgency | Phishing | 0.45 |
| `TXT-FEAR-01` | Fear / Threat | Digital Arrest | 1.25 |
| `TXT-FEAR-02` | Fear / Threat | Phishing | 0.65 |
| `TXT-AUTH-01` | Authority Impersonation | Digital Arrest | 0.95 |
| `TXT-AUTH-02` | Authority Impersonation | Digital Arrest | 0.85 |
| `TXT-SEC-01` | Isolation / Secrecy | Digital Arrest | 1.05 |
| `TXT-FIN-01` | Financial Demand | Digital Arrest | 1.05 |
| `TXT-FIN-02` | Financial Demand | Phishing | 0.72 |
| `TXT-CRED-01` | Credential Harvesting | Phishing | 1.15 |
| `TXT-PRZ-01` | Prize / Reward | Phishing | 0.78 |
| `TXT-APP-01` | App Install Lure | Malicious App | 1.15 |
| `URL-LEX-01` | Raw IP Host | Phishing | 1.15 |
| `URL-LEX-02` | `@` Userinfo Trick | Phishing | 1.05 |
| `URL-LEX-03` | Punycode / Homograph | Phishing | 1.35 |
| `URL-BRD-01` | Typosquatting | Phishing | 1.35 |
| `URL-BRD-02` | Combosquatting | Phishing | 1.15 |
| `URL-BRD-03` | Brand-in-Subdomain | Phishing | 1.20 |
| `URL-LEX-04` | URL Shortener (Weak) | Phishing | 0.42 |
| `URL-LEX-05` | Suspicious TLD (Weak) | Phishing | 0.32 |
| `URL-LEX-06` | Obfuscated Link | Phishing | 0.78 |
| `URL-LEX-07` | Lexical Anomaly (Weak) | Phishing | 0.55 |
| `APP-APK-01` | Direct APK / Lure Name | Malicious App | 1.45 |
| `APP-APK-02` | Unofficial APK Host | Malicious App | 1.00 |
| `APP-PKG-01` | Brand-Impersonating Package | Malicious App | 1.20 |
| `APP-PRM-01` | High-Risk Permissions | Malicious App | 1.40 |
| `CMB-DA-01` | Digital Arrest Combo | Digital Arrest | 1.65 |
| `CMB-PH-01` | Brand URL + Urgency Combo | Phishing | 1.15 |
| `CMB-AP-01` | APK + Lure Combo | Malicious App | 1.35 |

## Known Limitations & Future Work

- **Static-only URL inspection**: Does not resolve link shorteners or inspect live webpage DOM/SSL certificates by design (preserving strict client-side privacy and SSRF prevention).
- **Language coverage**: Rules currently cover English, Hindi (Devanagari), and Hinglish transliterations; UI labels cover English, Hindi, and Kannada. Additional regional scam lexicons (Kannada, Tamil, Telugu, Marathi, Bengali) can be added directly to `src/data/rules.ts`.
- **Optional threat-feed integration**: `ThreatFeedProvider` in `src/engine/types.ts` supports pluggable offline or proxied threat-intel lookups (e.g., Chakshu / PhishTank / OpenPhish) via a backend proxy if deployed with server-side feeds.
