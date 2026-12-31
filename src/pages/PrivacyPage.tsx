import { EyeOff, HardDrive, Lock, ShieldCheck } from 'lucide-react';

export function PrivacyPage() {
  const guarantees = [
    {
      Icon: HardDrive,
      title: 'Local Analysis for Text & Links',
      detail:
        'Every text rule, URL parser, homograph check, and logistic calculation runs locally in your browser memory. Pasted SMS messages, links, and APK permissions are never uploaded to any remote server.',
    },
    {
      Icon: EyeOff,
      title: 'Transient Call Recording Transcription',
      detail:
        'When you optionally upload a call recording, the audio is sent only to CyberShield’s server endpoint to convert speech to text with storage disabled. Audio files and transcripts are never written to disk, saved to cookies, or logged.',
    },
    {
      Icon: Lock,
      title: 'Links Are Never Opened or Fetched',
      detail:
        'Suspicious URLs are inspected strictly as static text strings. Content Security Policy (CSP) restrictions prevent background network calls to user-submitted links.',
    },
    {
      Icon: ShieldCheck,
      title: 'Automatic OTP & Account Redaction',
      detail:
        'When generating a printable PDF or plain-text report preview, patterns resembling 6-digit OTPs or 9–18 digit bank/card numbers are automatically masked.',
    },
  ];

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="space-y-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#D83A1B] dark:text-[#F46642]">
          Privacy Promise
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-950 text-balance sm:text-4xl dark:text-white">
          Zero Storage of Your <span className="text-crimson-gradient">Messages or Calls</span>
        </h1>
        <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
          People often check sensitive banking alerts, family messages, or recorded scam calls. Pasted text and links never leave your browser, and uploaded call recordings are processed only in memory to produce a transcript without being stored.
        </p>
      </div>

      <section aria-label="Privacy guarantees" className="mt-8 grid gap-5 sm:grid-cols-2">
        {guarantees.map((item) => {
          const { Icon } = item;
          return (
            <article
              key={item.title}
              className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/[0.09] dark:bg-[#0E0E11]"
            >
              <Icon className="h-6 w-6 text-[#EF4423] dark:text-[#F46642]" aria-hidden="true" />
              <h2 className="mt-3 font-display text-lg font-bold text-zinc-950 dark:text-white">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                {item.detail}
              </p>
            </article>
          );
        })}
      </section>

      <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/[0.09] dark:bg-[#0E0E11]">
        <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
          What is saved in localStorage?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          Only your UI preferences (theme, language, and font size) and anonymous local counters if you click "Yes, helpful" or "Needs improvement" on the results page. No third-party analytics, advertising trackers, or telemetry scripts are included.
        </p>
      </section>
    </main>
  );
}
