import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { AnimeBackground } from './components/animations/AnimeBackground';
import { CharacterStage } from './components/animations/CharacterStage';
import { KatanaSlashOverlay, type SlashBurst } from './components/animations/KatanaSlashOverlay';
import { FloatingDock } from './components/FloatingDock';
import { GymModal } from './components/gym/GymModal';
import { MobileLeftDock } from './components/MobileLeftDock';
import { PasswordGate } from './components/PasswordGate';
import { MobilePanelPopup, ProblemsPopup, SettingsPopup, VideosPopup } from './components/Popups';
import { DailyStreakCard, ProgressAndStreak, ProgressRingsCard } from './components/ProgressAndStreak';
import { QuestBoard } from './components/QuestBoard';
import { ShinyText } from './components/reactbits/ShinyText';
import { SplashCursor } from './components/reactbits/SplashCursor';
import { TopBar } from './components/TopBar';
import type { AnimationSettings, TrackerState } from './types/tracker';
import { applyGymBundle, type GymBundle } from './utils/gymStorage';
import {
  computeStats,
  computeStreak,
  getLocalDateStr,
  getTaskXp,
  MAX_LEVEL,
  MAX_TOTAL_XP,
} from './utils/xp';

const DEFAULT_SETTINGS: AnimationSettings = {
  animationSpeed: 'normal',
  windSpeed: 'slow',
  katanaStyle: 'diagonal',
  levelUpEffect: 'full',
  reduceMotion: false,
};

const EMPTY_STATE: TrackerState = {
  completedIds: [],
  activityDates: [],
  bestStreak: 0,
  settings: DEFAULT_SETTINGS,
  updatedAt: null,
};

const CACHED_STATE_KEY = 'codeshinobi_cached_state';
const PENDING_SYNC_KEY = 'codeshinobi_pending_sync';
const AUTH_FLAG_KEY = 'codeshinobi_unlocked';

function readCachedState(): TrackerState | null {
  try {
    const raw = localStorage.getItem(CACHED_STATE_KEY);
    return raw ? (JSON.parse(raw) as TrackerState) : null;
  } catch {
    return null;
  }
}

function writeCachedState(next: TrackerState) {
  try {
    localStorage.setItem(CACHED_STATE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota
  }
}

export function App() {
  const [authChecked, setAuthChecked] = useState(false);
  const [hasPassword, setHasPassword] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [state, setState] = useState<TrackerState>(EMPTY_STATE);
  const [lanUrls, setLanUrls] = useState<string[]>([]);

  // Popups
  const [videosOpen, setVideosOpen] = useState(false);
  const [problemsOpen, setProblemsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [gymOpen, setGymOpen] = useState(false);
  const [mobilePanel, setMobilePanel] = useState<'quest' | 'progress' | 'streak' | null>(null);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Animation states
  const [slashBurst] = useState<SlashBurst | null>(null);
  const [lastXpGain, setLastXpGain] = useState<{ id: number; amount: number } | null>(null);
  const [levelUpLevel, setLevelUpLevel] = useState<number | null>(null);
  const [characterPose, setCharacterPose] = useState<'idle' | 'nod' | 'celebrate'>('idle');
  const [barFlashing, setBarFlashing] = useState(false);
  const [streakPopped, setStreakPopped] = useState(false);

  const saveTimerRef = useRef<number | null>(null);

  const loadState = useCallback(async () => {
    try {
      const res = await fetch('/api/state', { credentials: 'include' });
      if (!res.ok) return;
      const data = await res.json();
      if (data.state) {
        setState(data.state);
        writeCachedState(data.state);
        if (data.state.gym) applyGymBundle(data.state.gym);
      }
      if (Array.isArray(data.lanUrls)) setLanUrls(data.lanUrls);
    } catch {
      // Ignore transient network errors
    }
  }, []);

  const flushPendingSync = useCallback(async () => {
    try {
      if (localStorage.getItem(PENDING_SYNC_KEY) !== '1') return false;
      const cached = readCachedState();
      if (!cached) return false;
      const res = await fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ state: cached }),
      });
      if (res.ok) {
        localStorage.removeItem(PENDING_SYNC_KEY);
        return true;
      }
    } catch {
      // Still offline
    }
    return false;
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/auth/status', { credentials: 'include' });
        const data = await res.json();
        setHasPassword(Boolean(data.hasPassword));
        setAuthenticated(Boolean(data.authenticated));
        if (data.authenticated) {
          localStorage.setItem(AUTH_FLAG_KEY, '1');
          const flushed = await flushPendingSync();
          if (!flushed) {
            await loadState();
          }
        } else {
          localStorage.removeItem(AUTH_FLAG_KEY);
        }
      } catch {
        // Offline fallback: if already unlocked previously on this device, load cached state
        const cached = readCachedState();
        if (localStorage.getItem(AUTH_FLAG_KEY) === '1' && cached) {
          setHasPassword(true);
          setAuthenticated(true);
          setState(cached);
          if (cached.gym) applyGymBundle(cached.gym);
        }
      } finally {
        setAuthChecked(true);
      }
    })();
  }, [loadState, flushPendingSync]);

  // Re-sync when internet returns or switching back to app
  useEffect(() => {
    if (!authenticated) return;
    const onFocusOrOnline = async () => {
      const flushed = await flushPendingSync();
      if (!flushed) await loadState();
    };
    window.addEventListener('focus', onFocusOrOnline);
    window.addEventListener('online', onFocusOrOnline);
    return () => {
      window.removeEventListener('focus', onFocusOrOnline);
      window.removeEventListener('online', onFocusOrOnline);
    };
  }, [authenticated, loadState, flushPendingSync]);

  // Apply animation speed CSS variable
  useEffect(() => {
    const mult =
      state.settings.animationSpeed === 'fast'
        ? '0.7'
        : state.settings.animationSpeed === 'slow'
          ? '1.4'
          : '1';
    document.documentElement.style.setProperty('--anim-mult', mult);
  }, [state.settings.animationSpeed]);

  const schedulePersist = useCallback((nextState: TrackerState) => {
    writeCachedState(nextState);
    try {
      localStorage.setItem(PENDING_SYNC_KEY, '1');
    } catch {
      // Ignore
    }
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(async () => {
      try {
        const res = await fetch('/api/state', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ state: nextState }),
        });
        if (res.ok) {
          localStorage.removeItem(PENDING_SYNC_KEY);
        }
      } catch {
        // Offline — stays in PENDING_SYNC_KEY until online
      }
    }, 200);
  }, []);

  const handleUnlock = async (password: string, isSetup: boolean): Promise<string | null> => {
    try {
      const endpoint = isSetup ? '/api/auth/setup' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) return data.error || 'Failed to unlock.';
      setHasPassword(true);
      setAuthenticated(true);
      try {
        localStorage.setItem(AUTH_FLAG_KEY, '1');
      } catch {
        // Ignore
      }
      if (data.state) {
        setState(data.state);
        writeCachedState(data.state);
        if (data.state.gym) applyGymBundle(data.state.gym);
      }
      if (Array.isArray(data.lanUrls)) setLanUrls(data.lanUrls);
      return null;
    } catch {
      return 'Server unreachable. Please try again.';
    }
  };

  const handleLock = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // Ignore
    }
    try {
      localStorage.removeItem(AUTH_FLAG_KEY);
    } catch {
      // Ignore
    }
    setAuthenticated(false);
    setState(EMPTY_STATE);
  }, []);

  const handleOpenSettings = useCallback(() => setSettingsOpen(true), []);
  const handleCloseSettings = useCallback(() => setSettingsOpen(false), []);
  const handleOpenVideos = useCallback(() => setVideosOpen(true), []);
  const handleCloseVideos = useCallback(() => setVideosOpen(false), []);
  const handleOpenProblems = useCallback(() => setProblemsOpen(true), []);
  const handleCloseProblems = useCallback(() => setProblemsOpen(false), []);
  const handleOpenGym = useCallback(() => setGymOpen(true), []);
  const handleCloseGym = useCallback(() => setGymOpen(false), []);

  const handleChangePassword = async (
    currentPassword: string,
    newPassword: string
  ): Promise<string | null> => {
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) return data.error || 'Could not update password.';
      return null;
    } catch {
      return 'Server unreachable.';
    }
  };

  const completedSet = useMemo(() => new Set(state.completedIds), [state.completedIds]);
  const stats = useMemo(() => computeStats(state.completedIds), [state.completedIds]);
  const streak = useMemo(
    () => computeStreak(state.activityDates, state.bestStreak),
    [state.activityDates, state.bestStreak]
  );

  const handleToggleTask = useCallback(
    (id: string, _e: MouseEvent<HTMLElement>) => {
      setState((prev) => {
        const prevSet = new Set(prev.completedIds);
        const wasCompleted = prevSet.has(id);
        const nextIds = wasCompleted
          ? prev.completedIds.filter((item) => item !== id)
          : [...prev.completedIds, id];

        let nextDates = prev.activityDates;
        let nextBest = prev.bestStreak;
        const today = getLocalDateStr();

        if (!wasCompleted && !nextDates.includes(today)) {
          nextDates = [...nextDates, today].sort();
          const updatedStreak = computeStreak(nextDates, nextBest);
          nextBest = Math.max(nextBest, updatedStreak.currentStreak);
          setStreakPopped(true);
          window.setTimeout(() => setStreakPopped(false), 1100);
        }

        const prevStats = computeStats(prev.completedIds);
        const nextStats = computeStats(nextIds);
        const nextState: TrackerState = {
          ...prev,
          completedIds: nextIds,
          activityDates: nextDates,
          bestStreak: nextBest,
          updatedAt: new Date().toISOString(),
        };

        schedulePersist(nextState);

        if (!wasCompleted) {
          const gained = getTaskXp(id);
          const nowId = Date.now() + Math.random();
          setLastXpGain({ id: nowId, amount: gained });
          window.setTimeout(() => {
            setLastXpGain((cur) => (cur?.id === nowId ? null : cur));
          }, 950);

          if (nextStats.level > prevStats.level) {
            setBarFlashing(true);
            window.setTimeout(() => setBarFlashing(false), 600);
            setCharacterPose('celebrate');
            window.setTimeout(() => setCharacterPose('idle'), 1050);
            setLevelUpLevel(nextStats.level);
            window.setTimeout(() => setLevelUpLevel(null), 2600);
          }
        }

        return nextState;
      });
    },
    [schedulePersist]
  );

  const handleSyncGym = useCallback(
    (bundle: GymBundle) => {
      setState((prev) => {
        const nextState: TrackerState = {
          ...prev,
          gym: bundle,
          updatedAt: new Date().toISOString(),
        };
        schedulePersist(nextState);
        return nextState;
      });
    },
    [schedulePersist]
  );

  const handleResetStreak = useCallback(() => {
    setState((prev) => {
      const nextState: TrackerState = {
        ...prev,
        activityDates: [],
        bestStreak: 0,
        updatedAt: new Date().toISOString(),
      };
      schedulePersist(nextState);
      return nextState;
    });
  }, [schedulePersist]);

  const handleUpdateSettings = (nextSettings: AnimationSettings) => {
    setState((prev) => {
      const nextState: TrackerState = {
        ...prev,
        settings: nextSettings,
        updatedAt: new Date().toISOString(),
      };
      schedulePersist(nextState);
      return nextState;
    });
  };

  return (
    <div
      className={
        state.settings.reduceMotion
          ? 'reduce-motion h-[100dvh] overflow-hidden lg:h-screen'
          : 'h-[100dvh] overflow-hidden lg:h-screen'
      }
    >
      <AnimeBackground
        windSpeed={state.settings.windSpeed}
        reduceMotion={state.settings.reduceMotion}
      />
      <SplashCursor disabled={state.settings.reduceMotion} />

      {!authChecked ? (
        <div className="relative z-10 flex h-full items-center justify-center">
          <img
            src="/images/exp-orb.png"
            alt="Loading"
            className="h-14 w-14 rounded-full"
          />
        </div>
      ) : !authenticated ? (
        <PasswordGate hasPassword={hasPassword} onUnlock={handleUnlock} />
      ) : (
        <div className="relative z-10 flex h-full flex-col">
          <TopBar
            level={stats.level}
            levelXp={stats.levelXp}
            xpToNext={stats.xpToNext}
            totalXp={stats.totalXp}
            currentStreak={streak.currentStreak}
            streakPopped={streakPopped}
            lastXpGain={lastXpGain}
            barFlashing={barFlashing}
            onOpenSettings={handleOpenSettings}
            onLock={handleLock}
          />

          {/* Mobile-only dedicated XP Bar above Akshat's Avatar */}
          <div className="mx-3 mt-2.5 lg:hidden">
            <div className="glass-panel flex items-center gap-2.5 rounded-2xl border border-amber-500/25 px-3 py-2">
              <img
                src="/images/exp-orb.png"
                alt="EXP Orb"
                className={`animate-orb-pulse h-8 w-8 shrink-0 rounded-full object-cover ${
                  lastXpGain ? 'animate-orb-gain' : ''
                }`}
              />
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="font-display font-bold">
                    <ShinyText>
                      Lv. {stats.level} / {MAX_LEVEL}
                    </ShinyText>
                  </span>
                  <span className="font-mono-num text-amber-200/90">
                    {stats.totalXp.toLocaleString()} / {MAX_TOTAL_XP.toLocaleString()} XP
                  </span>
                </div>
                <div
                  className={`relative h-2 w-full overflow-hidden rounded-full border border-amber-500/25 bg-zinc-900 ${
                    barFlashing ? 'ring-2 ring-amber-300 brightness-150' : ''
                  }`}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${Math.max(3, stats.levelXp)}%`,
                      background: 'linear-gradient(90deg, #991b1b, #dc2626, #f5c542)',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Main 3-Column Desktop / Single-Screen Mobile Avatar Layout */}
          <main className="mx-auto grid min-h-0 w-full max-w-[1440px] flex-1 grid-cols-1 gap-4 px-3 pb-20 pt-3 sm:px-6 lg:grid-cols-[1.3fr_auto_1fr] lg:items-stretch lg:pt-4">
            {/* Desktop Left: Gamified Quest Sheet (mounted only on desktop >= 1024px) */}
            {isDesktop && (
              <div className="min-h-0 lg:order-1">
                <QuestBoard
                  completedSet={completedSet}
                  onToggleTask={handleToggleTask}
                  shakenCardId={null}
                />
              </div>
            )}

            {/* Mobile & Desktop Middle: Large Avatar with Anime Background */}
            <div className="min-h-0 lg:order-2">
              <CharacterStage
                level={stats.level}
                lastXpGain={lastXpGain}
                characterPose={characterPose}
                levelUpLevel={levelUpLevel}
                reduceMotion={state.settings.reduceMotion}
              />
            </div>

            {/* Desktop Right: Progress Rings + Animated Daily Streak (mounted only on desktop >= 1024px) */}
            {isDesktop && (
              <div className="min-h-0 lg:order-3">
                <ProgressAndStreak
                  totalPercent={stats.totalPercent}
                  javaPercent={stats.javaPercent}
                  dsaPercent={stats.dsaPercent}
                  totalDone={stats.totalDone}
                  javaDone={stats.javaDone}
                  dsaDone={stats.dsaDone}
                  currentStreak={streak.currentStreak}
                  bestStreak={streak.bestStreak}
                  hasTickedToday={streak.hasTickedToday}
                  streakPopped={streakPopped}
                  onResetStreak={handleResetStreak}
                />
              </div>
            )}
          </main>

          {/* Mobile-only Left Floating Icons: Quest Sheet, Progress Rings, Daily Streak */}
          <MobileLeftDock
            onOpenQuest={() => setMobilePanel('quest')}
            onOpenProgress={() => setMobilePanel('progress')}
            onOpenStreak={() => setMobilePanel('streak')}
          />

          <FloatingDock
            completedSet={completedSet}
            reduceMotion={state.settings.reduceMotion}
            onOpenVideos={handleOpenVideos}
            onOpenProblems={handleOpenProblems}
            onOpenGym={handleOpenGym}
          />

          <GymModal
            open={gymOpen}
            onClose={handleCloseGym}
            reduceMotion={state.settings.reduceMotion}
            syncedGym={state.gym}
            onSyncGym={handleSyncGym}
          />

          <KatanaSlashOverlay
            slashBurst={slashBurst}
            levelUpLevel={levelUpLevel}
            settings={state.settings}
          />

          <VideosPopup
            open={videosOpen}
            onClose={handleCloseVideos}
            completedSet={completedSet}
            onToggleTask={handleToggleTask}
            reduceMotion={state.settings.reduceMotion}
          />

          <ProblemsPopup
            open={problemsOpen}
            onClose={handleCloseProblems}
            completedSet={completedSet}
            onToggleTask={handleToggleTask}
            reduceMotion={state.settings.reduceMotion}
          />

          <SettingsPopup
            open={settingsOpen}
            onClose={handleCloseSettings}
            settings={state.settings}
            onUpdateSettings={handleUpdateSettings}
            lanUrls={lanUrls}
            onChangePassword={handleChangePassword}
          />

          {/* Mobile Popups for Quest Sheet / Progress Rings / Daily Streak */}
          <MobilePanelPopup
            open={mobilePanel === 'quest'}
            onClose={() => setMobilePanel(null)}
            title="Quest Sheet"
          >
            <QuestBoard
              completedSet={completedSet}
              onToggleTask={handleToggleTask}
              shakenCardId={null}
            />
          </MobilePanelPopup>

          <MobilePanelPopup
            open={mobilePanel === 'progress'}
            onClose={() => setMobilePanel(null)}
            title="Progress Rings"
          >
            <ProgressRingsCard
              totalPercent={stats.totalPercent}
              javaPercent={stats.javaPercent}
              dsaPercent={stats.dsaPercent}
              totalDone={stats.totalDone}
              javaDone={stats.javaDone}
              dsaDone={stats.dsaDone}
            />
          </MobilePanelPopup>

          <MobilePanelPopup
            open={mobilePanel === 'streak'}
            onClose={() => setMobilePanel(null)}
            title="Daily Streak"
          >
            <DailyStreakCard
              currentStreak={streak.currentStreak}
              bestStreak={streak.bestStreak}
              hasTickedToday={streak.hasTickedToday}
              streakPopped={streakPopped}
              onResetStreak={handleResetStreak}
            />
          </MobilePanelPopup>
        </div>
      )}
    </div>
  );
}

export default App;
