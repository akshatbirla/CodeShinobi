import { useEffect, useRef, useState } from 'react';
import { MAX_LEVEL, MAX_TOTAL_XP } from '../../utils/xp';
import { ShinyText } from '../reactbits/ShinyText';
import { LevelUpBeam } from './LevelUpBeam';

const MAX_AVATAR_LEVEL = 145;

function getAvatarSrc(level: number): string {
  const clamped = Math.max(1, Math.min(MAX_AVATAR_LEVEL, level));
  return `/images/avatars/level-${String(clamped).padStart(3, '0')}.webp`;
}

interface CharacterStageProps {
  level: number;
  lastXpGain: { id: number; amount: number } | null;
  characterPose: 'idle' | 'nod' | 'celebrate';
  levelUpLevel?: number | null;
  reduceMotion?: boolean;
}

export function CharacterStage({
  level,
  lastXpGain,
  characterPose,
  levelUpLevel = null,
  reduceMotion = false,
}: CharacterStageProps) {
  const [displayedLevel, setDisplayedLevel] = useState(level);
  const prevLevelRef = useRef(level);

  // Sync displayedLevel: on level-up, hold the previous avatar until the white flash peaks (~970ms)
  useEffect(() => {
    const prev = prevLevelRef.current;
    prevLevelRef.current = level;

    if (level > prev && !reduceMotion) {
      const timer = window.setTimeout(() => {
        setDisplayedLevel(level);
      }, 950);
      return () => window.clearTimeout(timer);
    }

    setDisplayedLevel(level);
  }, [level, reduceMotion]);

  // Preload next level avatar so the swap at flash peak is instant
  useEffect(() => {
    if (level < MAX_AVATAR_LEVEL) {
      const img = new Image();
      img.src = getAvatarSrc(level + 1);
    }
  }, [level]);

  const avatarSrc = getAvatarSrc(displayedLevel);

  const poseClass =
    characterPose === 'celebrate'
      ? 'animate-char-celebrate'
      : characterPose === 'nod'
        ? 'animate-char-nod'
        : '';

  return (
    <section className="glass-panel relative mx-auto flex h-full min-h-0 w-fit max-w-full flex-col items-center justify-between overflow-hidden rounded-2xl p-2.5 sm:p-3">
      {/* Generated Dark Anime Background inside Avatar Panel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-55"
        style={{ backgroundImage: "url('/images/avatar-bg.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(127, 29, 29, 0.15) 0%, rgba(7, 7, 9, 0.72) 85%)',
        }}
      />

      {/* Top badge */}
      <div className="relative z-10 flex w-full items-center justify-between gap-3 px-1 pb-1.5 text-[11px] uppercase tracking-widest text-zinc-300">
        <span className="flex items-center gap-1.5 font-semibold text-amber-300 drop-shadow">
          <img
            src="/images/icon-avatar.webp"
            alt=""
            className="h-5 w-5 rounded-md object-cover shadow-[0_0_8px_rgba(245,197,66,0.35)]"
          />
          Akshat&apos;s Avatar
        </span>
        <span className="rounded-full border border-amber-500/40 bg-black/60 px-2 py-0.5 font-mono-num text-[11px] text-amber-200 backdrop-blur-sm">
          <ShinyText>
            Lv. {displayedLevel} / {MAX_LEVEL}
          </ShinyText>
        </span>
      </div>

      {/* Floating +XP indicator on gain */}
      {lastXpGain && (
        <div
          key={lastXpGain.id}
          className="animate-float-up font-mono-num pointer-events-none absolute right-4 top-12 z-20 rounded-full border border-amber-400/50 bg-black/75 px-3 py-1 text-xs font-bold text-amber-300 shadow-[0_0_16px_rgba(245,197,66,0.6)]"
        >
          +{lastXpGain.amount} XP
        </div>
      )}

      {/* Avatar framed cleanly at natural aspect ratio with zero cropping */}
      <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl border border-amber-500/20 bg-black/25 p-1.5">
        <div className={`animate-char-float relative flex h-full max-h-full items-center justify-center ${poseClass}`}>
          <div className="animate-char-breathe flex h-full items-center justify-center">
            <div className="animate-char-wind relative flex h-full items-center justify-center">
              <img
                src={avatarSrc}
                onError={(e) => {
                  e.currentTarget.src = '/images/character.png';
                }}
                alt={`Akshat Level ${displayedLevel} Avatar`}
                className="h-full w-auto max-w-[300px] select-none rounded-lg object-contain drop-shadow-[0_12px_28px_rgba(0,0,0,0.9)] sm:max-w-[330px]"
                draggable={false}
              />
              {/* Subtle periodic blink shadow over eyes */}
              <div
                aria-hidden="true"
                className="animate-char-blink pointer-events-none absolute left-1/2 top-[13%] h-2.5 w-10 -translate-x-1/2 rounded-full bg-[#3a231c]/70 blur-[1px]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* White-beam level-up wash over the avatar panel (no pedestal/ring) */}
      <LevelUpBeam levelUpLevel={levelUpLevel} reduceMotion={reduceMotion} />

      {/* Subtle bottom rank caption */}
      <div className="relative z-10 mt-1.5 flex w-full items-center justify-between gap-3 border-t border-white/10 px-1 pt-1.5 text-[11px] text-zinc-400">
        <span>Max Achievable: Lv. {MAX_LEVEL}</span>
        <span className="font-mono-num text-amber-300/90">
          {MAX_TOTAL_XP.toLocaleString()} Total XP
        </span>
      </div>
    </section>
  );
}
