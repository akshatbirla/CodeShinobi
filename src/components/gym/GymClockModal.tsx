import { useState, type FormEvent } from 'react';
import { X, Play, Pause, RotateCcw, Flag, Timer, Watch } from 'lucide-react';

interface GymClockModalProps {
  open: boolean;
  onClose: () => void;
  mode: 'timer' | 'stopwatch';
  onModeChange: (m: 'timer' | 'stopwatch') => void;
  // Timer props
  timerTotalSec: number;
  timerLeftSec: number;
  timerRunning: boolean;
  onSelectPreset: (sec: number) => void;
  onAdjustTimer: (delta: number) => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  // Stopwatch props
  swMs: number;
  swRunning: boolean;
  swLaps: number[];
  onToggleSw: () => void;
  onResetSw: () => void;
  onLapSw: () => void;
}

const PRESETS = [
  { label: '30s', sec: 30 },
  { label: '60s', sec: 60 },
  { label: '2m', sec: 120 },
];

export function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatStopwatch(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  const tenths = Math.floor((ms % 1000) / 100);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${tenths}`;
}

export function GymClockModal({
  open,
  onClose,
  mode,
  onModeChange,
  timerTotalSec,
  timerLeftSec,
  timerRunning,
  onSelectPreset,
  onAdjustTimer,
  onToggleTimer,
  onResetTimer,
  swMs,
  swRunning,
  swLaps,
  onToggleSw,
  onResetSw,
  onLapSw,
}: GymClockModalProps) {
  const [closing, setClosing] = useState(false);
  const [customMin, setCustomMin] = useState('');
  const [customSec, setCustomSec] = useState('');

  if (!open) return null;

  const handleClose = () => {
    setClosing(true);
    window.setTimeout(() => {
      setClosing(false);
      onClose();
    }, 180);
  };

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    const mins = Math.max(0, Number(customMin || 0));
    const secs = Math.max(0, Number(customSec || 0));
    const total = Math.round(mins * 60 + secs);
    if (total > 0) {
      onSelectPreset(total);
      setCustomMin('');
      setCustomSec('');
    }
  };

  const size = 224;
  const radius = 96;
  const circ = 2 * Math.PI * radius;
  const timerPct = timerTotalSec > 0 ? timerLeftSec / timerTotalSec : 0;
  const timerOffset = circ * (1 - timerPct);

  const swSecPct = (swMs % 60000) / 60000;
  const swOffset = circ * (1 - swSecPct);

  return (
    <div
      className={`fixed inset-0 z-[75] flex items-center justify-center bg-black/75 p-3 backdrop-blur-md transition-opacity duration-200 ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
      onClick={handleClose}
    >
      <div
        className="glass-panel w-full max-w-sm overflow-hidden rounded-3xl border border-amber-500/35 p-5 shadow-2xl"
        style={{ animation: 'slideUpItem 0.22s ease-out forwards' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar: Timer & Stopwatch only + Close */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex flex-1 rounded-xl border border-zinc-800 bg-black/60 p-1 text-xs">
            <button
              type="button"
              onClick={() => onModeChange('timer')}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                mode === 'timer'
                  ? 'bg-gradient-to-r from-red-800 to-amber-600 text-white shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Timer className="h-3.5 w-3.5" />
              Timer
            </button>
            <button
              type="button"
              onClick={() => onModeChange('stopwatch')}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                mode === 'stopwatch'
                  ? 'bg-gradient-to-r from-red-800 to-amber-600 text-white shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Watch className="h-3.5 w-3.5" />
              Stopwatch
            </button>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close clock"
            className="cursor-pointer rounded-xl border border-zinc-700 bg-black/50 p-2 text-zinc-300 transition hover:rotate-90 hover:border-amber-400 hover:text-amber-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Large Circular Ring */}
        <div className="my-3 flex flex-col items-center">
          <div
            className="relative flex items-center justify-center"
            style={{ width: size, height: size }}
          >
            <svg width={size} height={size} className="-rotate-90">
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="10"
              />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="url(#clockRingGrad)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={mode === 'timer' ? timerOffset : swOffset}
                style={{ transition: 'stroke-dashoffset 0.15s linear' }}
              />
              <defs>
                <linearGradient id="clockRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#dc2626" />
                  <stop offset="100%" stopColor="#f5c542" />
                </linearGradient>
              </defs>
            </svg>

            <div className="absolute inset-4 flex flex-col items-center justify-center text-center">
              <span className="font-display text-3xl font-bold tracking-wider text-amber-300 tabular-nums sm:text-4xl">
                {mode === 'timer' ? formatSeconds(timerLeftSec) : formatStopwatch(swMs)}
              </span>
              <span className="mt-1.5 text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                {mode === 'timer'
                  ? timerLeftSec === 0
                    ? 'Complete'
                    : timerRunning
                      ? 'Running'
                      : 'Ready'
                  : swRunning
                    ? 'Running'
                    : 'Paused'}
              </span>
            </div>
          </div>
        </div>

        {mode === 'timer' ? (
          <>
            {/* 3 Presets Only: 30s, 60s, 2m */}
            <div className="mt-2 grid grid-cols-3 gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.sec}
                  type="button"
                  onClick={() => onSelectPreset(p.sec)}
                  className={`cursor-pointer rounded-xl py-1.5 font-mono-num text-xs font-semibold transition ${
                    timerTotalSec === p.sec
                      ? 'border border-amber-400/70 bg-amber-500/20 text-amber-200'
                      : 'border border-zinc-800 bg-black/50 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Manual Time Input */}
            <form onSubmit={handleManualSubmit} className="mt-2.5 flex items-center gap-1.5">
              <input
                type="number"
                min="0"
                max="99"
                value={customMin}
                onChange={(e) => setCustomMin(e.target.value)}
                placeholder="Min"
                aria-label="Custom minutes"
                className="w-full rounded-lg border border-zinc-800 bg-black/60 px-2.5 py-1.5 text-center font-mono-num text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-amber-400"
              />
              <span className="font-mono-num text-xs text-zinc-500">:</span>
              <input
                type="number"
                min="0"
                max="59"
                value={customSec}
                onChange={(e) => setCustomSec(e.target.value)}
                placeholder="Sec"
                aria-label="Custom seconds"
                className="w-full rounded-lg border border-zinc-800 bg-black/60 px-2.5 py-1.5 text-center font-mono-num text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                className="shrink-0 cursor-pointer rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
              >
                Set
              </button>
            </form>

            {/* Controls */}
            <div className="mt-3.5 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => onAdjustTimer(-15)}
                className="cursor-pointer rounded-xl border border-zinc-800 bg-black/50 px-3 py-2 font-mono-num text-xs text-zinc-300 hover:border-amber-500/40"
              >
                -15s
              </button>
              <button
                type="button"
                onClick={onToggleTimer}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-red-800 to-amber-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg transition hover:brightness-110 active:scale-95"
              >
                {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {timerRunning ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                onClick={onResetTimer}
                aria-label="Reset timer"
                title="Reset"
                className="cursor-pointer rounded-xl border border-zinc-800 bg-black/50 p-2.5 text-zinc-300 hover:border-amber-500/40 hover:text-amber-300"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onAdjustTimer(15)}
                className="cursor-pointer rounded-xl border border-zinc-800 bg-black/50 px-3 py-2 font-mono-num text-xs text-zinc-300 hover:border-amber-500/40"
              >
                +15s
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Stopwatch Controls */}
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={onLapSw}
                disabled={!swRunning && swMs === 0}
                className="flex cursor-pointer items-center gap-1 rounded-xl border border-zinc-800 bg-black/50 px-3.5 py-2.5 text-xs font-semibold text-zinc-300 hover:border-amber-500/40 disabled:opacity-40"
              >
                <Flag className="h-3.5 w-3.5 text-amber-400" />
                Lap
              </button>
              <button
                type="button"
                onClick={onToggleSw}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-red-800 to-amber-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg transition hover:brightness-110 active:scale-95"
              >
                {swRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {swRunning ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                onClick={onResetSw}
                aria-label="Reset stopwatch"
                title="Reset"
                className="cursor-pointer rounded-xl border border-zinc-800 bg-black/50 p-2.5 text-zinc-300 hover:border-amber-500/40 hover:text-amber-300"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            {swLaps.length > 0 && (
              <div className="mt-4 max-h-28 space-y-1 overflow-y-auto border-t border-zinc-800 pt-2.5 text-xs">
                {swLaps.map((lapMs, idx) => (
                  <div
                    key={`${idx}-${lapMs}`}
                    className="flex items-center justify-between rounded-lg bg-black/45 px-2.5 py-1 font-mono-num"
                  >
                    <span className="text-zinc-400">Lap {swLaps.length - idx}</span>
                    <span className="text-amber-300">{formatStopwatch(lapMs)}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
