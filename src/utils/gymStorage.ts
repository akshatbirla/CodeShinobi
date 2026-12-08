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
  extraSlugs?: string[];
  totalWeightKg?: number;
}

export interface AptLogRecord {
  date: string;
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

export function computeSessionWeightKg(slugs: string[], logs: ExerciseLogsMap): number {
  let total = 0;
  for (const slug of slugs) {
    const w = logs[slug]?.lastWeight;
    const ex = EXERCISE_BY_SLUG.get(slug);
    if (typeof w === 'number' && w > 0) {
      total += w * (ex?.setsCount ?? 1);
    }
  }
  return Math.round(total);
}

export function computeWeeklyStats(
  sessions: WorkoutSessionRecord[],
  activeTodaySlugs: string[] = []
) {
  const weekStart = getWeekStartDateStr();
  const todayStr = getLocalDateStr();
  const thisWeek = sessions.filter((s) => s.date >= weekStart);
  const hasTodaySession = thisWeek.some((s) => s.date === todayStr);

  const attendedDates = new Set(thisWeek.map((s) => s.date));
  if (!hasTodaySession && activeTodaySlugs.length > 0) {
    attendedDates.add(todayStr);
  }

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

  let weeklyLoadKg = 0;

  for (const session of thisWeek) {
    weeklyLoadKg += session.totalWeightKg ?? 0;
    const allDone = Array.from(
      new Set([...session.doneSlugs, ...(session.extraSlugs ?? [])])
    );
    for (const slug of allDone) {
      const ex = EXERCISE_BY_SLUG.get(slug);
      if (ex) {
        muscleSets[ex.muscleGroup] += ex.setsCount;
      }
    }
  }

  if (!hasTodaySession && activeTodaySlugs.length > 0) {
    for (const slug of activeTodaySlugs) {
      const ex = EXERCISE_BY_SLUG.get(slug);
      if (ex) {
        muscleSets[ex.muscleGroup] += ex.setsCount;
      }
    }
  }

  return {
    daysTrained: attendedDates.size,
    thisWeekSessions: thisWeek,
    muscleSets,
    weeklyLoadKg,
  };
}

export function getPlannedSlugsForWorkout(workoutId: WorkoutId): string[] {
  const w = GYM_WORKOUTS[workoutId];
  return w.coreFinisherSlug ? [...w.exerciseSlugs, w.coreFinisherSlug] : [...w.exerciseSlugs];
}
