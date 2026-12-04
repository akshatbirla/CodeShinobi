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
        className="animate-float-bob glass-panel flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl border border-amber-500/45 p-1.5 shadow-lg transition active:scale-95"
        style={{ animationDelay: '0s' }}
      >
        <img
          src="/images/icon-quest.webp"
          alt="Quest Sheet"
          className="h-full w-full rounded-xl object-cover"
        />
      </button>

      <button
        type="button"
        onClick={onOpenProgress}
        aria-label="Open Progress Rings"
        title="Progress Rings"
        className="animate-float-bob glass-panel flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl border border-red-500/45 p-1.5 shadow-lg transition active:scale-95"
        style={{ animationDelay: '0.2s' }}
      >
        <img
          src="/images/icon-progress.webp"
          alt="Progress Rings"
          className="h-full w-full rounded-xl object-cover"
        />
      </button>

      <button
        type="button"
        onClick={onOpenStreak}
        aria-label="Open Daily Streak"
        title="Daily Streak"
        className="animate-float-bob glass-panel flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl border border-amber-500/45 p-1.5 shadow-lg transition active:scale-95"
        style={{ animationDelay: '0.4s' }}
      >
        <img
          src="/images/icon-streak.webp"
          alt="Daily Streak"
          className="h-full w-full rounded-xl object-cover"
        />
      </button>
    </nav>
  );
}
