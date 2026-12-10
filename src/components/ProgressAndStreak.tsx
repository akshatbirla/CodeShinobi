import { memo, useEffect, useState } from 'react';
import { Flame, Trophy, CalendarCheck2, RotateCcw, PieChart } from 'lucide-react';
import { TOTAL_ALL_TASKS, TOTAL_DSA_TASKS, TOTAL_JAVA_TASKS } from '../utils/xp';

interface ProgressRingsProps {
  totalPercent: number;
  javaPercent: number;
  dsaPercent: number;
  totalDone: number;
  javaDone: number;
  dsaDone: number;
}

interface DailyStreakProps {
  currentStreak: number;
  bestStreak: number;
  hasTickedToday: boolean;
  streakPopped: boolean;
  onResetStreak?: () => void;
}

export type ProgressAndStreakProps = ProgressRingsProps & DailyStreakProps;

function useAnimatedNumber(target: number) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = val;
    const diff = target - start;
    const startTime = performance.now();
    const duration = 700;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(start + diff * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return val;
}

interface RingProps {
  percent: number;
  label: string;
  sublabel: string;
  stroke: string;
  size?: number;
}

function ProgressRing({ percent, label, sublabel, stroke, size = 86 }: RingProps) {
  const animated = useAnimatedNumber(percent);
  const radius = (size - 14) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animated / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="7.5"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={stroke}
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.9s ease-out' }}
          />
        </svg>
        <span className="font-mono-num absolute text-sm font-bold text-zinc-100">
          {animated}%
        </span>
      </div>
      <span className="text-xs font-semibold text-zinc-200">{label}</span>
      <span className="font-mono-num text-[10px] text-zinc-400">{sublabel}</span>
    </div>
  );
}

export function ProgressRingsCard({
  totalPercent,
  javaPercent,
  dsaPercent,
  totalDone,
  javaDone,
  dsaDone,
}: ProgressRingsProps) {
  return (
    <div className="glass-panel flex flex-1 flex-col justify-center rounded-2xl p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-black/50 text-amber-400">
            <PieChart className="h-4 w-4" />
          </div>
          <h2 className="font-display text-base font-bold tracking-wide text-amber-300">
            Progress Rings
          </h2>
        </div>
        <span className="font-mono-num text-xs text-zinc-400">
          {totalDone}/{TOTAL_ALL_TASKS}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <ProgressRing
          percent={totalPercent}
          label="Total"
          sublabel={`${totalDone}/${TOTAL_ALL_TASKS}`}
          stroke="url(#totalRingGrad)"
        />
        <ProgressRing
          percent={javaPercent}
          label="Java"
          sublabel={`${javaDone}/${TOTAL_JAVA_TASKS}`}
          stroke="#dc2626"
        />
        <ProgressRing
          percent={dsaPercent}
          label="DSA"
          sublabel={`${dsaDone}/${TOTAL_DSA_TASKS}`}
          stroke="#f5c542"
        />
      </div>

      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="totalRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#f5c542" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export function DailyStreakCard({
  currentStreak,
  bestStreak,
  hasTickedToday,
  streakPopped,
  onResetStreak,
}: DailyStreakProps) {
  const animatedCurrent = useAnimatedNumber(currentStreak);
  const animatedBest = useAnimatedNumber(bestStreak);

  return (
    <div className="glass-panel flex flex-1 flex-col justify-between rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {onResetStreak && (
            <button
              type="button"
              onClick={onResetStreak}
              aria-label="Reset streak"
              title="Reset streak"
              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-zinc-700/80 bg-black/50 text-zinc-400 transition hover:border-red-500/60 hover:text-red-300 active:scale-95"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-black/50 text-amber-400">
            <Flame className="h-4 w-4" fill="currentColor" />
          </div>
          <h2 className="font-display text-base font-bold tracking-wide text-amber-300">
            Daily Streak
          </h2>
        </div>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
            hasTickedToday
              ? 'border-amber-500/45 bg-amber-500/15 text-amber-200 shadow-[0_0_12px_rgba(245,197,66,0.2)]'
              : 'border-zinc-700 bg-zinc-900/70 text-zinc-400'
          }`}
        >
          {hasTickedToday ? 'Done Today' : '1 Task Today'}
        </span>
      </div>

      <div
        className={`my-2 flex items-center gap-4 rounded-xl border bg-black/45 p-3.5 transition duration-300 ${
          streakPopped
            ? 'border-amber-400 shadow-[0_0_24px_rgba(245,197,66,0.35)]'
            : 'border-red-900/40'
        }`}
      >
        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-500/35 bg-gradient-to-br from-red-950/80 to-black">
          <Flame
            className={`h-7 w-7 text-amber-400 ${
              streakPopped ? 'animate-flame-pop' : 'animate-flame-flicker'
            }`}
            fill="currentColor"
          />
        </div>
        <div>
          <div className="font-mono-num text-2xl font-extrabold text-amber-300">
            {animatedCurrent} {currentStreak === 1 ? 'Day' : 'Days'}
          </div>
          <p className="text-[11px] text-zinc-400">Resets to 0 if a day is missed</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-zinc-800 bg-black/35 p-2.5">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
            Best Streak
          </div>
          <div className="font-mono-num mt-0.5 text-base font-bold text-zinc-100">
            {animatedBest} {bestStreak === 1 ? 'Day' : 'Days'}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-black/35 p-2.5">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <CalendarCheck2 className="h-3.5 w-3.5 text-red-400" />
            Today
          </div>
          <div className="mt-0.5 text-sm font-semibold text-zinc-100">
            {hasTickedToday ? 'Active' : 'Pending'}
          </div>
        </div>
      </div>

      <p className="mt-2 text-[10px] text-zinc-500">
        Future scope: Email reminders (not active yet).
      </p>
    </div>
  );
}

export const ProgressAndStreak = memo(function ProgressAndStreak(props: ProgressAndStreakProps) {
  return (
    <aside className="flex h-full min-h-0 flex-col gap-4">
      <ProgressRingsCard
        totalPercent={props.totalPercent}
        javaPercent={props.javaPercent}
        dsaPercent={props.dsaPercent}
        totalDone={props.totalDone}
        javaDone={props.javaDone}
        dsaDone={props.dsaDone}
      />
      <DailyStreakCard
        currentStreak={props.currentStreak}
        bestStreak={props.bestStreak}
        hasTickedToday={props.hasTickedToday}
        streakPopped={props.streakPopped}
        onResetStreak={props.onResetStreak}
      />
    </aside>
  );
});
