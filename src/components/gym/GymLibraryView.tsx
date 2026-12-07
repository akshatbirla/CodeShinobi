import { useMemo, useState } from 'react';
import { Search, Trophy } from 'lucide-react';
import { GYM_EXERCISES, type GymExercise, type GymMuscleGroup } from '../../data/gymData';
import type { ExerciseLogsMap } from '../../utils/gymStorage';
import { ExerciseDemoThumb } from './ExerciseDemoThumb';
import { MuscleIcon } from './MuscleIcons';

interface GymLibraryViewProps {
  logs: ExerciseLogsMap;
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

export function GymLibraryView({ logs, onOpenExercise }: GymLibraryViewProps) {
  const [search, setSearch] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<GymMuscleGroup | 'All'>('All');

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

            {/* Compact Card Grid like Today section */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {group.items.map((ex) => {
                const log = logs[ex.slug];
                return (
                  <button
                    key={ex.slug}
                    type="button"
                    onClick={() => onOpenExercise(ex)}
                    className="glass-card flex cursor-pointer flex-col justify-between rounded-2xl p-2.5 text-left"
                  >
                    <div>
                      <ExerciseDemoThumb
                        slug={ex.slug}
                        name={ex.name}
                        muscleGroup={ex.muscleGroup}
                        staticPreview
                      />
                      <h4 className="mt-2 line-clamp-2 text-xs font-bold text-zinc-100 sm:text-sm">
                        {ex.name}
                      </h4>
                      <p className="mt-0.5 font-mono-num text-[11px] text-amber-300">
                        {ex.setsReps}
                      </p>
                      <p className="text-[10px] text-zinc-400">{ex.target}</p>
                    </div>

                    <div className="mt-2 flex items-center justify-between border-t border-zinc-800/80 pt-1.5 text-[10px]">
                      <span className="text-zinc-500">Tap for cues</span>
                      {log?.prWeight !== null && log?.prWeight !== undefined && (
                        <span className="flex items-center gap-1 font-mono-num font-semibold text-amber-300">
                          <Trophy className="h-3 w-3" />
                          {log.prWeight}kg
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
