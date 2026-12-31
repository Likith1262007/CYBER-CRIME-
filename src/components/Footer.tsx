import type { Translations } from '../data/i18n';
import type { PageId } from './Header';

interface FooterProps {
  onNavigate: (page: PageId) => void;
  t: Translations;
}

export function Footer({ onNavigate, t }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-zinc-200 bg-white dark:border-white/[0.08] dark:bg-[#060607]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <p className="font-display text-sm font-semibold text-zinc-900 dark:text-white">
            {t.brandName} · {t.footer.tagline}
          </p>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">{t.footer.emergency}</p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm font-medium text-zinc-600 dark:text-zinc-300">
          <button
            type="button"
            onClick={() => onNavigate('privacy')}
            className="hover:text-zinc-950 dark:hover:text-white underline-offset-4 hover:underline"
          >
            {t.nav.privacy}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('how-it-works')}
            className="hover:text-zinc-950 dark:hover:text-white underline-offset-4 hover:underline"
          >
            {t.nav.howItWorks}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="hover:text-zinc-950 dark:hover:text-white underline-offset-4 hover:underline"
          >
            {t.nav.report}
          </button>
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#D83A1B] hover:underline dark:text-[#F46642]"
          >
            cybercrime.gov.in
          </a>
        </div>
      </div>
    </footer>
  );
}
