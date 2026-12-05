import { MAX_LEVEL, MAX_TOTAL_XP } from '../../utils/xp';
import { ShinyText } from '../reactbits/ShinyText';
import { LevelUpBeam } from './LevelUpBeam';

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
  const poseClass =
    characterPose === 'celebrate'
      ? 'animate-char-celebrate'
      : characterPose === 'nod'
        ? 'animate-char-nod'
        : '';

  return (
    <section className="glass-panel relative flex h-full min-h-0 flex-col items-center justify-between overflow-hidden rounded-2xl p-4 sm:p-5">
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
      <div className="relative z-10 flex w-full items-center justify-between text-xs uppercase tracking-widest text-zinc-300">
        <span className="flex items-center gap-2 font-semibold text-amber-300 drop-shadow">
          <img
            src="/images/icon-avatar.webp"
            alt=""
            className="h-6 w-6 rounded-md object-cover shadow-[0_0_8px_rgba(245,197,66,0.35)]"
          />
          Akshat&apos;s Avatar
        </span>
        <span className="rounded-full border border-amber-500/40 bg-black/60 px-2.5 py-0.5 font-mono-num text-[11px] text-amber-200 backdrop-blur-sm">
          <ShinyText>
            Lv. {level} / {MAX_LEVEL}
          </ShinyText>
        </span>
      </div>

      {/* Floating +XP indicator on gain */}
      {lastXpGain && (
        <div
          key={lastXpGain.id}
          className="animate-float-up font-mono-num pointer-events-none absolute right-6 top-14 z-20 rounded-full border border-amber-400/50 bg-black/75 px-3 py-1 text-xs font-bold text-amber-300 shadow-[0_0_16px_rgba(245,197,66,0.6)]"
        >
          +{lastXpGain.amount} XP
        </div>
      )}

      {/* Large Anime Character */}
      <div className="relative z-10 flex min-h-0 w-full flex-1 items-end justify-center pt-2">
        <div className={`animate-char-float relative h-full max-h-[540px] ${poseClass}`}>
          <div className="animate-char-breathe h-full">
            <div className="animate-char-wind relative h-full">
              <img
                src="/images/character.png"
                alt="Akshat anime character"
                className="h-full w-auto select-none object-contain drop-shadow-[0_14px_32px_rgba(0,0,0,0.9)]"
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
      <div className="relative z-10 mt-1 flex w-full items-center justify-between border-t border-white/10 pt-2 text-[11px] text-zinc-400">
        <span>Max Achievable: Lv. {MAX_LEVEL}</span>
        <span className="font-mono-num text-amber-300/90">
          {MAX_TOTAL_XP.toLocaleString()} Total XP
        </span>
      </div>
    </section>
  );
}
