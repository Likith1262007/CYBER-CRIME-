export interface QuizQuestion {
  id: number;
  prompt: string;
  sampleText: string;
  isScam: boolean;
  threatCategory: string;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    prompt: 'You receive this SMS at 9:30 PM:',
    sampleText:
      'Dear consumer, your electricity power will be disconnected tonight at 10:30 PM because previous month bill was not updated. Immediately call Mr. Sharma on 9876501234.',
    isScam: true,
    threatCategory: 'Fear & Urgency Phishing',
    explanation:
      'Scam. Electricity boards do not threaten same-night disconnection via SMS directing you to call a personal 10-digit mobile number.',
  },
  {
    id: 2,
    prompt: 'You receive this transaction alert after paying at a grocery store:',
    sampleText:
      'Rs 420.00 debited from A/c XX9104 on 12-Nov-26 via UPI Ref 431298711203. Avl Bal Rs 18,240.50. If not done by you, call 1800112211 or visit sbi.co.in -SBI',
    isScam: false,
    threatCategory: 'Legitimate Bank Alert',
    explanation:
      'Real. It reports a completed transaction with masked account digits, official toll-free helpline (1800112211), and official domain (sbi.co.in), without asking for OTP or links.',
  },
  {
    id: 3,
    prompt: 'An unknown caller switches to a Skype video call wearing a police uniform:',
    sampleText:
      'You are under Digital Arrest for an illegal narcotics parcel tied to your Aadhaar. Do not tell anyone in your home, keep your camera on, and transfer Rs 80,000 to RBI escrow account for clearance.',
    isScam: true,
    threatCategory: 'Digital Arrest Scam',
    explanation:
      'Scam. "Digital arrest" does not exist in Indian law. Police, CBI, ED, and RBI never demand money transfers over video calls or order you to isolate yourself.',
  },
  {
    id: 4,
    prompt: 'A WhatsApp message from an unknown number says:',
    sampleText:
      'Pending Traffic e-Challan Rs 2,000. Open RTO_Challan_Receipt.apk attached below to check vehicle photo and avoid court summons.',
    isScam: true,
    threatCategory: 'Malicious APK Lure',
    explanation:
      'Scam. Genuine traffic challan receipts are viewed on echallan.parivahan.gov.in — never as an .apk installer file sent on WhatsApp.',
  },
  {
    id: 5,
    prompt: 'You requested an Aadhaar PVC card yesterday and receive this SMS:',
    sampleText:
      'Your Aadhaar PVC card request SRN S123456789 has been dispatched via India Post. Track status at myaadhaar.uidai.gov.in.',
    isScam: false,
    threatCategory: 'Legitimate Government Alert',
    explanation:
      'Real. It points strictly to the official .gov.in portal (myaadhaar.uidai.gov.in) and does not ask for OTP, payment, or urgent action.',
  },
  {
    id: 6,
    prompt: 'Someone buying your sofa on an online marketplace sends a QR code:',
    sampleText:
      'I have sent Rs 15,000 advance. Just scan this QR code and enter your UPI PIN to receive the money into your bank account.',
    isScam: true,
    threatCategory: 'UPI Collect / QR Trap',
    explanation:
      'Scam. You NEVER scan a QR code or enter your UPI PIN to receive money. Entering your UPI PIN always authorizes an outgoing payment.',
  },
  {
    id: 7,
    prompt: 'You receive an email with this link:',
    sampleText:
      'Action Required: Update your HDFC NetBanking KYC at https://hdfc.secure-kyc-update.co.in/login within 24 hours.',
    isScam: true,
    threatCategory: 'Brand-in-Subdomain Phishing',
    explanation:
      'Scam. Notice the true registered domain is "secure-kyc-update.co.in" — "hdfc" is only a misleading subdomain. HDFC Bank uses hdfcbank.com.',
  },
  {
    id: 8,
    prompt: 'A customer care agent you called from a Google search result says:',
    sampleText:
      'Sir, our refund server is slow. Please install AnyDesk from Play Store and read out the 9-digit code so we can credit Rs 1,200 to your wallet.',
    isScam: true,
    threatCategory: 'Remote Access App Scam',
    explanation:
      'Scam. Fraudsters place fake customer care numbers in search results and use AnyDesk/TeamViewer to watch your screen and steal OTPs or banking access.',
  },
  {
    id: 9,
    prompt: 'You read this update from your city police handle:',
    sampleText:
      'Cyber Crime Advisory: Fraudsters impersonate TRAI & CBI officers on video calls to extort money. Never transfer funds for "verification". Report at 1930 or cybercrime.gov.in.',
    isScam: false,
    threatCategory: 'Official Awareness Advisory',
    explanation:
      'Real awareness advisory. It warns citizens about scam tactics and directs victims to the official 1930 helpline and cybercrime.gov.in.',
  },
  {
    id: 10,
    prompt: 'A message in Hindi/Hinglish warns:',
    sampleText:
      'Aapka Paytm wallet band ho jayega! Turant kyc verify karein at bit.ly/paytm-kyc-99 aur apna OTP share karo.',
    isScam: true,
    threatCategory: 'Hinglish Phishing + Shortener',
    explanation:
      'Scam. Combines fear of account closure, a hidden bit.ly shortened link, and a request to share your OTP.',
  },
];
