import { useState } from 'react';
import { Dumbbell } from 'lucide-react';
import type { GymMuscleGroup } from '../../data/gymData';

interface ExerciseDemoThumbProps {
  slug: string;
  name: string;
  muscleGroup: GymMuscleGroup;
  large?: boolean;
  staticPreview?: boolean;
}

export function ExerciseDemoThumb({
  slug,
  name,
  muscleGroup,
  large = false,
  staticPreview = false,
}: ExerciseDemoThumbProps) {
  const [videoFailed, setVideoFailed] = useState(false);

  if (!videoFailed) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-zinc-800 bg-black/70">
        <video
          src={staticPreview ? `/demos/${slug}.mp4#t=0.01` : `/demos/${slug}.mp4`}
          aria-label={name}
          autoPlay={!staticPreview}
          loop={!staticPreview}
          muted
          playsInline
          preload="metadata"
          onError={() => setVideoFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className="relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-red-900/40 bg-gradient-to-br from-red-950/35 via-black/70 to-amber-950/20">
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-500/30 bg-black/60 text-amber-300 shadow-[0_0_14px_rgba(220,38,38,0.25)]">
        <Dumbbell className={large ? 'h-6 w-6' : 'h-4 w-4'} />
      </div>
      <span className="mt-1.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
        {muscleGroup}
      </span>
    </div>
  );
}
