export interface PlaybookStep {
  stepNumber: number;
  stage: string;
  tactic: string;
  redFlag: string;
}

export interface ScamPlaybook {
  id: string;
  title: string;
  threatType: 'Digital Arrest' | 'Phishing' | 'Malicious App' | 'Voice Phishing';
  summary: string;
  typicalVictimHook: string;
  steps: PlaybookStep[];
  defenseRule: string;
}

export const SCAM_PLAYBOOKS: ScamPlaybook[] = [
  {
    id: 'digital-arrest',
    title: 'The "Digital Arrest" Video Call Scam',
    threatType: 'Digital Arrest',
    summary:
      'Fraudsters impersonate CBI, Enforcement Directorate, Narcotics, Police, or TRAI officers over WhatsApp or Skype video calls, claiming your Aadhaar or parcel is tied to a crime.',
    typicalVictimHook: 'Pre-recorded IVR claiming your mobile SIM will be disconnected in 2 hours, or a fake courier seizure call.',
    steps: [
      {
        stepNumber: 1,
        stage: 'The Shock Hook',
        tactic: 'Caller claims a parcel with drugs, fake passports, or SIM cards in your name was seized at Mumbai/Delhi airport.',
        redFlag: 'Real police never call to inform you of an active narcotics investigation over an unverified phone line.',
      },
      {
        stepNumber: 2,
        stage: 'Fake Uniform & Video Interrogation',
        tactic: 'You are shifted to a Skype or WhatsApp video call showing a fake police station backdrop, forged CBI/ED ID cards, and fake Supreme Court warrants.',
        redFlag: 'Indian law has NO concept of "digital arrest" or online custody over video calls.',
      },
      {
        stepNumber: 3,
        stage: 'Isolation & Secrecy',
        tactic: 'They forbid you from telling your spouse, children, or bank manager, claiming it is a "confidential national security case" and order you to lock your room.',
        redFlag: 'Secrecy demands exist solely so nobody around you can break the panic and warn you.',
      },
      {
        stepNumber: 4,
        stage: 'The "Verification" Money Demand',
        tactic: 'You are ordered to liquidate Fixed Deposits and transfer money to a "RBI verification / escrow account" with a promise of full refund once cleared.',
        redFlag: 'Courts, RBI, and police NEVER ask citizens to transfer personal savings to prove innocence.',
      },
    ],
    defenseRule: 'Hang up immediately. Real summons are served physically in writing, never over Skype or WhatsApp video.',
  },
  {
    id: 'fake-kyc-sms',
    title: 'Fake Bank / PAN / Electricity KYC SMS',
    threatType: 'Phishing',
    summary:
      'Bulk SMS or WhatsApp messages threaten account freeze or power disconnection tonight unless you click a lookalike link and enter netbanking credentials and OTP.',
    typicalVictimHook: '"Dear customer, your SBI YONO / PAN KYC expires today. Account will be blocked in 2 hrs."',
    steps: [
      {
        stepNumber: 1,
        stage: 'Artificial Panic & Deadline',
        tactic: 'Messages threaten midnight electricity disconnection or instant bank/SIM blocking to bypass careful reading.',
        redFlag: 'Banks give statutory notice periods and never threaten same-day disconnection via personal mobile numbers.',
      },
      {
        stepNumber: 2,
        stage: 'Lookalike / Obfuscated Domain',
        tactic: 'Link uses combosquatting (sbi-kyc-update.xyz), typosquatting (paytn.com), or brand-in-subdomain (hdfc.verify-login.co.in).',
        redFlag: 'Always inspect the registered domain right before the first single slash (/).',
      },
      {
        stepNumber: 3,
        stage: 'Credential & OTP Harvesting',
        tactic: 'Fake login page captures Customer ID, password, ATM PIN, and then requests live OTPs to register a new device or authorize high-value transfers.',
        redFlag: 'Banks never ask for ATM PIN or full card CVV on a KYC update form.',
      },
    ],
    defenseRule: 'Never click links in urgent SMS messages. Open your bank app directly or type the official domain manually.',
  },
  {
    id: 'apk-trap',
    title: 'The Malicious APK Trap (RTO Challan / PM Kisan / Wedding Card)',
    threatType: 'Malicious App',
    summary:
      'Attackers send an Android installer file (.apk) disguised as an e-Challan receipt, PM Kisan beneficiary list, bank reward, or wedding invitation on WhatsApp.',
    typicalVictimHook: 'A WhatsApp message from an unknown or compromised contact containing "RTO_challan.apk" or "Wedding_Invitation.apk".',
    steps: [
      {
        stepNumber: 1,
        stage: 'Everyday Lure Filename',
        tactic: 'File is named like a PDF or service you expect: "RTO Challan.apk", "PM_Kisan_Yojana.apk", or "Courier_Update.apk".',
        redFlag: 'An e-Challan receipt or wedding card is a PDF or image, NEVER an .apk file.',
      },
      {
        stepNumber: 2,
        stage: 'Sideloading Bypass',
        tactic: 'Android warns "Install from unknown sources". The scammer or fake instructions tell you to tap "Allow anyway".',
        redFlag: 'Genuine government and bank apps are installed only via Google Play Store or Apple App Store.',
      },
      {
        stepNumber: 3,
        stage: 'Silent OTP & SMS Theft',
        tactic: 'Once installed, the app requests READ_SMS, Accessibility Service, and Screen Overlay permissions to silently forward bank OTPs and drain UPI/netbanking.',
        redFlag: 'A receipt viewer or invitation never needs SMS reading or Accessibility permissions.',
      },
    ],
    defenseRule: 'Never install .apk files shared on WhatsApp or Telegram. Turn off "Install unknown apps" in Android settings.',
  },
  {
    id: 'fake-courier-call',
    title: 'Fake Courier / Customs Parcel & UPI Collect Call',
    threatType: 'Voice Phishing',
    summary:
      'Caller claims an undelivered India Post / BlueDart parcel or buyer refund requires clicking a link, paying a Rs 5 verification fee, or entering your UPI PIN.',
    typicalVictimHook: '"Your parcel address is incomplete. Update details and pay Rs 10 redelivery charge within 12 hours."',
    steps: [
      {
        stepNumber: 1,
        stage: 'Expected Everyday Context',
        tactic: 'Plays on routine online shopping or expected deliveries so the target drops their guard.',
        redFlag: 'Legitimate couriers do not ask you to re-enter card details for a Rs 5–20 redelivery fee.',
      },
      {
        stepNumber: 2,
        stage: 'UPI PIN Misdirection',
        tactic: 'On OLX/classifieds or refund calls, scammers send a UPI "Collect Request" or QR code claiming you must enter your PIN to "receive" money.',
        redFlag: 'In UPI, entering your PIN ALWAYS sends money OUT of your account — never to receive it.',
      },
      {
        stepNumber: 3,
        stage: 'Remote Screen-Sharing Escalation',
        tactic: 'If payment fails, the caller asks you to install AnyDesk or TeamViewer QuickSupport "to fix the refund" and watches your banking app.',
        redFlag: 'Customer support never needs screen-sharing access to your phone to process a refund.',
      },
    ],
    defenseRule: 'Never enter your UPI PIN to receive money, and never install screen-sharing apps for strangers.',
  },
];
