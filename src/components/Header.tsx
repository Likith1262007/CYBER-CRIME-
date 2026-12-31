import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { Translations } from '../data/i18n';

export type PageId = 'home' | 'results' | 'playbooks' | 'quiz' | 'report' | 'how-it-works' | 'privacy';

interface HeaderProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  t: Translations;
}

export function Header({ currentPage, onNavigate, t }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ id: PageId; label: string }> = [
    { id: 'home', label: t.nav.home },
    { id: 'playbooks', label: t.nav.playbooks },
    { id: 'quiz', label: t.nav.quiz },
    { id: 'report', label: t.nav.report },
    { id: 'how-it-works', label: t.nav.howItWorks },
  ];

  const handleNav = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/90 bg-[#FAFAFB]/98 dark:border-white/[0.08] dark:bg-[#060607]/98">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Zone 1: Geometric Brand Mark + Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-zinc-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF4423]"
        >
          <svg
            viewBox="0 0 28 28"
            className="h-7 w-7 shrink-0"
            aria-hidden="true"
            fill="none"
          >
            <path
              d="M14 2.5L23.5 6.2V13.4C23.5 19.2 19.4 23.6 14 25.5C8.6 23.6 4.5 19.2 4.5 13.4V6.2L14 2.5Z"
              fill="#EF4423"
            />
            <path
              d="M14 7.2L19 9.2V13.1C19 16.4 16.9 19 14 20.2C11.1 19 9 16.4 9 13.1V9.2L14 7.2Z"
              fill="currentColor"
              className="text-white dark:text-[#060607]"
            />
            <path
              d="M14 10.6L16.3 11.6V13.4C16.3 14.9 15.3 16.1 14 16.7C12.7 16.1 11.7 14.9 11.7 13.4V11.6L14 10.6Z"
              fill="#EF4423"
            />
          </svg>
          <span className="font-display">{t.brandName}</span>
        </button>

        {/* Zone 2: Floating Rounded Pill Nav Cluster matching reference */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-100 p-1 dark:border-white/[0.10] dark:bg-white/[0.04]"
        >
          {navItems.map((item) => {
            const isActive = currentPage === item.id || (item.id === 'home' && currentPage === 'results');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF4423] ${
                  isActive
                    ? 'bg-[#EF4423] text-white'
                    : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-200/70 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-white/[0.08]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Coral-Crimson Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="hidden sm:inline-flex items-center justify-center rounded-full bg-[#EF4423] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#D83A1B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF4423]"
          >
            {t.nav.checkMessage}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 text-zinc-700 hover:bg-zinc-100 md:hidden dark:border-white/[0.12] dark:text-zinc-200 dark:hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF4423]"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-zinc-200 bg-white px-4 py-3 md:hidden dark:border-white/[0.08] dark:bg-[#0B0B0E]"
        >
          <div className="flex flex-col gap-1">
            {[...navItems, { id: 'privacy' as PageId, label: t.nav.privacy }].map((item) => {
              const isActive = currentPage === item.id || (item.id === 'home' && currentPage === 'results');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-11 items-center rounded-xl px-3.5 py-2 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#EF4423] text-white'
                      : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
