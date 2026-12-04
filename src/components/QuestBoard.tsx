import { useMemo, useState, type MouseEvent } from 'react';
import {
  ChevronDown,
  ExternalLink,
  PlayCircle,
  Code2,
  Search,
  Sparkles,
} from 'lucide-react';
import { JAVA_TOPICS, STAGES } from '../data/javaCurriculum';
import { DSA_TOPICS } from '../data/neetcode250';
import { VIDEO_BY_INDEX } from '../data/teluskoVideos';
import type { Difficulty, JavaTopicGroup, DsaTopicGroup } from '../types/tracker';

interface QuestBoardProps {
  completedSet: Set<string>;
  onToggleTask: (id: string, e: MouseEvent<HTMLElement>) => void;
  shakenCardId: string | null;
}

type QuestItem =
  | { kind: 'java'; stage: number; data: JavaTopicGroup }
  | { kind: 'dsa'; stage: number; data: DsaTopicGroup };

const DIFF_BADGE: Record<Difficulty, string> = {
  Easy: 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300',
  Medium: 'border-amber-500/40 bg-amber-950/50 text-amber-300',
  Hard: 'border-red-500/40 bg-red-950/50 text-red-300',
};

function AnimatedCheckbox({
  checked,
  onClick,
  label,
}: {
  checked: boolean;
  onClick: (e: MouseEvent<HTMLButtonElement>) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={checked}
      className={`flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border transition active:scale-90 ${
        checked
          ? 'border-amber-400 bg-gradient-to-br from-red-700 to-amber-500 shadow-[0_0_10px_rgba(245,197,66,0.45)]'
          : 'border-zinc-600 bg-black/60 hover:border-amber-400/70'
      }`}
    >
      {checked && (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-white" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M5 13l4 4L19 7"
            style={{
              strokeDasharray: 24,
              animation: 'checkDraw 0.3s ease-out forwards',
            }}
          />
        </svg>
      )}
    </button>
  );
}

export function QuestBoard({ completedSet, onToggleTask, shakenCardId }: QuestBoardProps) {
  const [selectedStage, setSelectedStage] = useState<number | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'java' | 'dsa'>('all');
  const [search, setSearch] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(['java-setup', 'arrays-hashing'])
  );

  const allQuests = useMemo<QuestItem[]>(() => {
    const out: QuestItem[] = [];
    for (const s of [1, 2, 3, 4, 5] as const) {
      for (const jt of JAVA_TOPICS.filter((t) => t.stage === s)) {
        out.push({ kind: 'java', stage: s, data: jt });
      }
      for (const dt of DSA_TOPICS.filter((t) => t.stage === s)) {
        out.push({ kind: 'dsa', stage: s, data: dt });
      }
    }
    return out;
  }, []);

  const filteredQuests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allQuests.filter((item) => {
      if (selectedStage !== 'all' && item.stage !== selectedStage) return false;
      if (typeFilter !== 'all' && item.kind !== typeFilter) return false;
      if (!q) return true;
      if (item.data.name.toLowerCase().includes(q)) return true;
      if (item.kind === 'java') {
        if (item.data.subtitle.toLowerCase().includes(q)) return true;
        const hasVid = item.data.videoNumbers.some((n) =>
          VIDEO_BY_INDEX.get(n)?.title.toLowerCase().includes(q)
        );
        const hasExtra = item.data.extraQuestions.some((eq) =>
          eq.title.toLowerCase().includes(q)
        );
        return hasVid || hasExtra;
      }
      return item.data.problems.some((p) => p.title.toLowerCase().includes(q));
    });
  }, [allQuests, selectedStage, typeFilter, search]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <section className="glass-panel flex h-full min-h-0 flex-col gap-3 rounded-2xl p-4 sm:p-5">
      {/* Header + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src="/images/icon-quest.webp"
            alt=""
            className="h-8 w-8 rounded-lg object-cover shadow-[0_0_10px_rgba(245,197,66,0.3)]"
          />
          <div>
            <h2 className="font-display text-lg font-bold tracking-wide text-amber-300">
              Quest Sheet
            </h2>
            <p className="text-xs text-zinc-400">
              Java + DSA in learning order. Tick tasks to gain XP.
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-52">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search topic or task..."
            className="w-full rounded-xl border border-zinc-700/80 bg-black/55 py-2 pl-8 pr-3 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-amber-400"
          />
        </div>
      </div>

      {/* Stage Tabs */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setSelectedStage('all')}
          className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition active:scale-[0.97] ${
            selectedStage === 'all'
              ? 'bg-gradient-to-r from-red-800 to-amber-600 text-white shadow'
              : 'border border-zinc-800 bg-black/40 text-zinc-400 hover:border-amber-500/40 hover:text-zinc-200'
          }`}
        >
          All Stages
        </button>
        {STAGES.map((st) => (
          <button
            key={st.stage}
            type="button"
            onClick={() => setSelectedStage(st.stage)}
            title={st.subtitle}
            className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition active:scale-[0.97] ${
              selectedStage === st.stage
                ? 'bg-gradient-to-r from-red-800 to-amber-600 text-white shadow'
                : 'border border-zinc-800 bg-black/40 text-zinc-400 hover:border-amber-500/40 hover:text-zinc-200'
            }`}
          >
            Stage {st.stage}
          </button>
        ))}

        <div className="ml-auto flex gap-1">
          {(['all', 'java', 'dsa'] as const).map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setTypeFilter(tf)}
              className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider transition active:scale-[0.97] ${
                typeFilter === tf
                  ? 'border border-amber-400/60 bg-amber-500/20 text-amber-200'
                  : 'border border-zinc-800 bg-black/40 text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {selectedStage !== 'all' && (
        <div className="rounded-xl border border-amber-500/20 bg-black/40 px-3 py-2 text-xs text-zinc-300">
          <span className="font-semibold text-amber-300">
            {STAGES.find((s) => s.stage === selectedStage)?.title}:
          </span>{' '}
          {STAGES.find((s) => s.stage === selectedStage)?.subtitle}
        </div>
      )}

      {/* Quest Cards List */}
      <div className="flex max-h-[65vh] min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-1 lg:max-h-none">
        {filteredQuests.length === 0 && (
          <div className="rounded-xl border border-zinc-800 bg-black/40 p-6 text-center text-xs text-zinc-400">
            No matching quests found.
          </div>
        )}

        {filteredQuests.map((quest) => {
          const isJava = quest.kind === 'java';
          const cardId = quest.data.id;
          const isExpanded = expandedIds.has(cardId);

          const taskIds = isJava
            ? [
                ...quest.data.videoNumbers.map((n) => `vid-${n}`),
                ...quest.data.extraQuestions.map((q) => q.id),
              ]
            : quest.data.problems.map((p) => p.id);

          const totalCount = taskIds.length;
          const doneCount = taskIds.filter((id) => completedSet.has(id)).length;
          const percent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

          return (
            <div
              key={cardId}
              className="glass-card rounded-2xl p-3.5"
            >
              {/* Card Header */}
              <button
                type="button"
                onClick={() => toggleExpand(cardId)}
                className="flex w-full cursor-pointer items-start justify-between gap-3 text-left"
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        isJava
                          ? 'border border-red-600/50 bg-red-950/60 text-red-300'
                          : 'border border-amber-500/50 bg-amber-950/50 text-amber-300'
                      }`}
                    >
                      {isJava ? (quest.data.isExtraDepth ? 'Java Depth' : 'Java') : `DSA #${quest.data.order}`}
                    </span>
                    <span className="text-[10px] font-medium text-zinc-500">
                      Stage {quest.stage}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-zinc-100 sm:text-base">
                    {quest.data.name}
                  </h3>
                  {isJava && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-zinc-400">
                      {quest.data.subtitle}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <div className="text-right">
                    <div className="font-mono-num text-xs font-bold text-amber-300">
                      {percent}%
                    </div>
                    <div className="font-mono-num text-[10px] text-zinc-400">
                      {doneCount}/{totalCount}
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 text-zinc-400 transition-transform duration-200 ${
                      isExpanded ? 'rotate-180 text-amber-300' : ''
                    }`}
                  />
                </div>
              </button>

              {/* Topic Progress Bar */}
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-900">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{
                    width: `${percent}%`,
                    background: isJava
                      ? 'linear-gradient(90deg, #991b1b, #ef4444)'
                      : 'linear-gradient(90deg, #b45309, #f5c542)',
                  }}
                />
              </div>

              {/* Expanded Tasks */}
              {isExpanded && (
                <div className="mt-3 space-y-2 border-t border-zinc-800/80 pt-3">
                  {isJava && quest.data.extraNotes && quest.data.extraNotes.length > 0 && (
                    <div className="rounded-xl border border-amber-500/20 bg-amber-950/15 p-2.5 text-xs text-amber-100/90">
                      <div className="mb-1 flex items-center gap-1.5 font-semibold text-amber-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        Key Focus (Not in playlist)
                      </div>
                      <ul className="list-disc space-y-0.5 pl-4 text-[11px] text-zinc-300">
                        {quest.data.extraNotes.map((note) => (
                          <li key={note}>{note}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Videos */}
                  {isJava &&
                    quest.data.videoNumbers.map((num) => {
                      const vid = VIDEO_BY_INDEX.get(num);
                      if (!vid) return null;
                      const checked = completedSet.has(vid.id);
                      return (
                        <div
                          key={vid.id}
                          className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-xs transition ${
                            checked
                              ? 'border-amber-500/30 bg-amber-950/15 text-zinc-400'
                              : 'border-zinc-800/80 bg-black/45 text-zinc-200 hover:border-zinc-700'
                          }`}
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-2.5">
                            <AnimatedCheckbox
                              checked={checked}
                              onClick={(e) => onToggleTask(vid.id, e)}
                              label={`Mark ${vid.title} complete`}
                            />
                            <PlayCircle className="h-3.5 w-3.5 shrink-0 text-red-400" />
                            <a
                              href={vid.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`truncate hover:text-amber-300 ${
                                checked ? 'line-through opacity-70' : ''
                              }`}
                            >
                              {vid.title}
                            </a>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <span className="font-mono-num rounded bg-red-950/60 px-1.5 py-0.5 text-[10px] font-semibold text-red-300">
                              +10 XP
                            </span>
                            <a
                              href={vid.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Watch ${vid.title}`}
                              className="text-zinc-500 transition hover:text-amber-300"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </div>
                      );
                    })}

                  {/* Extra LeetCode Java Interview Questions */}
                  {isJava &&
                    quest.data.extraQuestions.map((prob) => {
                      const checked = completedSet.has(prob.id);
                      return (
                        <div
                          key={prob.id}
                          className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-xs transition ${
                            checked
                              ? 'border-amber-500/30 bg-amber-950/15 text-zinc-400'
                              : 'border-zinc-800/80 bg-black/45 text-zinc-200 hover:border-zinc-700'
                          }`}
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-2.5">
                            <AnimatedCheckbox
                              checked={checked}
                              onClick={(e) => onToggleTask(prob.id, e)}
                              label={`Mark ${prob.title} solved`}
                            />
                            <Code2 className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                            <a
                              href={prob.leetcodeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`truncate hover:text-amber-300 ${
                                checked ? 'line-through opacity-70' : ''
                              }`}
                            >
                              {prob.title}
                            </a>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <span className="rounded border border-amber-500/40 bg-amber-950/40 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                              Java LC +30 XP
                            </span>
                            <a
                              href={prob.leetcodeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Solve ${prob.title} on LeetCode`}
                              className="text-zinc-500 transition hover:text-amber-300"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </div>
                      );
                    })}

                  {/* DSA Problems (Easy -> Medium -> Hard) */}
                  {!isJava &&
                    quest.data.problems.map((prob) => {
                      const checked = completedSet.has(prob.id);
                      return (
                        <div
                          key={prob.id}
                          className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-xs transition ${
                            checked
                              ? 'border-amber-500/30 bg-amber-950/15 text-zinc-400'
                              : 'border-zinc-800/80 bg-black/45 text-zinc-200 hover:border-zinc-700'
                          }`}
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-2.5">
                            <AnimatedCheckbox
                              checked={checked}
                              onClick={(e) => onToggleTask(prob.id, e)}
                              label={`Mark ${prob.title} solved`}
                            />
                            <a
                              href={prob.leetcodeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`truncate hover:text-amber-300 ${
                                checked ? 'line-through opacity-70' : ''
                              }`}
                            >
                              {prob.title}
                            </a>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <span
                              className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${DIFF_BADGE[prob.difficulty]}`}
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
                              className="text-zinc-500 transition hover:text-amber-300"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
