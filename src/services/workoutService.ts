import { resolveMuscleGroup } from '../constants/muscleGroups';
import { STARTER_TEMPLATES } from '../data/starterTemplates';
import type {
  CustomExerciseRow,
  ExerciseNoteMap,
  MuscleGroup,
  TemplateExerciseItem,
  WorkoutExerciseEntry,
  WorkoutSession,
  WorkoutTemplate,
} from '../types';
import { supabase } from './supabase';

function getClient() {
  if (!supabase) {
    throw new Error('Supabase-yhteyttä ei ole määritetty.');
  }
  return supabase;
}

interface DbCustomExercise {
  id: string;
  user_id: string;
  name: string;
  muscle_group: string;
  created_at: string;
}

interface DbExerciseNote {
  exercise_key: string;
  note: string;
}

interface DbWorkoutTemplate {
  id: string;
  user_id: string;
  name: string;
  exercises: TemplateExerciseItem[] | null;
  created_at: string;
  updated_at: string;
}

interface DbWorkoutSession {
  id: string;
  user_id: string;
  template_id: string | null;
  template_name: string;
  started_at: string;
  completed_at: string;
  entries: WorkoutExerciseEntry[] | null;
}

function mapCustomExercise(row: DbCustomExercise): CustomExerciseRow {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    muscleGroup: resolveMuscleGroup(row.name, row.muscle_group),
    createdAt: row.created_at,
  };
}

function mapTemplate(row: DbWorkoutTemplate): WorkoutTemplate {
  const rawExercises = Array.isArray(row.exercises) ? row.exercises : [];
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    exercises: rawExercises.map((item) => ({
      ...item,
      muscleGroup: resolveMuscleGroup(item.exerciseName, item.muscleGroup),
    })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapSession(row: DbWorkoutSession): WorkoutSession {
  return {
    id: row.id,
    userId: row.user_id,
    templateId: row.template_id,
    templateName: row.template_name,
    startedAt: row.started_at,
    completedAt: row.completed_at,
    entries: Array.isArray(row.entries) ? row.entries : [],
  };
}

// ============================================================================
// Custom Exercises
// ============================================================================

export async function fetchCustomExercises(userId: string): Promise<CustomExerciseRow[]> {
  const client = getClient();
  const { data, error } = await client
    .from('custom_exercises')
    .select('id, user_id, name, muscle_group, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error('Omien liikkeiden lataaminen epäonnistui.');
  }
  return ((data ?? []) as DbCustomExercise[]).map(mapCustomExercise);
}

export async function createCustomExercise(
  userId: string,
  name: string,
  muscleGroup: MuscleGroup,
): Promise<CustomExerciseRow> {
  const client = getClient();
  const trimmedName = name.trim();
  const { data, error } = await client
    .from('custom_exercises')
    .insert({
      user_id: userId,
      name: trimmedName,
      muscle_group: muscleGroup,
    })
    .select('id, user_id, name, muscle_group, created_at')
    .single();

  if (error || !data) {
    throw new Error('Oman liikkeen tallentaminen epäonnistui.');
  }
  return mapCustomExercise(data as DbCustomExercise);
}

export async function deleteCustomExercise(userId: string, id: string): Promise<void> {
  const client = getClient();
  const { error } = await client
    .from('custom_exercises')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) {
    throw new Error('Oman liikkeen poistaminen epäonnistui.');
  }
}

// ============================================================================
// Exercise Notes
// ============================================================================

export async function fetchExerciseNotes(userId: string): Promise<ExerciseNoteMap> {
  const client = getClient();
  const { data, error } = await client
    .from('exercise_notes')
    .select('exercise_key, note')
    .eq('user_id', userId);

  if (error) {
    throw new Error('Liikemuistiinpanojen lataaminen epäonnistui.');
  }

  const map: ExerciseNoteMap = {};
  for (const row of (data ?? []) as DbExerciseNote[]) {
    if (row.note && row.note.trim().length > 0) {
      map[row.exercise_key] = row.note;
    }
  }
  return map;
}

export async function upsertExerciseNote(
  userId: string,
  exerciseKey: string,
  note: string,
): Promise<string> {
  const client = getClient();
  const trimmed = note.trim();

  if (!trimmed) {
    const { error } = await client
      .from('exercise_notes')
      .delete()
      .eq('user_id', userId)
      .eq('exercise_key', exerciseKey);

    if (error) {
      throw new Error('Muistiinpanon poistaminen epäonnistui.');
    }
    return '';
  }

  const { data, error } = await client
    .from('exercise_notes')
    .upsert(
      {
        user_id: userId,
        exercise_key: exerciseKey,
        note: trimmed,
      },
      { onConflict: 'user_id,exercise_key' },
    )
    .select('note')
    .single();

  if (error || !data) {
    throw new Error('Muistiinpanon tallentaminen epäonnistui.');
  }
  return (data as { note: string }).note;
}

// ============================================================================
// Workout Templates
// ============================================================================

export async function fetchWorkoutTemplates(userId: string): Promise<WorkoutTemplate[]> {
  const client = getClient();
  const { data, error } = await client
    .from('workout_templates')
    .select('id, user_id, name, exercises, created_at, updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });

  if (error) {
    throw new Error('Treenipohjien lataaminen epäonnistui.');
  }
  return ((data ?? []) as DbWorkoutTemplate[]).map(mapTemplate);
}

export async function createWorkoutTemplate(
  userId: string,
  name: string,
  exercises: TemplateExerciseItem[],
): Promise<WorkoutTemplate> {
  const client = getClient();
  const { data, error } = await client
    .from('workout_templates')
    .insert({
      user_id: userId,
      name: name.trim(),
      exercises,
    })
    .select('id, user_id, name, exercises, created_at, updated_at')
    .single();

  if (error || !data) {
    throw new Error('Treenipohjan luominen epäonnistui.');
  }
  return mapTemplate(data as DbWorkoutTemplate);
}

export async function updateWorkoutTemplate(
  userId: string,
  id: string,
  name: string,
  exercises: TemplateExerciseItem[],
): Promise<WorkoutTemplate> {
  const client = getClient();
  const { data, error } = await client
    .from('workout_templates')
    .update({
      name: name.trim(),
      exercises,
    })
    .eq('id', id)
    .eq('user_id', userId)
    .select('id, user_id, name, exercises, created_at, updated_at')
    .single();

  if (error || !data) {
    throw new Error('Treenipohjan päivittäminen epäonnistui.');
  }
  return mapTemplate(data as DbWorkoutTemplate);
}

export async function deleteWorkoutTemplate(userId: string, id: string): Promise<void> {
  const client = getClient();
  const { error } = await client
    .from('workout_templates')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) {
    throw new Error('Treenipohjan poistaminen epäonnistui.');
  }
}

export async function seedStarterTemplates(userId: string): Promise<WorkoutTemplate[]> {
  const client = getClient();
  const rowsToInsert = STARTER_TEMPLATES.map((tpl) => ({
    user_id: userId,
    name: tpl.name,
    exercises: tpl.exercises,
  }));

  const { data, error } = await client
    .from('workout_templates')
    .insert(rowsToInsert)
    .select('id, user_id, name, exercises, created_at, updated_at');

  if (error || !data) {
    throw new Error('Aloituspohjien lataaminen epäonnistui.');
  }
  return (data as DbWorkoutTemplate[]).map(mapTemplate);
}

// ============================================================================
// Workout Sessions
// ============================================================================

export async function fetchWorkoutSessions(
  userId: string,
  limit = 1000,
): Promise<WorkoutSession[]> {
  const client = getClient();
  const { data, error } = await client
    .from('workout_sessions')
    .select('id, user_id, template_id, template_name, started_at, completed_at, entries')
    .eq('user_id', userId)
    .order('completed_at', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error('Treenihistorian lataaminen epäonnistui.');
  }
  return ((data ?? []) as DbWorkoutSession[]).map(mapSession);
}

export interface CreateWorkoutSessionPayload {
  templateId: string | null;
  templateName: string;
  startedAt: string;
  completedAt: string;
  entries: WorkoutExerciseEntry[];
}

export async function createWorkoutSession(
  userId: string,
  payload: CreateWorkoutSessionPayload,
): Promise<WorkoutSession> {
  const client = getClient();
  const sanitizedEntries: WorkoutExerciseEntry[] = payload.entries.map((entry) => ({
    exerciseKey: entry.exerciseKey,
    exerciseName: entry.exerciseName,
    muscleGroup: entry.muscleGroup,
    sets: entry.sets.map((set) => ({
      id: set.id,
      weightKg: set.weightKg,
      reps: set.reps,
      completed: set.completed,
    })),
  }));

  const { data, error } = await client
    .from('workout_sessions')
    .insert({
      user_id: userId,
      template_id: payload.templateId,
      template_name: payload.templateName,
      started_at: payload.startedAt,
      completed_at: payload.completedAt,
      entries: sanitizedEntries,
    })
    .select('id, user_id, template_id, template_name, started_at, completed_at, entries')
    .single();

  if (error || !data) {
    throw new Error('Treenin tallentaminen epäonnistui.');
  }
  return mapSession(data as DbWorkoutSession);
}

export async function deleteWorkoutSession(userId: string, id: string): Promise<void> {
  const client = getClient();
  const { error } = await client
    .from('workout_sessions')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) {
    throw new Error('Treenin poistaminen epäonnistui.');
  }
}
