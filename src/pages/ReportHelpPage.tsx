import { AlertTriangle, Building2, Camera, ExternalLink, PhoneCall } from 'lucide-react';

export function ReportHelpPage() {
  const steps = [
    {
      number: '01',
      title: 'Call National Cyber Crime Helpline 1930 immediately',
      Icon: PhoneCall,
      description:
        'If money has been debited or transferred, call 1930 (available 24x7 across India) within the golden hour. Rapid reporting allows the Indian Cyber Crime Coordination Centre (I4C) to trigger bank-to-bank lien holds before funds are withdrawn.',
      ctaLabel: 'Call 1930 Now',
      ctaHref: 'tel:1930',
      isExternal: false,
    },
    {
      number: '02',
      title: 'File an official complaint on cybercrime.gov.in',
      Icon: ExternalLink,
      description:
        'Submit a detailed complaint under "Report Financial Fraud" or "Report Other Cyber Crime". Save your acknowledgement number carefully for bank chargeback and local police follow-up.',
      ctaLabel: 'Open cybercrime.gov.in',
      ctaHref: 'https://cybercrime.gov.in',
      isExternal: true,
    },
    {
      number: '03',
      title: 'Contact your bank and freeze UPI / NetBanking / Cards',
      Icon: Building2,
      description:
        'Use the official phone number on the back of your debit/credit card or visit your nearest branch immediately. Request temporary freeze of compromised cards, UPI IDs, and internet banking.',
    },
    {
      number: '04',
      title: 'Preserve screenshots, UTR numbers, and caller logs',
      Icon: Camera,
      description:
        'Do not delete SMS, WhatsApp chats, call recordings, APK files, or transaction receipts. Note down the 12-digit UTR / UPI Reference ID, scammer phone numbers, UPI IDs, and exact timestamps.',
    },
  ];

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="max-w-3xl space-y-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#D83A1B] dark:text-[#F46642]">
          Emergency Help
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-950 text-balance sm:text-4xl dark:text-white">
          How to Report <span className="text-crimson-gradient">Cyber Fraud</span> in India
        </h1>
        <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
          If you shared an OTP, transferred money under pressure, or installed a suspicious APK, act calmly and follow these four steps immediately.
        </p>
      </div>

      {/* Emergency Action Banner */}
      <section className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-6 sm:flex-row sm:items-center dark:border-[#EF4423]/35 dark:bg-[#1E0B08]">
        <div>
          <h2 className="font-display text-xl font-bold text-red-900 dark:text-white">
            Lost money or shared banking credentials?
          </h2>
          <p className="mt-1 text-sm text-red-800 dark:text-orange-100/80">
            Time matters most. Dial 1930 before visiting a police station in person.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <a
            href="tel:1930"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#EF4423] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#D83A1B]"
          >
            <PhoneCall className="h-4 w-4" aria-hidden="true" />
            <span>Call 1930</span>
          </a>
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-red-300 bg-white px-5 py-2.5 text-sm font-semibold text-red-900 hover:bg-red-100 dark:border-white/[0.16] dark:bg-[#0E0E11] dark:text-zinc-100 dark:hover:bg-[#18181D]"
          >
            <span>cybercrime.gov.in</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* 4 Reporting Steps */}
      <section aria-label="Reporting steps" className="mt-8 grid gap-5 md:grid-cols-2">
        {steps.map((step) => {
          const { Icon } = step;
          return (
            <article
              key={step.number}
              className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/[0.09] dark:bg-[#0E0E11]"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs font-semibold text-[#D83A1B] tabular-nums dark:text-[#F46642]">
                    Step {step.number}
                  </span>
                  <Icon className="h-5 w-5 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
                </div>
                <h2 className="mt-2 font-display text-lg font-bold text-zinc-950 dark:text-white">
                  {step.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                  {step.description}
                </p>
              </div>

              {step.ctaHref && step.ctaLabel && (
                <div className="mt-5">
                  <a
                    href={step.ctaHref}
                    target={step.isExternal ? '_blank' : undefined}
                    rel={step.isExternal ? 'noopener noreferrer' : undefined}
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border border-zinc-300 bg-zinc-50 px-4 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-100 dark:border-white/[0.14] dark:bg-[#141418] dark:text-zinc-100 dark:hover:bg-[#1E1E24]"
                  >
                    <span>{step.ctaLabel}</span>
                    {step.isExternal && <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />}
                  </a>
                </div>
              )}
            </article>
          );
        })}
      </section>

      {/* Additional Indian Channels */}
      <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/[0.09] dark:bg-[#0E0E11]">
        <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
          Additional Official Indian Portals
        </h2>
        <ul className="mt-4 divide-y divide-zinc-200 text-sm dark:divide-white/[0.08]">
          <li className="py-3">
            <strong className="text-zinc-950 dark:text-white">Sanchar Saathi Chakshu (DoT):</strong>{' '}
            <span className="text-zinc-600 dark:text-zinc-300">
              Report suspected fraud calls, SMS, and WhatsApp numbers at{' '}
              <a
                href="https://sancharsaathi.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#D83A1B] underline-offset-2 hover:underline dark:text-[#F46642]"
              >
                sancharsaathi.gov.in
              </a>{' '}
              even if you did not lose money.
            </span>
          </li>
          <li className="py-3">
            <strong className="text-zinc-950 dark:text-white">If a malicious APK was installed:</strong>{' '}
            <span className="text-zinc-600 dark:text-zinc-300">
              Enable Airplane Mode immediately so the app cannot forward incoming SMS OTPs, uninstall the unknown app, change banking/UPI passwords from a separate clean device, and notify your bank.
            </span>
          </li>
        </ul>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Beware of secondary "recovery agents" on social media or WhatsApp who charge fees claiming they can recover stolen crypto or bank funds. Only 1930, your bank, and law enforcement can assist.
          </span>
        </div>
      </section>
    </main>
  );
}
