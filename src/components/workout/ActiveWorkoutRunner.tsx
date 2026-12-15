import { useEffect, useMemo, useRef, useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  History,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  StickyNote,
  Timer,
  X,
} from 'lucide-react';
import { computeReorderedActiveIndex } from '../../logic/dnd';
import {
  buildInitialSetsForExercise,
  createSetId,
  formatRestClock,
  formatSetCompact,
  formatShortDateFi,
  formatWorkoutClock,
  getLastExercisePerformance,
} from '../../logic/workoutHistory';
import type {
  ActiveWorkoutDraft,
  Exercise,
  ExerciseNoteMap,
  LoggedSet,
  MuscleGroup,
  WorkoutExerciseEntry,
  WorkoutSession,
} from '../../types';
import { ExercisePickerModal } from '../exercises/ExercisePickerModal';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { ErrorBanner } from '../ui/ErrorBanner';
import { ExerciseNoteModal, type ExerciseNoteModalMode } from './ExerciseNoteModal';
import { ExerciseSwitcherModal } from './ExerciseSwitcherModal';
import { SetRow } from './SetRow';

interface ActiveWorkoutRunnerProps {
  draft: ActiveWorkoutDraft;
  exercises: Exercise[];
  sessions: WorkoutSession[];
  notesByKey: ExerciseNoteMap;
  onUpdateDraft: (next: ActiveWorkoutDraft) => void;
  onSaveNote: (exerciseKey: string, note: string) => Promise<void>;
  onCreateCustomExercise: (name: string, muscleGroup: MuscleGroup) => Promise<Exercise>;
  onFinishWorkout: (entries: WorkoutExerciseEntry[]) => Promise<void>;
  onCancelWorkout: () => void;
}

export function ActiveWorkoutRunner({
  draft,
  exercises,
  sessions,
  notesByKey,
  onUpdateDraft,
  onSaveNote,
  onCreateCustomExercise,
  onFinishWorkout,
  onCancelWorkout,
}: ActiveWorkoutRunnerProps) {
  const safeIndex =
    draft.entries.length === 0
      ? 0
      : Math.min(draft.currentIndex, draft.entries.length - 1);
  const currentEntry = draft.entries[safeIndex] ?? null;

  const [noteModalMode, setNoteModalMode] = useState<ExerciseNoteModalMode | null>(null);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(draft.entries.length === 0);
  const [confirmAbortOpen, setConfirmAbortOpen] = useState(false);
  const [removeExerciseIndex, setRemoveExerciseIndex] = useState<number | null>(null);
  const [editingSets, setEditingSets] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [finishPrompt, setFinishPrompt] = useState<'none' | 'auto_complete' | 'empty'>('none');
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    setEditingSets(false);
  }, [safeIndex, currentEntry?.exerciseKey]);

  // Track which (index + exerciseKey) visit has already triggered the automatic note modal
  const lastPromptedVisitRef = useRef<string | null>(null);

  useEffect(() => {
    if (!currentEntry) return;
    const visitKey = `${safeIndex}:${currentEntry.exerciseKey}`;
    if (lastPromptedVisitRef.current === visitKey) return;

    lastPromptedVisitRef.current = visitKey;
    const existingNote = (notesByKey[currentEntry.exerciseKey] ?? '').trim();
    if (existingNote.length > 0) {
      setNoteModalMode('view');
    } else {
      setNoteModalMode(null);
    }
  }, [safeIndex, currentEntry, notesByKey]);

  const lastPerformance = useMemo(() => {
    if (!currentEntry) return null;
    return getLastExercisePerformance(sessions, currentEntry.exerciseKey);
  }, [sessions, currentEntry]);

  const currentNote = currentEntry
    ? (notesByKey[currentEntry.exerciseKey] ?? '')
    : '';
  const hasNote = currentNote.trim().length > 0;
  const isLastExercise =
    draft.entries.length > 0 && safeIndex === draft.entries.length - 1;
  const progressPercent =
    draft.entries.length === 0
      ? 0
      : Math.round(((safeIndex + 1) / draft.entries.length) * 100);

  const startedMs = new Date(draft.startedAt).getTime();
  const workoutElapsedSec = Number.isFinite(startedMs)
    ? Math.max(0, Math.floor((nowMs - startedMs) / 1000))
    : 0;

  const lastSetMs = draft.lastSetCompletedAt
    ? new Date(draft.lastSetCompletedAt).getTime()
    : Number.NaN;
  const restElapsedSec = Number.isFinite(lastSetMs)
    ? Math.max(0, Math.floor((nowMs - lastSetMs) / 1000))
    : null;

  function updateCurrentSets(
    nextSets: LoggedSet[],
    lastSetCompletedAtPatch?: string | null,
  ) {
    if (!currentEntry) return;
    const nextEntries = draft.entries.map((entry, idx) =>
      idx === safeIndex ? { ...entry, sets: nextSets } : entry,
    );
    onUpdateDraft({
      ...draft,
      currentIndex: safeIndex,
      entries: nextEntries,
      ...(lastSetCompletedAtPatch !== undefined
        ? { lastSetCompletedAt: lastSetCompletedAtPatch }
        : {}),
    });
  }

  function handleSetChange(setIndex: number, updated: LoggedSet) {
    if (!currentEntry) return;
    const prevSet = currentEntry.sets[setIndex];
    const justCompleted = Boolean(prevSet && !prevSet.completed && updated.completed);
    const nextSets = currentEntry.sets.map((s, idx) =>
      idx === setIndex ? updated : s,
    );
    if (justCompleted) {
      const nowIso = new Date().toISOString();
      setNowMs(Date.now());
      updateCurrentSets(nextSets, nowIso);
      return;
    }
    updateCurrentSets(nextSets);
  }

  function handleResetRestTimer() {
    const nowIso = new Date().toISOString();
    setNowMs(Date.now());
    onUpdateDraft({
      ...draft,
      lastSetCompletedAt: nowIso,
    });
  }

  function handleRemoveSet(setIndex: number) {
    if (!currentEntry || currentEntry.sets.length <= 1) return;
    const nextSets = currentEntry.sets.filter((_, idx) => idx !== setIndex);
    updateCurrentSets(nextSets);
  }

  function handleAddSet() {
    if (!currentEntry) return;
    const prevSet = currentEntry.sets[currentEntry.sets.length - 1];
    const nextSet: LoggedSet = {
      id: createSetId(),
      weightKg: prevSet ? prevSet.weightKg : null,
      reps: prevSet ? prevSet.reps : null,
      suggestedReps: prevSet ? prevSet.suggestedReps : null,
      completed: false,
    };
    updateCurrentSets([...currentEntry.sets, nextSet]);
  }

  function handleAddExercisesToWorkout(selected: Exercise[]) {
    if (selected.length === 0) {
      setPickerOpen(false);
      return;
    }

    const addedEntries: WorkoutExerciseEntry[] = selected.map((exercise) => {
      const lastPerf = getLastExercisePerformance(sessions, exercise.key);
      return {
        exerciseKey: exercise.key,
        exerciseName: exercise.name,
        muscleGroup: exercise.muscleGroup,
        sets: buildInitialSetsForExercise(lastPerf, 3),
      };
    });

    const nextEntries = [...draft.entries, ...addedEntries];
    const nextIndex = draft.entries.length;
    setPickerOpen(false);
    onUpdateDraft({
      ...draft,
      currentIndex: nextIndex,
      entries: nextEntries,
    });
  }

  function handleConfirmRemoveExercise() {
    if (removeExerciseIndex === null) return;
    const targetIdx = removeExerciseIndex;
    const nextEntries = draft.entries.filter((_, idx) => idx !== targetIdx);

    let nextIndex = 0;
    if (nextEntries.length === 0) {
      lastPromptedVisitRef.current = null;
      setSwitcherOpen(false);
    } else if (targetIdx < safeIndex) {
      nextIndex = safeIndex - 1;
      lastPromptedVisitRef.current = `${nextIndex}:${nextEntries[nextIndex].exerciseKey}`;
    } else if (targetIdx === safeIndex) {
      nextIndex = Math.min(safeIndex, nextEntries.length - 1);
    } else {
      nextIndex = safeIndex;
    }

    setRemoveExerciseIndex(null);
    onUpdateDraft({
      ...draft,
      currentIndex: nextIndex,
      entries: nextEntries,
    });
  }

  const removeTargetEntry =
    removeExerciseIndex !== null
      ? (draft.entries[removeExerciseIndex] ?? null)
      : null;
  const removeTargetHasLoggedSets = removeTargetEntry
    ? removeTargetEntry.sets.some(
        (s) => s.completed || s.weightKg !== null || s.reps !== null,
      )
    : false;

  function handleJumpTo(index: number) {
    onUpdateDraft({
      ...draft,
      currentIndex: index,
    });
  }

  function handleReorderExercises(oldIndex: number, newIndex: number) {
    if (
      oldIndex < 0 ||
      newIndex < 0 ||
      oldIndex >= draft.entries.length ||
      newIndex >= draft.entries.length ||
      oldIndex === newIndex
    ) {
      return;
    }

    const nextEntries = arrayMove(draft.entries, oldIndex, newIndex);
    const nextIndex = computeReorderedActiveIndex(safeIndex, oldIndex, newIndex);
    const activeAfter = nextEntries[nextIndex];
    if (activeAfter) {
      lastPromptedVisitRef.current = `${nextIndex}:${activeAfter.exerciseKey}`;
    }

    onUpdateDraft({
      ...draft,
      currentIndex: nextIndex,
      entries: nextEntries,
    });
  }

  async function executeFinish(entriesToSave: WorkoutExerciseEntry[]) {
    setError(null);
    setFinishing(true);
    try {
      await onFinishWorkout(entriesToSave);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Treenin tallentaminen epäonnistui.',
      );
      setFinishing(false);
    }
  }

  function handleFinishClick() {
    const completedCount = draft.entries.reduce(
      (sum, entry) => sum + entry.sets.filter((s) => s.completed).length,
      0,
    );
    if (completedCount > 0) {
      void executeFinish(draft.entries);
      return;
    }

    const hasTypedData = draft.entries.some((entry) =>
      entry.sets.some((s) => s.weightKg !== null || s.reps !== null),
    );
    setFinishPrompt(hasTypedData ? 'auto_complete' : 'empty');
  }

  async function handleConfirmAutoCompleteFinish() {
    const updatedEntries: WorkoutExerciseEntry[] = draft.entries.map((entry) => ({
      ...entry,
      sets: entry.sets.map((s) =>
        s.weightKg !== null || s.reps !== null
          ? {
              ...s,
              reps: s.reps ?? s.suggestedReps ?? null,
              completed: true,
            }
          : s,
      ),
    }));
    setFinishPrompt('none');
    await executeFinish(updatedEntries);
  }

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col bg-zinc-950 text-zinc-50">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-20 border-b border-zinc-800/90 bg-zinc-950/95 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <button
            type="button"
            onClick={() => setConfirmAbortOpen(true)}
            aria-label="Keskeytä treeni"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="min-w-0 flex-1 text-center">
            <p className="truncate text-xs font-medium text-zinc-400">
              {draft.templateName}
            </p>
            {draft.entries.length > 0 && (
              <button
                type="button"
                onClick={() => setSwitcherOpen(true)}
                className="mt-0.5 inline-flex min-h-[34px] items-center gap-1 rounded-full border border-zinc-700 bg-zinc-900 px-3 text-xs font-bold text-white hover:border-emerald-500/60"
              >
                <span>
                  Liike {safeIndex + 1} / {draft.entries.length}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-emerald-400" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            aria-label="Lisää liike treeniin"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-emerald-400 hover:bg-zinc-800"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>

        {/* Workout Timer & Rest Timer */}
        <div className="flex flex-col items-center justify-center border-t border-zinc-800/70 bg-zinc-950/90 px-4 py-2">
          <div
            aria-label="Treenin kokonaisaika"
            className="flex items-center gap-1.5 text-base font-extrabold tabular-nums tracking-tight text-white"
          >
            <Clock className="h-3.5 w-3.5 text-emerald-400" />
            <span>{formatWorkoutClock(workoutElapsedSec)}</span>
          </div>

          <button
            type="button"
            onClick={handleResetRestTimer}
            title="Nollaa sarjojen välinen ajastin"
            aria-label="Sarjojen välinen aika, napauta nollataksesi"
            className={`mt-0.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums transition-colors ${
              restElapsedSec !== null
                ? 'text-emerald-300 hover:bg-zinc-900'
                : 'text-zinc-500 hover:bg-zinc-900'
            }`}
          >
            <Timer className="h-3 w-3 shrink-0" />
            <span>
              Sarjojen väli:{' '}
              {restElapsedSec !== null ? formatRestClock(restElapsedSec) : '0:00'}
            </span>
            {restElapsedSec !== null && (
              <RotateCcw className="h-3 w-3 shrink-0 opacity-75" />
            )}
          </button>
        </div>

        {/* Progress Bar */}
        <div className="h-1 w-full bg-zinc-900">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 space-y-4 px-4 py-4 pb-32">
        <ErrorBanner message={error} onDismiss={() => setError(null)} />

        {!currentEntry ? (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-7 text-center">
            <h2 className="text-lg font-bold text-white">Vapaa treeni</h2>
            <p className="mt-1.5 text-sm text-zinc-400">
              Lisää ensimmäinen liike aloittaaksesi sarjojen kirjaamisen.
            </p>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="mt-5 inline-flex min-h-[50px] items-center gap-2 rounded-xl bg-emerald-500 px-5 text-base font-bold text-zinc-950 hover:bg-emerald-400"
            >
              <Plus className="h-5 w-5" />
              <span>Lisää ensimmäinen liike</span>
            </button>
          </div>
        ) : (
          <>
            {/* Exercise Title & Note Button */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <span className="inline-block rounded-md bg-zinc-800 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                  {currentEntry.muscleGroup}
                </span>
                <h1 className="mt-1.5 text-2xl font-extrabold leading-tight tracking-tight text-white">
                  {currentEntry.exerciseName}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => setNoteModalMode(hasNote ? 'view' : 'edit')}
                aria-label="Liikemuistiinpano"
                className={`flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                  hasNote
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                    : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <StickyNote className="h-4 w-4" />
                <span>Muistiinpano</span>
              </button>
            </div>

            {/* Previous Performance ("Viimeksi") */}
            <section className="rounded-2xl border border-zinc-800 bg-zinc-900/80 px-4 py-3.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
                <History className="h-3.5 w-3.5 text-emerald-400" />
                <span>
                  {lastPerformance
                    ? `Viimeksi (${formatShortDateFi(lastPerformance.completedAt)})`
                    : 'Viimeksi'}
                </span>
              </div>

              {lastPerformance ? (
                <p className="mt-1.5 text-sm font-semibold leading-relaxed text-zinc-100">
                  {lastPerformance.sets
                    .map((s) => formatSetCompact(s.weightKg, s.reps))
                    .join('  |  ')}
                </p>
              ) : (
                <p className="mt-1 text-sm text-zinc-500">Ei aiempaa kirjausta</p>
              )}
            </section>

            {/* Today's Sets ("Tänään") */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Tänään
                </h2>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-500">
                    {currentEntry.sets.filter((s) => s.completed).length} /{' '}
                    {currentEntry.sets.length} tehty
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingSets((prev) => !prev)}
                    aria-pressed={editingSets}
                    aria-label={
                      editingSets ? 'Lopeta sarjojen muokkaus' : 'Muokkaa sarjoja'
                    }
                    title="Muokkaa sarjoja"
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                      editingSets
                        ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    {editingSets ? (
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    ) : (
                      <Pencil className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {currentEntry.sets.map((set, idx) => (
                  <SetRow
                    key={set.id}
                    index={idx}
                    set={set}
                    canRemove={editingSets && currentEntry.sets.length > 1}
                    onChange={(updated) => handleSetChange(idx, updated)}
                    onRemove={() => handleRemoveSet(idx)}
                  />
                ))}
              </div>

              {editingSets && (
                <button
                  type="button"
                  onClick={handleAddSet}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-700 bg-zinc-900/50 text-sm font-semibold text-zinc-200 hover:border-emerald-500/50 hover:text-emerald-300"
                >
                  <Plus className="h-4 w-4" />
                  <span>Lisää sarja</span>
                </button>
              )}
            </section>
          </>
        )}
      </main>

      {/* Sticky Bottom Thumb-Zone Navigation */}
      {currentEntry && (
        <footer className="fixed bottom-0 left-0 right-0 z-20 border-t border-zinc-800 bg-zinc-950/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-md items-center gap-3 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={() => handleJumpTo(Math.max(0, safeIndex - 1))}
              disabled={safeIndex === 0 || finishing}
              className="flex min-h-[52px] items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-4 text-sm font-bold text-zinc-100 hover:bg-zinc-800 disabled:opacity-35"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Edellinen</span>
            </button>

            {isLastExercise ? (
              <button
                type="button"
                onClick={handleFinishClick}
                disabled={finishing}
                className="flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-base font-extrabold text-zinc-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 active:bg-emerald-600 disabled:opacity-60"
              >
                {finishing ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Check className="h-5 w-5 stroke-[2.75]" />
                )}
                <span>Viimeistele treeni</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  handleJumpTo(Math.min(draft.entries.length - 1, safeIndex + 1))
                }
                disabled={finishing}
                className="flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-base font-extrabold text-zinc-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 active:bg-emerald-600 disabled:opacity-60"
              >
                <span>Seuraava liike</span>
                <ArrowRight className="h-5 w-5 stroke-[2.5]" />
              </button>
            )}
          </div>
        </footer>
      )}

      {/* Automatic / Manual Note Modal */}
      <ExerciseNoteModal
        open={noteModalMode !== null && currentEntry !== null}
        mode={noteModalMode ?? 'view'}
        exerciseName={currentEntry?.exerciseName ?? ''}
        currentNote={currentNote}
        onSwitchMode={(mode) => setNoteModalMode(mode)}
        onSaveNote={async (note) => {
          if (!currentEntry) return;
          await onSaveNote(currentEntry.exerciseKey, note);
        }}
        onClose={() => setNoteModalMode(null)}
      />

      {/* Exercise Switcher */}
      <ExerciseSwitcherModal
        open={switcherOpen}
        entries={draft.entries}
        currentIndex={safeIndex}
        onJumpTo={handleJumpTo}
        onReorderExercises={handleReorderExercises}
        onRequestRemoveExercise={(idx) => setRemoveExerciseIndex(idx)}
        onAddExercise={() => setPickerOpen(true)}
        onClose={() => setSwitcherOpen(false)}
      />

      {/* Remove Exercise Confirmation */}
      <ConfirmDialog
        open={removeTargetEntry !== null}
        title="Poistetaanko liike?"
        description={
          removeTargetHasLoggedSets
            ? `Haluatko varmasti poistaa liikkeen "${removeTargetEntry?.exerciseName ?? ''}" tästä treenistä? Myös liikkeelle kirjatut sarjat poistetaan.`
            : `Haluatko varmasti poistaa liikkeen "${removeTargetEntry?.exerciseName ?? ''}" tästä treenistä?`
        }
        confirmLabel="Poista"
        cancelLabel="Peruuta"
        variant="danger"
        onConfirm={handleConfirmRemoveExercise}
        onCancel={() => setRemoveExerciseIndex(null)}
      />

      {/* Add Extra Exercise Modal */}
      <ExercisePickerModal
        open={pickerOpen}
        exercises={exercises}
        title="Lisää liikkeitä treeniin"
        onSelect={handleAddExercisesToWorkout}
        onCreateCustomExercise={onCreateCustomExercise}
        onClose={() => setPickerOpen(false)}
      />

      {/* Abort Confirmation */}
      <ConfirmDialog
        open={confirmAbortOpen}
        title="Keskeytetäänkö treeni?"
        description="Tämän treenin kirjaamattomat tiedot poistetaan, eikä treeniä tallenneta historiaan."
        confirmLabel="Hylkää treeni"
        cancelLabel="Jatka treeniä"
        onConfirm={() => {
          setConfirmAbortOpen(false);
          onCancelWorkout();
        }}
        onCancel={() => setConfirmAbortOpen(false)}
      />

      {/* Finish Edge Case Confirmation */}
      <ConfirmDialog
        open={finishPrompt === 'auto_complete'}
        title="Merkitäänkö sarjat tehdyiksi?"
        description="Olet syöttänyt painoja tai toistoja, mutta yhtään sarjaa ei ole kuitattu tehdyksi. Merkitäänkö täytetyt sarjat tehdyiksi ja tallennetaan treeni?"
        confirmLabel="Tallenna treeni"
        cancelLabel="Jatka treeniä"
        variant="primary"
        busy={finishing}
        onConfirm={() => void handleConfirmAutoCompleteFinish()}
        onCancel={() => setFinishPrompt('none')}
      />

      <ConfirmDialog
        open={finishPrompt === 'empty'}
        title="Et ole kirjannut yhtään sarjaa"
        description="Haluatko jatkaa treeniä vai hylätä tyhjän treenin?"
        confirmLabel="Hylkää treeni"
        cancelLabel="Jatka treeniä"
        variant="danger"
        onConfirm={() => {
          setFinishPrompt('none');
          onCancelWorkout();
        }}
        onCancel={() => setFinishPrompt('none')}
      />
    </div>
  );
}
