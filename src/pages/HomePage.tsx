import {
  AlertCircle,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  FileAudio,
  Loader2,
  Lock,
  MessageSquareText,
  Mic,
  PhoneCall,
  ShieldAlert,
  Smartphone,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { CyberShield3D } from '../components/CyberShield3D';
import { SAMPLE_EXAMPLES, type SampleExample } from '../data/examples';
import type { Translations } from '../data/i18n';
import { SCORING_CONFIG } from '../data/rules';
import { getAllRuleDefinitions } from '../engine/rules';
import {
  formatFileSize,
  SUPPORTED_AUDIO_EXTENSIONS,
  validateAudioFile,
} from '../utils/audioValidation';

export type InputMode = 'text' | 'audio';

interface HomePageProps {
  inputMode: InputMode;
  onInputModeChange: (mode: InputMode) => void;
  inputText: string;
  permissionsText: string;
  onInputChange: (val: string) => void;
  onPermissionsChange: (val: string) => void;
  onAnalyze: (textOverride?: string, permissionsOverride?: string) => void;
  selectedAudioFile: File | null;
  audioPreviewUrl: string | null;
  onSelectAudioFile: (file: File | null) => void;
  onAnalyzeAudio: () => void;
  isTranscribing: boolean;
  errorMessage: string | null;
  onErrorChange: (msg: string | null) => void;
  t: Translations;
  isDark: boolean;
  onOpenPrivacy: () => void;
}

const AUDIO_ACCEPT_ATTR = `audio/*,${SUPPORTED_AUDIO_EXTENSIONS.join(',')}`;

function splitHeadline(text: string): [string, string] {
  const words = text.trim().split(/\s+/);
  if (words.length <= 2) return [text, ''];
  const cut = Math.ceil(words.length / 2);
  return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
}

export function HomePage({
  inputMode,
  onInputModeChange,
  inputText,
  permissionsText,
  onInputChange,
  onPermissionsChange,
  onAnalyze,
  selectedAudioFile,
  audioPreviewUrl,
  onSelectAudioFile,
  onAnalyzeAudio,
  isTranscribing,
  errorMessage,
  onErrorChange,
  t,
  isDark,
  onOpenPrivacy,
}: HomePageProps) {
  const [showPermissions, setShowPermissions] = useState(Boolean(permissionsText.trim()));
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const analyzerSectionRef = useRef<HTMLElement>(null);

  const ruleCount = useMemo(() => getAllRuleDefinitions().length, []);
  const [headlineLead, headlineAccent] = useMemo(
    () => splitHeadline(t.home.heroTitle),
    [t.home.heroTitle]
  );

  const focusAnalyzer = (mode: InputMode) => {
    onErrorChange(null);
    onInputModeChange(mode);
    analyzerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (mode === 'text') {
      setTimeout(() => {
        document.getElementById('suspicious-input')?.focus();
      }, 280);
    }
  };

  const handleTryExample = (example: SampleExample) => {
    onInputModeChange('text');
    onInputChange(example.text);
    const nextPerms = example.permissionsText ?? '';
    onPermissionsChange(nextPerms);
    setShowPermissions(Boolean(nextPerms));
    onAnalyze(example.text, nextPerms);
  };

  const handleIncomingFile = (file: File | null) => {
    if (!file) return;
    const validation = validateAudioFile(file);
    if (!validation.ok) {
      onErrorChange(validation.reason);
      return;
    }
    onErrorChange(null);
    onSelectAudioFile(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    handleIncomingFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (isTranscribing) return;
    const file = e.dataTransfer.files?.[0] ?? null;
    handleIncomingFile(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isTranscribing) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputMode === 'audio') {
      onAnalyzeAudio();
      return;
    }
    onAnalyze();
  };

  const hasClearableInput =
    inputMode === 'text' ? Boolean(inputText.trim() || permissionsText.trim()) : Boolean(selectedAudioFile);

  const threatModules = [
    {
      num: '01',
      Icon: ShieldAlert,
      title: 'Phishing & Fake KYC',
      description:
        'Detects lookalike bank domains, obfuscated links (hxxp, [.]), Hinglish urgency lures, and OTP harvesting.',
      highlights: ['Domain Typosquatting', 'Homograph Checks', 'Hinglish Lures'],
    },
    {
      num: '02',
      Icon: Video,
      title: 'Digital Arrest Scams',
      description:
        'Flags co-occurring CBI/ED/TRAI impersonation, fake arrest warrants, room isolation demands, and escrow transfers.',
      highlights: ['Authority Signals', 'Isolation Cues', 'Video Call Pressure'],
    },
    {
      num: '03',
      Icon: Smartphone,
      title: 'Malicious APK Lures',
      description:
        'Identifies fake RTO challan or PM Kisan .apk files, unofficial download hosts, and risky Android permissions.',
      highlights: ['APK Lure Filenames', 'Unofficial Sources', 'SMS / Accessibility Audit'],
    },
  ];

  const primaryExample = SAMPLE_EXAMPLES[0];
  const secondaryExamples = SAMPLE_EXAMPLES.slice(1);

  return (
    <main className="relative overflow-x-clip">
      {/* HERO BAND — Obsidian + Radial Crimson Glow + Live 3D Cyber-Shield Core */}
      <section
        aria-labelledby="hero-heading"
        className={`relative border-b border-zinc-200/80 dark:border-white/[0.06] ${
          isDark ? 'hero-ambient-glow' : 'hero-ambient-glow-light'
        }`}
      >
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-6">
            {/* Left Column: Dual-Tone Headline + CTAs + 3 Compact Hero Stat Cards */}
            <div className="relative z-10 lg:col-span-5">
              <h1
                id="hero-heading"
                className="font-display text-4xl font-bold leading-[1.06] tracking-[-0.025em] text-zinc-950 text-balance sm:text-5xl dark:text-white"
              >
                {headlineLead}
                {headlineAccent && (
                  <>
                    {' '}
                    <span className="text-crimson-gradient">{headlineAccent}</span>
                  </>
                )}
              </h1>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
                {t.home.heroSubtitle}
              </p>

              {/* Dual Hero Buttons matching reference */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => focusAnalyzer('text')}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-white/[0.16] dark:bg-white/[0.07] dark:text-white dark:hover:bg-white/[0.12] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF4423]"
                >
                  {t.home.tabText}
                </button>
                <button
                  type="button"
                  onClick={() => focusAnalyzer('audio')}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#EF4423] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D83A1B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF4423]"
                >
                  <Mic className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.home.tabAudio}</span>
                </button>
              </div>

              {/* 3 Compact Stat Tiles matching reference left-bottom trio */}
              <div className="mt-9 grid grid-cols-3 gap-2.5 sm:gap-3">
                <div className="rounded-xl border border-zinc-200 bg-white/90 p-3.5 dark:border-white/[0.09] dark:bg-[#0E0E11]/90">
                  <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    Rules Active
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold tracking-tight text-zinc-950 tabular-nums dark:text-white">
                    {ruleCount}+
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white/90 p-3.5 dark:border-white/[0.09] dark:bg-[#0E0E11]/90">
                  <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    Threat Types
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold tracking-tight text-zinc-950 tabular-nums dark:text-white">
                    3
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white/90 p-3.5 dark:border-white/[0.09] dark:bg-[#0E0E11]/90">
                  <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    Local Checks
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold tracking-tight text-zinc-950 tabular-nums dark:text-white">
                    100%
                  </p>
                </div>
              </div>
            </div>

            {/* Center/Right Focal Stage: Seamless 3D Crimson Cyber-Shield + Stacked Right Cards */}
            <div className="grid items-center gap-4 md:grid-cols-12 lg:col-span-7">
              <div className="relative h-[320px] w-full sm:h-[380px] md:col-span-8 lg:h-[430px]">
                <CyberShield3D isDark={isDark} />
              </div>

              {/* 2 Stacked Side Info Cards matching reference right rail (no backdrop-blur over WebGL) */}
              <div className="grid grid-cols-2 gap-3 md:col-span-4 md:grid-cols-1">
                <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/[0.09] dark:bg-[#0E0E11]">
                  <p className="font-mono text-xs font-medium text-[#D83A1B] dark:text-[#F46642]">
                    01 / 03
                  </p>
                  <p className="mt-3 font-display text-3xl font-bold tracking-tight text-zinc-950 tabular-nums dark:text-white">
                    EN · HI · KN
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    English, Hindi & Hinglish scam pattern coverage
                  </p>
                </div>

                <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/[0.09] dark:bg-[#0E0E11]">
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    India Cyber Helpline
                  </p>
                  <p className="mt-1 font-display text-3xl font-bold tracking-tight text-zinc-950 tabular-nums dark:text-white">
                    1930
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    Report financial fraud within the first hour
                  </p>
                  <a
                    href="tel:1930"
                    className="mt-3 inline-flex w-full min-h-9 items-center justify-center gap-1.5 rounded-full bg-[#EF4423] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#D83A1B] whitespace-nowrap"
                  >
                    <PhoneCall className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Call 1930</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ANALYZER BENTO WORKBENCH (All original features preserved verbatim) */}
      <section
        ref={analyzerSectionRef}
        id="analyzer-workbench"
        aria-label="Suspicious message and call analyzer"
        className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-10 sm:px-6 sm:pt-12"
      >
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-7 dark:border-white/[0.10] dark:bg-[#0E0E11]"
        >
          {/* Input Mode Switcher */}
          <div
            role="tablist"
            aria-label="Analysis input type"
            className="mb-5 flex gap-6 border-b border-zinc-200 dark:border-white/[0.08]"
          >
            <button
              id="mode-tab-text"
              type="button"
              role="tab"
              aria-selected={inputMode === 'text'}
              aria-controls="mode-panel-text"
              onClick={() => {
                if (isTranscribing) return;
                onErrorChange(null);
                onInputModeChange('text');
              }}
              className={`-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 pb-2.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF4423] ${
                inputMode === 'text'
                  ? 'border-[#EF4423] text-[#D83A1B] dark:text-[#F46642]'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              <MessageSquareText className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.home.tabText}</span>
            </button>

            <button
              id="mode-tab-audio"
              type="button"
              role="tab"
              aria-selected={inputMode === 'audio'}
              aria-controls="mode-panel-audio"
              onClick={() => {
                onErrorChange(null);
                onInputModeChange('audio');
              }}
              className={`-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 pb-2.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF4423] ${
                inputMode === 'audio'
                  ? 'border-[#EF4423] text-[#D83A1B] dark:text-[#F46642]'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              <Mic className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.home.tabAudio}</span>
            </button>
          </div>

          {inputMode === 'text' ? (
            <div id="mode-panel-text" role="tabpanel" aria-labelledby="mode-tab-text">
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="suspicious-input" className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {t.home.inputLabel}
                </label>
                <span className="font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                  {inputText.length.toLocaleString()} / {SCORING_CONFIG.maxInputLength.toLocaleString()}
                </span>
              </div>

              <textarea
                id="suspicious-input"
                rows={6}
                value={inputText}
                onChange={(e) => onInputChange(e.target.value)}
                placeholder={t.home.inputPlaceholder}
                aria-describedby="input-privacy-note"
                className="mt-2.5 w-full rounded-xl border border-zinc-300 bg-zinc-50 p-4 font-sans text-base leading-relaxed text-zinc-900 placeholder:text-zinc-400 focus:border-[#EF4423] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EF4423]/20 dark:border-white/[0.12] dark:bg-[#070709] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-[#EF4423] dark:focus:bg-[#070709]"
              />

              {/* Optional Android APK Permissions Section */}
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setShowPermissions((prev) => !prev)}
                  aria-expanded={showPermissions}
                  className="inline-flex min-h-9 items-center gap-1.5 text-left text-xs font-medium text-[#D83A1B] hover:text-[#B82919] sm:text-sm dark:text-[#F46642] dark:hover:text-[#FF8A6B]"
                >
                  {showPermissions ? (
                    <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{t.home.permissionsToggle}</span>
                </button>

                {showPermissions && (
                  <div className="mt-2.5">
                    <label
                      htmlFor="apk-permissions-input"
                      className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      {t.home.permissionsLabel}
                    </label>
                    <textarea
                      id="apk-permissions-input"
                      rows={2}
                      value={permissionsText}
                      onChange={(e) => onPermissionsChange(e.target.value)}
                      placeholder={t.home.permissionsPlaceholder}
                      className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-[#EF4423] focus:bg-white focus:outline-none dark:border-white/[0.12] dark:bg-[#070709] dark:text-zinc-100"
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div id="mode-panel-audio" role="tabpanel" aria-labelledby="mode-tab-audio">
              <input
                ref={fileInputRef}
                id="call-recording-input"
                type="file"
                accept={AUDIO_ACCEPT_ATTR}
                onChange={handleFileInputChange}
                disabled={isTranscribing}
                className="sr-only"
                aria-describedby="audio-formats-note input-privacy-note"
              />

              {!selectedAudioFile ? (
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                    isDragging
                      ? 'border-[#EF4423] bg-[#EF4423]/10'
                      : 'border-zinc-300 bg-zinc-50 hover:border-zinc-400 dark:border-white/[0.14] dark:bg-[#070709] dark:hover:border-white/[0.26]'
                  }`}
                >
                  <Upload className="h-8 w-8 text-[#EF4423] dark:text-[#F46642]" aria-hidden="true" />
                  <p className="mt-3 font-display text-base font-semibold text-zinc-900 dark:text-white">
                    {t.home.audioDropTitle}
                  </p>
                  <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {t.home.audioDropHint}
                  </p>

                  <label
                    htmlFor="call-recording-input"
                    className="mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-100 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#EF4423] dark:border-white/[0.16] dark:bg-[#141418] dark:text-zinc-100 dark:hover:bg-[#1E1E24] whitespace-nowrap shrink-0"
                  >
                    <FileAudio className="h-4 w-4 text-[#EF4423] dark:text-[#F46642]" aria-hidden="true" />
                    <span>{t.home.audioChooseBtn}</span>
                  </label>

                  <p id="audio-formats-note" className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
                    {t.home.audioFormatsNote}
                  </p>
                </div>
              ) : (
                <div className="space-y-4 rounded-xl border border-zinc-200 bg-zinc-50 p-5 dark:border-white/[0.08] dark:bg-[#070709]">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <FileAudio className="mt-0.5 h-5 w-5 shrink-0 text-[#EF4423] dark:text-[#F46642]" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-semibold text-zinc-900 dark:text-white">
                          {selectedAudioFile.name}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                          {formatFileSize(selectedAudioFile.size)}
                          <span aria-hidden="true"> · </span>
                          <span>{selectedAudioFile.type || 'Audio recording'}</span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isTranscribing}
                      onClick={() => {
                        onErrorChange(null);
                        onSelectAudioFile(null);
                      }}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 disabled:opacity-50 dark:text-zinc-300 dark:hover:bg-white/[0.08] dark:hover:text-white whitespace-nowrap shrink-0"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.home.audioRemoveBtn}</span>
                    </button>
                  </div>

                  {audioPreviewUrl && (
                    <div>
                      <p className="mb-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                        {t.home.audioPreviewLabel}
                      </p>
                      <audio
                        controls
                        preload="metadata"
                        src={audioPreviewUrl}
                        className="w-full"
                        aria-label={t.home.audioPreviewLabel}
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-3 dark:border-white/[0.08]">
                    <p id="audio-formats-note" className="text-xs text-zinc-500 dark:text-zinc-400">
                      {t.home.audioFormatsNote}
                    </p>
                    <label
                      htmlFor="call-recording-input"
                      className={`cursor-pointer text-xs font-semibold text-[#D83A1B] hover:underline dark:text-[#F46642] whitespace-nowrap shrink-0 ${
                        isTranscribing ? 'pointer-events-none opacity-50' : ''
                      }`}
                    >
                      {t.home.audioChooseBtn}
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-4 dark:border-white/[0.08]">
            <div id="input-privacy-note" className="flex max-w-xl items-start gap-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
              <span>
                {inputMode === 'audio' ? t.home.audioPrivacyNote : t.home.privacyNote}{' '}
                <button
                  type="button"
                  onClick={onOpenPrivacy}
                  className="font-medium text-[#D83A1B] underline-offset-2 hover:underline dark:text-[#F46642]"
                >
                  {t.nav.privacy}
                </button>
              </span>
            </div>

            <div className="flex items-center gap-3">
              {hasClearableInput && (
                <button
                  type="button"
                  disabled={isTranscribing}
                  onClick={() => {
                    onErrorChange(null);
                    if (inputMode === 'text') {
                      onInputChange('');
                      onPermissionsChange('');
                    } else {
                      onSelectAudioFile(null);
                    }
                  }}
                  className="min-h-11 rounded-full border border-zinc-300 bg-white px-5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-white/[0.14] dark:bg-transparent dark:text-zinc-200 dark:hover:bg-white/[0.08] whitespace-nowrap shrink-0"
                >
                  {t.home.clearBtn}
                </button>
              )}
              <button
                type="submit"
                disabled={isTranscribing || (inputMode === 'audio' && !selectedAudioFile)}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#EF4423] px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D83A1B] disabled:cursor-not-allowed disabled:opacity-55 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF4423]"
              >
                {isTranscribing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>
                  {inputMode === 'audio'
                    ? isTranscribing
                      ? t.home.audioTranscribingBtn
                      : t.home.audioAnalyzeBtn
                    : t.home.analyzeBtn}
                </span>
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* EDITORIAL STATEMENT ROW matching reference middle dual-tone block */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid gap-6 md:grid-cols-12 md:items-start">
          <div className="md:col-span-4">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Built for clarity
            </p>
          </div>
          <div className="md:col-span-8">
            <h2 className="font-display text-2xl font-semibold leading-snug tracking-tight text-zinc-900 sm:text-3xl lg:text-4xl dark:text-white">
              We turn suspicious{' '}
              <span className="text-crimson-gradient">messages, links, and calls</span>{' '}
              into plain-language evidence before you{' '}
              <span className="text-crimson-gradient">click, pay, or share an OTP.</span>
            </h2>
          </div>
        </div>
      </section>

      {/* ASYMMETRIC BENTO GRID for Clickable SAMPLE_EXAMPLES */}
      <section aria-labelledby="examples-heading" className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 sm:pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="examples-heading" className="font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            {t.home.examplesHeading}
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Select any sample to inspect the full rule breakdown
          </p>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-12">
          {/* Featured Primary Bento Example Card */}
          <button
            key={primaryExample.id}
            type="button"
            onClick={() => handleTryExample(primaryExample)}
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-gradient-to-br from-zinc-50 to-orange-50/60 p-6 text-left transition-colors hover:border-[#EF4423] lg:col-span-6 sm:p-8 dark:border-white/[0.09] dark:bg-gradient-to-br dark:from-[#16161B] dark:to-[#240B08] dark:hover:border-[#EF4423]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-[#D83A1B] dark:text-[#F46642]">
                  {primaryExample.tag}
                </span>
                <ArrowUpRight className="h-5 w-5 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#EF4423]" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                {primaryExample.title}
              </h3>
              <p className="mt-4 rounded-xl border border-zinc-200/80 bg-white/80 p-4 font-mono text-xs leading-relaxed text-zinc-700 dark:border-white/[0.08] dark:bg-[#070709]/80 dark:text-zinc-300">
                {primaryExample.text}
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#D83A1B] dark:text-[#F46642]">
              Analyze this example
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>

          {/* Right Stacked Secondary Examples */}
          <div className="grid gap-4 lg:col-span-6">
            {secondaryExamples.map((example) => (
              <button
                key={example.id}
                type="button"
                onClick={() => handleTryExample(example)}
                className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 text-left transition-colors hover:border-[#EF4423] dark:border-white/[0.09] dark:bg-[#0E0E11] dark:hover:border-[#EF4423]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    {example.tag}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#EF4423]" aria-hidden="true" />
                </div>
                <span className="mt-2 font-display text-lg font-bold text-zinc-950 group-hover:text-[#D83A1B] dark:text-white dark:group-hover:text-[#F46642]">
                  {example.title}
                </span>
                <span className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {example.text}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* NUMBERED BENTO SECTION for Three Covered Threats matching reference bottom section */}
      <section aria-labelledby="threats-heading" className="mx-auto max-w-6xl px-4 pb-6 sm:px-6">
        <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-6 sm:p-10 dark:border-white/[0.09] dark:bg-[#0C0C0F]">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#D83A1B] dark:text-[#F46642]">
                Core Engines
              </p>
              <h2
                id="threats-heading"
                className="mt-3 font-display text-3xl font-bold tracking-tight text-zinc-950 text-balance dark:text-white"
              >
                {t.home.threatCoverageHeading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Every submission is scored deterministically across three specialized static analyzers — no links are ever fetched or opened.
              </p>
            </div>

            <div className="grid gap-4 lg:col-span-8">
              {threatModules.map(({ num, Icon, title, description, highlights }) => (
                <article
                  key={num}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-white/[0.08] dark:bg-[#131317]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-[#EF4423] dark:border-white/[0.10] dark:bg-[#1B1010] dark:text-[#F46642]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
                        {title}
                      </h3>
                    </div>
                    <span className="font-mono text-xs font-semibold text-zinc-400 tabular-nums dark:text-zinc-500">
                      ({num})
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    {highlights.map((h) => (
                      <span key={h}>{h}</span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
