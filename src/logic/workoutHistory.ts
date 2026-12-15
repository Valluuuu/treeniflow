import type {
  ExerciseHistorySummary,
  LoggedSet,
  WorkoutExerciseEntry,
  WorkoutSession,
} from '../types';

export function createSetId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `set_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Finds the most recent completed session containing logged sets for the given exerciseKey.
 */
export function getLastExercisePerformance(
  sessions: WorkoutSession[],
  exerciseKey: string,
): ExerciseHistorySummary | null {
  const sorted = [...sessions].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
  );

  for (const session of sorted) {
    const entry = session.entries.find((item) => item.exerciseKey === exerciseKey);
    if (!entry) continue;

    const validSets = entry.sets.filter(
      (set) => set.completed && (set.weightKg !== null || set.reps !== null),
    );
    if (validSets.length === 0) continue;

    return {
      completedAt: session.completedAt,
      sets: validSets.map((set) => ({
        weightKg: set.weightKg,
        reps: set.reps,
      })),
    };
  }

  return null;
}

/**
 * Pre-populates today's sets using the weights and set count from the previous session,
 * or creates `defaultCount` empty sets if no history exists.
 */
export function buildInitialSetsForExercise(
  lastPerf: ExerciseHistorySummary | null,
  defaultCount = 3,
): LoggedSet[] {
  if (lastPerf && lastPerf.sets.length > 0) {
    return lastPerf.sets.map((prev) => ({
      id: createSetId(),
      weightKg: prev.weightKg,
      reps: null,
      suggestedReps: prev.reps,
      completed: false,
    }));
  }

  const count = Math.max(1, defaultCount);
  return Array.from({ length: count }, () => ({
    id: createSetId(),
    weightKg: null,
    reps: null,
    suggestedReps: null,
    completed: false,
  }));
}

/**
 * Parses decimal input supporting both Finnish comma and dot separators.
 */
export function parseDecimalInput(value: string): number | null {
  const cleaned = value.trim().replace(',', '.');
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.round(parsed * 100) / 100;
}

/**
 * Parses integer input for reps.
 */
export function parseIntegerInput(value: string): number | null {
  const cleaned = value.trim();
  if (!cleaned) return null;
  const parsed = Number.parseInt(cleaned, 10);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
}

/**
 * Formats a weight value cleanly in Finnish style (e.g. "80" or "82,5").
 */
export function formatWeight(kg: number | null): string {
  if (kg === null) return '–';
  const rounded = Math.round(kg * 100) / 100;
  return String(rounded).replace('.', ',');
}

/**
 * Formats a compact set summary like "80 kg × 8".
 */
export function formatSetCompact(weightKg: number | null, reps: number | null): string {
  const weightPart = weightKg !== null ? `${formatWeight(weightKg)} kg` : 'kehonpaino';
  const repsPart = reps !== null ? `${reps}` : '–';
  return `${weightPart} × ${repsPart}`;
}

/**
 * Formats an ISO date as short Finnish day.month. (e.g. "10.12.").
 */
export function formatShortDateFi(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getDate()}.${date.getMonth() + 1}.`;
}

/**
 * Formats an ISO timestamp in readable Finnish (e.g. "14.12.2026 klo 19.45").
 */
export function formatFullDateTimeFi(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const mins = String(date.getMinutes()).padStart(2, '0');
  return `${day}.${month}.${year} klo ${hours}.${mins}`;
}

/**
 * Formats elapsed duration between two ISO timestamps in Finnish.
 */
export function formatDurationFi(startedAt: string, completedAt: string): string {
  const startMs = new Date(startedAt).getTime();
  const endMs = new Date(completedAt).getTime();
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) {
    return '1 min';
  }
  const totalMinutes = Math.max(1, Math.round((endMs - startMs) / 60000));
  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours} t ${mins} min` : `${hours} t`;
}

/**
 * Formats total workout elapsed seconds as MM:SS or H:MM:SS.
 */
export function formatWorkoutClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;

  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Formats rest elapsed seconds between sets as M:SS.
 */
export function formatRestClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export interface SessionStats {
  completedSets: number;
  totalVolumeKg: number;
  exercisesWithSets: number;
}

/**
 * Computes completed set count, total volume (kg), and active exercise count.
 */
export function calculateSessionStats(entries: WorkoutExerciseEntry[]): SessionStats {
  let completedSets = 0;
  let totalVolumeKg = 0;
  let exercisesWithSets = 0;

  for (const entry of entries) {
    const doneSets = entry.sets.filter((s) => s.completed);
    if (doneSets.length > 0) {
      exercisesWithSets += 1;
    }
    for (const set of doneSets) {
      completedSets += 1;
      if (set.weightKg !== null && set.reps !== null) {
        totalVolumeKg += set.weightKg * set.reps;
      }
    }
  }

  return {
    completedSets,
    totalVolumeKg: Math.round(totalVolumeKg),
    exercisesWithSets,
  };
}
