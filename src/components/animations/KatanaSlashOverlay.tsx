import { useMemo } from 'react';
import type { AnimationSettings } from '../../types/tracker';
import { SplitText } from '../reactbits/SplitText';

export interface SlashBurst {
  id: number;
  x: number;
  y: number;
}

interface KatanaSlashOverlayProps {
  slashBurst: SlashBurst | null;
  levelUpLevel: number | null;
  settings: AnimationSettings;
}

export function KatanaSlashOverlay({
  slashBurst,
  levelUpLevel,
  settings,
}: KatanaSlashOverlayProps) {
  const confetti = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        left: `${(i * 29) % 100}%`,
        delay: `${(i % 8) * 0.12}s`,
        duration: `${1.6 + (i % 5) * 0.25}s`,
        color: i % 2 === 0 ? '#f5c542' : '#dc2626',
        size: 6 + (i % 4) * 3,
      })),
    []
  );

  if (settings.reduceMotion) {
    if (!levelUpLevel) return null;
    return (
      <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center">
        <div className="glass-panel rounded-2xl border border-amber-400/60 px-8 py-5 text-center shadow-2xl">
          <p className="font-display text-2xl font-bold tracking-wider text-amber-300">
            LEVEL UP — Lv. {levelUpLevel}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {/* Task Tick Katana Slash */}
      {slashBurst && (
        <div
          key={slashBurst.id}
          className="absolute"
          style={{
            left: Math.max(40, Math.min(window.innerWidth - 180, slashBurst.x - 90)),
            top: Math.max(40, Math.min(window.innerHeight - 180, slashBurst.y - 90)),
            width: 200,
            height: 200,
          }}
        >
          {/* Red glowing trail */}
          <svg
            viewBox="0 0 200 200"
            className="absolute inset-0 h-full w-full drop-shadow-[0_0_12px_rgba(239,68,68,0.9)]"
          >
            <path
              d="M 180 25 Q 100 95 20 175"
              fill="none"
              stroke="url(#slashGrad)"
              strokeWidth="6"
              strokeLinecap="round"
              className="animate-slash-trail"
            />
            {settings.katanaStyle === 'cross' && (
              <path
                d="M 25 25 Q 100 100 175 175"
                fill="none"
                stroke="url(#slashGrad)"
                strokeWidth="5"
                strokeLinecap="round"
                className="animate-slash-trail"
              />
            )}
            <defs>
              <linearGradient id="slashGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fde68a" />
                <stop offset="45%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>

          {/* Katana image */}
          {settings.katanaStyle !== 'minimal' && (
            <img
              src="/images/katana.png"
              alt=""
              className="animate-katana-slash absolute left-6 top-0 h-44 w-auto object-contain drop-shadow-[0_0_16px_rgba(220,38,38,0.7)]"
            />
          )}

          {/* Small red particle burst */}
          {Array.from({ length: 8 }).map((_, idx) => {
            const angle = (idx / 8) * Math.PI * 2;
            const tx = Math.cos(angle) * 44;
            const ty = Math.sin(angle) * 44;
            return (
              <span
                key={idx}
                className="absolute left-1/2 top-1/2 h-2 w-2 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]"
                style={{
                  transform: `translate(${tx}px, ${ty}px)`,
                  opacity: 0,
                  animation: 'floatUpFade 0.45s ease-out forwards',
                }}
              />
            );
          })}
        </div>
      )}

      {/* Level Up Full Celebration */}
      {levelUpLevel !== null && (
        <div key={`lvl-${levelUpLevel}`} className="fixed inset-0 flex items-center justify-center">
          {/* Double Cross Katana Slash */}
          {settings.levelUpEffect === 'full' && (
            <>
              <img
                src="/images/katana.png"
                alt=""
                className="absolute h-72 w-auto object-contain drop-shadow-[0_0_24px_rgba(239,68,68,0.85)]"
                style={{ animation: 'katanaCrossLeft 0.8s ease-out forwards' }}
              />
              <img
                src="/images/katana.png"
                alt=""
                className="absolute h-72 w-auto object-contain drop-shadow-[0_0_24px_rgba(245,197,66,0.85)]"
                style={{ animation: 'katanaCrossRight 0.8s ease-out forwards' }}
              />

              {/* Gold & Red Confetti */}
              {confetti.map((c) => (
                <span
                  key={c.id}
                  className="absolute top-0 rounded-sm"
                  style={{
                    left: c.left,
                    width: `${c.size}px`,
                    height: `${c.size * 0.55}px`,
                    backgroundColor: c.color,
                    animation: `confettiFall ${c.duration} linear ${c.delay} forwards`,
                  }}
                />
              ))}
            </>
          )}

          {/* Center Level Up Banner */}
          <div
            className="glass-panel relative mx-4 flex flex-col items-center gap-3 rounded-2xl border border-amber-400/60 px-8 py-6 text-center shadow-[0_0_50px_rgba(212,175,55,0.35)]"
            style={{
              background:
                'linear-gradient(145deg, rgba(40, 10, 12, 0.92), rgba(12, 10, 14, 0.95))',
              animation: 'slideUpItem 0.35s ease-out forwards',
            }}
          >
            <img
              src="/images/exp-orb.png"
              alt="EXP Orb"
              className="animate-orb-gain h-16 w-16 rounded-full object-cover shadow-[0_0_24px_rgba(245,197,66,0.8)]"
            />
            <div className="font-display text-2xl font-extrabold tracking-widest text-amber-300 sm:text-3xl">
              <SplitText text={`LEVEL UP - Lv. ${levelUpLevel}`} />
            </div>
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-red-300">
              Keep Slashing Through Java & DSA
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
