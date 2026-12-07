import {
  EXERCISE_BY_SLUG,
  GYM_WORKOUTS,
  ROTATION_ORDER,
  type GymMuscleGroup,
  type WorkoutId,
} from '../data/gymData';
import { getLocalDateStr, shiftDateStr } from './xp';

export interface GymState {
  currentWorkoutId: WorkoutId;
  totalXp: number;
  streak: number;
  lastTrainedDate: string | null;
  activeTickedSlugs: string[];
  activeAptSlugs: string[];
  lockedDate: string | null;
}

export interface ExerciseLogEntry {
  lastWeight: number | null;
  lastReps: string;
  prWeight: number | null;
  updatedAt: string;
}

export type ExerciseLogsMap = Record<string, ExerciseLogEntry>;

export interface WorkoutSessionRecord {
  id: string;
  date: string;
  workoutId: WorkoutId;
  doneSlugs: string[];
  plannedSlugs: string[];
  missedSlugs: string[];
  xpEarned: number;
}

export interface AptLogRecord {
  date: string;
  xpEarned: number;
}

const KEYS = {
  STATE: 'gym_state',
  LOGS: 'gym_exercise_logs',
  SESSIONS: 'gym_workout_sessions',
  APT: 'gym_apt_logs',
  REST: 'gym_rest_days',
} as const;

const DEFAULT_GYM_STATE: GymState = {
  currentWorkoutId: 'P1',
  totalXp: 0,
  streak: 0,
  lastTrainedDate: null,
  activeTickedSlugs: [],
  activeAptSlugs: [],
  lockedDate: null,
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export interface GymBundle {
  state: GymState;
  logs: ExerciseLogsMap;
  sessions: WorkoutSessionRecord[];
  aptLogs: AptLogRecord[];
  restDays: string[];
}

export function loadGymAll(): GymBundle {
  const state = { ...DEFAULT_GYM_STATE, ...safeRead<Partial<GymState>>(KEYS.STATE, {}) };
  const logs = safeRead<ExerciseLogsMap>(KEYS.LOGS, {});
  const sessions = safeRead<WorkoutSessionRecord[]>(KEYS.SESSIONS, []);
  const aptLogs = safeRead<AptLogRecord[]>(KEYS.APT, []);
  const restDays = safeRead<string[]>(KEYS.REST, []);
  return { state, logs, sessions, aptLogs, restDays };
}

export function applyGymBundle(bundle: GymBundle) {
  if (bundle.state) saveGymState({ ...DEFAULT_GYM_STATE, ...bundle.state });
  if (bundle.logs) saveExerciseLogs(bundle.logs);
  if (bundle.sessions) saveWorkoutSessions(bundle.sessions);
  if (bundle.aptLogs) saveAptLogs(bundle.aptLogs);
  if (bundle.restDays) saveRestDays(bundle.restDays);
}

export function saveGymState(state: GymState) {
  safeWrite(KEYS.STATE, state);
}

export function saveExerciseLogs(logs: ExerciseLogsMap) {
  safeWrite(KEYS.LOGS, logs);
}

export function saveWorkoutSessions(sessions: WorkoutSessionRecord[]) {
  safeWrite(KEYS.SESSIONS, sessions);
}

export function saveAptLogs(aptLogs: AptLogRecord[]) {
  safeWrite(KEYS.APT, aptLogs);
}

export function saveRestDays(restDays: string[]) {
  safeWrite(KEYS.REST, restDays);
}

export function getNextWorkoutId(current: WorkoutId): WorkoutId {
  const idx = ROTATION_ORDER.indexOf(current);
  return ROTATION_ORDER[(idx + 1) % ROTATION_ORDER.length];
}

export function computeGymLevel(totalXp: number) {
  const safeXp = Math.max(0, totalXp);
  return {
    level: Math.floor(safeXp / 100) + 1,
    levelXp: safeXp % 100,
    xpToNext: 100 - (safeXp % 100),
  };
}

export function computeGymStreak(
  sessions: WorkoutSessionRecord[],
  aptLogs: AptLogRecord[]
): number {
  const dates = new Set<string>([
    ...sessions.map((s) => s.date),
    ...aptLogs.map((a) => a.date),
  ]);
  const today = getLocalDateStr();
  const yesterday = shiftDateStr(today, -1);
  let cursor = dates.has(today) ? today : dates.has(yesterday) ? yesterday : null;
  let streak = 0;
  while (cursor && dates.has(cursor)) {
    streak += 1;
    cursor = shiftDateStr(cursor, -1);
  }
  return streak;
}

export function getWeekStartDateStr(): string {
  const now = new Date();
  const day = now.getDay(); // 0 = Sun, 1 = Mon
  const diffToMon = day === 0 ? -6 : 1 - day;
  const mon = new Date(now);
  mon.setDate(now.getDate() + diffToMon);
  return getLocalDateStr(mon);
}

export function computeWeeklyStats(sessions: WorkoutSessionRecord[]) {
  const weekStart = getWeekStartDateStr();
  const thisWeek = sessions.filter((s) => s.date >= weekStart);
  const daysTrained = new Set(thisWeek.map((s) => s.date)).size;

  const muscleSets: Record<GymMuscleGroup, number> = {
    Chest: 0,
    Back: 0,
    Shoulders: 0,
    Biceps: 0,
    Triceps: 0,
    Legs: 0,
    Core: 0,
    APT: 0,
  };

  for (const session of thisWeek) {
    for (const slug of session.doneSlugs) {
      const ex = EXERCISE_BY_SLUG.get(slug);
      if (ex) {
        muscleSets[ex.muscleGroup] += ex.setsCount;
      }
    }
  }

  return {
    daysTrained,
    thisWeekSessions: thisWeek,
    muscleSets,
  };
}

export function getPlannedSlugsForWorkout(workoutId: WorkoutId): string[] {
  const w = GYM_WORKOUTS[workoutId];
  return w.coreFinisherSlug ? [...w.exerciseSlugs, w.coreFinisherSlug] : [...w.exerciseSlugs];
}
