export const MUSCLE_GROUPS = [
  'Rinta',
  'Selkä',
  'Jalat',
  'Olkapäät',
  'Kädet',
  'Vatsa / Keskivartalo',
] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export interface Exercise {
  key: string;
  name: string;
  muscleGroup: MuscleGroup;
  aliases: string[];
  isCustom: boolean;
  customId?: string;
}

export interface CustomExerciseRow {
  id: string;
  userId: string;
  name: string;
  muscleGroup: MuscleGroup;
  createdAt: string;
}

export type ExerciseNoteMap = Record<string, string>;

export interface TemplateExerciseItem {
  exerciseKey: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  defaultSets?: number;
}

export interface WorkoutTemplate {
  id: string;
  userId: string;
  name: string;
  exercises: TemplateExerciseItem[];
  createdAt: string;
  updatedAt: string;
}

export interface LoggedSet {
  id: string;
  weightKg: number | null;
  reps: number | null;
  completed: boolean;
  suggestedReps?: number | null;
}

export interface WorkoutExerciseEntry {
  exerciseKey: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  sets: LoggedSet[];
}

export interface WorkoutSession {
  id: string;
  userId: string;
  templateId: string | null;
  templateName: string;
  startedAt: string;
  completedAt: string;
  entries: WorkoutExerciseEntry[];
}

export interface ActiveWorkoutDraft {
  templateId: string | null;
  templateName: string;
  startedAt: string;
  currentIndex: number;
  entries: WorkoutExerciseEntry[];
  lastSetCompletedAt?: string | null;
}

export interface ExerciseHistorySummary {
  completedAt: string;
  sets: Array<{
    weightKg: number | null;
    reps: number | null;
  }>;
}

export type AppTab = 'workouts' | 'exercises' | 'history';
