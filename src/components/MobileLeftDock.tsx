import { Flame, PieChart, ScrollText } from 'lucide-react';

interface MobileLeftDockProps {
  onOpenQuest: () => void;
  onOpenProgress: () => void;
  onOpenStreak: () => void;
}

export function MobileLeftDock({
  onOpenQuest,
  onOpenProgress,
  onOpenStreak,
}: MobileLeftDockProps) {
  return (
    <nav
      aria-label="Mobile Panel Shortcuts"
      className="fixed left-3 top-1/2 z-40 flex -translate-y-1/2 flex-col gap-3 lg:hidden"
    >
      <button
        type="button"
        onClick={onOpenQuest}
        aria-label="Open Quest Sheet"
        title="Quest Sheet"
        className="glass-panel flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl border border-amber-500/45 text-amber-300 shadow-lg transition hover:border-amber-400 active:scale-95"
      >
        <ScrollText className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={onOpenProgress}
        aria-label="Open Progress Rings"
        title="Progress Rings"
        className="glass-panel flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl border border-amber-500/45 text-amber-300 shadow-lg transition hover:border-amber-400 active:scale-95"
      >
        <PieChart className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={onOpenStreak}
        aria-label="Open Daily Streak"
        title="Daily Streak"
        className="glass-panel flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl border border-amber-500/45 text-amber-400 shadow-lg transition hover:border-amber-300 active:scale-95"
      >
        <Flame className="h-5 w-5" fill="currentColor" />
      </button>
    </nav>
  );
}
