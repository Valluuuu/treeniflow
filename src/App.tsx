import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { AuthScreen } from './components/auth/AuthScreen';
import { ExerciseLibraryView } from './components/exercises/ExerciseLibraryView';
import { HistoryView } from './components/history/HistoryView';
import { TemplatesView } from './components/templates/TemplatesView';
import { BottomNav } from './components/ui/BottomNav';
import { ErrorBanner } from './components/ui/ErrorBanner';
import { LoadingSpinner } from './components/ui/LoadingSpinner';
import { SetupRequiredScreen } from './components/ui/SetupRequiredScreen';
import { ActiveWorkoutRunner } from './components/workout/ActiveWorkoutRunner';
import { WorkoutSummaryScreen } from './components/workout/WorkoutSummaryScreen';
import { BUILT_IN_EXERCISES } from './data/exercises';
import { getDisplayName } from './logic/auth';
import {
  applyClearModeToDocument,
  loadClearMode,
  saveClearMode,
} from './logic/displayPreferences';
import {
  clearWorkoutDraft,
  loadWorkoutDraft,
  saveWorkoutDraft,
} from './logic/draftStorage';
import { mergeExercises } from './logic/exerciseSearch';
import {
  buildInitialSetsForExercise,
  getLastExercisePerformance,
} from './logic/workoutHistory';
import {
  getCurrentSession,
  onAuthStateChange,
  signOut,
} from './services/authService';
import { isSupabaseConfigured } from './services/supabase';
import {
  createCustomExercise,
  createWorkoutSession,
  createWorkoutTemplate,
  deleteCustomExercise,
  deleteWorkoutSession,
  deleteWorkoutTemplate,
  fetchCustomExercises,
  fetchExerciseNotes,
  fetchWorkoutSessions,
  fetchWorkoutTemplates,
  seedStarterTemplates,
  updateWorkoutTemplate,
  upsertExerciseNote,
} from './services/workoutService';
import type {
  ActiveWorkoutDraft,
  AppTab,
  CustomExerciseRow,
  Exercise,
  ExerciseNoteMap,
  MuscleGroup,
  TemplateExerciseItem,
  WorkoutExerciseEntry,
  WorkoutSession,
  WorkoutTemplate,
} from './types';

export function App() {
  const [clearMode, setClearMode] = useState<boolean>(() => loadClearMode());

  useEffect(() => {
    applyClearModeToDocument(clearMode);
    saveClearMode(clearMode);
  }, [clearMode]);

  function handleToggleClearMode() {
    setClearMode((prev) => !prev);
  }

  if (!isSupabaseConfigured) {
    return <SetupRequiredScreen />;
  }

  return (
    <AuthenticatedApp
      clearMode={clearMode}
      onToggleClearMode={handleToggleClearMode}
    />
  );
}

interface AuthenticatedAppProps {
  clearMode: boolean;
  onToggleClearMode: () => void;
}

function AuthenticatedApp({
  clearMode,
  onToggleClearMode,
}: AuthenticatedAppProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [customExercises, setCustomExercises] = useState<CustomExerciseRow[]>([]);
  const [notesByKey, setNotesByKey] = useState<ExerciseNoteMap>({});
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);

  const [activeTab, setActiveTab] = useState<AppTab>('workouts');
  const [activeDraft, setActiveDraft] = useState<ActiveWorkoutDraft | null>(null);
  const [completedSummary, setCompletedSummary] = useState<WorkoutSession | null>(
    null,
  );

  useEffect(() => {
    let mounted = true;
    void getCurrentSession().then((current) => {
      if (!mounted) return;
      setSession(current);
      setAuthReady(true);
    });

    const unsubscribe = onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const userId = session?.user.id ?? null;

  const loadUserData = useCallback(async (uid: string) => {
    setDataLoading(true);
    setDataError(null);
    try {
      const [customs, notes, loadedTemplates, loadedSessions] = await Promise.all([
        fetchCustomExercises(uid),
        fetchExerciseNotes(uid),
        fetchWorkoutTemplates(uid),
        fetchWorkoutSessions(uid),
      ]);
      setCustomExercises(customs);
      setNotesByKey(notes);
      setTemplates(loadedTemplates);
      setSessions(loadedSessions);

      const savedDraft = loadWorkoutDraft(uid);
      setActiveDraft(savedDraft);
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : 'Tietojen lataaminen epäonnistui.',
      );
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (userId) {
      void loadUserData(userId);
    } else {
      setCustomExercises([]);
      setNotesByKey({});
      setTemplates([]);
      setSessions([]);
      setActiveDraft(null);
      setCompletedSummary(null);
    }
  }, [userId, loadUserData]);

  const allExercises = useMemo(
    () => mergeExercises(BUILT_IN_EXERCISES, customExercises),
    [customExercises],
  );

  function updateAndPersistDraft(next: ActiveWorkoutDraft) {
    setActiveDraft(next);
    if (userId) {
      saveWorkoutDraft(userId, next);
    }
  }

  function handleStartTemplateWorkout(template: WorkoutTemplate) {
    const entries: WorkoutExerciseEntry[] = template.exercises.map((item) => {
      const lastPerf = getLastExercisePerformance(sessions, item.exerciseKey);
      return {
        exerciseKey: item.exerciseKey,
        exerciseName: item.exerciseName,
        muscleGroup: item.muscleGroup,
        sets: buildInitialSetsForExercise(lastPerf, item.defaultSets ?? 3),
      };
    });

    const draft: ActiveWorkoutDraft = {
      templateId: template.id,
      templateName: template.name,
      startedAt: new Date().toISOString(),
      currentIndex: 0,
      entries,
    };
    setCompletedSummary(null);
    updateAndPersistDraft(draft);
  }

  function handleStartBlankWorkout() {
    const draft: ActiveWorkoutDraft = {
      templateId: null,
      templateName: 'Vapaa treeni',
      startedAt: new Date().toISOString(),
      currentIndex: 0,
      entries: [],
    };
    setCompletedSummary(null);
    updateAndPersistDraft(draft);
  }

  async function handleCreateCustomExercise(
    name: string,
    muscleGroup: MuscleGroup,
  ): Promise<Exercise> {
    if (!userId) throw new Error('Kirjautuminen vaaditaan.');
    const createdRow = await createCustomExercise(userId, name, muscleGroup);
    setCustomExercises((prev) => [createdRow, ...prev]);
    return {
      key: `custom:${createdRow.id}`,
      name: createdRow.name,
      muscleGroup: createdRow.muscleGroup,
      aliases: [],
      isCustom: true,
      customId: createdRow.id,
    };
  }

  async function handleDeleteCustomExercise(customId: string) {
    if (!userId) return;
    await deleteCustomExercise(userId, customId);
    setCustomExercises((prev) => prev.filter((item) => item.id !== customId));
  }

  async function handleSaveNote(exerciseKey: string, note: string) {
    if (!userId) return;
    const saved = await upsertExerciseNote(userId, exerciseKey, note);
    setNotesByKey((prev) => {
      const next = { ...prev };
      if (saved.trim().length > 0) {
        next[exerciseKey] = saved;
      } else {
        delete next[exerciseKey];
      }
      return next;
    });
  }

  async function handleCreateTemplate(
    name: string,
    items: TemplateExerciseItem[],
  ) {
    if (!userId) return;
    const created = await createWorkoutTemplate(userId, name, items);
    setTemplates((prev) => [created, ...prev]);
  }

  async function handleUpdateTemplate(
    id: string,
    name: string,
    items: TemplateExerciseItem[],
  ) {
    if (!userId) return;
    const updated = await updateWorkoutTemplate(userId, id, name, items);
    setTemplates((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }

  async function handleDeleteTemplate(id: string) {
    if (!userId) return;
    await deleteWorkoutTemplate(userId, id);
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  }

  async function handleSeedStarterTemplates() {
    if (!userId) return;
    const seeded = await seedStarterTemplates(userId);
    setTemplates((prev) => [...seeded, ...prev]);
  }

  async function handleFinishWorkout(entries: WorkoutExerciseEntry[]) {
    if (!userId || !activeDraft) return;
    const savedSession = await createWorkoutSession(userId, {
      templateId: activeDraft.templateId,
      templateName: activeDraft.templateName,
      startedAt: activeDraft.startedAt,
      completedAt: new Date().toISOString(),
      entries,
    });
    clearWorkoutDraft(userId);
    setActiveDraft(null);
    setSessions((prev) => [savedSession, ...prev]);
    setCompletedSummary(savedSession);
  }

  function handleCancelWorkout() {
    if (userId) {
      clearWorkoutDraft(userId);
    }
    setActiveDraft(null);
  }

  async function handleDeleteSession(id: string) {
    if (!userId) return;
    await deleteWorkoutSession(userId, id);
    setSessions((prev) => prev.filter((s) => s.id !== id));
  }

  if (!authReady) {
    return <LoadingSpinner fullScreen label="Käynnistetään TreeniFlow..." />;
  }

  if (!session) {
    return (
      <AuthScreen
        clearMode={clearMode}
        onToggleClearMode={onToggleClearMode}
      />
    );
  }

  if (dataLoading && templates.length === 0 && sessions.length === 0) {
    return <LoadingSpinner fullScreen label="Ladataan treenitietoja..." />;
  }

  if (completedSummary) {
    return (
      <WorkoutSummaryScreen
        session={completedSummary}
        onDone={() => {
          setCompletedSummary(null);
          setActiveTab('workouts');
        }}
      />
    );
  }

  if (activeDraft) {
    return (
      <ActiveWorkoutRunner
        draft={activeDraft}
        exercises={allExercises}
        sessions={sessions}
        notesByKey={notesByKey}
        onUpdateDraft={updateAndPersistDraft}
        onSaveNote={handleSaveNote}
        onCreateCustomExercise={handleCreateCustomExercise}
        onFinishWorkout={handleFinishWorkout}
        onCancelWorkout={handleCancelWorkout}
      />
    );
  }

  const displayName = getDisplayName(session.user);

  return (
    <div className="mx-auto min-h-[100dvh] max-w-md bg-zinc-950 px-4 pt-3 text-zinc-50">
      {dataError && (
        <div className="mb-3">
          <ErrorBanner message={dataError} onDismiss={() => setDataError(null)} />
        </div>
      )}

      {activeTab === 'workouts' && (
        <TemplatesView
          displayName={displayName}
          clearMode={clearMode}
          onToggleClearMode={onToggleClearMode}
          templates={templates}
          exercises={allExercises}
          onStartTemplateWorkout={handleStartTemplateWorkout}
          onStartBlankWorkout={handleStartBlankWorkout}
          onCreateTemplate={handleCreateTemplate}
          onUpdateTemplate={handleUpdateTemplate}
          onDeleteTemplate={handleDeleteTemplate}
          onSeedStarterTemplates={handleSeedStarterTemplates}
          onCreateCustomExercise={handleCreateCustomExercise}
          onSignOut={signOut}
        />
      )}

      {activeTab === 'exercises' && (
        <ExerciseLibraryView
          exercises={allExercises}
          notesByKey={notesByKey}
          onCreateCustomExercise={handleCreateCustomExercise}
          onDeleteCustomExercise={handleDeleteCustomExercise}
          onSaveNote={handleSaveNote}
        />
      )}

      {activeTab === 'history' && (
        <HistoryView sessions={sessions} onDeleteSession={handleDeleteSession} />
      )}

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
    </div>
  );
}

export default App;
