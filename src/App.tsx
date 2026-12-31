import { useEffect, useMemo, useRef, useState } from 'react';
import { Footer } from './components/Footer';
import { Header, type PageId } from './components/Header';
import { PreferencesBar, type FontScale } from './components/PreferencesBar';
import { TRANSLATIONS, type Language } from './data/i18n';
import { analyzeInput, ClientRateLimiter, type AnalysisResult } from './engine/index';
import { AnalyzerResultsPage, type AnalysisSourceMeta } from './pages/AnalyzerResultsPage';
import { HomePage, type InputMode } from './pages/HomePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { PlaybooksPage } from './pages/PlaybooksPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { QuizPage } from './pages/QuizPage';
import { ReportHelpPage } from './pages/ReportHelpPage';
import { fileToBase64, validateAudioFile } from './utils/audioValidation';

const PREFS_THEME_KEY = 'cybershield_theme_v2';
const PREFS_LANG_KEY = 'cybershield_lang_v1';
const PREFS_FONT_KEY = 'cybershield_font_v1';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [inputMode, setInputMode] = useState<InputMode>('text');
  const [inputText, setInputText] = useState('');
  const [permissionsText, setPermissionsText] = useState('');
  const [analyzedText, setAnalyzedText] = useState('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [analysisSource, setAnalysisSource] = useState<AnalysisSourceMeta>({ kind: 'text' });
  const [selectedAudioFile, setSelectedAudioFile] = useState<File | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(PREFS_LANG_KEY);
      if (saved === 'en' || saved === 'hi' || saved === 'kn') return saved;
    } catch {
      // ignore
    }
    return 'en';
  });

  const [fontScale, setFontScale] = useState<FontScale>(() => {
    try {
      const saved = localStorage.getItem(PREFS_FONT_KEY);
      if (saved === 'base' || saved === 'lg' || saved === 'xl') return saved;
    } catch {
      // ignore
    }
    return 'base';
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(PREFS_THEME_KEY) !== 'light';
    } catch {
      return true;
    }
  });

  const rateLimiterRef = useRef(new ClientRateLimiter(25, 10_000));
  const audioRateLimiterRef = useRef(new ClientRateLimiter(8, 60_000));

  // Revoke object URL when replaced or on unmount to avoid leaking memory.
  useEffect(() => {
    return () => {
      if (audioPreviewUrl) {
        URL.revokeObjectURL(audioPreviewUrl);
      }
    };
  }, [audioPreviewUrl]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(PREFS_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('font-scale-lg', 'font-scale-xl');
    if (fontScale === 'lg') root.classList.add('font-scale-lg');
    if (fontScale === 'xl') root.classList.add('font-scale-xl');
    try {
      localStorage.setItem(PREFS_FONT_KEY, fontScale);
    } catch {
      // ignore
    }
  }, [fontScale]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_LANG_KEY, language);
    } catch {
      // ignore
    }
  }, [language]);

  const t = useMemo(() => TRANSLATIONS[language], [language]);

  const handleNavigate = (page: PageId) => {
    setErrorMessage(null);
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectAudioFile = (file: File | null) => {
    setSelectedAudioFile(file);
    setAudioPreviewUrl(file ? URL.createObjectURL(file) : null);
    if (!file) {
      setAnalysisSource((prev) =>
        prev.kind === 'audio' ? { kind: 'audio', fileName: prev.fileName, audioUrl: null } : prev
      );
    }
  };

  const handleAnalyze = (textOverride?: string, permissionsOverride?: string) => {
    const targetText = textOverride !== undefined ? textOverride : inputText;
    const targetPermissions = permissionsOverride !== undefined ? permissionsOverride : permissionsText;

    if (!targetText.trim() && !targetPermissions.trim()) {
      setErrorMessage('Please paste a suspicious message, URL, or permission list before analyzing.');
      return;
    }

    if (!rateLimiterRef.current.allow()) {
      setErrorMessage('Too many rapid analysis requests. Please wait a few seconds and try again.');
      return;
    }

    setErrorMessage(null);
    const result = analyzeInput({
      text: targetText,
      permissionsText: targetPermissions,
    });
    setAnalyzedText(targetText);
    setAnalysisResult(result);
    setAnalysisSource({ kind: 'text' });
    setCurrentPage('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnalyzeAudio = async () => {
    if (!selectedAudioFile) {
      setErrorMessage('Please select a call recording audio file before analyzing.');
      return;
    }

    const validation = validateAudioFile(selectedAudioFile);
    if (!validation.ok) {
      setErrorMessage(validation.reason);
      return;
    }

    if (!audioRateLimiterRef.current.allow()) {
      setErrorMessage('Too many call recording uploads in a short time. Please wait a minute and try again.');
      return;
    }

    setErrorMessage(null);
    setIsTranscribing(true);

    try {
      const audioBase64 = await fileToBase64(selectedAudioFile);
      const response = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64,
          mimeType: validation.mimeType,
        }),
      });

      let payload: { transcript?: string; error?: string } = {};
      try {
        payload = (await response.json()) as { transcript?: string; error?: string };
      } catch {
        // Handle non-JSON server error cleanly
      }

      if (!response.ok) {
        setErrorMessage(
          payload.error || 'Unable to transcribe the call recording right now. Please try again.'
        );
        return;
      }

      const transcript = (payload.transcript ?? '').trim();
      if (!transcript) {
        setErrorMessage('No clear speech was found in the recording. Please upload a clearer audio file.');
        return;
      }

      const result = analyzeInput({ text: transcript, permissionsText: '' });
      setInputText(transcript);
      setAnalyzedText(transcript);
      setAnalysisResult(result);
      setAnalysisSource({
        kind: 'audio',
        fileName: selectedAudioFile.name,
        audioUrl: audioPreviewUrl,
      });
      setCurrentPage('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrorMessage('Network error while uploading the recording. Please check your connection and try again.');
    } finally {
      setIsTranscribing(false);
    }
  };

  const renderHomePage = () => (
    <HomePage
      inputMode={inputMode}
      onInputModeChange={setInputMode}
      inputText={inputText}
      permissionsText={permissionsText}
      onInputChange={(val) => {
        setErrorMessage(null);
        setInputText(val);
      }}
      onPermissionsChange={setPermissionsText}
      onAnalyze={handleAnalyze}
      selectedAudioFile={selectedAudioFile}
      audioPreviewUrl={audioPreviewUrl}
      onSelectAudioFile={handleSelectAudioFile}
      onAnalyzeAudio={() => {
        void handleAnalyzeAudio();
      }}
      isTranscribing={isTranscribing}
      errorMessage={errorMessage}
      onErrorChange={setErrorMessage}
      t={t}
      isDark={isDark}
      onOpenPrivacy={() => handleNavigate('privacy')}
    />
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFB] text-zinc-900 dark:bg-[#060607] dark:text-[#F8F8FA]">
      <Header currentPage={currentPage} onNavigate={handleNavigate} t={t} />
      <PreferencesBar
        language={language}
        onLanguageChange={setLanguage}
        fontScale={fontScale}
        onFontScaleChange={setFontScale}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        t={t}
      />

      <div className="flex-1">
        {currentPage === 'home' && renderHomePage()}

        {currentPage === 'results' && analysisResult && (
          <AnalyzerResultsPage
            result={analysisResult}
            analyzedText={analyzedText}
            analysisSource={analysisSource}
            onAnalyzeAnother={() => handleNavigate('home')}
            t={t}
          />
        )}

        {currentPage === 'results' && !analysisResult && renderHomePage()}

        {currentPage === 'playbooks' && <PlaybooksPage />}
        {currentPage === 'quiz' && <QuizPage />}
        {currentPage === 'report' && <ReportHelpPage />}
        {currentPage === 'how-it-works' && <HowItWorksPage />}
        {currentPage === 'privacy' && <PrivacyPage />}
      </div>

      <Footer onNavigate={handleNavigate} t={t} />
    </div>
  );
}
