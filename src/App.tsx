import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { AnimeBackground } from './components/animations/AnimeBackground';
import { CharacterStage } from './components/animations/CharacterStage';
import { KatanaSlashOverlay, type SlashBurst } from './components/animations/KatanaSlashOverlay';
import { FloatingDock } from './components/FloatingDock';
import { PasswordGate } from './components/PasswordGate';
import { ProblemsPopup, SettingsPopup, VideosPopup } from './components/Popups';
import { ProgressAndStreak } from './components/ProgressAndStreak';
import { QuestBoard } from './components/QuestBoard';
import { SplashCursor } from './components/reactbits/SplashCursor';
import { TopBar } from './components/TopBar';
import type { AnimationSettings, TrackerState } from './types/tracker';
import { computeStats, computeStreak, getLocalDateStr, getTaskXp } from './utils/xp';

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

  // Animation states
  const [slashBurst, setSlashBurst] = useState<SlashBurst | null>(null);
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
      if (data.state) setState(data.state);
      if (Array.isArray(data.lanUrls)) setLanUrls(data.lanUrls);
    } catch {
      // Ignore transient network errors
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/auth/status', { credentials: 'include' });
        const data = await res.json();
        setHasPassword(Boolean(data.hasPassword));
        setAuthenticated(Boolean(data.authenticated));
        if (data.authenticated) {
          await loadState();
        }
      } catch {
        // Ignore
      } finally {
        setAuthChecked(true);
      }
    })();
  }, [loadState]);

  // Re-sync when switching back to tab/app on phone or laptop
  useEffect(() => {
    if (!authenticated) return;
    const onFocus = () => {
      loadState();
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [authenticated, loadState]);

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
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(async () => {
      try {
        await fetch('/api/state', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ state: nextState }),
        });
      } catch {
        // Offline / transient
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
      if (data.state) setState(data.state);
      if (Array.isArray(data.lanUrls)) setLanUrls(data.lanUrls);
      return null;
    } catch {
      return 'Server unreachable. Please try again.';
    }
  };

  const handleLock = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // Ignore
    }
    setAuthenticated(false);
    setState(EMPTY_STATE);
  };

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
    (id: string, e: MouseEvent<HTMLElement>) => {
      const clickX = e.clientX;
      const clickY = e.clientY;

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

          setSlashBurst({ id: nowId, x: clickX, y: clickY });
          window.setTimeout(() => {
            setSlashBurst((cur) => (cur?.id === nowId ? null : cur));
          }, 600);

          if (nextStats.level > prevStats.level) {
            setBarFlashing(true);
            window.setTimeout(() => setBarFlashing(false), 600);
            setCharacterPose('celebrate');
            window.setTimeout(() => setCharacterPose('idle'), 1050);
            setLevelUpLevel(nextStats.level);
            window.setTimeout(() => setLevelUpLevel(null), 2600);
          } else {
            setCharacterPose('nod');
            window.setTimeout(() => setCharacterPose('idle'), 520);
          }
        }

        return nextState;
      });
    },
    [schedulePersist]
  );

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
          ? 'reduce-motion min-h-screen lg:h-screen lg:overflow-hidden'
          : 'min-h-screen lg:h-screen lg:overflow-hidden'
      }
    >
      <AnimeBackground
        windSpeed={state.settings.windSpeed}
        reduceMotion={state.settings.reduceMotion}
      />
      <SplashCursor disabled={state.settings.reduceMotion} />

      {!authChecked ? (
        <div className="relative z-10 flex min-h-screen items-center justify-center">
          <img
            src="/images/exp-orb.png"
            alt="Loading"
            className="animate-orb-rotate h-14 w-14 rounded-full"
          />
        </div>
      ) : !authenticated ? (
        <PasswordGate hasPassword={hasPassword} onUnlock={handleUnlock} />
      ) : (
        <div className="relative z-10 flex min-h-screen flex-col lg:h-screen">
          <TopBar
            level={stats.level}
            levelXp={stats.levelXp}
            xpToNext={stats.xpToNext}
            totalXp={stats.totalXp}
            currentStreak={streak.currentStreak}
            streakPopped={streakPopped}
            lastXpGain={lastXpGain}
            barFlashing={barFlashing}
            onOpenSettings={() => setSettingsOpen(true)}
            onLock={handleLock}
          />

          {/* Main 3-Column Single-Screen Desktop / Stacked Mobile Layout */}
          <main className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-4 px-3 pb-20 pt-4 sm:px-6 lg:min-h-0 lg:grid-cols-[1.25fr_0.95fr_0.95fr] lg:items-stretch">
            {/* Mobile #3 / Desktop Left: Gamified Quest Sheet */}
            <div className="order-2 min-h-0 lg:order-1">
              <QuestBoard
                completedSet={completedSet}
                onToggleTask={handleToggleTask}
                shakenCardId={null}
              />
            </div>

            {/* Mobile #2 / Desktop Middle: Large Avatar with Anime Background */}
            <div className="order-1 min-h-0 lg:order-2">
              <CharacterStage
                level={stats.level}
                lastXpGain={lastXpGain}
                characterPose={characterPose}
              />
            </div>

            {/* Mobile #4 / Desktop Right: Progress Rings + Animated Daily Streak */}
            <div className="order-3 min-h-0 lg:order-3">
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
              />
            </div>
          </main>

          <FloatingDock
            completedSet={completedSet}
            reduceMotion={state.settings.reduceMotion}
            onOpenVideos={() => setVideosOpen(true)}
            onOpenProblems={() => setProblemsOpen(true)}
          />

          <KatanaSlashOverlay
            slashBurst={slashBurst}
            levelUpLevel={levelUpLevel}
            settings={state.settings}
          />

          <VideosPopup
            open={videosOpen}
            onClose={() => setVideosOpen(false)}
            completedSet={completedSet}
            onToggleTask={handleToggleTask}
            reduceMotion={state.settings.reduceMotion}
          />

          <ProblemsPopup
            open={problemsOpen}
            onClose={() => setProblemsOpen(false)}
            completedSet={completedSet}
            onToggleTask={handleToggleTask}
            reduceMotion={state.settings.reduceMotion}
          />

          <SettingsPopup
            open={settingsOpen}
            onClose={() => setSettingsOpen(false)}
            settings={state.settings}
            onUpdateSettings={handleUpdateSettings}
            lanUrls={lanUrls}
            onChangePassword={handleChangePassword}
          />
        </div>
      )}
    </div>
  );
}

export default App;
