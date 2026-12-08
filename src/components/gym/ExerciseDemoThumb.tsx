import { useEffect, useState } from 'react';
import { Dumbbell, Play } from 'lucide-react';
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
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );
  const [mediaFailed, setMediaFailed] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Reset error state when slug changes
  useEffect(() => {
    setMediaFailed(false);
  }, [slug]);

  const showStaticFreezeFrame = !large && (staticPreview || isMobile);

  if (mediaFailed) {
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

  if (showStaticFreezeFrame) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-zinc-800 bg-black/70">
        <img
          src={`/demos/thumbs/${slug}.webp`}
          alt={name}
          loading="lazy"
          onError={() => setMediaFailed(true)}
          className="h-full w-full object-cover"
        />
        {isMobile && (
          <span
            aria-hidden="true"
            className="absolute bottom-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-amber-400/50 bg-black/70 text-amber-300"
          >
            <Play className="ml-0.5 h-2.5 w-2.5" fill="currentColor" />
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-zinc-800 bg-black/70">
      <video
        src={`/demos/${slug}.mp4`}
        poster={`/demos/thumbs/${slug}.webp`}
        aria-label={name}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        onError={() => setMediaFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
