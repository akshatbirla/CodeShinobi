import { useEffect, useRef, useState } from 'react';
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
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // On mobile: never auto-play thumbnail videos; only load & play when tapped into large detail modal.
  const isStatic = !large && (staticPreview || isMobile);
  const [inView, setInView] = useState(!isStatic);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    if (!isStatic) {
      setInView(true);
      return;
    }
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting);
        }
      },
      { rootMargin: '250px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isStatic]);

  // On mobile cards (!large), show a lightweight static first-frame / play badge without heavy decoding
  if (isMobile && !large) {
    return (
      <div
        ref={containerRef}
        className="relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-zinc-800 bg-gradient-to-br from-red-950/30 via-black/75 to-amber-950/20"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-500/40 bg-black/70 text-amber-300">
          <Play className="ml-0.5 h-4 w-4" fill="currentColor" />
        </div>
        <span className="mt-1 text-[9px] font-semibold uppercase tracking-widest text-zinc-400">
          Tap for Video
        </span>
      </div>
    );
  }

  if (!videoFailed) {
    return (
      <div
        ref={containerRef}
        className="relative aspect-video w-full overflow-hidden rounded-xl border border-zinc-800 bg-black/70"
      >
        {inView ? (
          <video
            src={isStatic ? `/demos/${slug}.mp4#t=0.01` : `/demos/${slug}.mp4`}
            aria-label={name}
            autoPlay={!isStatic}
            loop={!isStatic}
            muted
            playsInline
            preload="metadata"
            onError={() => setVideoFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-black/60 text-zinc-500">
            <Dumbbell className="h-4 w-4 text-amber-500/40" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-red-900/40 bg-gradient-to-br from-red-950/35 via-black/70 to-amber-950/20"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-500/30 bg-black/60 text-amber-300 shadow-[0_0_14px_rgba(220,38,38,0.25)]">
        <Dumbbell className={large ? 'h-6 w-6' : 'h-4 w-4'} />
      </div>
      <span className="mt-1.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
        {muscleGroup}
      </span>
    </div>
  );
}
