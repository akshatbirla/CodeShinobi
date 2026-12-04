import { Flame, Lock, SlidersHorizontal } from 'lucide-react';
import { MAX_LEVEL, MAX_TOTAL_XP } from '../utils/xp';
import { GradientText } from './reactbits/GradientText';
import { ShinyText } from './reactbits/ShinyText';

interface TopBarProps {
  level: number;
  levelXp: number;
  xpToNext: number;
  totalXp: number;
  currentStreak: number;
  streakPopped: boolean;
  lastXpGain: { id: number; amount: number } | null;
  barFlashing: boolean;
  onOpenSettings: () => void;
  onLock: () => void;
}

export function TopBar({
  level,
  levelXp,
  xpToNext,
  totalXp,
  currentStreak,
  streakPopped,
  lastXpGain,
  barFlashing,
  onOpenSettings,
  onLock,
}: TopBarProps) {
  return (
    <header className="glass-panel sticky top-0 z-30 border-b border-amber-500/20 px-3 py-2 sm:px-6">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
        {/* Left: Logo + Title */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <img
            src="/images/logo.png"
            alt="Java + DSA Logo"
            className="h-10 w-10 rounded-full border border-amber-500/50 object-cover shadow-[0_0_14px_rgba(220,38,38,0.4)] sm:h-11 sm:w-11"
          />
          <div className="leading-tight">
            <h1 className="font-display text-base font-bold tracking-wider sm:text-xl">
              <GradientText>CodeShinobi</GradientText>
            </h1>
            <p className="hidden text-[10px] uppercase tracking-[0.2em] text-zinc-400 sm:block">
              Java + DSA • Learn &gt; Solve &gt; Build
            </p>
          </div>
        </div>

        {/* Middle: EXP Orb + XP Bar + Level (Desktop only; mobile shows dedicated XP bar above avatar) */}
        <div className="hidden max-w-md flex-1 items-center gap-2.5 sm:gap-3 lg:flex">
          <div className="relative shrink-0">
            <img
              key={lastXpGain?.id ?? 'idle'}
              src="/images/exp-orb.png"
              alt="EXP Orb"
              className={`animate-orb-rotate animate-orb-pulse h-9 w-9 rounded-full object-cover sm:h-10 sm:w-10 ${
                lastXpGain ? 'animate-orb-gain' : ''
              }`}
            />
            {lastXpGain && (
              <span
                key={`top-${lastXpGain.id}`}
                className="animate-float-up font-mono-num pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-bold text-amber-300 drop-shadow-[0_0_8px_rgba(245,197,66,0.9)]"
              >
                +{lastXpGain.amount} XP
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-display font-bold">
                <ShinyText>
                  Lv. {level} / {MAX_LEVEL}
                </ShinyText>
              </span>
              <span className="font-mono-num text-[11px] text-amber-200/90">
                <ShinyText>
                  {totalXp.toLocaleString()} / {MAX_TOTAL_XP.toLocaleString()} XP
                </ShinyText>
              </span>
            </div>
            <div
              className={`relative h-2.5 w-full overflow-hidden rounded-full border border-amber-500/25 bg-zinc-900 ${
                barFlashing ? 'ring-2 ring-amber-300 brightness-150' : ''
              }`}
            >
              <div
                className="relative h-full rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${Math.max(3, levelXp)}%`,
                  background: 'linear-gradient(90deg, #991b1b, #dc2626, #f5c542)',
                }}
              >
                <div
                  aria-hidden="true"
                  className="animate-xp-shimmer absolute inset-y-0 w-12 bg-gradient-to-r from-transparent via-amber-200/50 to-transparent"
                />
              </div>
            </div>
            <div className="mt-0.5 hidden justify-between font-mono-num text-[10px] text-zinc-400 sm:flex">
              <span>{levelXp} / 100 XP</span>
              <span>{xpToNext} XP to Lv. {Math.min(MAX_LEVEL, level + 1)}</span>
            </div>
          </div>
        </div>

        {/* Right: Streak Flame + Settings + Lock */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-black/50 px-2.5 py-1 sm:px-3">
            <Flame
              className={`h-4 w-4 text-amber-400 sm:h-5 sm:w-5 ${
                streakPopped ? 'animate-flame-pop' : 'animate-flame-flicker'
              }`}
              fill="currentColor"
            />
            <span className="font-mono-num text-xs font-bold text-amber-200 sm:text-sm">
              {currentStreak}
            </span>
            {streakPopped && (
              <span className="animate-float-up font-mono-num pointer-events-none absolute -bottom-6 right-0 whitespace-nowrap text-[11px] font-bold text-amber-300">
                +1 Day Streak
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            title="Animation & Sync Settings"
            aria-label="Settings"
            className="cursor-pointer rounded-xl border border-zinc-700/70 bg-black/40 p-2 text-zinc-300 transition hover:border-amber-400/60 hover:text-amber-300 active:scale-[0.97]"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onLock}
            title="Lock Tracker"
            aria-label="Lock Tracker"
            className="cursor-pointer rounded-xl border border-zinc-700/70 bg-black/40 p-2 text-zinc-300 transition hover:border-red-500/70 hover:text-red-300 active:scale-[0.97]"
          >
            <Lock className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
