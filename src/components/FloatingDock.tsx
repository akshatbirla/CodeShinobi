import { useState } from 'react';
import { Dumbbell, ListChecks, Map as MapIcon, PlaySquare } from 'lucide-react';
import { Magnet } from './reactbits/Magnet';
import { TELUSKO_VIDEOS } from '../data/teluskoVideos';
import { DSA_TOPICS } from '../data/neetcode250';
import { NEETCODE_ROADMAP_URL } from '../types/tracker';

interface FloatingDockProps {
  completedSet: Set<string>;
  reduceMotion: boolean;
  onOpenVideos: () => void;
  onOpenProblems: () => void;
  onOpenGym: () => void;
}

export function FloatingDock({
  completedSet,
  reduceMotion,
  onOpenVideos,
  onOpenProblems,
  onOpenGym,
}: FloatingDockProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [pulsed, setPulsed] = useState<string | null>(null);

  const nextVideos = TELUSKO_VIDEOS.filter((v) => !completedSet.has(v.id)).slice(0, 3);
  const nextProblems = DSA_TOPICS.flatMap((t) => t.problems)
    .filter((p) => !completedSet.has(p.id))
    .slice(0, 3);

  const triggerPulse = (id: string, cb: () => void) => {
    setPulsed(id);
    setTimeout(() => setPulsed(null), 260);
    cb();
  };

  return (
    <nav
      aria-label="Quick Floating Actions"
      className="fixed bottom-3 left-1/2 z-40 flex -translate-x-1/2 flex-row items-center gap-3 rounded-2xl border border-amber-500/20 bg-black/55 px-3 py-2 backdrop-blur-md shadow-[0_10px_35px_rgba(0,0,0,0.85)]"
    >
      {/* 1. Videos Popup */}
      <div
        className="relative"
        onMouseEnter={() => setHovered('videos')}
        onMouseLeave={() => setHovered(null)}
      >
        <Magnet disabled={reduceMotion}>
          <button
            type="button"
            onClick={() => triggerPulse('videos', onOpenVideos)}
            aria-label="Open Telusko Videos List"
            style={{ animationDelay: '0s' }}
            className={`animate-float-bob glass-panel flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-red-500/45 text-red-300 shadow-lg transition duration-200 hover:scale-115 hover:border-amber-400 hover:text-amber-300 active:scale-95 ${
              pulsed === 'videos' ? 'scale-110 ring-2 ring-amber-400' : ''
            }`}
          >
            <PlaySquare className="h-5 w-5" />
          </button>
        </Magnet>

        {hovered === 'videos' && (
          <div className="glass-panel pointer-events-none absolute bottom-14 left-1/2 hidden w-64 -translate-x-1/2 rounded-xl border border-amber-500/30 p-3 text-xs shadow-2xl md:block">
            <p className="mb-1.5 font-semibold text-amber-300">Telusko Videos (106)</p>
            <ul className="space-y-1 text-[11px] text-zinc-300">
              {nextVideos.map((v) => (
                <li key={v.id} className="truncate">
                  • {v.title}
                </li>
              ))}
              {nextVideos.length === 0 && <li className="text-emerald-300">All 106 watched!</li>}
            </ul>
          </div>
        )}
      </div>

      {/* 2. Questions / Problems Popup */}
      <div
        className="relative"
        onMouseEnter={() => setHovered('problems')}
        onMouseLeave={() => setHovered(null)}
      >
        <Magnet disabled={reduceMotion}>
          <button
            type="button"
            onClick={() => triggerPulse('problems', onOpenProblems)}
            aria-label="Open NeetCode 250 Problems"
            style={{ animationDelay: '0.2s' }}
            className={`animate-float-bob glass-panel flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-amber-500/45 text-amber-300 shadow-lg transition duration-200 hover:scale-115 hover:border-red-400 hover:text-red-200 active:scale-95 ${
              pulsed === 'problems' ? 'scale-110 ring-2 ring-amber-400' : ''
            }`}
          >
            <ListChecks className="h-5 w-5" />
          </button>
        </Magnet>

        {hovered === 'problems' && (
          <div className="glass-panel pointer-events-none absolute bottom-14 left-1/2 hidden w-64 -translate-x-1/2 rounded-xl border border-amber-500/30 p-3 text-xs shadow-2xl md:block">
            <p className="mb-1.5 font-semibold text-amber-300">NeetCode 250 Problems</p>
            <ul className="space-y-1 text-[11px] text-zinc-300">
              {nextProblems.map((p) => (
                <li key={p.id} className="truncate">
                  • {p.title} ({p.difficulty})
                </li>
              ))}
              {nextProblems.length === 0 && (
                <li className="text-emerald-300">All 250 solved!</li>
              )}
            </ul>
          </div>
        )}
      </div>

      {/* 3. NeetCode 250 External */}
      <div
        className="relative"
        onMouseEnter={() => setHovered('neetcode')}
        onMouseLeave={() => setHovered(null)}
      >
        <Magnet disabled={reduceMotion}>
          <a
            href={NEETCODE_ROADMAP_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open NeetCode 250 Roadmap"
            style={{ animationDelay: '0.4s' }}
            className="animate-float-bob glass-panel flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-700 text-zinc-200 shadow-lg transition duration-200 hover:scale-115 hover:border-amber-400 hover:text-amber-300 active:scale-95"
          >
            <MapIcon className="h-5 w-5" />
          </a>
        </Magnet>
        {hovered === 'neetcode' && (
          <div className="glass-panel pointer-events-none absolute bottom-14 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-amber-500/30 px-2.5 py-1 text-[11px] text-zinc-200 md:block">
            Open NeetCode 250 Roadmap
          </div>
        )}
      </div>

      {/* 4. Gym System Popup */}
      <div
        className="relative"
        onMouseEnter={() => setHovered('gym')}
        onMouseLeave={() => setHovered(null)}
      >
        <Magnet disabled={reduceMotion}>
          <button
            type="button"
            onClick={() => triggerPulse('gym', onOpenGym)}
            aria-label="Open Gym System"
            style={{ animationDelay: '0.6s' }}
            className={`animate-float-bob glass-panel flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-red-600/55 text-red-400 shadow-lg transition duration-200 hover:scale-115 hover:border-amber-400 hover:text-amber-300 active:scale-95 ${
              pulsed === 'gym' ? 'scale-110 ring-2 ring-amber-400' : ''
            }`}
          >
            <Dumbbell className="h-5 w-5" />
          </button>
        </Magnet>
        {hovered === 'gym' && (
          <div className="glass-panel pointer-events-none absolute bottom-14 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-amber-500/35 px-2.5 py-1 text-[11px] text-amber-200 md:block">
            Gym System — 6-Day Rolling PPL
          </div>
        )}
      </div>
    </nav>
  );
}
