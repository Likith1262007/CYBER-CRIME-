export type Language = 'en' | 'hi' | 'kn';

export interface Translations {
  brandName: string;
  nav: {
    home: string;
    playbooks: string;
    quiz: string;
    report: string;
    howItWorks: string;
    privacy: string;
    checkMessage: string;
  };
  controls: {
    language: string;
    themeLight: string;
    themeDark: string;
    fontSize: string;
    fontStandard: string;
    fontLarge: string;
    fontExtraLarge: string;
    privacyBanner: string;
  };
  home: {
    heroTitle: string;
    heroSubtitle: string;
    inputLabel: string;
    inputPlaceholder: string;
    permissionsToggle: string;
    permissionsLabel: string;
    permissionsPlaceholder: string;
    analyzeBtn: string;
    clearBtn: string;
    examplesHeading: string;
    privacyNote: string;
    threatCoverageHeading: string;
    tabText: string;
    tabAudio: string;
    audioDropTitle: string;
    audioDropHint: string;
    audioChooseBtn: string;
    audioFormatsNote: string;
    audioRemoveBtn: string;
    audioPreviewLabel: string;
    audioAnalyzeBtn: string;
    audioTranscribingBtn: string;
    audioPrivacyNote: string;
  };
  results: {
    backToHome: string;
    riskScoreLabel: string;
    confidenceLabel: string;
    whyThisScore: string;
    highlightedInput: string;
    subScoresHeading: string;
    phishingRisk: string;
    digitalArrestRisk: string;
    maliciousAppRisk: string;
    whatToDoNow: string;
    reportButtonsHeading: string;
    call1930: string;
    openCybercrime: string;
    copyReport: string;
    copied: string;
    downloadPdf: string;
    analyzeAnother: string;
    feedbackQuestion: string;
    feedbackYes: string;
    feedbackNo: string;
    feedbackThanks: string;
    extractedIndicators: string;
    noIndicatorsFound: string;
    audioTranscriptHeading: string;
    audioSourceLabel: string;
    audioPlaybackHeading: string;
  };
  bands: {
    Low: string;
    Medium: string;
    High: string;
    Critical: string;
  };
  verdicts: {
    Low: string;
    Medium: string;
    High: string;
    Critical: string;
  };
  recommendations: {
    doNotClick: string;
    doNotPay: string;
    doNotShareOtp: string;
    verifyOfficial: string;
    endVideoCall: string;
    doNotInstallApk: string;
  };
  footer: {
    tagline: string;
    emergency: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandName: 'CyberShield',
    nav: {
      home: 'Analyzer',
      playbooks: 'Playbooks',
      quiz: 'Quiz',
      report: 'Report Help',
      howItWorks: 'How It Works',
      privacy: 'Privacy',
      checkMessage: 'Check Message',
    },
    controls: {
      language: 'Language',
      themeLight: 'Light mode',
      themeDark: 'Dark mode',
      fontSize: 'Text size',
      fontStandard: 'A',
      fontLarge: 'A+',
      fontExtraLarge: 'A++',
      privacyBanner: 'Text stays in your browser · Uploaded recordings are never stored.',
    },
    home: {
      heroTitle: 'Check suspicious messages, links, and app lures before you act.',
      heroSubtitle:
        'Explainable risk scoring for phishing messages, call recordings, digital arrest scams, and malicious Android APKs.',
      inputLabel: 'Paste suspicious SMS, WhatsApp text, link, or call script',
      inputPlaceholder:
        'Paste the message or link here (English, Hindi, or Hinglish)... Links are never opened or fetched.',
      permissionsToggle: 'Optional: Inspect Android app permissions (.apk)',
      permissionsLabel: 'Paste requested Android permissions (optional)',
      permissionsPlaceholder:
        'e.g., READ_SMS, BIND_ACCESSIBILITY_SERVICE, SYSTEM_ALERT_WINDOW, BIND_DEVICE_ADMIN',
      analyzeBtn: 'Analyze Risk',
      clearBtn: 'Clear',
      examplesHeading: 'Try a sample message to see how scoring works',
      privacyNote: 'Analyzed locally in your browser. Nothing is uploaded, stored, or fetched.',
      threatCoverageHeading: 'Three major threats covered',
      tabText: 'Paste Text / Link',
      tabAudio: 'Upload Call Recording',
      audioDropTitle: 'Drop a suspicious call recording here',
      audioDropHint: 'Check recorded phone calls in English, Hindi, Hinglish, or Kannada for digital arrest, fake KYC, or OTP scam scripts.',
      audioChooseBtn: 'Choose Audio File',
      audioFormatsNote: 'MP3, WAV, M4A, AAC, OGG, WebM, FLAC, 3GP, or AMR · Max 10 MB',
      audioRemoveBtn: 'Remove file',
      audioPreviewLabel: 'Preview selected call recording',
      audioAnalyzeBtn: 'Transcribe & Analyze Call',
      audioTranscribingBtn: 'Transcribing call…',
      audioPrivacyNote: 'Audio is sent only to convert speech to text temporarily. It is never stored or logged, and the transcript is scored in your browser.',
    },
    results: {
      backToHome: 'Analyze another',
      riskScoreLabel: 'Overall Risk Score',
      confidenceLabel: 'Confidence',
      whyThisScore: 'Why this score',
      highlightedInput: 'Submitted text with flagged phrases',
      subScoresHeading: 'Threat & signal breakdown',
      phishingRisk: 'Phishing & Fake Links',
      digitalArrestRisk: 'Digital Arrest Pattern',
      maliciousAppRisk: 'Malicious App / APK',
      whatToDoNow: 'What to do now',
      reportButtonsHeading: 'Need urgent help or lost money?',
      call1930: 'Call 1930 Helpline',
      openCybercrime: 'Open cybercrime.gov.in',
      copyReport: 'Copy report',
      copied: 'Report copied',
      downloadPdf: 'Download result as PDF',
      analyzeAnother: 'Analyze another',
      feedbackQuestion: 'Was this assessment accurate?',
      feedbackYes: 'Yes, helpful',
      feedbackNo: 'Needs improvement',
      feedbackThanks: 'Feedback saved locally on this device only.',
      extractedIndicators: 'Extracted technical indicators',
      noIndicatorsFound: 'No significant indicators found',
      audioTranscriptHeading: 'Call recording transcript with flagged phrases',
      audioSourceLabel: 'Call recording',
      audioPlaybackHeading: 'Uploaded recording preview',
    },
    bands: {
      Low: 'Low Risk',
      Medium: 'Medium Risk',
      High: 'High Risk',
      Critical: 'Critical Risk',
    },
    verdicts: {
      Low: 'No significant indicators found',
      Medium: 'Moderate risk indicators detected — verify independently',
      High: 'High risk indicators detected — do not engage or pay',
      Critical: 'Critical risk indicators detected — treat as likely scam',
    },
    recommendations: {
      doNotClick: 'Do not click any links or reply to the unknown sender.',
      doNotPay: 'Do not transfer money, pay "bail", or send funds to any "RBI verification" account.',
      doNotShareOtp: 'Never share OTP, ATM PIN, UPI PIN, CVV, or Aadhaar OTP with anyone.',
      verifyOfficial: 'Verify independently using the official toll-free number on your bank card or official .gov.in portal.',
      endVideoCall: 'End any Skype, Zoom, or WhatsApp video call claiming to be Police, CBI, ED, or TRAI immediately.',
      doNotInstallApk: 'Do not install .apk files from WhatsApp or screen-sharing apps like AnyDesk or TeamViewer.',
    },
    footer: {
      tagline: 'Static, explainable scam awareness tool built for Indian citizens.',
      emergency: 'National Cyber Crime Helpline: 1930 · cybercrime.gov.in',
    },
  },
  hi: {
    brandName: 'CyberShield',
    nav: {
      home: 'जांचें',
      playbooks: 'स्कैम तरीके',
      quiz: 'क्विज़',
      report: 'रिपोर्ट मदद',
      howItWorks: 'यह कैसे काम करता है',
      privacy: 'गोपनीयता',
      checkMessage: 'संदेश जांचें',
    },
    controls: {
      language: 'भाषा',
      themeLight: 'लाइट मोड',
      themeDark: 'डार्क मोड',
      fontSize: 'फ़ॉन्ट आकार',
      fontStandard: 'A',
      fontLarge: 'A+',
      fontExtraLarge: 'A++',
      privacyBanner: 'टेक्स्ट ब्राउज़र में रहता है · अपलोड रिकॉर्डिंग कभी सेव नहीं होती।',
    },
    home: {
      heroTitle: 'कदम उठाने से पहले संदिग्ध संदेश, लिंक और ऐप की जांच करें।',
      heroSubtitle:
        'फ़िशिंग संदेश, कॉल रिकॉर्डिंग, डिजिटल अरेस्ट स्कैम और खतरनाक एंड्रॉइड APK के लिए स्पष्ट जोखिम जांच।',
      inputLabel: 'संदिग्ध SMS, WhatsApp संदेश, लिंक या कॉल की जानकारी यहाँ पेस्ट करें',
      inputPlaceholder:
        'संदेश या लिंक यहाँ पेस्ट करें (अंग्रेज़ी, हिंदी या हिंग्लिश)... कोई भी लिंक खोला या लोड नहीं किया जाता।',
      permissionsToggle: 'वैकल्पिक: एंड्रॉइड ऐप अनुमतियों (.apk) की जांच करें',
      permissionsLabel: 'मांगी गई एंड्रॉइड अनुमतियां पेस्ट करें (वैकल्पिक)',
      permissionsPlaceholder:
        'जैसे: READ_SMS, BIND_ACCESSIBILITY_SERVICE, SYSTEM_ALERT_WINDOW',
      analyzeBtn: 'जोखिम जांचें',
      clearBtn: 'साफ़ करें',
      examplesHeading: 'उदाहरण संदेश चुनकर जांच आज़माएं',
      privacyNote: 'जांच केवल आपके ब्राउज़र में होती है। कोई डेटा भेजा या सेव नहीं किया जाता।',
      threatCoverageHeading: 'तीन प्रमुख साइबर खतरे',
      tabText: 'टेक्स्ट / लिंक पेस्ट करें',
      tabAudio: 'कॉल रिकॉर्डिंग अपलोड करें',
      audioDropTitle: 'संदिग्ध कॉल रिकॉर्डिंग यहाँ छोड़ें',
      audioDropHint: 'डिजिटल अरेस्ट, नकली KYC या OTP धोखाधड़ी की जांच के लिए अंग्रेज़ी, हिंदी, हिंग्लिश या कन्नड़ कॉल रिकॉर्डिंग अपलोड करें।',
      audioChooseBtn: 'ऑडियो फ़ाइल चुनें',
      audioFormatsNote: 'MP3, WAV, M4A, AAC, OGG, WebM, FLAC, 3GP या AMR · अधिकतम 10 MB',
      audioRemoveBtn: 'फ़ाइल हटाएं',
      audioPreviewLabel: 'चुनी गई कॉल रिकॉर्डिंग सुनें',
      audioAnalyzeBtn: 'लिखें और जोखिम जांचें',
      audioTranscribingBtn: 'कॉल ट्रांसक्राइब हो रही है…',
      audioPrivacyNote: 'ऑडियो केवल अस्थायी रूप से टेक्स्ट में बदलने के लिए भेजा जाता है। इसे कभी सेव या लॉग नहीं किया जाता।',
    },
    results: {
      backToHome: 'दूसरा संदेश जांचें',
      riskScoreLabel: 'कुल जोखिम स्कोर',
      confidenceLabel: 'विश्वसनीयता',
      whyThisScore: 'यह स्कोर क्यों मिला',
      highlightedInput: 'चिह्नित वाक्यांशों के साथ आपका संदेश',
      subScoresHeading: 'खतरे का विवरण',
      phishingRisk: 'फ़िशिंग और नकली लिंक',
      digitalArrestRisk: 'डिजिटल अरेस्ट पैटर्न',
      maliciousAppRisk: 'खतरनाक ऐप / APK',
      whatToDoNow: 'अभी क्या करें',
      reportButtonsHeading: 'तुरंत मदद या शिकायत के लिए',
      call1930: '1930 हेल्पलाइन पर कॉल करें',
      openCybercrime: 'cybercrime.gov.in खोलें',
      copyReport: 'रिपोर्ट कॉपी करें',
      copied: 'रिपोर्ट कॉपी हो गई',
      downloadPdf: 'PDF के रूप में डाउनलोड करें',
      analyzeAnother: 'दूसरा संदेश जांचें',
      feedbackQuestion: 'क्या यह जांच सही और उपयोगी थी?',
      feedbackYes: 'हाँ, उपयोगी थी',
      feedbackNo: 'सुधार की ज़रूरत है',
      feedbackThanks: 'आपकी प्रतिक्रिया केवल इसी डिवाइस पर सहेजी गई है।',
      extractedIndicators: 'मिले हुए तकनीकी संकेत',
      noIndicatorsFound: 'कोई गंभीर खतरा संकेत नहीं मिला',
      audioTranscriptHeading: 'चिह्नित वाक्यांशों के साथ कॉल ट्रांसक्रिप्ट',
      audioSourceLabel: 'कॉल रिकॉर्डिंग',
      audioPlaybackHeading: 'अपलोड की गई रिकॉर्डिंग सुनें',
    },
    bands: {
      Low: 'कम जोखिम',
      Medium: 'मध्यम जोखिम',
      High: 'उच्च जोखिम',
      Critical: 'अत्यंत गंभीर जोखिम',
    },
    verdicts: {
      Low: 'कोई गंभीर खतरा संकेत नहीं मिला',
      Medium: 'मध्यम जोखिम संकेत मिले — आधिकारिक माध्यम से पुष्टि करें',
      High: 'उच्च जोखिम संकेत मिले — जवाब न दें और पैसे न भेजें',
      Critical: 'अत्यंत गंभीर जोखिम — यह संभावित साइबर धोखाधड़ी है',
    },
    recommendations: {
      doNotClick: 'किसी भी लिंक पर क्लिक न करें और अनजान नंबर को जवाब न दें।',
      doNotPay: 'किसी "RBI वेरिफिकेशन", "एस्क्रो" या "जमानत" खाते में पैसे न भेजें।',
      doNotShareOtp: 'अपना OTP, ATM पिन, UPI पिन, CVV या आधार OTP किसी के साथ साझा न करें।',
      verifyOfficial: 'अपने बैंक कार्ड के पीछे दिए गए आधिकारिक नंबर या सरकारी .gov.in वेबसाइट से खुद जांच करें।',
      endVideoCall: 'पुलिस, CBI, ED या TRAI बनकर की जा रही वीडियो कॉल तुरंत काट दें।',
      doNotInstallApk: 'WhatsApp या लिंक से .apk फ़ाइल या AnyDesk / TeamViewer ऐप इंस्टॉल न करें।',
    },
    footer: {
      tagline: 'भारतीय नागरिकों की सुरक्षा के लिए ब्राउज़र-आधारित स्कैम जागरूकता टूल।',
      emergency: 'राष्ट्रीय साइबर क्राइम हेल्पलाइन: 1930 · cybercrime.gov.in',
    },
  },
  kn: {
    brandName: 'CyberShield',
    nav: {
      home: 'ಪರಿಶೀಲಿಸಿ',
      playbooks: 'ವಂಚನೆ ವಿಧಾನ',
      quiz: 'ರಸಪ್ರಶ್ನೆ',
      report: 'ದೂರು ಸಹಾಯ',
      howItWorks: 'ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
      privacy: 'ಗೌಪ್ಯತೆ',
      checkMessage: 'ಸಂದೇಶ ಪರಿಶೀಲಿಸಿ',
    },
    controls: {
      language: 'ಭಾಷೆ',
      themeLight: 'ಬೆಳಕಿನ ಮೋಡ್',
      themeDark: 'ಡಾರ್ಕ್ ಮೋಡ್',
      fontSize: 'ಅಕ್ಷರ ಗಾತ್ರ',
      fontStandard: 'A',
      fontLarge: 'A+',
      fontExtraLarge: 'A++',
      privacyBanner: 'ಪಠ್ಯ ಬ್ರೌಸರ್‌ನಲ್ಲಿಯೇ ಇರುತ್ತದೆ · ರೆಕಾರ್ಡಿಂಗ್‌ಗಳನ್ನು ಎಂದಿಗೂ ಸಂಗ್ರಹಿಸಲಾಗುವುದಿಲ್ಲ.',
    },
    home: {
      heroTitle: 'ಕ್ರಮ ಕೈಗೊಳ್ಳುವ ಮೊದಲು ಅನುಮಾನಾಸ್ಪದ ಸಂದೇಶ, ಲಿಂಕ್ ಮತ್ತು ಆ್ಯಪ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
      heroSubtitle:
        'ಫಿಶಿಂಗ್ ಸಂದೇಶ, ಕರೆ ರೆಕಾರ್ಡಿಂಗ್, ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್ ವಂಚನೆ ಮತ್ತು ಅಪಾಯಕಾರಿ APK ಗಳಿಗಾಗಿ ಸ್ಪಷ್ಟ ಅಪಾಯ ಪರಿಶೀಲನೆ.',
      inputLabel: 'ಅನುಮಾನಾಸ್ಪದ SMS, WhatsApp ಸಂದೇಶ ಅಥವಾ ಲಿಂಕ್ ಅನ್ನು ಇಲ್ಲಿ ಅಂಟಿಸಿ',
      inputPlaceholder:
        'ಸಂದೇಶ ಅಥವಾ ಲಿಂಕ್ ಇಲ್ಲಿ ಅಂಟಿಸಿ... ಯಾವುದೇ ಲಿಂಕ್ ತೆರೆಯಲಾಗುವುದಿಲ್ಲ ಅಥವಾ ಡೌನ್‌ಲೋಡ್ ಮಾಡಲಾಗುವುದಿಲ್ಲ.',
      permissionsToggle: 'ಐಚ್ಛಿಕ: ಆಂಡ್ರಾಯ್ಡ್ ಆ್ಯಪ್ ಅನುಮತಿಗಳನ್ನು (.apk) ಪರಿಶೀಲಿಸಿ',
      permissionsLabel: 'ಕೇಳಲಾದ ಆಂಡ್ರಾಯ್ಡ್ ಅನುಮತಿಗಳನ್ನು ಅಂಟಿಸಿ (ಐಚ್ಛಿಕ)',
      permissionsPlaceholder:
        'ಉದಾ: READ_SMS, BIND_ACCESSIBILITY_SERVICE, SYSTEM_ALERT_WINDOW',
      analyzeBtn: 'ಅಪಾಯ ಪರಿಶೀಲಿಸಿ',
      clearBtn: 'ತೆರವುಗೊಳಿಸಿ',
      examplesHeading: 'ಪರಿಶೀಲನೆಯನ್ನು ನೋಡಲು ಮಾದರಿ ಸಂದೇಶವನ್ನು ಪ್ರಯತ್ನಿಸಿ',
      privacyNote: 'ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿಯೇ ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತದೆ. ಯಾವುದೇ ಮಾಹಿತಿಯನ್ನು ಸಂಗ್ರಹಿಸಲಾಗುವುದಿಲ್ಲ.',
      threatCoverageHeading: 'ಪ್ರಮುಖ ಮೂರು ಸೈಬರ್ ಬೆದರಿಕೆಗಳು',
      tabText: 'ಪಠ್ಯ / ಲಿಂಕ್ ಅಂಟಿಸಿ',
      tabAudio: 'ಕರೆ ರೆಕಾರ್ಡಿಂಗ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
      audioDropTitle: 'ಅನುಮಾನಾಸ್ಪದ ಕರೆ ರೆಕಾರ್ಡಿಂಗ್ ಇಲ್ಲಿ ಬಿಡಿ',
      audioDropHint: 'ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್, ನಕಲಿ KYC ಅಥವಾ OTP ವಂಚನೆಗಾಗಿ ಕನ್ನಡ, ಹಿಂದಿ, ಹಿಂಗ್ಲಿಷ್ ಅಥವಾ ಇಂಗ್ಲಿಷ್ ಕರೆ ರೆಕಾರ್ಡಿಂಗ್ ಪರಿಶೀಲಿಸಿ.',
      audioChooseBtn: 'ಆಡಿಯೋ ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ',
      audioFormatsNote: 'MP3, WAV, M4A, AAC, OGG, WebM, FLAC, 3GP ಅಥವಾ AMR · ಗರಿಷ್ಠ 10 MB',
      audioRemoveBtn: 'ಫೈಲ್ ತೆಗೆದುಹಾಕಿ',
      audioPreviewLabel: 'ಆಯ್ಕೆಮಾಡಿದ ಕರೆ ರೆಕಾರ್ಡಿಂಗ್ ಪೂರ್ವವೀಕ್ಷಣೆ',
      audioAnalyzeBtn: 'ಲಿಪ್ಯಂತರಿಸಿ ಮತ್ತು ಪರಿಶೀಲಿಸಿ',
      audioTranscribingBtn: 'ಕರೆ ಲಿಪ್ಯಂತರಿಸಲಾಗುತ್ತಿದೆ…',
      audioPrivacyNote: 'ಆಡಿಯೋವನ್ನು ಪಠ್ಯಕ್ಕೆ ಪರಿವರ್ತಿಸಲು ಮಾತ್ರ ತಾತ್ಕಾಲಿಕವಾಗಿ ಕಳುಹಿಸಲಾಗುತ್ತದೆ. ಇದನ್ನು ಎಂದಿಗೂ ಸಂಗ್ರಹಿಸಲಾಗುವುದಿಲ್ಲ.',
    },
    results: {
      backToHome: 'ಇನ್ನೊಂದು ಪರಿಶೀಲಿಸಿ',
      riskScoreLabel: 'ಒಟ್ಟು ಅಪಾಯದ ಅಂಕ',
      confidenceLabel: 'ವಿಶ್ವಾಸಾರ್ಹತೆ',
      whyThisScore: 'ಈ ಅಂಕಕ್ಕೆ ಕಾರಣಗಳು',
      highlightedInput: 'ಗುರುತಿಸಲಾದ ಪದಗಳೊಂದಿಗೆ ನಿಮ್ಮ ಸಂದೇಶ',
      subScoresHeading: 'ಬೆದರಿಕೆ ವಿವರಣೆ',
      phishingRisk: 'ಫಿಶಿಂಗ್ ಮತ್ತು ನಕಲಿ ಲಿಂಕ್‌ಗಳು',
      digitalArrestRisk: 'ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್ ಮಾದರಿ',
      maliciousAppRisk: 'ಅಪಾಯಕಾರಿ ಆ್ಯಪ್ / APK',
      whatToDoNow: 'ಈಗ ಏನು ಮಾಡಬೇಕು',
      reportButtonsHeading: 'ತುರ್ತು ಸಹಾಯ ಅಥವಾ ದೂರಿಗಾಗಿ',
      call1930: '1930 ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ',
      openCybercrime: 'cybercrime.gov.in ತೆರೆಯಿರಿ',
      copyReport: 'ವರದಿ ನಕಲಿಸಿ',
      copied: 'ವರದಿ ನಕಲಿಸಲಾಗಿದೆ',
      downloadPdf: 'PDF ಆಗಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
      analyzeAnother: 'ಇನ್ನೊಂದು ಪರಿಶೀಲಿಸಿ',
      feedbackQuestion: 'ಈ ವಿಶ್ಲೇಷಣೆ ನಿಖರವಾಗಿತ್ತೇ?',
      feedbackYes: 'ಹೌದು, ಉಪಯುಕ್ತ',
      feedbackNo: 'ಸುಧಾರಣೆ ಅಗತ್ಯವಿದೆ',
      feedbackThanks: 'ಪ್ರತಿಕ್ರಿಯೆಯನ್ನು ಈ ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ ಉಳಿಸಲಾಗಿದೆ.',
      extractedIndicators: 'ಪತ್ತೆಯಾದ ತಾಂತ್ರಿಕ ಸೂಚನೆಗಳು',
      noIndicatorsFound: 'ಯಾವುದೇ ಗಂಭೀರ ಅಪಾಯದ ಸೂಚನೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ',
      audioTranscriptHeading: 'ಗುರುತಿಸಲಾದ ಪದಗಳೊಂದಿಗೆ ಕರೆ ಲಿಪ್ಯಂತರ',
      audioSourceLabel: 'ಕರೆ ರೆಕಾರ್ಡಿಂಗ್',
      audioPlaybackHeading: 'ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ರೆಕಾರ್ಡಿಂಗ್ ಆಲಿಸಿ',
    },
    bands: {
      Low: 'ಕಡಿಮೆ ಅಪಾಯ',
      Medium: 'ಮಧ್ಯಮ ಅಪಾಯ',
      High: 'ಹೆಚ್ಚಿನ ಅಪಾಯ',
      Critical: 'ಅತ್ಯಂತ ಗಂಭೀರ ಅಪಾಯ',
    },
    verdicts: {
      Low: 'ಯಾವುದೇ ಗಂಭೀರ ಅಪಾಯದ ಸೂಚನೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ',
      Medium: 'ಮಧ್ಯಮ ಅಪಾಯದ ಸೂಚನೆಗಳು — ಅಧಿಕೃತವಾಗಿ ಪರಿಶೀಲಿಸಿ',
      High: 'ಹೆಚ್ಚಿನ ಅಪಾಯದ ಸೂಚನೆಗಳು — ಪ್ರತಿಕ್ರಿಯಿಸಬೇಡಿ ಮತ್ತು ಹಣ ಕಳುಹಿಸಬೇಡಿ',
      Critical: 'ಅತ್ಯಂತ ಗಂಭೀರ ಅಪಾಯ — ಇದು ವಂಚನೆಯಾಗಿರುವ ಸಾಧ್ಯತೆ ಹೆಚ್ಚು',
    },
    recommendations: {
      doNotClick: 'ಯಾವುದೇ ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ ಮತ್ತು ಅಪರಿಚಿತರಿಗೆ ಉತ್ತರಿಸಬೇಡಿ.',
      doNotPay: 'ಯಾವುದೇ "RBI ಪರಿಶೀಲನೆ", "ಎಸ್ಕ್ರೋ" ಅಥವಾ "ಜಾಮೀನು" ಖಾತೆಗೆ ಹಣ ವರ್ಗಾಯಿಸಬೇಡಿ.',
      doNotShareOtp: 'OTP, ATM PIN, UPI PIN, CVV ಅಥವಾ ಆಧಾರ್ OTP ಅನ್ನು ಯಾರೊಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.',
      verifyOfficial: 'ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಕಾರ್ಡ್ ಹಿಂಭಾಗದ ಅಧಿಕೃತ ಸಂಖ್ಯೆ ಅಥವಾ .gov.in ವೆಬ್‌ಸೈಟ್ ಮೂಲಕ ಪರಿಶೀಲಿಸಿ.',
      endVideoCall: 'ಪೊಲೀಸ್, CBI, ED ಅಥವಾ TRAI ಹೆಸರಿನಲ್ಲಿ ಬರುವ ವೀಡಿಯೊ ಕರೆಯನ್ನು ತಕ್ಷಣ ಕಟ್ ಮಾಡಿ.',
      doNotInstallApk: 'WhatsApp ಮೂಲಕ ಬರುವ .apk ಫೈಲ್ ಅಥವಾ AnyDesk / TeamViewer ಆ್ಯಪ್‌ಗಳನ್ನು ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಬೇಡಿ.',
    },
    footer: {
      tagline: 'ಭಾರತೀಯ ನಾಗರಿಕರಿಗಾಗಿ ಬ್ರೌಸರ್ ಆಧಾರಿತ ಸೈಬರ್ ಸುರಕ್ಷತಾ ಜಾಗೃತಿ ಸಾಧನ.',
      emergency: 'ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಕ್ರೈಮ್ ಸಹಾಯವಾಣಿ: 1930 · cybercrime.gov.in',
    },
  },
};
