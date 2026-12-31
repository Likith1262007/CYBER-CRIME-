import { AlertOctagon, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';
import type { RiskBand } from '../engine/types';

interface RiskGaugeProps {
  score: number;
  band: RiskBand;
  bandLabel: string;
  scoreLabel: string;
}

const BAND_STYLES: Record<
  RiskBand,
  {
    stroke: string;
    textClass: string;
    surfaceClass: string;
    Icon: typeof CheckCircle2;
  }
> = {
  Low: {
    stroke: '#16A34A',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    surfaceClass: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/35 dark:border-emerald-900/70',
    Icon: CheckCircle2,
  },
  Medium: {
    stroke: '#D97706',
    textClass: 'text-amber-700 dark:text-amber-400',
    surfaceClass: 'bg-amber-50 border-amber-200 dark:bg-amber-950/35 dark:border-amber-900/70',
    Icon: AlertTriangle,
  },
  High: {
    stroke: '#EA580C',
    textClass: 'text-orange-700 dark:text-orange-400',
    surfaceClass: 'bg-orange-50 border-orange-200 dark:bg-orange-950/35 dark:border-orange-900/70',
    Icon: ShieldAlert,
  },
  Critical: {
    stroke: '#EF4423',
    textClass: 'text-red-700 dark:text-[#FF7857]',
    surfaceClass: 'bg-red-50 border-red-200 dark:bg-[#2A0D09] dark:border-[#EF4423]/40',
    Icon: AlertOctagon,
  },
};

export function RiskGauge({ score, band, bandLabel, scoreLabel }: RiskGaugeProps) {
  const style = BAND_STYLES[band];
  const { Icon } = style;
  const clamped = Math.max(0, Math.min(100, score));

  // Semicircle arc length for r=80: pi * 80 = 251.33
  const radius = 80;
  const circumference = Math.PI * radius;
  const targetOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="flex h-full flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/[0.09] dark:bg-[#0E0E11]"
      aria-label={`${scoreLabel}: ${clamped} out of 100, ${bandLabel}`}
    >
      <div className="relative h-36 w-56">
        <svg viewBox="0 0 200 118" className="h-full w-full overflow-visible" aria-hidden="true">
          {/* Background Track */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="currentColor"
            strokeWidth="14"
            strokeLinecap="round"
            className="text-zinc-200 dark:text-white/[0.08]"
          />
          {/* Animated Risk Arc */}
          <motion.path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke={style.stroke}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: targetOffset }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>

        <div className="absolute inset-x-0 bottom-1 flex flex-col items-center">
          <span className="font-mono text-4xl font-bold tracking-tight text-zinc-900 tabular-nums dark:text-white">
            {clamped}
          </span>
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">/ 100</span>
        </div>
      </div>

      <div className={`mt-4 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 ${style.surfaceClass}`}>
        <Icon className={`h-4 w-4 shrink-0 ${style.textClass}`} aria-hidden="true" />
        <span className={`text-sm font-semibold ${style.textClass}`}>{bandLabel}</span>
      </div>
      <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">{scoreLabel}</p>
    </div>
  );
}
