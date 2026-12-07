import { useState } from 'react';
import { Maximize2, X, ChevronRight } from 'lucide-react';
import {
  ANATOMY_CARDS,
  GYM_EXERCISES,
  type AnatomyCardInfo,
  type GymExercise,
} from '../../data/gymData';
import { ExerciseDemoThumb } from './ExerciseDemoThumb';
import { MuscleIcon } from './MuscleIcons';

interface GymAnatomyViewProps {
  onOpenExercise: (ex: GymExercise) => void;
}

const DIFF_STYLE = {
  Easy: 'border-emerald-500/45 bg-emerald-950/40 text-emerald-300',
  Medium: 'border-amber-500/45 bg-amber-950/40 text-amber-300',
  Tough: 'border-red-500/45 bg-red-950/40 text-red-300',
} as const;

export function GymAnatomyView({ onOpenExercise }: GymAnatomyViewProps) {
  const [chartFailed, setChartFailed] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [popupCard, setPopupCard] = useState<AnatomyCardInfo | null>(null);

  const popupExercises = popupCard
    ? GYM_EXERCISES.filter((e) => e.muscleGroup === popupCard.muscle)
    : [];

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[0.95fr_1.05fr]">
      {/* Left: Compact Anatomy Chart (reduced horizontal frame) */}
      <div className="glass-panel rounded-2xl p-3">
        {!chartFailed ? (
          <button
            type="button"
            onClick={() => setZoomed(true)}
            className="group relative w-full cursor-pointer overflow-hidden rounded-xl border border-zinc-800 bg-black/60"
          >
            <img
              src="/muscle-anatomy.webp"
              alt="Muscle Anatomy Chart"
              onError={() => setChartFailed(true)}
              className="max-h-[420px] w-full object-contain transition group-hover:scale-[1.01]"
            />
            <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-lg bg-black/75 px-2 py-1 text-[10px] text-amber-300">
              <Maximize2 className="h-3 w-3" /> Tap to enlarge
            </span>
          </button>
        ) : (
          <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-zinc-800 bg-black/50 p-4 text-center">
            <p className="font-display text-sm font-bold text-amber-300">Muscle Anatomy Map</p>
            <p className="mt-1 text-xs text-zinc-400">
              Tap any muscle card on the right to see target parts &amp; exercises.
            </p>
          </div>
        )}
      </div>

      {/* Right: Muscles to Train (6 cards, opens popup on tap — no dropdowns) */}
      <div className="glass-panel rounded-2xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-base font-bold tracking-wide text-amber-300">
            Muscles to Train
          </h3>
          <span className="text-[11px] text-zinc-400">Tap a muscle for exercises</span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
          {ANATOMY_CARDS.map((card) => {
            const count = GYM_EXERCISES.filter((e) => e.muscleGroup === card.muscle).length;
            return (
              <button
                key={card.muscle}
                type="button"
                onClick={() => setPopupCard(card)}
                className="glass-card flex cursor-pointer flex-col justify-between rounded-2xl p-3.5 text-left"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/35 bg-black/60">
                    <MuscleIcon muscle={card.muscle} className="h-5 w-5 text-amber-400" />
                  </div>
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                      DIFF_STYLE[card.difficulty]
                    }`}
                  >
                    {card.difficulty}
                  </span>
                </div>

                <div className="mt-3 flex items-end justify-between">
                  <div>
                    <h4 className="font-display text-sm font-bold text-zinc-100 sm:text-base">
                      {card.muscle}
                    </h4>
                    <p className="font-mono-num text-[11px] text-zinc-400">{count} exercises</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-amber-300" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Muscle Detail Pop-up (appears when pressing Chest, Biceps, etc.) */}
      {popupCard && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-3 backdrop-blur-md"
          onClick={() => setPopupCard(null)}
        >
          <div
            className="glass-panel flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-amber-500/35 shadow-2xl"
            style={{ animation: 'slideUpItem 0.22s ease-out forwards' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/35 bg-black/60">
                  <MuscleIcon muscle={popupCard.muscle} className="h-5 w-5 text-amber-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-amber-300">
                      {popupCard.muscle}
                    </h2>
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                        DIFF_STYLE[popupCard.difficulty]
                      }`}
                    >
                      {popupCard.difficulty}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400">{popupCard.emphasisNote}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPopupCard(null)}
                aria-label="Close muscle popup"
                className="cursor-pointer rounded-xl border border-zinc-700 bg-black/50 p-2 text-zinc-300 hover:border-amber-400 hover:text-amber-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
              {/* Target Muscle Parts */}
              <div className="flex flex-wrap gap-1.5">
                {popupCard.parts.map((part) => (
                  <span
                    key={part}
                    className="rounded-lg border border-amber-500/30 bg-amber-950/20 px-2.5 py-1 text-xs font-medium text-amber-200"
                  >
                    {part}
                  </span>
                ))}
              </div>

              {/* Exercises Grid */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {popupExercises.map((ex) => (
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
                      />
                      <h4 className="mt-2 line-clamp-2 text-xs font-bold text-zinc-100">
                        {ex.name}
                      </h4>
                      <p className="mt-0.5 font-mono-num text-[11px] text-amber-300">
                        {ex.setsReps}
                      </p>
                      <p className="text-[10px] text-zinc-400">{ex.target}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox for Enlarged Anatomy Chart */}
      {zoomed && !chartFailed && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setZoomed(false)}
        >
          <button
            type="button"
            onClick={() => setZoomed(false)}
            aria-label="Close enlarged chart"
            className="absolute right-4 top-4 cursor-pointer rounded-xl border border-zinc-700 bg-black/70 p-2 text-zinc-200"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src="/muscle-anatomy.webp"
            alt="Muscle Anatomy Chart Enlarged"
            className="max-h-[90dvh] max-w-full rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
}
