export interface SampleExample {
  id: string;
  title: string;
  tag: string;
  text: string;
  permissionsText?: string;
}

export const SAMPLE_EXAMPLES: SampleExample[] = [
  {
    id: 'phishing-kyc',
    title: 'Fake Bank KYC SMS',
    tag: 'Phishing · Hinglish & Obfuscated Link',
    text: 'ALERT: Aapka SBI YONO account aaj block ho jayega! Complete your PAN & KYC update within 2 hours at hxxp://sbi-kyc-update[.]xyz/verify and enter your OTP to avoid penalty.',
  },
  {
    id: 'digital-arrest',
    title: 'Digital Arrest Video Call Script',
    tag: 'Digital Arrest · Authority & Isolation',
    text: 'This is CBI Officer Verma from Mumbai Crime Branch. An illegal parcel containing drugs linked to your Aadhaar misuse has been seized by Customs. A non-bailable arrest warrant is issued under money laundering. Stay on Skype video call and do not tell anyone in your family or lock your room. Transfer Rs 1,25,000 to the RBI verification escrow account immediately.',
  },
  {
    id: 'malicious-apk',
    title: 'RTO Challan APK Trap',
    tag: 'Malicious App · Sideloaded APK & Permissions',
    text: 'Traffic Violation Notice: Pending e-Challan of Rs 1,500 on your vehicle. Download and install RTO_challan.apk from https://drive.google.com/uc?id=fake123 to view receipt and pay today.',
    permissionsText: 'READ_SMS, RECEIVE_SMS, BIND_ACCESSIBILITY_SERVICE, SYSTEM_ALERT_WINDOW, BIND_DEVICE_ADMIN',
  },
  {
    id: 'benign-bank',
    title: 'Genuine Bank Debit Alert',
    tag: 'Benign Reference · Official Domain',
    text: 'Rs 1,250.00 debited from A/c XX4821 on 12-Nov-26 via UPI. Avl Bal Rs 24,510.00. If not done by you, call 1800112211 or visit sbi.co.in -SBI',
  },
];
