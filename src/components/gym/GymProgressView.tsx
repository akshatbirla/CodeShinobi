import { useEffect, useState } from 'react';
import {
  Trophy,
  History,
  ShieldCheck,
  CheckCircle2,
  Flame,
  BedDouble,
  Dumbbell,
} from 'lucide-react';
import {
  EXERCISE_BY_SLUG,
  GYM_WORKOUTS,
  TRAINING_RULES,
  type GymMuscleGroup,
} from '../../data/gymData';
import {
  computeWeeklyStats,
  type ExerciseLogsMap,
  type WorkoutSessionRecord,
} from '../../utils/gymStorage';
import { MuscleIcon } from './MuscleIcons';

interface GymProgressViewProps {
  sessions: WorkoutSessionRecord[];
  restDays: string[];
  logs: ExerciseLogsMap;
  activeTodaySlugs: string[];
}

const TRACKED_MUSCLES: GymMuscleGroup[] = [
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Legs',
  'Core',
];

function useCountUp(target: number) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = val;
    const diff = target - start;
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 550);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(start + diff * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return val;
}

export function GymProgressView({
  sessions,
  restDays,
  logs,
  activeTodaySlugs,
}: GymProgressViewProps) {
  const weekly = computeWeeklyStats(sessions, activeTodaySlugs);
  const weeklyPct = Math.min(100, Math.round((weekly.daysTrained / 6) * 100));
  const animatedDays = useCountUp(weekly.daysTrained);
  const animatedSessions = useCountUp(sessions.length);
  const animatedRest = useCountUp(restDays.length);
  const animatedLoad = useCountUp(weekly.weeklyLoadKg);

  const radius = 38;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (weeklyPct / 100) * circ;

  const maxSets = Math.max(1, ...TRACKED_MUSCLES.map((m) => weekly.muscleSets[m]));
  const prEntries = Object.entries(logs)
    .filter(([, entry]) => entry.prWeight !== null)
    .sort((a, b) => (b[1].prWeight ?? 0) - (a[1].prWeight ?? 0));

  const [rulesOpen, setRulesOpen] = useState(false);

  return (
    <div className="space-y-4">
      {/* Top Row: Weekly Attendance Donut + Muscles Trained */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Weekly Attendance + Volume */}
        <div className="glass-panel flex flex-col justify-between gap-4 rounded-2xl p-4">
          <div className="flex items-center gap-4">
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
              <svg width="96" height="96" className="-rotate-90">
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="8"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="#f5c542"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={offset}
                  style={{ transition: 'stroke-dashoffset 0.8s ease-out' }}
                />
              </svg>
              <span className="font-mono-num absolute text-sm font-bold text-amber-300">
                {animatedDays}/6
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="font-display text-base font-bold text-amber-300">
                Weekly Attendance
              </h3>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="flex items-center gap-1 rounded-lg border border-amber-500/30 bg-black/50 px-2.5 py-1 font-mono-num text-xs text-amber-200">
                  <Flame className="h-3.5 w-3.5 text-amber-400" />
                  {animatedSessions} days
                </span>
                <span className="flex items-center gap-1 rounded-lg border border-zinc-700 bg-black/50 px-2.5 py-1 font-mono-num text-xs text-zinc-300">
                  <BedDouble className="h-3.5 w-3.5 text-red-400" />
                  {animatedRest} rest
                </span>
                <span className="flex items-center gap-1 rounded-lg border border-red-800/40 bg-red-950/30 px-2.5 py-1 font-mono-num text-xs text-red-200">
                  <Dumbbell className="h-3.5 w-3.5 text-amber-300" />
                  {animatedLoad.toLocaleString()} kg
                </span>
              </div>
            </div>
          </div>

          {/* 6-Day Attendance Dots */}
          <div className="grid grid-cols-6 gap-1.5">
            {Array.from({ length: 6 }).map((_, idx) => {
              const active = idx < weekly.daysTrained;
              return (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all duration-500 ${
                    active
                      ? 'bg-gradient-to-r from-red-600 to-amber-400 shadow-[0_0_8px_rgba(245,197,66,0.4)]'
                      : 'bg-zinc-800'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Muscles Trained This Week (with Yellow Icons) */}
        <div className="glass-panel rounded-2xl p-4">
          <h3 className="mb-3 font-display text-sm font-bold text-amber-300">
            Weekly Muscle Volume
          </h3>
          <div className="space-y-2">
            {TRACKED_MUSCLES.map((m) => {
              const sets = weekly.muscleSets[m];
              const pct = Math.round((sets / maxSets) * 100);
              return (
                <div key={m} className="flex items-center gap-2.5 text-xs">
                  <MuscleIcon muscle={m} className="h-4 w-4 shrink-0 text-amber-400" />
                  <span className="w-20 shrink-0 font-medium text-zinc-200">{m}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-900">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-red-700 to-amber-400 transition-all duration-700 ease-out"
                      style={{ width: `${sets > 0 ? Math.max(8, pct) : 0}%` }}
                    />
                  </div>
                  <span className="font-mono-num w-9 text-right text-[11px] font-semibold text-amber-300">
                    {sets}s
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Workout History + PRs */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="glass-panel rounded-2xl p-4">
          <div className="mb-3 flex items-center gap-2">
            <History className="h-4 w-4 text-amber-400" />
            <h3 className="font-display text-sm font-bold text-amber-300">Recent Workouts</h3>
          </div>

          {sessions.length === 0 ? (
            <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-black/40 p-3 text-xs text-zinc-400">
              <CheckCircle2 className="h-4 w-4 text-zinc-500" />
              Save or complete a workout in Today to record attendance.
            </div>
          ) : (
            <div className="space-y-2">
              {[...sessions]
                .reverse()
                .slice(0, 6)
                .map((s) => {
                  const w = GYM_WORKOUTS[s.workoutId];
                  const extraCount = s.extraSlugs?.length ?? 0;
                  return (
                    <div
                      key={s.id}
                      className="rounded-xl border border-zinc-800 bg-black/45 p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-zinc-100">
                          {w.shortTitle}{' '}
                          <span className="font-mono-num text-[10px] font-normal text-zinc-400">
                            ({s.date})
                          </span>
                        </span>
                        <div className="flex items-center gap-1.5 font-mono-num text-[11px]">
                          <span className="rounded bg-zinc-900 px-1.5 py-0.5 text-zinc-300">
                            {s.doneSlugs.length}/{s.plannedSlugs.length}
                            {extraCount > 0 ? ` +${extraCount}` : ''}
                          </span>
                          {(s.totalWeightKg ?? 0) > 0 && (
                            <span className="rounded bg-amber-950/50 px-1.5 py-0.5 text-amber-300">
                              {s.totalWeightKg} kg
                            </span>
                          )}
                        </div>
                      </div>
                      {s.missedSlugs.length > 0 && (
                        <p className="mt-1 truncate text-[10px] text-red-300/85">
                          Missed:{' '}
                          {s.missedSlugs
                            .map((slug) => EXERCISE_BY_SLUG.get(slug)?.name || slug)
                            .join(', ')}
                        </p>
                      )}
                    </div>
                  );
                })}
            </div>
          )}
        </div>

        {/* Personal Records + Compact Rules Toggle */}
        <div className="glass-panel flex flex-col justify-between gap-3 rounded-2xl p-4">
          <div>
            <div className="mb-2.5 flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-400" />
              <h3 className="font-display text-sm font-bold text-amber-300">Personal Records</h3>
            </div>
            {prEntries.length === 0 ? (
              <p className="text-xs text-zinc-400">Log weights on exercises to track PRs.</p>
            ) : (
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {prEntries.slice(0, 6).map(([slug, entry]) => (
                  <div
                    key={slug}
                    className="flex items-center justify-between rounded-lg border border-zinc-800 bg-black/40 px-2.5 py-1.5 text-xs"
                  >
                    <span className="truncate text-zinc-200">
                      {EXERCISE_BY_SLUG.get(slug)?.name || slug}
                    </span>
                    <span className="font-mono-num ml-2 shrink-0 font-bold text-amber-300">
                      {entry.prWeight}kg
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-zinc-800/80 pt-2.5">
            <button
              type="button"
              onClick={() => setRulesOpen((v) => !v)}
              className="flex w-full cursor-pointer items-center justify-between text-xs font-semibold text-amber-300"
            >
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-red-400" />
                Training Rules ({TRAINING_RULES.length})
              </span>
              <span className="text-[11px] text-zinc-400">{rulesOpen ? 'Hide' : 'Show'}</span>
            </button>
            {rulesOpen && (
              <ul
                className="mt-2 list-disc space-y-1 pl-4 text-[11px] text-zinc-300"
                style={{ animation: 'slideUpItem 0.2s ease-out forwards' }}
              >
                {TRAINING_RULES.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
