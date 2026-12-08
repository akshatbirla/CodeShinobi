import { Calendar, Check, CheckCircle2, BedDouble, Sparkles, Info } from 'lucide-react';
import {
  EXERCISE_BY_SLUG,
  GYM_WORKOUTS,
  ROTATION_ORDER,
  type GymExercise,
  type WorkoutId,
} from '../../data/gymData';
import type { ExerciseLogsMap } from '../../utils/gymStorage';
import { ExerciseDemoThumb } from './ExerciseDemoThumb';

interface GymTodayViewProps {
  currentWorkoutId: WorkoutId;
  tickedSlugs: string[];
  logs: ExerciseLogsMap;
  restedToday: boolean;
  isDayLocked: boolean;
  onToggleExercise: (slug: string) => void;
  onQuickWeightChange: (slug: string, weight: number | null) => void;
  onOpenExercise: (ex: GymExercise) => void;
  onCompleteWorkout: () => void;
  onMarkRestDay: () => void;
  onOpenApt: () => void;
  onSelectWorkout: (id: WorkoutId) => void;
}

function formatShortDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function GymTodayView({
  currentWorkoutId,
  tickedSlugs,
  logs,
  restedToday,
  isDayLocked,
  onToggleExercise,
  onQuickWeightChange,
  onOpenExercise,
  onCompleteWorkout,
  onMarkRestDay,
  onOpenApt,
  onSelectWorkout,
}: GymTodayViewProps) {
  const workout = GYM_WORKOUTS[currentWorkoutId];
  const tickedSet = new Set(tickedSlugs);
  const coreEx = workout.coreFinisherSlug
    ? EXERCISE_BY_SLUG.get(workout.coreFinisherSlug)
    : undefined;

  const plannedSet = new Set(
    coreEx ? [...workout.exerciseSlugs, coreEx.slug] : workout.exerciseSlugs
  );
  const totalPlanned = plannedSet.size;
  const doneCount = Array.from(plannedSet).filter((s) => tickedSet.has(s)).length;
  const extraCount = tickedSlugs.filter((s) => !plannedSet.has(s)).length;

  return (
    <div className="space-y-4">
      {/* Top Today Header + Rotation + Actions */}
      <div className="glass-panel rounded-2xl border border-amber-500/20 p-3.5 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
              <span className="flex items-center gap-1 text-amber-300">
                <Calendar className="h-3.5 w-3.5" />
                Today: {formatShortDate(0)}
              </span>
              <span>•</span>
              <span>Tomorrow: {formatShortDate(1)}</span>
            </div>
            <h2 className="mt-1 font-display text-lg font-bold text-zinc-100 sm:text-xl">
              {workout.shortTitle} — <span className="text-amber-300">{workout.title}</span>
            </h2>
            <p className="text-xs text-zinc-400">{workout.focus}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenApt}
              className="cursor-pointer rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25 active:scale-[0.97]"
            >
              APT Routine
            </button>

            <button
              type="button"
              onClick={onMarkRestDay}
              disabled={restedToday || isDayLocked}
              className={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 ${
                restedToday
                  ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                  : 'border-zinc-700 bg-black/50 text-zinc-300 hover:border-amber-400/50'
              }`}
            >
              <BedDouble className="h-3.5 w-3.5" />
              {restedToday ? 'Rest Day Logged' : 'Rest Day'}
            </button>

            <button
              type="button"
              onClick={onCompleteWorkout}
              disabled={isDayLocked}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-red-800 via-red-700 to-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg transition hover:brightness-110 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isDayLocked ? 'Saved for Today' : 'Complete Workout'}
            </button>
          </div>
        </div>

        {/* Rolling Rotation Strip (clickable to jump to any day) */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/80 pt-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {ROTATION_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                disabled={isDayLocked}
                onClick={() => onSelectWorkout(id)}
                title={`Switch Today to ${GYM_WORKOUTS[id].shortTitle}`}
                className={`cursor-pointer rounded-lg px-2.5 py-1 font-mono-num text-[11px] font-bold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 ${
                  id === currentWorkoutId
                    ? 'bg-gradient-to-r from-red-700 to-amber-500 text-white shadow'
                    : 'border border-zinc-800 bg-black/40 text-zinc-400 hover:border-amber-500/50 hover:text-amber-200'
                }`}
              >
                {id}
              </button>
            ))}
          </div>
          <span className="font-mono-num text-xs text-amber-300">
            {doneCount}/{totalPlanned} done
            {extraCount > 0 ? ` (+${extraCount} extra)` : ''}
          </span>
        </div>
      </div>

      {/* Exercise Cards Grid (2 per row on phone, 3-4 on desktop) */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
        {workout.exerciseSlugs.map((slug) => {
          const ex = EXERCISE_BY_SLUG.get(slug);
          if (!ex) return null;
          const checked = tickedSet.has(slug);
          const log = logs[slug];

          return (
            <div
              key={slug}
              className={`glass-card flex flex-col justify-between rounded-2xl p-2.5 ${
                checked ? 'border-amber-500/50 bg-amber-950/15' : ''
              }`}
            >
              <div
                onClick={() => onOpenExercise(ex)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onOpenExercise(ex);
                }}
              >
                <ExerciseDemoThumb slug={ex.slug} name={ex.name} muscleGroup={ex.muscleGroup} />
                <h3 className="mt-2 line-clamp-2 text-xs font-bold text-zinc-100 sm:text-sm">
                  {ex.name}
                </h3>
                <p className="mt-0.5 font-mono-num text-[11px] text-amber-300">{ex.setsReps}</p>
                <p className="text-[10px] text-zinc-400">{ex.target}</p>
              </div>

              {/* Per-exercise weight input + tick box */}
              <div className="mt-2 flex items-center justify-between gap-1.5 border-t border-zinc-800/80 pt-2">
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    disabled={isDayLocked}
                    value={log?.lastWeight ?? ''}
                    onChange={(e) => {
                      const val = e.target.value.trim();
                      const num = val === '' ? null : Number(val);
                      onQuickWeightChange(slug, num !== null && !Number.isNaN(num) ? num : null);
                    }}
                    placeholder="kg"
                    aria-label={`${ex.name} weight in kg`}
                    className="w-14 rounded-lg border border-zinc-700/80 bg-black/70 px-1.5 py-1 text-center font-mono-num text-[11px] text-amber-200 placeholder-zinc-500 outline-none focus:border-amber-400 disabled:opacity-60"
                  />
                  <span className="text-[10px] text-zinc-500">kg</span>
                </div>

                <button
                  type="button"
                  disabled={isDayLocked}
                  onClick={() => onToggleExercise(slug)}
                  aria-label={`Mark ${ex.name} complete`}
                  className={`flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-lg border disabled:cursor-not-allowed disabled:opacity-60 ${
                    checked
                      ? 'border-amber-400 bg-gradient-to-br from-red-700 to-amber-500 text-white'
                      : 'border-zinc-600 bg-black/60 hover:border-amber-400'
                  }`}
                >
                  {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Core Finisher Single Coloured Line */}
      {coreEx && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs ${
            tickedSet.has(coreEx.slug)
              ? 'border-amber-400/60 bg-gradient-to-r from-red-950/60 to-amber-950/40'
              : 'border-red-700/50 bg-gradient-to-r from-red-950/45 via-black/60 to-amber-950/30'
          }`}
        >
          <div
            onClick={() => onOpenExercise(coreEx)}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2"
          >
            <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
            <span className="font-bold text-amber-300">Core Finisher:</span>
            <span className="truncate font-semibold text-zinc-100">{coreEx.name}</span>
            <span className="font-mono-num shrink-0 text-amber-200">{coreEx.setsReps}</span>
          </div>
          <button
            type="button"
            disabled={isDayLocked}
            onClick={() => onToggleExercise(coreEx.slug)}
            aria-label={`Mark ${coreEx.name} complete`}
            className={`flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-lg border disabled:cursor-not-allowed disabled:opacity-60 ${
              tickedSet.has(coreEx.slug)
                ? 'border-amber-400 bg-gradient-to-br from-red-700 to-amber-500 text-white'
                : 'border-zinc-600 bg-black/60 hover:border-amber-400'
            }`}
          >
            {tickedSet.has(coreEx.slug) && <Check className="h-3.5 w-3.5 stroke-[3]" />}
          </button>
        </div>
      )}

      {/* Workout Note + Golden Rule */}
      <div className="space-y-2 text-[11px]">
        {workout.note && (
          <div className="flex items-start gap-2 rounded-xl border border-zinc-800 bg-black/45 p-2.5 text-zinc-300">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>{workout.note}</span>
          </div>
        )}
        <div className="rounded-xl border border-amber-500/25 bg-amber-950/15 px-3 py-2 text-amber-200/90">
          <strong>Golden Rule:</strong> Never double the volume to compensate for a missed
          session. Resume your rotation where you left off.
        </div>
      </div>
    </div>
  );
}
