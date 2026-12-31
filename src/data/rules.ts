export type ThreatType = 'phishing' | 'digital_arrest' | 'malicious_app';

export type RuleCategory =
  | 'urgency'
  | 'fear_threat'
  | 'authority_impersonation'
  | 'isolation_secrecy'
  | 'financial_demand'
  | 'credential_harvesting'
  | 'prize_reward'
  | 'app_install'
  | 'url_signal'
  | 'app_signal'
  | 'combo_override';

export interface RuleDefinition {
  id: string;
  category: RuleCategory;
  threatType: ThreatType;
  weight: number;
  isWeakSignal?: boolean;
  title: string;
  explanation: string;
}

export interface TextRuleDefinition extends RuleDefinition {
  patterns: RegExp[];
}

export const TEXT_RULES: TextRuleDefinition[] = [
  // URGENCY
  {
    id: 'TXT-URG-01',
    category: 'urgency',
    threatType: 'phishing',
    weight: 0.85,
    title: 'Account suspension or KYC expiry urgency',
    explanation: 'Pressures you with immediate account blocking, suspension, or expiry unless you act right away.',
    patterns: [
      /\b(?:your\s+)?(?:account|a\/c|card|upi|wallet|sim|number|service|pan|kyc|netbanking|yono)\b[^.!?\n]{0,45}\b(?:will\s+be\s+|shall\s+be\s+|is\s+being\s+|has\s+been\s+)?(?:blocked|suspended|deactivated|frozen|closed|terminated|restricted|hold)\b/gi,
      /\b(?:complete|update|verify|submit)\b[^.!?\n]{0,30}\b(?:kyc|re-?kyc|pan|aadhaar)\b[^.!?\n]{0,35}\b(?:within\s+\d+\s*(?:hrs?|hours?|mins?|minutes?)|today|immediately|urgently|before\s+midnight)\b/gi,
      /\b(?:aapka|apka|tumhara)\b[^.!?\n]{0,45}\b(?:khata|account|card|sim|number|kyc)\b[^.!?\n]{0,35}\b(?:band|block|suspend|close|bandh)\s+(?:ho\s+jayega|kar\s+diya|hoga)\b/gi,
      /\b(?:aapka|apka|tumhara)\b[^.!?\n]{0,45}\b(?:pan\s*card|aadhaar|aadhar|atm\s*card|debit\s*card|fastag)\b[^.!?\n]{0,35}\b(?:band|block|suspend|freeze|deactivate|expire)\b/gi,
      /\bkyc\s+(?:update|verify|complete)\s+(?:nahi|na)\s+(?:kiya|karein|karne\s+par)\b[^.!?\n]{0,40}\b(?:band|block|suspend)\b/gi,
      /(?:आपका\s+(?:खाता|अकाउंट|सिम|केवाईसी|कार्ड)|खाता\s+बंद|ब्लॉक\s+हो\s+जाएगा|तुरंत\s+(?:अपडेट|वेरीफाई|केवाईसी))/gu,
    ],
  },
  {
    id: 'TXT-URG-02',
    category: 'urgency',
    threatType: 'phishing',
    weight: 0.45,
    isWeakSignal: true,
    title: 'Artificial deadline or immediate action demand',
    explanation: 'Uses urgent countdowns or pressure words ("within 2 hours", "last warning", "turant") to rush decisions.',
    patterns: [
      /\b(?:urgent|immediately|act\s+now|last\s+warning|final\s+notice|within\s+(?:\d+|two|24)\s*(?:hours?|hrs?|minutes?|mins?)|expires?\s+today|turan[t]?|abhi\s+kare[n]?)\b/gi,
      /\b(?:aakhri\s+mauka|antim\s+chetavni|jaldi\s+karein|abhi\s+click\s+karein|turant\s+(?:update|verify|jama)\s+kare[in]?)\b/gi,
      /(?:अंतिम\s+चेतावनी|तुरंत\s+करें|अभी\s+सत्यापित)/gu,
    ],
  },

  // FEAR / THREAT (Digital Arrest & Legal Intimidation)
  {
    id: 'TXT-FEAR-01',
    category: 'fear_threat',
    threatType: 'digital_arrest',
    weight: 1.25,
    title: 'Digital arrest or legal warrant threat',
    explanation: 'Threatens "digital arrest", arrest warrant, FIR, or non-bailable case to induce panic.',
    patterns: [
      /\b(?:digital\s+arrest|arrest\s+warrant|non-?bailable|fir\s+(?:registered|filed|lodged)|warrant\s+issued|money\s+laundering|pmla|narcotics|drugs?\s+parcel|illegal\s+parcel|aadhaar\s+misuse|linked\s+to\s+(?:crime|fraud|hawala)|terror\s+funding|customs\s+seized)\b/gi,
      /\b(?:aapke\s+naam\s+(?:se|par)|tumhare\s+naam)\b[^.!?\n]{0,40}\b(?:parcel|fir|case|warrant|drugs|police\s+case)\b/gi,
      /\b(?:aapke|tumhare)\b[^.!?\n]{0,35}\b(?:aadhaar|aadhar|sim|number|khate)\b[^.!?\n]{0,35}\b(?:galat\s+istemal|illegal\s+kaam|hawala|money\s+laundering|fraud\s+case|drugs?\s+bheja)\b/gi,
      /\b(?:giraftari|arrest)\s+warrant\s+(?:jaari|nikla|ban\s+gaya)|police\s+(?:ghar\s+aa\s+rahi|bhej\s+rahe)\b/gi,
      /(?:डिजिटल\s+अरेस्ट|गिरफ्तारी\s+वारंट|एफआईआर|मनी\s+लॉन्ड्रिंग|अवैध\s+पार्सल|नारकोटिक्स)/gu,
    ],
  },
  {
    id: 'TXT-FEAR-02',
    category: 'fear_threat',
    threatType: 'phishing',
    weight: 0.85,
    title: 'Penalty, disconnection, or legal action warning',
    explanation: 'Claims electricity disconnection, unpaid court challan, or severe penalty if ignored.',
    patterns: [
      /\b(?:electricity|power|meter|connection)\b[^.!?\n]{0,35}\b(?:will\s+be\s+)?(?:disconnected|cut\s+off)\b[^.!?\n]{0,25}\b(?:tonight|today|\d+\s*(?:pm|am|hours?))\b/gi,
      /\b(?:court\s+summons|lok\s+adalat|pending\s+(?:e-?)?challan|traffic\s+violation\s+notice|legal\s+action\s+will\s+be\s+taken)\b/gi,
      /\b(?:aaj\s+raat|tonight)\b[^.!?\n]{0,35}\b(?:bijli|light|power|meter|connection)\b[^.!?\n]{0,30}\b(?:kaat\s+di(?:ya|ye)?|kat\s+jayega|band\s+ho\s+jayega)\b/gi,
      /\b(?:pending\s+)?(?:challan|jurmana|fine|court\s+notice)\b[^.!?\n]{0,35}\b(?:bharo|bharein|jama\s+karo|clear\s+karein)\b/gi,
      /(?:बिजली\s+कनेक्शन\s+काट|कानूनी\s+कार्रवाई|चालान\s+भुगतान)/gu,
    ],
  },

  // AUTHORITY IMPERSONATION
  {
    id: 'TXT-AUTH-01',
    category: 'authority_impersonation',
    threatType: 'digital_arrest',
    weight: 0.95,
    title: 'Law enforcement, TRAI, or regulator impersonation',
    explanation: 'Claims to be from CBI, Enforcement Directorate (ED), Police, Cyber Crime Cell, RBI, TRAI, or Customs.',
    patterns: [
      /\b(?:cbi\s+officer|enforcement\s+directorate|ed\s+officer|ncb|narcotics\s+control|mumbai\s+crime\s+branch|delhi\s+police|cyber\s+crime\s+(?:cell|department|headquarters)|trai\s+(?:officer|department|notice)|customs\s+(?:officer|department)|supreme\s+court\s+judge|rbi\s+governor|isp\s+officer)\b/gi,
      /\b(?:main\s+(?:cbi|police|cyber\s+cell|trai|ed)\s+se\s+bol\s+raha)\b/gi,
      /\b(?:main|hum)\s+(?:mumbai\s+crime\s+branch|delhi\s+police|cyber\s+thana|narcotics|customs|income\s+tax|rbi\s+office)\s+(?:se\s+bol\s+rah[ae]|officer\s+hoon)\b/gi,
      /\b(?:trai|telecom\s+department|do[t]?)\b[^.!?\n]{0,40}\b(?:number|sim)\b[^.!?\n]{0,30}\b(?:band\s+(?:kar\s+diya|ho\s+jayega)|disconnect)\b/gi,
      /(?:सीबीआई|प्रवर्तन\s+निदेशालय|क्राइम\s+ब्रांच|ट्राई\s+अधिकारी|कस्टम्स\s+विभाग|साइबर\s+सेल)/gu,
    ],
  },
  {
    id: 'TXT-AUTH-02',
    category: 'authority_impersonation',
    threatType: 'digital_arrest',
    weight: 0.85,
    title: 'Forced video-call interrogation demand',
    explanation: 'Insists on keeping a Skype, WhatsApp, or Zoom video call active for "verification" or "statement recording".',
    patterns: [
      /\b(?:join|stay\s+on|remain\s+on|come\s+on|attend)\b[^.!?\n]{0,35}\b(?:skype|whatsapp\s+video|video\s+call|zoom\s+call|teams\s+call)\b/gi,
      /\b(?:video\s+call\s+(?:verification|interrogation|statement|investigation|monitoring|surveillance)|keep\s+(?:your\s+)?camera\s+on|do\s+not\s+(?:disconnect|cut)\s+(?:the\s+)?(?:video\s+)?call)\b/gi,
      /\b(?:video\s+call\s+(?:par\s+(?:aao|aayein|bane\s+raho|rahein)|join\s+karo)|camera\s+(?:on|chalu)\s+rakho|call\s+mat\s+(?:kaatna|kaato|disconnect\s+karo))\b/gi,
      /\b(?:skype|whatsapp\s+video)\b[^.!?\n]{0,35}\b(?:bayan|statement|verification|jaanch|inquiry)\b/gi,
      /(?:वीडियो\s+कॉल\s+(?:पर\s+बने\s+रहें|जांच|बयान)|कैमरा\s+चालू\s+रखें)/gu,
    ],
  },

  // ISOLATION / SECRECY
  {
    id: 'TXT-SEC-01',
    category: 'isolation_secrecy',
    threatType: 'digital_arrest',
    weight: 1.05,
    title: 'Secrecy and isolation instruction',
    explanation: 'Orders the victim not to tell family, friends, or bank staff and to stay isolated in a locked room.',
    patterns: [
      /\b(?:do\s+not\s+(?:tell|inform|speak\s+to|share\s+with)|don'?t\s+(?:tell|inform))\b[^.!?\n]{0,35}\b(?:anyone|family|wife|husband|children|friends|bank\s+staff|police)\b/gi,
      /\b(?:confidential\s+investigation|national\s+security\s+secrecy|lock\s+(?:your\s+)?(?:room|door)|stay\s+alone|do\s+not\s+leave\s+(?:the\s+)?(?:room|call)|under\s+observation|gopya|gupt\s+rakhna)\b/gi,
      /\b(?:kisi\s+ko\s+(?:mat|na)\s+bata(?:o|na|ye)|ghar\s+walon\s+ko\s+mat\s+batana)\b/gi,
      /\b(?:kamra|darwaza|room)\s+band\s+kar\s*(?:lo|lein|rakho)|bahar\s+mat\s+(?:nikalna|jaana)|akele\s+(?:kamre\s+mein\s+)?raho\b/gi,
      /\b(?:gopniya|gupt|secret)\s+(?:jaanch|case|karwayi|mamla)|(?:parivar|family|bank\s+wale|kisi)\s+ko\s+bhi\s+(?:mat|na)\s+batana\b/gi,
      /(?:किसी\s+को\s+(?:मत|न)\s+बताएं|कमरा\s+बंद\s+कर|गोपनीय\s+जांच)/gu,
    ],
  },

  // FINANCIAL DEMAND
  {
    id: 'TXT-FIN-01',
    category: 'financial_demand',
    threatType: 'digital_arrest',
    weight: 1.05,
    title: 'Escrow, RBI verification transfer, or bail deposit demand',
    explanation: 'Asks you to transfer money to a "safe/escrow/RBI verification account" or pay bail/clearance fees.',
    patterns: [
      /\b(?:transfer|deposit|send|pay)\b[^.!?\n]{0,45}\b(?:rbi\s+(?:account|verification)|safe\s+custody|escrow\s+account|secret\s+account|govt\s+verification\s+account|clearance\s+(?:fee|amount)|bail\s+(?:amount|money)|refundable\s+(?:deposit|verification))\b/gi,
      /\b(?:verify\s+(?:your\s+)?(?:funds|bank\s+balance|money)\s+by\s+transferring|liquidate\s+(?:your\s+)?(?:fd|fixed\s+deposit|mutual\s+fund)|rtgs|neft)\b[^.!?\n]{0,35}\b(?:verification|clearance|freeze)\b/gi,
      /\b(?:rbi\s+(?:account|khate)|safe\s+account|govt\s+account|verification\s+account)\b[^.!?\n]{0,45}\b(?:paise|rakam|amount|fund)\s+(?:transfer|jama|bhej(?:o|ein|na))\b/gi,
      /\b(?:case\s+(?:rafa\s*dafa|band|clear)|zamanat|bail)\b[^.!?\n]{0,40}\b(?:jama\s+karo|bhejo|transfer\s+karein)\b/gi,
      /(?:आरबीआई\s+(?:खाते|अकाउंट)\s+में\s+(?:ट्रांसफर|जमा)|जमानत\s+राशि|वेरिफिकेशन\s+के\s+लिए\s+पैसे\s+भेजें)/gu,
    ],
  },
  {
    id: 'TXT-FIN-02',
    category: 'financial_demand',
    threatType: 'phishing',
    weight: 0.90,
    title: 'Suspicious UPI collect or QR code payment trap',
    explanation: 'Pushes you to scan a QR code, approve a UPI collect request, or enter UPI PIN to "receive" money.',
    patterns: [
      /\b(?:enter\s+(?:your\s+)?upi\s+pin\s+to\s+(?:receive|claim|get)|approve\s+(?:the\s+)?(?:upi|collect)\s+request\s+to\s+receive)\b/gi,
      /\b(?:upi\s+pin\s+daal(?:o|kar|ein)\s+paise\s+(?:milenge|receive))\b/gi,
      /\b(?:paise\s+(?:lene|paane|receive\s+karne)|cashback\s+lene)\b[^.!?\n]{0,40}\b(?:qr\s*(?:code)?\s+scan|upi\s+(?:request|pin)|accept\s+karo|approve\s+karo)\b/gi,
      /(?:पैसे\s+पाने\s+के\s+लिए\s+यूपीआई\s+पिन)/gu,
    ],
  },
  {
    id: 'TXT-FIN-03',
    category: 'financial_demand',
    threatType: 'phishing',
    weight: 0.80,
    title: 'Upfront processing, registration, or delivery fee demand',
    explanation: 'Demands an upfront registration, courier, customs, or processing charge before releasing funds or parcels.',
    patterns: [
      /\bpay\s+(?:rs\.?|inr|₹)?\s*\d+\s+(?:processing|registration|delivery|customs)\s+fee\b/gi,
      /\b(?:registration|processing|courier|customs|delivery)\s+(?:charge|fees?)\b[^.!?\n]{0,30}\b(?:jama\s+karein|bhejo|pay\s+karo)\b/gi,
      /(?:प्रोसेसिंग\s+फीस\s+जमा)/gu,
    ],
  },

  // CREDENTIAL HARVESTING
  {
    id: 'TXT-CRED-01',
    category: 'credential_harvesting',
    threatType: 'phishing',
    weight: 1.25,
    title: 'Direct request for OTP, PIN, CVV, or password',
    explanation: 'Asks you to share or enter sensitive credentials like OTP, ATM PIN, UPI PIN, CVV, or netbanking password.',
    patterns: [
      /\b(?:share|send|tell|provide|enter|confirm|forward)\b[^.!?\n]{0,30}\b(?:your\s+)?(?:otp|one\s+time\s+password|atm\s+pin|upi\s+pin|mpin|cvv|card\s+number|netbanking\s+password|aadhaar\s+otp)\b/gi,
      /\b(?:apna\s+otp\s+(?:bhejo|batao|share\s+karo)|pin\s+batao)\b/gi,
      /\b(?:mobile\s+par\s+aaya|aaya\s+hua)\b[^.!?\n]{0,30}\b(?:otp|pin|code)\b[^.!?\n]{0,30}\b(?:batao|bhejo|batayein|forward\s+karo|share\s+karo)\b/gi,
      /(?:अपना\s+ओटीपी\s+(?:बताएं|भेजें|साझा\s+करें)|एटीएम\s+पिन\s+दें)/gu,
    ],
  },

  // PRIZE / REWARD LURE
  {
    id: 'TXT-PRZ-01',
    category: 'prize_reward',
    threatType: 'phishing',
    weight: 1.05,
    title: 'Unsolicited lottery, cashback, or government benefit lure',
    explanation: 'Promises unexpected lottery winnings, KBC prizes, free recharge, or instant PM scheme payouts via a link.',
    patterns: [
      /\b(?:congratulations[,!]?\s+you\s+(?:have\s+)?won|kbc\s+lottery|lucky\s+draw\s+winner|claim\s+(?:your\s+)?(?:reward|cashback|prize|bonus|voucher)\s+(?:points?|money)|free\s+(?:recharge|5g\s+data)|pm\s+kisan\s+(?:installment|beneficiary\s+list)\s+check)\b/gi,
      /\b(?:badhai\s+ho|mubarak\s+ho)\b[^.!?\n]{0,40}\b(?:kbc|lottery|lucky\s+draw|inaam|prize|lakh|crore)\s+(?:jeeta|jeete|laga)\b/gi,
      /\b(?:muft\s+(?:recharge|5g|laptop|phone)|pm\s*kisan\s+(?:kist|yojana|paisa)|sarkari\s+yojana)\b[^.!?\n]{0,40}\b(?:khate\s+mein|pane\s+ke\s+liye|claim\s+karo|click\s+karein)\b/gi,
      /(?:बधाई\s+हो\s+आपने\s+जीता|केबीसी\s+लॉटरी|मुफ्त\s+रिचार्ज|पीएम\s+किसान\s+लिस्ट)/gu,
    ],
  },

  // APP INSTALL LURE
  {
    id: 'TXT-APP-01',
    category: 'app_install',
    threatType: 'malicious_app',
    weight: 1.30,
    title: 'Screen-sharing or sideloaded APK installation lure',
    explanation: 'Asks you to install an APK file from WhatsApp/links or remote-access apps like AnyDesk or TeamViewer.',
    patterns: [
      /\b(?:download|install|open|click)\b[^.!?\n]{0,45}\b(?:this\s+)?(?:apk|app\s+file|application\s+file|anydesk|teamviewer|quicksupport|rustdesk|airdroid)\b/gi,
      /\b(?:enable\s+unknown\s+sources|allow\s+accessibility|install\s+(?:rto|challan|pm\s*kisan|wedding|kyc|bank)\s*\.?\s*apk)\b/gi,
      /\b(?:ye\s+app\s+install\s+karo|apk\s+download\s+karo)\b/gi,
      /\b(?:whatsapp\s+par\s+bheji|bheja\s+hua)\b[^.!?\n]{0,35}\b(?:apk|file|app|card|challan)\b[^.!?\n]{0,30}\b(?:kholo|open\s+karo|install\s+karo|download\s+karo)\b/gi,
      /\b(?:anydesk|teamviewer|quicksupport)\b[^.!?\n]{0,35}\b(?:download\s+kar(?:ke|o)|code\s+bata(?:o|yein))\b/gi,
      /(?:यह\s+ऐप\s+(?:डाउनलोड|इंस्टॉल)\s+करें|एपीके\s+फाइल\s+खोलें|एनीडेस्क\s+इंस्टॉल)/gu,
    ],
  },
];

export const URL_RULES: Record<string, RuleDefinition> = {
  URL_IP_HOST: {
    id: 'URL-LEX-01',
    category: 'url_signal',
    threatType: 'phishing',
    weight: 1.15,
    title: 'Raw IP address instead of domain name',
    explanation: 'Uses a numeric IP address rather than a legitimate organization domain.',
  },
  URL_AT_SYMBOL: {
    id: 'URL-LEX-02',
    category: 'url_signal',
    threatType: 'phishing',
    weight: 1.05,
    title: 'Deceptive "@" userinfo trick in URL',
    explanation: 'Contains "@" in the authority section, which can hide the true destination domain.',
  },
  URL_HOMOGRAPH: {
    id: 'URL-LEX-03',
    category: 'url_signal',
    threatType: 'phishing',
    weight: 1.35,
    title: 'Punycode or mixed-script lookalike characters',
    explanation: 'Uses xn-- punycode or mixed Unicode scripts to visually mimic trusted Latin characters.',
  },
  URL_TYPOSQUAT: {
    id: 'URL-BRD-01',
    category: 'url_signal',
    threatType: 'phishing',
    weight: 1.35,
    title: 'Typosquatted brand domain',
    explanation: 'Domain name closely mimics a known Indian bank, payment app, or government portal with altered spelling.',
  },
  URL_COMBOSQUAT: {
    id: 'URL-BRD-02',
    category: 'url_signal',
    threatType: 'phishing',
    weight: 1.15,
    title: 'Brand name combined with lure keywords',
    explanation: 'Combines a trusted brand name with words like "kyc", "update", "verify", or "secure" on an unofficial domain.',
  },
  URL_BRAND_SUBDOMAIN: {
    id: 'URL-BRD-03',
    category: 'url_signal',
    threatType: 'phishing',
    weight: 1.2,
    title: 'Trusted brand placed inside subdomain',
    explanation: 'Places a brand name in the subdomain while the true registered domain belongs to an unrelated site.',
  },
  URL_SHORTENER: {
    id: 'URL-LEX-04',
    category: 'url_signal',
    threatType: 'phishing',
    weight: 0.42,
    isWeakSignal: true,
    title: 'Shortened URL hides final destination',
    explanation: 'Uses a link shortener so you cannot inspect the actual destination domain before opening.',
  },
  URL_SUSPICIOUS_TLD: {
    id: 'URL-LEX-05',
    category: 'url_signal',
    threatType: 'phishing',
    weight: 0.32,
    isWeakSignal: true,
    title: 'Low-trust or frequently abused top-level domain',
    explanation: 'Uses a TLD commonly seen in disposable scam campaigns (weak signal on its own).',
  },
  URL_OBFUSCATED: {
    id: 'URL-LEX-06',
    category: 'url_signal',
    threatType: 'phishing',
    weight: 0.78,
    title: 'Obfuscated link formatting',
    explanation: 'Link uses defanged or disguised syntax such as "hxxp://", "[.]", or spaces inside the URL.',
  },
  URL_LEXICAL_ANOMALY: {
    id: 'URL-LEX-07',
    category: 'url_signal',
    threatType: 'phishing',
    weight: 0.55,
    isWeakSignal: true,
    title: 'Abnormal URL structure (excessive length, hyphens, or port)',
    explanation: 'Contains unusual length, deep subdomains, non-standard port, or high hyphen/digit density.',
  },
  URL_BRAND_PATH: {
    id: 'URL-BRD-04',
    category: 'url_signal',
    threatType: 'phishing',
    weight: 0.95,
    title: 'Trusted brand referenced in unofficial URL path or query',
    explanation: 'Places a known brand name or official domain inside the path or query string of an unrelated website.',
  },
  URL_PHISHING_PATH: {
    id: 'URL-LEX-08',
    category: 'url_signal',
    threatType: 'phishing',
    weight: 0.85,
    title: 'Multiple phishing or credential-lure keywords in URL',
    explanation: 'Combines high-risk terms such as "login", "verify", "kyc", "bank", "prize", or "claim" on an unverified site.',
  },
  URL_INSECURE_CREDENTIAL: {
    id: 'URL-LEX-09',
    category: 'url_signal',
    threatType: 'phishing',
    weight: 0.55,
    isWeakSignal: true,
    title: 'Unencrypted HTTP link asking for login or verification',
    explanation: 'Uses plain http:// instead of encrypted https:// while referencing account login, KYC, or payment.',
  },
};

export const APP_RULES: Record<string, RuleDefinition> = {
  APP_APK_LURE: {
    id: 'APP-APK-01',
    category: 'app_signal',
    threatType: 'malicious_app',
    weight: 1.45,
    title: 'Direct .apk file or lure installer detected',
    explanation: 'Contains a direct Android .apk package reference outside official app stores.',
  },
  APP_NON_OFFICIAL_HOST: {
    id: 'APP-APK-02',
    category: 'app_signal',
    threatType: 'malicious_app',
    weight: 1.0,
    title: 'Unofficial APK download source',
    explanation: 'Points to file-sharing drives, Telegram channels, or direct web hosts instead of Google Play Store.',
  },
  APP_BRAND_PACKAGE: {
    id: 'APP-PKG-01',
    category: 'app_signal',
    threatType: 'malicious_app',
    weight: 1.2,
    title: 'Suspicious or brand-impersonating package ID',
    explanation: 'Android package name mimics a bank, government office, or courier without matching official publisher IDs.',
  },
  APP_DANGEROUS_PERMISSIONS: {
    id: 'APP-PRM-01',
    category: 'app_signal',
    threatType: 'malicious_app',
    weight: 1.4,
    title: 'High-risk Android permissions requested',
    explanation: 'Requests intrusive permissions such as SMS reading, Accessibility Service, Screen Overlay, Device Admin, or Call Forwarding.',
  },
};

export const COMBO_RULES: Record<string, RuleDefinition> = {
  DIGITAL_ARREST_COMBO: {
    id: 'CMB-DA-01',
    category: 'combo_override',
    threatType: 'digital_arrest',
    weight: 1.65,
    title: 'Multi-stage Digital Arrest scam pattern',
    explanation: 'Combines authority impersonation, legal fear, secrecy/isolation, video-call pressure, or money transfer demands (3+ stages detected).',
  },
  PHISHING_BRAND_URGENCY_COMBO: {
    id: 'CMB-PH-01',
    category: 'combo_override',
    threatType: 'phishing',
    weight: 1.15,
    title: 'Deceptive brand link paired with urgent threat',
    explanation: 'Combines a suspicious or impersonating link with urgent account blocking or credential harvesting language.',
  },
  MALICIOUS_APK_COMBO: {
    id: 'CMB-AP-01',
    category: 'combo_override',
    threatType: 'malicious_app',
    weight: 1.35,
    title: 'Malicious APK lure with install inducement',
    explanation: 'Pairs an unofficial APK file or dangerous Android permissions with urgency or government/bank lure framing.',
  },
};

/**
 * Documented logistic fusion parameters:
 * P = 1 / (1 + exp(-(bias + sum(w_i * x_i))))
 */
export const SCORING_CONFIG = {
  bias: -2.05,
  maxInputLength: 12000,
  advisoryDampeningFactor: 0.25,
  bands: {
    low: { min: 0, max: 29, label: 'Low' as const },
    medium: { min: 30, max: 59, label: 'Medium' as const },
    high: { min: 60, max: 84, label: 'High' as const },
    critical: { min: 85, max: 100, label: 'Critical' as const },
  },
};
