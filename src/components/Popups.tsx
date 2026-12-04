import { useEffect, useMemo, useRef, useState, type MouseEvent, type FormEvent, type ReactNode } from 'react';
import { X, Search, ExternalLink, Check, Smartphone, KeyRound } from 'lucide-react';
import { TELUSKO_VIDEOS } from '../data/teluskoVideos';
import { DSA_TOPICS, TOTAL_DSA_PROBLEMS } from '../data/neetcode250';
import type { AnimationSettings, Difficulty } from '../types/tracker';
import { AnimatedList } from './reactbits/AnimatedList';

function useDialogSync(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);

    // Light dismiss fallback where closedby="any" is unsupported
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [onClose]);

  return ref;
}

interface VideosPopupProps {
  open: boolean;
  onClose: () => void;
  completedSet: Set<string>;
  onToggleTask: (id: string, e: MouseEvent<HTMLElement>) => void;
  reduceMotion: boolean;
}

export function VideosPopup({
  open,
  onClose,
  completedSet,
  onToggleTask,
  reduceMotion,
}: VideosPopupProps) {
  const dialogRef = useDialogSync(open, onClose);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return TELUSKO_VIDEOS;
    return TELUSKO_VIDEOS.filter(
      (v) => v.title.toLowerCase().includes(q) || String(v.index).includes(q)
    );
  }, [search]);

  const watchedCount = TELUSKO_VIDEOS.filter((v) => completedSet.has(v.id)).length;

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="videos-popup-title"
      className="glass-dialog overflow-hidden"
    >
      <div className="flex max-h-[85vh] flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-zinc-800/80 px-5 py-4">
          <div>
            <h1 id="videos-popup-title" className="font-display text-lg font-bold text-amber-300">
              Telusko Java Playlist (106 Videos)
            </h1>
            <p className="text-xs text-zinc-400">
              {watchedCount}/106 watched • +10 XP each
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close videos popup"
            className="cursor-pointer rounded-xl border border-zinc-700/80 bg-black/50 p-2 text-zinc-300 transition duration-200 hover:rotate-90 hover:border-amber-400 hover:text-amber-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-zinc-800/60 px-5 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search video title or #number..."
              className="w-full rounded-xl border border-zinc-700/80 bg-black/60 py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-amber-400"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <AnimatedList
            items={filtered}
            keyExtractor={(v) => v.id}
            reduceMotion={reduceMotion}
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
            renderItem={(vid) => {
              const checked = completedSet.has(vid.id);
              return (
                <div
                  className={`flex items-center gap-3 rounded-xl border p-2.5 transition ${
                    checked
                      ? 'border-amber-500/35 bg-amber-950/15'
                      : 'border-zinc-800/90 bg-black/45 hover:border-zinc-700'
                  }`}
                >
                  <button
                    type="button"
                    onClick={(e) => onToggleTask(vid.id, e)}
                    aria-label={`Mark ${vid.title} watched`}
                    className={`flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border transition active:scale-90 ${
                      checked
                        ? 'border-amber-400 bg-gradient-to-br from-red-700 to-amber-500 text-white'
                        : 'border-zinc-600 bg-black/70 hover:border-amber-400'
                    }`}
                  >
                    {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </button>

                  <a
                    href={vid.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900"
                  >
                    <img
                      src={vid.thumbnail}
                      alt={vid.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span className="font-mono-num absolute bottom-1 right-1 rounded bg-black/80 px-1 text-[10px] text-zinc-200">
                      #{vid.index}
                    </span>
                  </a>

                  <div className="min-w-0 flex-1">
                    <a
                      href={vid.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`line-clamp-2 text-xs font-medium hover:text-amber-300 ${
                        checked ? 'text-zinc-400 line-through' : 'text-zinc-100'
                      }`}
                    >
                      {vid.title}
                    </a>
                    <div className="mt-1 flex items-center gap-2 text-[10px] text-zinc-400">
                      <span className="font-mono-num text-red-300">+10 XP</span>
                      <a
                        href={vid.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-zinc-400 hover:text-amber-300"
                      >
                        Watch <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            }}
          />
        </div>
      </div>
    </dialog>
  );
}

interface MobilePanelPopupProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function MobilePanelPopup({ open, onClose, title, children }: MobilePanelPopupProps) {
  const dialogRef = useDialogSync(open, onClose);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="mobile-panel-title"
      className="glass-dialog max-w-[94vw] overflow-hidden"
    >
      <div className="flex max-h-[85dvh] flex-col">
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 py-3">
          <h1 id="mobile-panel-title" className="font-display text-base font-bold text-amber-300">
            {title}
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="cursor-pointer rounded-xl border border-zinc-700/80 bg-black/50 p-2 text-zinc-300 transition duration-200 hover:rotate-90 hover:border-amber-400 hover:text-amber-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-3">{children}</div>
      </div>
    </dialog>
  );
}

interface ProblemsPopupProps {
  open: boolean;
  onClose: () => void;
  completedSet: Set<string>;
  onToggleTask: (id: string, e: MouseEvent<HTMLElement>) => void;
  reduceMotion: boolean;
}

const DIFF_CLS: Record<Difficulty, string> = {
  Easy: 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300',
  Medium: 'border-amber-500/40 bg-amber-950/50 text-amber-300',
  Hard: 'border-red-500/40 bg-red-950/50 text-red-300',
};

export function ProblemsPopup({
  open,
  onClose,
  completedSet,
  onToggleTask,
  reduceMotion,
}: ProblemsPopupProps) {
  const dialogRef = useDialogSync(open, onClose);
  const [search, setSearch] = useState('');
  const [topicId, setTopicId] = useState<string>('all');

  const solvedTotal = DSA_TOPICS.reduce(
    (sum, t) => sum + t.problems.filter((p) => completedSet.has(p.id)).length,
    0
  );

  const visibleTopics = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DSA_TOPICS.filter((t) => topicId === 'all' || t.id === topicId)
      .map((t) => ({
        ...t,
        problems: q ? t.problems.filter((p) => p.title.toLowerCase().includes(q)) : t.problems,
      }))
      .filter((t) => t.problems.length > 0);
  }, [search, topicId]);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="problems-popup-title"
      className="glass-dialog overflow-hidden"
    >
      <div className="flex max-h-[85vh] flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-zinc-800/80 px-5 py-4">
          <div>
            <h1 id="problems-popup-title" className="font-display text-lg font-bold text-amber-300">
              NeetCode 250 Problems
            </h1>
            <p className="text-xs text-zinc-400">
              {solvedTotal}/{TOTAL_DSA_PROBLEMS} solved • Easy 20 XP • Medium 50 XP • Hard 100 XP
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close problems popup"
            className="cursor-pointer rounded-xl border border-zinc-700/80 bg-black/50 p-2 text-zinc-300 transition duration-200 hover:rotate-90 hover:border-amber-400 hover:text-amber-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-2.5 border-b border-zinc-800/60 px-5 py-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problem..."
              className="w-full rounded-xl border border-zinc-700/80 bg-black/60 py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-amber-400"
            />
          </div>
          <select
            value={topicId}
            onChange={(e) => setTopicId(e.target.value)}
            aria-label="Filter by DSA topic"
            className="rounded-xl border border-zinc-700/80 bg-black/70 px-3 py-2 text-xs text-zinc-200 outline-none focus:border-amber-400"
          >
            <option value="all">All 18 Topics ({TOTAL_DSA_PROBLEMS})</option>
            {DSA_TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.order}. {t.name} ({t.problems.length})
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
          {visibleTopics.map((topic) => (
            <div key={topic.id}>
              <h2 className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-amber-300">
                <span>
                  {topic.order}. {topic.name}
                </span>
                <span className="font-mono-num text-zinc-400">
                  {topic.problems.filter((p) => completedSet.has(p.id)).length}/{topic.problems.length}
                </span>
              </h2>
              <AnimatedList
                items={topic.problems}
                keyExtractor={(p) => p.id}
                reduceMotion={reduceMotion}
                className="space-y-1.5"
                renderItem={(prob) => {
                  const checked = completedSet.has(prob.id);
                  return (
                    <div
                      className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-xs transition ${
                        checked
                          ? 'border-amber-500/35 bg-amber-950/15 text-zinc-400'
                          : 'border-zinc-800/80 bg-black/45 text-zinc-200 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <button
                          type="button"
                          onClick={(e) => onToggleTask(prob.id, e)}
                          aria-label={`Mark ${prob.title} solved`}
                          className={`flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border transition active:scale-90 ${
                            checked
                              ? 'border-amber-400 bg-gradient-to-br from-red-700 to-amber-500 text-white'
                              : 'border-zinc-600 bg-black/70 hover:border-amber-400'
                          }`}
                        >
                          {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </button>
                        <a
                          href={prob.leetcodeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`truncate hover:text-amber-300 ${
                            checked ? 'line-through opacity-75' : ''
                          }`}
                        >
                          {prob.title}
                        </a>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${DIFF_CLS[prob.difficulty]}`}
                        >
                          {prob.difficulty}
                        </span>
                        <span className="font-mono-num text-[10px] font-semibold text-amber-300">
                          +{prob.xp}
                        </span>
                        <a
                          href={prob.leetcodeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${prob.title} on LeetCode`}
                          className="text-zinc-500 hover:text-amber-300"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  );
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </dialog>
  );
}

interface MobilePanelPopupProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function MobilePanelPopup({ open, onClose, title, children }: MobilePanelPopupProps) {
  const dialogRef = useDialogSync(open, onClose);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="mobile-panel-title"
      className="glass-dialog max-w-[94vw] overflow-hidden"
    >
      <div className="flex max-h-[85dvh] flex-col">
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 py-3">
          <h1 id="mobile-panel-title" className="font-display text-base font-bold text-amber-300">
            {title}
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="cursor-pointer rounded-xl border border-zinc-700/80 bg-black/50 p-2 text-zinc-300 transition duration-200 hover:rotate-90 hover:border-amber-400 hover:text-amber-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-3">{children}</div>
      </div>
    </dialog>
  );
}

interface SettingsPopupProps {
  open: boolean;
  onClose: () => void;
  settings: AnimationSettings;
  onUpdateSettings: (next: AnimationSettings) => void;
  lanUrls: string[];
  onChangePassword: (currentPassword: string, newPassword: string) => Promise<string | null>;
}

export function SettingsPopup({
  open,
  onClose,
  settings,
  onUpdateSettings,
  lanUrls,
  onChangePassword,
}: SettingsPopupProps) {
  const dialogRef = useDialogSync(open, onClose);
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passMsg, setPassMsg] = useState<string | null>(null);

  const handlePassSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    const err = await onChangePassword(curPass, newPass);
    if (err) setPassMsg(err);
    else {
      setPassMsg('Password updated!');
      setCurPass('');
      setNewPass('');
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="settings-popup-title"
      className="glass-dialog max-w-lg overflow-hidden"
    >
      <div className="flex max-h-[85vh] flex-col">
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-5 py-4">
          <h1 id="settings-popup-title" className="font-display text-lg font-bold text-amber-300">
            Animation &amp; Sync Settings
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="cursor-pointer rounded-xl border border-zinc-700/80 bg-black/50 p-2 text-zinc-300 transition duration-200 hover:rotate-90 hover:border-amber-400 hover:text-amber-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto p-5 text-xs">
          {/* Animation Settings */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-zinc-300">Animation Speed</span>
              <select
                value={settings.animationSpeed}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    animationSpeed: e.target.value as AnimationSettings['animationSpeed'],
                  })
                }
                className="rounded-lg border border-zinc-700 bg-black/70 px-2.5 py-1.5 text-zinc-100"
              >
                <option value="normal">Normal</option>
                <option value="fast">Fast</option>
                <option value="slow">Slow</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-zinc-300">Wind Speed</span>
              <select
                value={settings.windSpeed}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    windSpeed: e.target.value as AnimationSettings['windSpeed'],
                  })
                }
                className="rounded-lg border border-zinc-700 bg-black/70 px-2.5 py-1.5 text-zinc-100"
              >
                <option value="slow">Slow</option>
                <option value="normal">Normal</option>
                <option value="off">Off</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-zinc-300">Katana Slash Style</span>
              <select
                value={settings.katanaStyle}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    katanaStyle: e.target.value as AnimationSettings['katanaStyle'],
                  })
                }
                className="rounded-lg border border-zinc-700 bg-black/70 px-2.5 py-1.5 text-zinc-100"
              >
                <option value="diagonal">Diagonal red slash</option>
                <option value="cross">Double cross slash</option>
                <option value="minimal">Minimal trail only</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-zinc-300">Level Up Effect</span>
              <select
                value={settings.levelUpEffect}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    levelUpEffect: e.target.value as AnimationSettings['levelUpEffect'],
                  })
                }
                className="rounded-lg border border-zinc-700 bg-black/70 px-2.5 py-1.5 text-zinc-100"
              >
                <option value="full">Katana cross + gold particles</option>
                <option value="banner">Banner only</option>
              </select>
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-black/40 p-3">
              <div>
                <div className="font-medium text-zinc-200">Reduce Motion</div>
                <div className="text-[11px] text-zinc-400">
                  Simple fade only, no particles (best for slower phones)
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.reduceMotion}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, reduceMotion: e.target.checked })
                }
                className="h-4 w-4 accent-amber-500"
              />
            </label>
          </div>

          {/* Phone + Laptop Sync URLs */}
          <div className="rounded-xl border border-amber-500/25 bg-black/45 p-3.5">
            <div className="mb-1.5 flex items-center gap-2 font-semibold text-amber-300">
              <Smartphone className="h-4 w-4" />
              Open on Phone (Same Wi-Fi Sync)
            </div>
            {lanUrls.length > 0 ? (
              <div className="space-y-1 font-mono-num text-[11px] text-zinc-300">
                {lanUrls.map((u) => (
                  <div key={u} className="rounded bg-zinc-900/90 px-2 py-1 select-all">
                    {u}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-zinc-400">
                Progress syncs automatically with the backend server.
              </p>
            )}
          </div>

          {/* Change Password */}
          <form onSubmit={handlePassSubmit} className="space-y-2.5 rounded-xl border border-zinc-800 bg-black/45 p-3.5">
            <div className="flex items-center gap-2 font-semibold text-zinc-200">
              <KeyRound className="h-4 w-4 text-red-400" />
              Change Private Password
            </div>
            <input
              type="password"
              value={curPass}
              onChange={(e) => setCurPass(e.target.value)}
              placeholder="Current password"
              className="w-full rounded-lg border border-zinc-700 bg-black/60 px-3 py-2 text-zinc-100 outline-none focus:border-amber-400"
            />
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="New password (min 4 chars)"
              className="w-full rounded-lg border border-zinc-700 bg-black/60 px-3 py-2 text-zinc-100 outline-none focus:border-amber-400"
            />
            {passMsg && <p className="text-[11px] text-amber-300">{passMsg}</p>}
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-red-800 px-3.5 py-2 font-semibold text-white transition hover:bg-red-700 active:scale-[0.97]"
            >
              Update Password
            </button>
          </form>
        </div>
      </div>
    </dialog>
  );
}

interface MobilePanelPopupProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function MobilePanelPopup({ open, onClose, title, children }: MobilePanelPopupProps) {
  const dialogRef = useDialogSync(open, onClose);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="mobile-panel-title"
      className="glass-dialog max-w-[94vw] overflow-hidden"
    >
      <div className="flex max-h-[85dvh] flex-col">
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 py-3">
          <h1 id="mobile-panel-title" className="font-display text-base font-bold text-amber-300">
            {title}
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="cursor-pointer rounded-xl border border-zinc-700/80 bg-black/50 p-2 text-zinc-300 transition duration-200 hover:rotate-90 hover:border-amber-400 hover:text-amber-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-3">{children}</div>
      </div>
    </dialog>
  );
}
