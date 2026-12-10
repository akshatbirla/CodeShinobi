import { useEffect, useMemo, useRef, useState } from 'react';
import { X, Flame, Dumbbell, BookOpen, Activity, BarChart3, Clock, Save, Lock, Download } from 'lucide-react';
import type { GymExercise } from '../../data/gymData';
import {
  computeGymStreak,
  computeSessionWeightKg,
  getNextWorkoutId,
  getPlannedSlugsForWorkout,
  loadGymAll,
  saveAptLogs,
  saveExerciseLogs,
  saveGymState,
  saveRestDays,
  saveWorkoutSessions,
  type AptLogRecord,
  type ExerciseLogsMap,
  type GymBundle,
  type GymState,
  type WorkoutSessionRecord,
} from '../../utils/gymStorage';
import { getLocalDateStr } from '../../utils/xp';
import { GradientText } from '../reactbits/GradientText';
import { GymAnatomyView } from './GymAnatomyView';
import { GymAptModal } from './GymAptModal';
import { formatSeconds, formatStopwatch, GymClockModal } from './GymClockModal';
import { GymExerciseDetailModal } from './GymExerciseDetailModal';
import { GymLibraryView } from './GymLibraryView';
import { GymProgressView } from './GymProgressView';
import { GymTodayView } from './GymTodayView';
import {
  getCachedGymVideoCount,
  TOTAL_GYM_VIDEOS,
  triggerGymVideoDownload,
} from '../../utils/offlineVideos';

interface GymModalProps {
  open: boolean;
  onClose: () => void;
  reduceMotion: boolean;
  syncedGym?: GymBundle | null;
  onSyncGym?: (bundle: GymBundle) => void;
}

type GymTab = 'today' | 'library' | 'anatomy' | 'progress';

export function GymModal({
  open,
  onClose,
  reduceMotion,
  syncedGym,
  onSyncGym,
}: GymModalProps) {
  const [tab, setTab] = useState<GymTab>('today');
  const [gymState, setGymState] = useState<GymState>(() => syncedGym?.state ?? loadGymAll().state);
  const [logs, setLogs] = useState<ExerciseLogsMap>(() => syncedGym?.logs ?? loadGymAll().logs);
  const [sessions, setSessions] = useState<WorkoutSessionRecord[]>(
    () => syncedGym?.sessions ?? loadGymAll().sessions
  );
  const [aptLogs, setAptLogs] = useState<AptLogRecord[]>(
    () => syncedGym?.aptLogs ?? loadGymAll().aptLogs
  );
  const [restDays, setRestDays] = useState<string[]>(
    () => syncedGym?.restDays ?? loadGymAll().restDays
  );

  // Sync incoming Supabase gym state when opened or updated from another device
  useEffect(() => {
    if (!syncedGym) return;
    if (syncedGym.state) setGymState(syncedGym.state);
    if (syncedGym.logs) setLogs(syncedGym.logs);
    if (syncedGym.sessions) setSessions(syncedGym.sessions);
    if (syncedGym.aptLogs) setAptLogs(syncedGym.aptLogs);
    if (syncedGym.restDays) setRestDays(syncedGym.restDays);
  }, [syncedGym]);

  const syncFullBundle = (partial: Partial<GymBundle>) => {
    if (!onSyncGym) return;
    onSyncGym({
      state: partial.state ?? gymState,
      logs: partial.logs ?? logs,
      sessions: partial.sessions ?? sessions,
      aptLogs: partial.aptLogs ?? aptLogs,
      restDays: partial.restDays ?? restDays,
    });
  };

  const [selectedExercise, setSelectedExercise] = useState<GymExercise | null>(null);
  const [aptOpen, setAptOpen] = useState(false);
  const [clockOpen, setClockOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const contentScrollRef = useRef<HTMLDivElement>(null);

  // Reset scroll to top whenever switching Gym tabs
  useEffect(() => {
    if (contentScrollRef.current) {
      contentScrollRef.current.scrollTop = 0;
    }
  }, [tab]);

  // Persistent Clock (Timer + Stopwatch) state
  const [clockMode, setClockMode] = useState<'timer' | 'stopwatch'>('timer');
  const [timerTotalSec, setTimerTotalSec] = useState(90);
  const [timerLeftSec, setTimerLeftSec] = useState(90);
  const [timerRunning, setTimerRunning] = useState(false);
  const [swMs, setSwMs] = useState(0);
  const [swRunning, setSwRunning] = useState(false);
  const [swLaps, setSwLaps] = useState<number[]>([]);
  const [cachedVideoCount, setCachedVideoCount] = useState<number>(TOTAL_GYM_VIDEOS);
  const [downloadingOffline, setDownloadingOffline] = useState(false);

  useEffect(() => {
    if (!open) return;
    getCachedGymVideoCount().then(setCachedVideoCount);

    const onSwMsg = (event: MessageEvent) => {
      if (event.data?.type === 'VIDEO_CACHE_PROGRESS') {
        setCachedVideoCount(event.data.cached);
        setDownloadingOffline(event.data.status === 'downloading');
      }
    };
    navigator.serviceWorker?.addEventListener('message', onSwMsg);
    return () => navigator.serviceWorker?.removeEventListener('message', onSwMsg);
  }, [open]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerLeftSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (!swRunning) return;
    const id = window.setInterval(() => {
      setSwMs((prev) => prev + 100);
    }, 100);
    return () => window.clearInterval(id);
  }, [swRunning]);

  const handleCloseAnimated = () => {
    if (isClosing) return;
    if (reduceMotion) {
      onClose();
      return;
    }
    setIsClosing(true);
    window.setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 240);
  };

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedExercise) setSelectedExercise(null);
        else if (clockOpen) setClockOpen(false);
        else if (aptOpen) setAptOpen(false);
        else handleCloseAnimated();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, selectedExercise, clockOpen, aptOpen, isClosing]);

  const streak = useMemo(() => computeGymStreak(sessions, aptLogs), [sessions, aptLogs]);

  if (!open) return null;

  const todayStr = getLocalDateStr();
  const aptDoneToday = aptLogs.some((a) => a.date === todayStr);
  const restedToday = restDays.includes(todayStr);
  const isDayLocked = gymState.lockedDate === todayStr;

  const handleToggleExercise = (slug: string) => {
    if (isDayLocked) return;
    setGymState((prev) => {
      const exists = prev.activeTickedSlugs.includes(slug);
      const nextSlugs = exists
        ? prev.activeTickedSlugs.filter((s) => s !== slug)
        : [...prev.activeTickedSlugs, slug];
      const next: GymState = {
        ...prev,
        activeTickedSlugs: nextSlugs,
      };
      saveGymState(next);
      syncFullBundle({ state: next });
      return next;
    });
  };

  const upsertTodaySession = (
    tickedSlugs: string[],
    currentLogs: ExerciseLogsMap
  ): WorkoutSessionRecord[] => {
    const planned = getPlannedSlugsForWorkout(gymState.currentWorkoutId);
    const plannedSet = new Set(planned);
    const doneSet = new Set(tickedSlugs);
    const doneSlugs = planned.filter((s) => doneSet.has(s));
    const missedSlugs = planned.filter((s) => !doneSet.has(s));
    const extraSlugs = tickedSlugs.filter((s) => !plannedSet.has(s));
    const totalWeightKg = computeSessionWeightKg(tickedSlugs, currentLogs);

    const record: WorkoutSessionRecord = {
      id: `${todayStr}-${gymState.currentWorkoutId}`,
      date: todayStr,
      workoutId: gymState.currentWorkoutId,
      doneSlugs,
      plannedSlugs: planned,
      missedSlugs,
      extraSlugs,
      totalWeightKg,
    };

    const withoutToday = sessions.filter((s) => s.date !== todayStr);
    return [...withoutToday, record];
  };

  const handleCompleteWorkout = () => {
    if (isDayLocked) return;
    const nextSessions = upsertTodaySession(gymState.activeTickedSlugs, logs);
    setSessions(nextSessions);
    saveWorkoutSessions(nextSessions);

    const nextState: GymState = {
      ...gymState,
      currentWorkoutId: getNextWorkoutId(gymState.currentWorkoutId),
      lastTrainedDate: todayStr,
      activeTickedSlugs: [],
      lockedDate: todayStr,
    };
    setGymState(nextState);
    saveGymState(nextState);
    syncFullBundle({ state: nextState, sessions: nextSessions });
  };

  const handleSaveAndLockDay = () => {
    if (isDayLocked) return;
    let nextSessions = sessions;
    if (gymState.activeTickedSlugs.length > 0) {
      nextSessions = upsertTodaySession(gymState.activeTickedSlugs, logs);
      setSessions(nextSessions);
      saveWorkoutSessions(nextSessions);
    }

    const nextState: GymState = {
      ...gymState,
      lockedDate: todayStr,
      lastTrainedDate: gymState.activeTickedSlugs.length > 0 ? todayStr : gymState.lastTrainedDate,
    };
    setGymState(nextState);
    saveGymState(nextState);
    syncFullBundle({ state: nextState, sessions: nextSessions });
  };

  const handleMarkRestDay = () => {
    if (restedToday || isDayLocked) return;
    const nextRest = [...restDays, todayStr];
    setRestDays(nextRest);
    saveRestDays(nextRest);
    syncFullBundle({ restDays: nextRest });
  };

  const handleSaveLog = (slug: string, weight: number | null, reps: string) => {
    setLogs((prev) => {
      const existing = prev[slug];
      const prevPr = existing?.prWeight ?? null;
      const nextPr =
        weight !== null ? (prevPr !== null ? Math.max(prevPr, weight) : weight) : prevPr;
      const next: ExerciseLogsMap = {
        ...prev,
        [slug]: {
          lastWeight: weight,
          lastReps: reps,
          prWeight: nextPr,
          updatedAt: new Date().toISOString(),
        },
      };
      saveExerciseLogs(next);
      syncFullBundle({ logs: next });
      return next;
    });
  };

  const handleQuickWeightChange = (slug: string, weight: number | null) => {
    if (isDayLocked) return;
    setLogs((prev) => {
      const existing = prev[slug];
      const prevPr = existing?.prWeight ?? null;
      const nextPr =
        weight !== null ? (prevPr !== null ? Math.max(prevPr, weight) : weight) : prevPr;
      const next: ExerciseLogsMap = {
        ...prev,
        [slug]: {
          lastWeight: weight,
          lastReps: existing?.lastReps ?? '',
          prWeight: nextPr,
          updatedAt: new Date().toISOString(),
        },
      };
      saveExerciseLogs(next);
      syncFullBundle({ logs: next });
      return next;
    });
  };

  const handleToggleAptSlug = (slug: string) => {
    setGymState((prev) => {
      const exists = prev.activeAptSlugs.includes(slug);
      const nextSlugs = exists
        ? prev.activeAptSlugs.filter((s) => s !== slug)
        : [...prev.activeAptSlugs, slug];
      const next = { ...prev, activeAptSlugs: nextSlugs };
      saveGymState(next);
      syncFullBundle({ state: next });
      return next;
    });
  };

  const handleCompleteApt = () => {
    if (aptDoneToday) return;
    const nextLogs = [...aptLogs, { date: todayStr }];
    setAptLogs(nextLogs);
    saveAptLogs(nextLogs);

    setGymState((prev) => {
      const next: GymState = {
        ...prev,
        activeAptSlugs: [],
      };
      saveGymState(next);
      syncFullBundle({ state: next, aptLogs: nextLogs });
      return next;
    });
  };

  const tabs: { id: GymTab; label: string; icon: typeof Dumbbell }[] = [
    { id: 'today', label: 'Today', icon: Dumbbell },
    { id: 'library', label: 'Library', icon: BookOpen },
    { id: 'anatomy', label: 'Anatomy', icon: Activity },
    { id: 'progress', label: 'Progress', icon: BarChart3 },
  ];

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 transition-opacity duration-240 sm:p-4 ${
        isClosing ? 'opacity-0' : 'opacity-100'
      }`}
      onClick={handleCloseAnimated}
    >
      <div
        className={`glass-panel relative flex h-[92dvh] w-full max-w-[95vw] flex-col overflow-hidden rounded-3xl border border-amber-500/35 shadow-2xl xl:max-w-[1400px] ${
          reduceMotion
            ? ''
            : isClosing
              ? 'animate-gym-close'
              : 'animate-gym-emerge'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle White-Tinted Gym Gradient Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 10%, rgba(255, 255, 255, 0.34) 0%, rgba(228, 228, 231, 0.20) 42%, rgba(39, 39, 46, 0.75) 82%, rgba(20, 20, 26, 0.92) 100%)',
          }}
        />

        {/* Top Gym Header: Logo + Title + Streak + Close */}
        <header className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/90 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <img
              src="/images/gym-logo.webp"
              alt="Gym System Logo"
              className="h-10 w-10 rounded-xl border border-amber-500/40 object-cover"
            />
            <div>
              <h1 className="font-display text-base font-bold tracking-wider sm:text-lg">
                <GradientText>Gym System</GradientText>
              </h1>
              <p className="text-[10px] uppercase tracking-widest text-zinc-400">
                6-Day Rolling PPL
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1 rounded-full border border-amber-500/30 bg-black/50 px-3 py-1 text-xs font-bold text-amber-300">
              <Flame className="h-3.5 w-3.5" fill="currentColor" />
              <span className="font-mono-num">{streak}d</span>
            </div>

            <button
              type="button"
              onClick={handleCloseAnimated}
              aria-label="Close Gym System"
              className="cursor-pointer rounded-xl border border-zinc-700 bg-black/50 p-2 text-zinc-300 transition duration-200 hover:rotate-90 hover:border-amber-400 hover:text-amber-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Sub-navigation Tabs + Offline & Clock Buttons on Right */}
        <div className="relative z-10 flex items-center justify-between gap-2 border-b border-zinc-800/70 px-4 py-2 sm:px-6">
          <div className="flex flex-wrap gap-1.5">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-gradient-to-r from-red-800 to-amber-600 text-white shadow'
                      : 'border border-zinc-800 bg-black/40 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {cachedVideoCount < TOTAL_GYM_VIDEOS && (
              <button
                type="button"
                disabled={downloadingOffline}
                onClick={() => {
                  setDownloadingOffline(true);
                  triggerGymVideoDownload((cached, _total, status) => {
                    setCachedVideoCount(cached);
                    setDownloadingOffline(status === 'downloading');
                  });
                }}
                title="Download gym videos for offline"
                className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200 transition hover:bg-amber-500/25 disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5" />
                <span>
                  {downloadingOffline
                    ? `Caching ${cachedVideoCount}/${TOTAL_GYM_VIDEOS}`
                    : `Offline (${cachedVideoCount}/${TOTAL_GYM_VIDEOS})`}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setClockOpen(true)}
              aria-label="Open Stopwatch and Timer"
              className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                timerRunning || swRunning
                  ? 'border-amber-400/70 bg-amber-500/15 text-amber-200 shadow-[0_0_12px_rgba(245,197,66,0.25)]'
                  : 'border-zinc-800 bg-black/50 text-zinc-300 hover:border-amber-400/60 hover:text-amber-300'
              }`}
            >
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              <span className="font-mono-num hidden sm:inline">
                {timerRunning
                  ? formatSeconds(timerLeftSec)
                  : swRunning
                    ? formatStopwatch(swMs)
                    : 'Timer'}
              </span>
            </button>
          </div>
        </div>

        {/* Scrollable Inner Content (scrolls for Today/Library; no scrollbar on Anatomy/Progress) */}
        <div
          ref={contentScrollRef}
          className={`relative z-10 min-h-0 flex-1 p-4 sm:p-6 ${
            tab === 'anatomy' || tab === 'progress'
              ? 'overflow-y-auto pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:overflow-hidden'
              : 'overflow-y-auto pb-20 sm:pb-20'
          }`}
        >
          {tab === 'today' && (
            <GymTodayView
              currentWorkoutId={gymState.currentWorkoutId}
              tickedSlugs={gymState.activeTickedSlugs}
              logs={logs}
              restedToday={restedToday}
              isDayLocked={isDayLocked}
              onToggleExercise={handleToggleExercise}
              onQuickWeightChange={handleQuickWeightChange}
              onOpenExercise={(ex) => setSelectedExercise(ex)}
              onCompleteWorkout={handleCompleteWorkout}
              onMarkRestDay={handleMarkRestDay}
              onOpenApt={() => setAptOpen(true)}
              onSelectWorkout={(id) => {
                if (isDayLocked || id === gymState.currentWorkoutId) return;
                const next: GymState = {
                  ...gymState,
                  currentWorkoutId: id,
                  activeTickedSlugs: [],
                };
                setGymState(next);
                saveGymState(next);
                syncFullBundle({ state: next });
              }}
            />
          )}

          {tab === 'library' && (
            <GymLibraryView
              logs={logs}
              tickedSlugs={gymState.activeTickedSlugs}
              isDayLocked={isDayLocked}
              onToggleExercise={handleToggleExercise}
              onQuickWeightChange={handleQuickWeightChange}
              onOpenExercise={(ex) => setSelectedExercise(ex)}
            />
          )}

          {tab === 'anatomy' && (
            <GymAnatomyView onOpenExercise={(ex) => setSelectedExercise(ex)} />
          )}

          {tab === 'progress' && (
            <GymProgressView
              sessions={sessions}
              restDays={restDays}
              logs={logs}
              activeTodaySlugs={gymState.activeTickedSlugs}
            />
          )}
        </div>

        {/* Green Floating Save & Lock Button in Bottom-Right Corner (Today tab) */}
        {tab === 'today' && (
          <button
            type="button"
            onClick={handleSaveAndLockDay}
            disabled={isDayLocked}
            aria-label={isDayLocked ? 'Day Saved and Locked' : 'Save and Lock Today'}
            title={isDayLocked ? 'Saved & Locked for Today' : 'Save & Lock Today'}
            className={`absolute bottom-4 right-4 z-20 flex h-12 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-bold shadow-lg transition active:scale-95 ${
              isDayLocked
                ? 'cursor-default border-emerald-400/60 bg-emerald-950/90 text-emerald-300 shadow-[0_0_18px_rgba(16,185,129,0.25)]'
                : 'border-emerald-400/70 bg-gradient-to-r from-emerald-700 to-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.35)] hover:scale-105 hover:brightness-110'
            }`}
          >
            {isDayLocked ? <Lock className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            <span>{isDayLocked ? 'Saved' : 'Save'}</span>
          </button>
        )}

        {/* Exercise Detail & Logging Modal */}
        <GymExerciseDetailModal
          exercise={selectedExercise}
          log={selectedExercise ? logs[selectedExercise.slug] : undefined}
          isTicked={
            selectedExercise
              ? gymState.activeTickedSlugs.includes(selectedExercise.slug)
              : false
          }
          canTick={Boolean(selectedExercise) && !isDayLocked}
          onToggleTick={handleToggleExercise}
          onSaveLog={handleSaveLog}
          onClose={() => setSelectedExercise(null)}
        />

        {/* Daily APT Routine Modal */}
        <GymAptModal
          open={aptOpen}
          onClose={() => setAptOpen(false)}
          tickedAptSlugs={gymState.activeAptSlugs}
          onToggleAptSlug={handleToggleAptSlug}
          onCompleteApt={handleCompleteApt}
          completedToday={aptDoneToday}
        />

        {/* Stopwatch & Rest Timer Modal */}
        <GymClockModal
          open={clockOpen}
          onClose={() => setClockOpen(false)}
          mode={clockMode}
          onModeChange={setClockMode}
          timerTotalSec={timerTotalSec}
          timerLeftSec={timerLeftSec}
          timerRunning={timerRunning}
          onSelectPreset={(sec) => {
            setTimerRunning(false);
            setTimerTotalSec(sec);
            setTimerLeftSec(sec);
          }}
          onAdjustTimer={(delta) => {
            setTimerLeftSec((prev) => {
              const next = Math.max(5, prev + delta);
              setTimerTotalSec((t) => Math.max(t, next));
              return next;
            });
          }}
          onToggleTimer={() => {
            if (timerLeftSec === 0) setTimerLeftSec(timerTotalSec);
            setTimerRunning((r) => !r);
          }}
          onResetTimer={() => {
            setTimerRunning(false);
            setTimerLeftSec(timerTotalSec);
          }}
          swMs={swMs}
          swRunning={swRunning}
          swLaps={swLaps}
          onToggleSw={() => setSwRunning((r) => !r)}
          onResetSw={() => {
            setSwRunning(false);
            setSwMs(0);
            setSwLaps([]);
          }}
          onLapSw={() => setSwLaps((prev) => [swMs, ...prev])}
        />
      </div>
    </div>
  );
}
