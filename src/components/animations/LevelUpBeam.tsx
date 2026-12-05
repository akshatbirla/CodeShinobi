import { useMemo } from 'react';

interface LevelUpBeamProps {
  levelUpLevel: number | null;
  reduceMotion?: boolean;
}

/**
 * White-beam level-up wash, shown inside the "Akshat's Avatar" panel only.
 *
 * When a task tick pushes the level up, App holds levelUpLevel for 2600ms.
 * While it is set, this renders a white vertical beam rising from the
 * bottom of the panel, a brief white flash at the peak, small white/gold
 * sparks dispersing upward, and a "LEVEL UP / Lv. X" label that appears
 * with the flash and fades out completely before the 2600ms window ends
 * (the level itself already shows in the panel's top badge, so the label
 * must not linger). The character image is never covered by anything
 * opaque for long and is never cropped or swapped.
 *
 * No pedestal, no circle, no ring — a ring sat between the character's
 * legs in an earlier demo and was removed on purpose.
 *
 * In reduceMotion mode (following KatanaSlashOverlay's pattern) the
 * beam, flash and sparks are not rendered at all — only the LEVEL UP
 * text, shown statically until levelUpLevel clears.
 */
export function LevelUpBeam({ levelUpLevel, reduceMotion = false }: LevelUpBeamProps) {
  const sparks = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: `${8 + ((i * 37) % 84)}%`,
        bottom: `${10 + ((i * 13) % 22)}%`,
        size: 4 + (i % 3) * 2,
        gold: i % 3 === 0,
      })),
    []
  );

  if (levelUpLevel === null) return null;

  return (
    <div
      key={`beam-${levelUpLevel}`}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    >
      {!reduceMotion && (
        <>
          {/* White vertical beam rising from the bottom of the panel */}
          <div className="animate-beam-rise absolute bottom-0 left-1/2 h-full w-[55%] -translate-x-1/2 bg-[linear-gradient(to_top,rgba(255,255,255,0.95),rgba(255,255,255,0.55)_55%,rgba(255,255,255,0))] blur-[6px]" />

          {/* Brief white flash at the peak of the rise */}
          <div className="animate-beam-flash absolute inset-0 bg-white" />

          {/* Small white/gold sparks dispersing upward */}
          {sparks.map((spark) => (
            <span
              key={spark.id}
              className="animate-beam-spark absolute rounded-full"
              style={{
                left: spark.left,
                bottom: spark.bottom,
                width: `${spark.size}px`,
                height: `${spark.size}px`,
                backgroundColor: spark.gold ? '#f5c542' : '#ffffff',
                boxShadow: spark.gold
                  ? '0 0 10px rgba(245, 197, 66, 0.9)'
                  : '0 0 10px rgba(255, 255, 255, 0.9)',
              }}
            />
          ))}
        </>
      )}

      {/* LEVEL UP label: appears with the flash, fades out completely.
          In reduceMotion mode it has no animation and simply disappears
          when levelUpLevel clears after 2600ms. */}
      <div
        className={
          reduceMotion
            ? 'absolute inset-0 flex flex-col items-center justify-center text-center'
            : 'animate-beam-levelup-text absolute inset-0 flex flex-col items-center justify-center text-center'
        }
      >
        <p className="font-display text-2xl font-extrabold tracking-[0.25em] text-white drop-shadow-[0_0_16px_rgba(255,255,255,0.9)] sm:text-3xl">
          LEVEL UP
        </p>
        <p className="font-mono-num mt-1 text-sm font-bold tracking-widest text-amber-300 drop-shadow-[0_0_12px_rgba(245,197,66,0.9)]">
          Lv. {levelUpLevel}
        </p>
      </div>
    </div>
  );
}
