import { JAVA_TOPICS } from '../data/javaCurriculum';
import { DSA_TOPICS } from '../data/neetcode250';
import { TELUSKO_VIDEOS } from '../data/teluskoVideos';

const XP_MAP = new Map<string, number>();
const JAVA_TASK_IDS = new Set<string>();
const DSA_TASK_IDS = new Set<string>();

for (const v of TELUSKO_VIDEOS) {
  XP_MAP.set(v.id, v.xp);
  JAVA_TASK_IDS.add(v.id);
}

for (const jt of JAVA_TOPICS) {
  for (const q of jt.extraQuestions) {
    XP_MAP.set(q.id, q.xp);
    JAVA_TASK_IDS.add(q.id);
  }
}

for (const dt of DSA_TOPICS) {
  for (const p of dt.problems) {
    XP_MAP.set(p.id, p.xp);
    DSA_TASK_IDS.add(p.id);
  }
}

export const TOTAL_JAVA_TASKS = JAVA_TASK_IDS.size;
export const TOTAL_DSA_TASKS = DSA_TASK_IDS.size;
export const TOTAL_ALL_TASKS = TOTAL_JAVA_TASKS + TOTAL_DSA_TASKS;
export const MAX_TOTAL_XP = Array.from(XP_MAP.values()).reduce((sum, v) => sum + v, 0);
export const MAX_LEVEL = Math.floor(MAX_TOTAL_XP / 100) + 1;

export function getTaskXp(id: string): number {
  return XP_MAP.get(id) ?? 0;
}

export function getLocalDateStr(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftDateStr(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return getLocalDateStr(dt);
}

export function computeStreak(activityDates: string[], storedBest: number) {
  const set = new Set(activityDates);
  const today = getLocalDateStr();
  const yesterday = shiftDateStr(today, -1);

  const hasToday = set.has(today);
  let cursor = hasToday ? today : set.has(yesterday) ? yesterday : null;
  let currentStreak = 0;

  while (cursor && set.has(cursor)) {
    currentStreak += 1;
    cursor = shiftDateStr(cursor, -1);
  }

  const bestStreak = Math.max(storedBest, currentStreak);
  return {
    currentStreak,
    bestStreak,
    hasTickedToday: hasToday,
  };
}

export function computeStats(completedIds: string[]) {
  const completedSet = new Set(completedIds);
  let totalXp = 0;
  let javaDone = 0;
  let dsaDone = 0;

  for (const id of completedSet) {
    totalXp += getTaskXp(id);
    if (JAVA_TASK_IDS.has(id)) javaDone += 1;
    if (DSA_TASK_IDS.has(id)) dsaDone += 1;
  }

  const level = Math.floor(totalXp / 100) + 1;
  const levelXp = totalXp % 100;
  const xpToNext = 100 - levelXp;

  const javaPercent = TOTAL_JAVA_TASKS ? Math.round((javaDone / TOTAL_JAVA_TASKS) * 100) : 0;
  const dsaPercent = TOTAL_DSA_TASKS ? Math.round((dsaDone / TOTAL_DSA_TASKS) * 100) : 0;
  const totalDone = javaDone + dsaDone;
  const totalPercent = TOTAL_ALL_TASKS ? Math.round((totalDone / TOTAL_ALL_TASKS) * 100) : 0;

  return {
    totalXp,
    level,
    levelXp,
    xpToNext,
    javaDone,
    dsaDone,
    totalDone,
    javaPercent,
    dsaPercent,
    totalPercent,
  };
}
