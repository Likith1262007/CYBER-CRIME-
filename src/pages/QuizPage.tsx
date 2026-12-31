import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';
import { QUIZ_QUESTIONS } from '../data/quiz';

export function QuizPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const [finished, setFinished] = useState(false);

  const currentQ = QUIZ_QUESTIONS[currentIndex];
  const selectedAnswer = answers[currentQ.id];
  const hasAnswered = selectedAnswer !== undefined;
  const isCorrect = hasAnswered && selectedAnswer === currentQ.isScam;

  const totalCorrect = QUIZ_QUESTIONS.reduce(
    (sum, q) => sum + (answers[q.id] === q.isScam ? 1 : 0),
    0
  );

  const handleSelect = (choiceIsScam: boolean) => {
    if (hasAnswered) return;
    setAnswers((prev) => ({ ...prev, [currentQ.id]: choiceIsScam }));
  };

  const handleNext = () => {
    if (currentIndex < QUIZ_QUESTIONS.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setAnswers({});
    setFinished(false);
  };

  if (finished) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 dark:border-white/[0.09] dark:bg-[#0E0E11]">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#D83A1B] dark:text-[#F46642]">
            Quiz Completed
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-zinc-950 dark:text-white">
            Your Score: <span className="font-mono tabular-nums text-crimson-gradient">{totalCorrect}</span> / {QUIZ_QUESTIONS.length}
          </h1>
          <p className="mt-3 text-base text-zinc-600 dark:text-zinc-300">
            {totalCorrect >= 8
              ? 'Strong scam instincts. Keep verifying official .gov.in and bank domains before clicking or paying.'
              : totalCorrect >= 5
              ? 'Good start. Review the Digital Arrest and UPI Collect Playbooks so high-pressure scripts never catch you off guard.'
              : 'Scammers rely on panic and lookalike domains. Revisit the Scam Playbooks and try the quiz again.'}
          </p>

          <div className="mt-8 space-y-3 border-t border-zinc-200 pt-6 dark:border-white/[0.08]">
            {QUIZ_QUESTIONS.map((q) => {
              const userRight = answers[q.id] === q.isScam;
              return (
                <div
                  key={q.id}
                  className="flex items-start justify-between gap-4 border-b border-zinc-100 pb-3 last:border-b-0 dark:border-white/[0.07]"
                >
                  <div>
                    <p className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                      Q{q.id}. {q.threatCategory}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{q.explanation}</p>
                  </div>
                  <span
                    className={`shrink-0 text-xs font-semibold ${
                      userRight ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-[#FF7857]'
                    }`}
                  >
                    {userRight ? 'Correct' : 'Missed'}
                  </span>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleRestart}
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#EF4423] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D83A1B]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Retake Quiz</span>
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
          Real or <span className="text-crimson-gradient">Scam?</span> Interactive Quiz
        </h1>
        <span className="font-mono text-sm font-semibold text-zinc-600 tabular-nums dark:text-zinc-300">
          Question {currentIndex + 1} of {QUIZ_QUESTIONS.length}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-white/[0.08]">
        <div
          className="h-full rounded-full bg-[#EF4423] transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
        />
      </div>

      <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 dark:border-white/[0.09] dark:bg-[#0E0E11]">
        <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">{currentQ.prompt}</p>

        <blockquote className="mt-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-mono text-sm leading-relaxed text-zinc-900 dark:border-white/[0.08] dark:bg-[#070709] dark:text-zinc-100">
          {currentQ.sampleText}
        </blockquote>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={hasAnswered}
            onClick={() => handleSelect(false)}
            className={`min-h-12 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
              hasAnswered && selectedAnswer === false
                ? !currentQ.isScam
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'border-red-500 bg-red-50 text-red-900 dark:bg-red-950/40 dark:text-red-200'
                : 'border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 disabled:opacity-60 dark:border-white/[0.12] dark:bg-[#141418] dark:text-zinc-100 dark:hover:bg-[#1E1E24]'
            }`}
          >
            Genuine / Safe Message
          </button>

          <button
            type="button"
            disabled={hasAnswered}
            onClick={() => handleSelect(true)}
            className={`min-h-12 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
              hasAnswered && selectedAnswer === true
                ? currentQ.isScam
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'border-red-500 bg-red-50 text-red-900 dark:bg-red-950/40 dark:text-red-200'
                : 'border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 disabled:opacity-60 dark:border-white/[0.12] dark:bg-[#141418] dark:text-zinc-100 dark:hover:bg-[#1E1E24]'
            }`}
          >
            Likely Scam
          </button>
        </div>

        {hasAnswered && (
          <div
            role="status"
            className={`mt-6 rounded-xl border p-4 ${
              isCorrect
                ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-900/70 dark:bg-emerald-950/30'
                : 'border-amber-200 bg-amber-50 dark:border-amber-900/70 dark:bg-amber-950/30'
            }`}
          >
            <div className="flex items-center gap-2">
              {isCorrect ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              ) : (
                <XCircle className="h-5 w-5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
              )}
              <span className="text-sm font-bold text-zinc-950 dark:text-white">
                {isCorrect ? 'Correct' : 'Incorrect'} · {currentQ.threatCategory}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-200">
              {currentQ.explanation}
            </p>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#EF4423] px-5 py-2 text-sm font-semibold text-white hover:bg-[#D83A1B]"
              >
                <span>{currentIndex < QUIZ_QUESTIONS.length - 1 ? 'Next Question' : 'View Final Score'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
