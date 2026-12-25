import { resolveMuscleGroup } from '../constants/muscleGroups';
import {
  MUSCLE_GROUPS,
  type Exercise,
  type MuscleGroup,
  type WorkoutSession,
} from '../types';

export type VolumeTimeframe = '7d' | '30d' | 'year' | 'all';
export type VolumeTier = 0 | 1 | 2 | 3 | 4 | 5;

export const VOLUME_TIMEFRAMES: Array<{ id: VolumeTimeframe; label: string }> = [
  { id: '7d', label: '7 pv' },
  { id: '30d', label: '30 pv' },
  { id: 'year', label: 'Vuosi' },
  { id: 'all', label: 'Kaikki' },
];

export const VOLUME_TIER_LABELS: Record<VolumeTier, string> = {
  0: 'Ei treenattu',
  1: 'Erittäin vähän',
  2: 'Ylläpito',
  3: 'Hyvä',
  4: 'Optimaalinen',
  5: 'Täysi volyymi',
};

export const VOLUME_TIER_ORDER: VolumeTier[] = [0, 1, 2, 3, 4, 5];

export interface ContributingExercise {
  exerciseKey: string;
  exerciseName: string;
  completedSets: number;
}

export interface MuscleGroupVolumeItem {
  muscleGroup: MuscleGroup;
  completedSets: number;
  tier: VolumeTier;
  progressPercent: number;
  exercises: ContributingExercise[];
}

export interface MuscleVolumeSummary {
  timeframe: VolumeTimeframe;
  totalWorkouts: number;
  totalCompletedSets: number;
  byMuscleGroup: Record<MuscleGroup, MuscleGroupVolumeItem>;
  orderedGroups: MuscleGroupVolumeItem[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

function getTimeframeCutoffMs(timeframe: VolumeTimeframe, nowMs: number): number | null {
  if (timeframe === '7d') return nowMs - 7 * DAY_MS;
  if (timeframe === '30d') return nowMs - 30 * DAY_MS;
  if (timeframe === 'year') return nowMs - 365 * DAY_MS;
  return null;
}

function computeTier(sets: number, timeframe: VolumeTimeframe, maxSets: number): VolumeTier {
  if (sets <= 0) return 0;

  if (timeframe === '7d') {
    if (sets <= 3) return 1;
    if (sets <= 6) return 2;
    if (sets <= 10) return 3;
    if (sets <= 14) return 4;
    return 5;
  }

  if (timeframe === '30d') {
    if (sets <= 12) return 1;
    if (sets <= 24) return 2;
    if (sets <= 40) return 3;
    if (sets <= 56) return 4;
    return 5;
  }

  if (timeframe === 'year') {
    if (sets <= 156) return 1;
    if (sets <= 312) return 2;
    if (sets <= 520) return 3;
    if (sets <= 728) return 4;
    return 5;
  }

  // 'all' — relative quintiles against the user's highest-volume muscle group
  if (maxSets <= 0) return 0;
  const pct = Math.round((sets / maxSets) * 100);
  if (pct <= 20) return 1;
  if (pct <= 40) return 2;
  if (pct <= 60) return 3;
  if (pct <= 80) return 4;
  return 5;
}

function getFullThreshold(timeframe: VolumeTimeframe, maxSets: number): number {
  if (timeframe === '7d') return 15;
  if (timeframe === '30d') return 57;
  if (timeframe === 'year') return 729;
  return maxSets;
}

/**
 * Formats Finnish set count cleanly (e.g. "1 sarja", "8 sarjaa").
 */
export function formatSetCountFi(count: number): string {
  return count === 1 ? '1 sarja' : `${count} sarjaa`;
}

/**
 * Aggregates completed sets per primary unified muscle group and exercise
 * within the given timeframe, seamlessly resolving legacy broad labels.
 */
export function aggregateMuscleVolume(
  sessions: WorkoutSession[],
  exercises: Exercise[],
  timeframe: VolumeTimeframe,
  nowMs = Date.now(),
): MuscleVolumeSummary {
  const exerciseByKey = new Map<string, Exercise>();
  for (const ex of exercises) {
    exerciseByKey.set(ex.key, ex);
  }

  const cutoffMs = getTimeframeCutoffMs(timeframe, nowMs);

  const setCounts = {} as Record<MuscleGroup, number>;
  const exerciseMaps = {} as Record<MuscleGroup, Map<string, ContributingExercise>>;

  for (const group of MUSCLE_GROUPS) {
    setCounts[group] = 0;
    exerciseMaps[group] = new Map();
  }

  let totalWorkouts = 0;
  let totalCompletedSets = 0;

  for (const session of sessions) {
    const completedMs = new Date(session.completedAt).getTime();
    if (cutoffMs !== null && (!Number.isFinite(completedMs) || completedMs < cutoffMs)) {
      continue;
    }

    let sessionHadCompletedSet = false;

    for (const entry of session.entries) {
      const doneCount = entry.sets.filter((set) => set.completed).length;
      if (doneCount <= 0) continue;

      sessionHadCompletedSet = true;
      totalCompletedSets += doneCount;

      const catalogExercise = exerciseByKey.get(entry.exerciseKey);
      const displayName = catalogExercise?.name ?? entry.exerciseName;
      const group = catalogExercise
        ? catalogExercise.muscleGroup
        : resolveMuscleGroup(entry.exerciseName, entry.muscleGroup);

      setCounts[group] += doneCount;

      const exKey = entry.exerciseKey || entry.exerciseName;
      const existing = exerciseMaps[group].get(exKey);

      if (existing) {
        existing.completedSets += doneCount;
      } else {
        exerciseMaps[group].set(exKey, {
          exerciseKey: exKey,
          exerciseName: displayName,
          completedSets: doneCount,
        });
      }
    }

    if (sessionHadCompletedSet) {
      totalWorkouts += 1;
    }
  }

  const maxSets = Math.max(0, ...MUSCLE_GROUPS.map((g) => setCounts[g]));
  const fullThreshold = getFullThreshold(timeframe, maxSets);

  const byMuscleGroup = {} as Record<MuscleGroup, MuscleGroupVolumeItem>;

  for (const group of MUSCLE_GROUPS) {
    const completedSets = setCounts[group];
    const tier = computeTier(completedSets, timeframe, maxSets);
    const progressPercent =
      completedSets <= 0 || fullThreshold <= 0
        ? 0
        : Math.min(100, Math.max(8, Math.round((completedSets / fullThreshold) * 100)));

    const contributing = Array.from(exerciseMaps[group].values()).sort((a, b) => {
      if (b.completedSets !== a.completedSets) return b.completedSets - a.completedSets;
      return a.exerciseName.localeCompare(b.exerciseName, 'fi');
    });

    byMuscleGroup[group] = {
      muscleGroup: group,
      completedSets,
      tier,
      progressPercent,
      exercises: contributing,
    };
  }

  const orderedGroups = MUSCLE_GROUPS.map((group) => byMuscleGroup[group]).sort(
    (a, b) => {
      if (b.completedSets !== a.completedSets) return b.completedSets - a.completedSets;
      return (
        MUSCLE_GROUPS.indexOf(a.muscleGroup) - MUSCLE_GROUPS.indexOf(b.muscleGroup)
      );
    },
  );

  return {
    timeframe,
    totalWorkouts,
    totalCompletedSets,
    byMuscleGroup,
    orderedGroups,
  };
}
