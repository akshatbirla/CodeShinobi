import { useMemo } from 'react';
import type { AnimationSettings } from '../../types/tracker';

interface AnimeBackgroundProps {
  windSpeed: AnimationSettings['windSpeed'];
  reduceMotion: boolean;
}

export function AnimeBackground({ windSpeed, reduceMotion }: AnimeBackgroundProps) {
  const windLines = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        id: i,
        top: `${12 + i * 12}%`,
        width: `${140 + (i % 3) * 70}px`,
        duration: windSpeed === 'normal' ? 7 + (i % 3) * 2 : 12 + (i % 4) * 3,
        delay: i * 1.6,
      })),
    [windSpeed]
  );

  const embers = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        top: `${15 + ((i * 19) % 75)}%`,
        size: 3 + (i % 3) * 2,
        duration: windSpeed === 'normal' ? 10 + (i % 4) * 2 : 16 + (i % 5) * 3,
        delay: i * 1.1,
        isGold: i % 4 === 0,
      })),
    [windSpeed]
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#070709]"
    >
      {/* Subtle Crimson Code Throne Strategy background (minimal visibility) */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-[0.12]"
        style={{ backgroundImage: "url('/images/main-bg.webp')" }}
      />

      {/* Night sky gradient + subtle crimson & gold ambient aura */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 38%, rgba(127, 29, 29, 0.22) 0%, rgba(17, 12, 18, 0.55) 42%, #070709 82%)',
        }}
      />

      {/* Subtle anime moon/halo glow behind center */}
      <div
        className="absolute left-1/2 top-1/3 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(212, 175, 55, 0.25) 0%, rgba(185, 28, 28, 0.18) 45%, transparent 72%)',
        }}
      />

      {!reduceMotion && windSpeed !== 'off' && (
        <>
          {/* Slow wind lines */}
          {windLines.map((line) => (
            <div
              key={line.id}
              className="absolute left-0 h-px rounded-full"
              style={{
                top: line.top,
                width: line.width,
                background:
                  'linear-gradient(90deg, transparent, rgba(244, 244, 245, 0.18), rgba(212, 175, 55, 0.15), transparent)',
                animation: `windStreak ${line.duration}s linear ${line.delay}s infinite`,
                opacity: 0,
              }}
            />
          ))}

          {/* Drifting red embers / petals */}
          {embers.map((ember) => (
            <div
              key={ember.id}
              className="absolute left-0 rounded-full"
              style={{
                top: ember.top,
                width: `${ember.size}px`,
                height: `${ember.size * 0.7}px`,
                background: ember.isGold
                  ? 'radial-gradient(circle, #fde68a, #d4af37)'
                  : 'radial-gradient(circle, #f87171, #b91c1c)',
                boxShadow: ember.isGold
                  ? '0 0 8px rgba(245, 197, 66, 0.6)'
                  : '0 0 8px rgba(239, 68, 68, 0.65)',
                animation: `emberDrift ${ember.duration}s linear ${ember.delay}s infinite`,
                opacity: 0,
              }}
            />
          ))}
        </>
      )}
    </div>
  );
}
