import { useMemo, useState } from 'react';
import { Search, Trophy, Check } from 'lucide-react';
import { GYM_EXERCISES, type GymExercise, type GymMuscleGroup } from '../../data/gymData';
import type { ExerciseLogsMap } from '../../utils/gymStorage';
import { ExerciseDemoThumb } from './ExerciseDemoThumb';
import { MuscleIcon } from './MuscleIcons';

interface GymLibraryViewProps {
  logs: ExerciseLogsMap;
  tickedSlugs: string[];
  isDayLocked: boolean;
  onToggleExercise: (slug: string) => void;
  onQuickWeightChange: (slug: string, weight: number | null) => void;
  onOpenExercise: (ex: GymExercise) => void;
}

const MUSCLE_GROUPS: GymMuscleGroup[] = [
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Legs',
  'Core',
  'APT',
];

export function GymLibraryView({
  logs,
  tickedSlugs,
  isDayLocked,
  onToggleExercise,
  onQuickWeightChange,
  onOpenExercise,
}: GymLibraryViewProps) {
  const [search, setSearch] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<GymMuscleGroup | 'All'>('All');
  const tickedSet = useMemo(() => new Set(tickedSlugs), [tickedSlugs]);

  const grouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MUSCLE_GROUPS.filter((mg) => selectedMuscle === 'All' || mg === selectedMuscle)
      .map((mg) => ({
        muscle: mg,
        items: GYM_EXERCISES.filter(
          (ex) =>
            ex.muscleGroup === mg &&
            (!q ||
              ex.name.toLowerCase().includes(q) ||
              ex.target.toLowerCase().includes(q))
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [search, selectedMuscle]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exercise or target muscle..."
            className="w-full rounded-xl border border-zinc-700/80 bg-black/60 py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-amber-400"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedMuscle('All')}
            className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
              selectedMuscle === 'All'
                ? 'bg-gradient-to-r from-red-800 to-amber-600 text-white'
                : 'border border-zinc-800 bg-black/45 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            All
          </button>
          {MUSCLE_GROUPS.map((mg) => (
            <button
              key={mg}
              type="button"
              onClick={() => setSelectedMuscle(mg)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                selectedMuscle === mg
                  ? 'bg-gradient-to-r from-red-800 to-amber-600 text-white'
                  : 'border border-zinc-800 bg-black/45 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <MuscleIcon
                muscle={mg}
                className={`h-3.5 w-3.5 ${
                  selectedMuscle === mg ? 'text-amber-200' : 'text-amber-400'
                }`}
              />
              {mg}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {grouped.map((group) => (
          <div key={group.muscle} className="glass-panel rounded-2xl p-3.5 sm:p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MuscleIcon muscle={group.muscle} className="h-5 w-5 text-amber-400" />
                <h3 className="font-display text-base font-bold tracking-wide text-amber-300">
                  {group.muscle}
                </h3>
              </div>
              <span className="font-mono-num text-[11px] text-zinc-400">
                {group.items.length} exercises
              </span>
            </div>

            {/* Compact Card Grid with static first-frame preview, per-exercise weight & today tick */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {group.items.map((ex) => {
                const log = logs[ex.slug];
                const checked = tickedSet.has(ex.slug);
                return (
                  <div
                    key={ex.slug}
                    className={`glass-card flex flex-col justify-between rounded-2xl p-2.5 text-left ${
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
                      <ExerciseDemoThumb
                        slug={ex.slug}
                        name={ex.name}
                        muscleGroup={ex.muscleGroup}
                        staticPreview
                      />
                      <div className="mt-2 flex items-start justify-between gap-1">
                        <h4 className="line-clamp-2 text-xs font-bold text-zinc-100 sm:text-sm">
                          {ex.name}
                        </h4>
                        {log?.prWeight !== null && log?.prWeight !== undefined && (
                          <span className="flex shrink-0 items-center gap-0.5 font-mono-num text-[10px] font-semibold text-amber-300">
                            <Trophy className="h-2.5 w-2.5" />
                            {log.prWeight}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 font-mono-num text-[11px] text-amber-300">
                        {ex.setsReps}
                      </p>
                      <p className="text-[10px] text-zinc-400">{ex.target}</p>
                    </div>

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
                            onQuickWeightChange(
                              ex.slug,
                              num !== null && !Number.isNaN(num) ? num : null
                            );
                          }}
                          placeholder="kg"
                          aria-label={`${ex.name} weight in kg`}
                          className="w-12 rounded-lg border border-zinc-700/80 bg-black/70 px-1.5 py-1 text-center font-mono-num text-[11px] text-amber-200 placeholder-zinc-500 outline-none focus:border-amber-400 disabled:opacity-60"
                        />
                        <span className="text-[10px] text-zinc-500">kg</span>
                      </div>

                      <button
                        type="button"
                        disabled={isDayLocked}
                        onClick={() => onToggleExercise(ex.slug)}
                        aria-label={`Mark ${ex.name} done today`}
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
          </div>
        ))}
      </div>
    </div>
  );
}
