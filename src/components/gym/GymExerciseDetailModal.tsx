import { useEffect, useState, type FormEvent } from 'react';
import { X, Check, AlertTriangle, Trophy, Save } from 'lucide-react';
import type { GymExercise } from '../../data/gymData';
import type { ExerciseLogEntry } from '../../utils/gymStorage';
import { ExerciseDemoThumb } from './ExerciseDemoThumb';

interface GymExerciseDetailModalProps {
  exercise: GymExercise | null;
  log?: ExerciseLogEntry;
  isTicked?: boolean;
  canTick?: boolean;
  onToggleTick?: (slug: string) => void;
  onSaveLog: (slug: string, weight: number | null, reps: string) => void;
  onClose: () => void;
}

export function GymExerciseDetailModal({
  exercise,
  log,
  isTicked = false,
  canTick = false,
  onToggleTick,
  onSaveLog,
  onClose,
}: GymExerciseDetailModalProps) {
  const [weightInput, setWeightInput] = useState('');
  const [repsInput, setRepsInput] = useState('');
  const [savedToast, setSavedToast] = useState(false);

  // Sync inputs whenever a different exercise is opened
  useEffect(() => {
    setWeightInput(
      log?.lastWeight !== null && log?.lastWeight !== undefined ? String(log.lastWeight) : ''
    );
    setRepsInput(log?.lastReps || '');
    setSavedToast(false);
  }, [exercise?.slug, log?.lastWeight, log?.lastReps]);

  if (!exercise) return null;

  const cueParts = exercise.cue.split(',').map((s) => s.trim()).filter(Boolean);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const parsedWeight = weightInput.trim() === '' ? null : Number(weightInput);
    onSaveLog(
      exercise.slug,
      parsedWeight !== null && !Number.isNaN(parsedWeight) ? parsedWeight : null,
      repsInput.trim()
    );
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1400);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-3"
      onClick={onClose}
    >
      <div
        className="glass-panel max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-amber-500/35 p-4 shadow-2xl sm:p-5"
        style={{ animation: 'slideUpItem 0.22s ease-out forwards' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <span className="rounded-md border border-red-700/50 bg-red-950/50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-300">
              {exercise.muscleGroup} • {exercise.target}
            </span>
            <h3 className="mt-1.5 font-display text-lg font-bold text-amber-300">
              {exercise.name}
            </h3>
            <p className="font-mono-num text-xs text-zinc-400">{exercise.setsReps}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close exercise details"
            className="cursor-pointer rounded-xl border border-zinc-700 bg-black/50 p-2 text-zinc-300 hover:border-amber-400 hover:text-amber-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ExerciseDemoThumb
          slug={exercise.slug}
          name={exercise.name}
          muscleGroup={exercise.muscleGroup}
          large
        />

        {/* PR & Last Log Banner */}
        {log && (log.prWeight !== null || log.lastReps) && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-amber-500/25 bg-amber-950/15 px-3 py-2 text-xs">
            {log.prWeight !== null && (
              <span className="flex items-center gap-1.5 font-semibold text-amber-300">
                <Trophy className="h-3.5 w-3.5" />
                PR: {log.prWeight} kg
              </span>
            )}
            {log.lastWeight !== null && (
              <span className="text-zinc-300">
                Last: {log.lastWeight} kg {log.lastReps ? `× ${log.lastReps}` : ''}
              </span>
            )}
          </div>
        )}

        {/* Form Cues & Common Mistake */}
        <div className="mt-3 space-y-2.5 text-xs">
          <div className="rounded-xl border border-zinc-800 bg-black/45 p-3">
            <p className="mb-1.5 font-semibold uppercase tracking-wider text-amber-300">
              Form Cues
            </p>
            <ul className="list-disc space-y-1 pl-4 text-zinc-200">
              {cueParts.map((part) => (
                <li key={part}>{part}</li>
              ))}
            </ul>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-red-800/50 bg-red-950/25 p-3 text-red-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <div>
              <span className="font-semibold">Common Mistake: </span>
              <span>{exercise.mistake}</span>
            </div>
          </div>
        </div>

        {/* Weight + Reps Logger */}
        <form onSubmit={handleSave} className="mt-3 rounded-xl border border-zinc-800 bg-black/45 p-3">
          <p className="mb-2 text-xs font-semibold text-zinc-300">
            Log {exercise.name} (Weight &amp; Reps)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              step="0.5"
              min="0"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              placeholder="Weight (kg)"
              className="rounded-lg border border-zinc-700 bg-black/70 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-amber-400"
            />
            <input
              type="text"
              value={repsInput}
              onChange={(e) => setRepsInput(e.target.value)}
              placeholder="Reps (e.g. 10, 10, 9)"
              className="rounded-lg border border-zinc-700 bg-black/70 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-amber-400"
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <button
              type="submit"
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
            >
              <Save className="h-3.5 w-3.5" />
              {savedToast ? 'Saved!' : 'Save Weight'}
            </button>

            {canTick && onToggleTick && (
              <button
                type="button"
                onClick={() => onToggleTick(exercise.slug)}
                className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  isTicked
                    ? 'border border-emerald-500/50 bg-emerald-950/50 text-emerald-200'
                    : 'bg-gradient-to-r from-red-800 to-amber-600 text-white'
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                {isTicked ? 'Done Today' : 'Mark Done'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
