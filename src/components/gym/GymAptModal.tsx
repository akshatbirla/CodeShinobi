import { X, Check, Sparkles, AlertCircle } from 'lucide-react';
import { APT_SLUGS, EXERCISE_BY_SLUG } from '../../data/gymData';
import { ExerciseDemoThumb } from './ExerciseDemoThumb';
import { MuscleIcon } from './MuscleIcons';

interface GymAptModalProps {
  open: boolean;
  onClose: () => void;
  tickedAptSlugs: string[];
  onToggleAptSlug: (slug: string) => void;
  onCompleteApt: () => void;
  completedToday: boolean;
}

export function GymAptModal({
  open,
  onClose,
  tickedAptSlugs,
  onToggleAptSlug,
  onCompleteApt,
  completedToday,
}: GymAptModalProps) {
  if (!open) return null;

  const tickedSet = new Set(tickedAptSlugs);
  const allTicked = APT_SLUGS.every((s) => tickedSet.has(s));

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-3 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-amber-500/35 shadow-2xl"
        style={{ animation: 'slideUpItem 0.22s ease-out forwards' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/35 bg-black/60">
              <MuscleIcon muscle="APT" className="h-5 w-5 text-amber-400" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-amber-300">
                Daily APT Routine (8–10 min)
              </h2>
              <p className="text-[11px] text-zinc-400">
                Anterior Pelvic Tilt posture &amp; core stability • +10 Gym XP
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close APT routine"
            className="cursor-pointer rounded-xl border border-zinc-700 bg-black/50 p-2 text-zinc-300 hover:border-amber-400 hover:text-amber-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {APT_SLUGS.map((slug, idx) => {
            const ex = EXERCISE_BY_SLUG.get(slug);
            if (!ex) return null;
            const checked = tickedSet.has(slug);
            return (
              <div
                key={slug}
                className={`rounded-xl border p-3 transition ${
                  checked
                    ? 'border-amber-500/40 bg-amber-950/15'
                    : 'border-zinc-800 bg-black/45'
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => onToggleAptSlug(slug)}
                      aria-label={`Toggle ${ex.name}`}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border ${
                        checked
                          ? 'border-amber-400 bg-gradient-to-br from-red-700 to-amber-500 text-white'
                          : 'border-zinc-600 bg-black/70'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="mb-2">
                        <ExerciseDemoThumb
                          slug={ex.slug}
                          name={ex.name}
                          muscleGroup={ex.muscleGroup}
                        />
                      </div>
                      <div className="text-xs font-bold text-zinc-100">
                        {idx + 1}. {ex.name}
                      </div>
                      <div className="font-mono-num text-[11px] text-amber-300">
                        {ex.setsReps} • {ex.target}
                      </div>
                      <p className="mt-1 text-[11px] text-zinc-300">{ex.cue}</p>
                      <p className="mt-0.5 text-[11px] text-red-300/90">
                        Avoid: {ex.mistake}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <div className="flex items-start gap-2 rounded-xl border border-zinc-800 bg-black/40 p-3 text-[11px] text-zinc-400">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              If there is persistent back pain or real discomfort, see a physiotherapist rather
              than assuming APT is the cause.
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-zinc-800 px-4 py-3">
          <span className="text-xs text-zinc-400">
            {tickedAptSlugs.length}/{APT_SLUGS.length} done
          </span>
          <button
            type="button"
            disabled={completedToday}
            onClick={onCompleteApt}
            className={`flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              completedToday
                ? 'border border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                : allTicked
                  ? 'bg-gradient-to-r from-red-800 to-amber-600 text-white shadow-lg hover:brightness-110'
                  : 'border border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {completedToday ? 'APT Done Today (+10 XP)' : 'Complete APT (+10 Gym XP)'}
          </button>
        </div>
      </div>
    </div>
  );
}
