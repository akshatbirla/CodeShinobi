export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type TaskKind = 'video' | 'dsa' | 'leetcode-java';

export interface VideoItem {
  id: string;
  index: number;
  title: string;
  url: string;
  videoId: string;
  thumbnail: string;
  xp: 10;
  topicId: string;
}

export interface ProblemItem {
  id: string;
  title: string;
  difficulty: Difficulty;
  xp: number;
  leetcodeUrl: string;
  neetcodeUrl?: string;
  topicId: string;
  kind: 'dsa' | 'leetcode-java';
}

export interface JavaTopicGroup {
  id: string;
  name: string;
  subtitle: string;
  stage: 1 | 2 | 3 | 4 | 5;
  videoNumbers: number[];
  isExtraDepth?: boolean;
  extraNotes?: string[];
  extraQuestions: ProblemItem[];
}

export interface DsaTopicGroup {
  id: string;
  order: number;
  name: string;
  stage: 1 | 2 | 3 | 4 | 5;
  problems: ProblemItem[];
}

export interface StageInfo {
  stage: 1 | 2 | 3 | 4 | 5;
  title: string;
  subtitle: string;
}

export interface AnimationSettings {
  animationSpeed: 'normal' | 'fast' | 'slow';
  windSpeed: 'slow' | 'normal' | 'off';
  katanaStyle: 'diagonal' | 'cross' | 'minimal';
  levelUpEffect: 'full' | 'banner';
  reduceMotion: boolean;
}

import type { GymBundle } from '../utils/gymStorage';

export interface TrackerState {
  completedIds: string[];
  activityDates: string[];
  bestStreak: number;
  settings: AnimationSettings;
  gym?: GymBundle | null;
  updatedAt: string | null;
}

export const TELUSKO_PLAYLIST_URL =
  'https://youtube.com/playlist?list=PLsyeobzWxl7pe_IiTfNyr55kwJPWbgxB5&si=AtJ_mc0OWIRfqtlR';
export const NEETCODE_ROADMAP_URL = 'https://neetcode.io/roadmap';
