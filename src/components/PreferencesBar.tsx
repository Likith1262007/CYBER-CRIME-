import { Moon, Sun } from 'lucide-react';
import type { Language, Translations } from '../data/i18n';

export type FontScale = 'base' | 'lg' | 'xl';

interface PreferencesBarProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  fontScale: FontScale;
  onFontScaleChange: (scale: FontScale) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  t: Translations;
}

export function PreferencesBar({
  language,
  onLanguageChange,
  fontScale,
  onFontScaleChange,
  isDark,
  onToggleTheme,
  t,
}: PreferencesBarProps) {
  const languages: Array<{ code: Language; label: string }> = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'kn', label: 'ಕನ್ನಡ' },
  ];

  const fontOptions: Array<{ scale: FontScale; label: string; aria: string }> = [
    { scale: 'base', label: t.controls.fontStandard, aria: 'Standard text size' },
    { scale: 'lg', label: t.controls.fontLarge, aria: 'Large text size' },
    { scale: 'xl', label: t.controls.fontExtraLarge, aria: 'Extra large text size' },
  ];

  return (
    <div
      role="region"
      aria-label="Accessibility and language preferences"
      className="border-b border-zinc-200/80 bg-zinc-50 dark:border-white/[0.06] dark:bg-[#0A0A0D]"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6">
        <div className="hidden items-center gap-2 text-zinc-600 md:flex dark:text-zinc-400">
          <span className="font-medium">{t.controls.privacyBanner}</span>
        </div>

        <div className="flex w-full flex-wrap items-center justify-between gap-2 md:w-auto md:justify-end md:gap-2.5">
          {/* Language Switcher */}
          <div
            className="flex items-center gap-0.5 rounded-full border border-zinc-200 bg-white p-0.5 dark:border-white/[0.10] dark:bg-white/[0.03]"
            role="group"
            aria-label={t.controls.language}
          >
            {languages.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => onLanguageChange(lang.code)}
                aria-pressed={language === lang.code}
                className={`min-h-7 rounded-full px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#EF4423] ${
                  language === lang.code
                    ? 'bg-[#EF4423] text-white'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          {/* Font Size Switcher */}
          <div
            className="flex items-center gap-0.5 rounded-full border border-zinc-200 bg-white p-0.5 dark:border-white/[0.10] dark:bg-white/[0.03]"
            role="group"
            aria-label={t.controls.fontSize}
          >
            {fontOptions.map((opt) => (
              <button
                key={opt.scale}
                type="button"
                onClick={() => onFontScaleChange(opt.scale)}
                aria-pressed={fontScale === opt.scale}
                aria-label={opt.aria}
                className={`min-h-7 min-w-7 rounded-full px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#EF4423] ${
                  fontScale === opt.scale
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Light / Dark Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? t.controls.themeLight : t.controls.themeDark}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-white/[0.10] dark:bg-white/[0.03] dark:text-zinc-200 dark:hover:bg-white/[0.08] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF4423]"
          >
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5 text-[#F46642]" aria-hidden="true" />
                <span>{t.controls.themeLight}</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-zinc-600" aria-hidden="true" />
                <span>{t.controls.themeDark}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
