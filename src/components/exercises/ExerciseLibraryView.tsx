import { useMemo, useState } from 'react';
import { Plus, Search, StickyNote, Trash2, X } from 'lucide-react';
import { searchExercises } from '../../logic/exerciseSearch';
import { formatShortExerciseName } from '../../utils/formatExerciseName';
import {
  MUSCLE_GROUPS,
  type Exercise,
  type ExerciseNoteMap,
  type MuscleGroup,
} from '../../types';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { ErrorBanner } from '../ui/ErrorBanner';
import { ExerciseNoteModal } from '../workout/ExerciseNoteModal';
import { CreateCustomExerciseForm } from './CreateCustomExerciseForm';

interface ExerciseLibraryViewProps {
  exercises: Exercise[];
  notesByKey: ExerciseNoteMap;
  onCreateCustomExercise: (name: string, muscleGroup: MuscleGroup) => Promise<Exercise>;
  onDeleteCustomExercise: (customId: string) => Promise<void>;
  onSaveNote: (exerciseKey: string, note: string) => Promise<void>;
}

export function ExerciseLibraryView({
  exercises,
  notesByKey,
  onCreateCustomExercise,
  onDeleteCustomExercise,
  onSaveNote,
}: ExerciseLibraryViewProps) {
  const [query, setQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<MuscleGroup | 'Kaikki'>('Kaikki');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [noteTarget, setNoteTarget] = useState<Exercise | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Exercise | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(
    () => searchExercises(exercises, query, selectedGroup),
    [exercises, query, selectedGroup],
  );

  async function handleConfirmDelete() {
    if (!deleteTarget?.customId) return;
    setDeleting(true);
    setError(null);
    try {
      await onDeleteCustomExercise(deleteTarget.customId);
      setDeleteTarget(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Liikkeen poistaminen epäonnistui.',
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4 pb-24">
      <header className="flex items-center justify-between pt-2">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">Liikkeet</h1>
          <p className="text-xs text-zinc-400">
            {exercises.length} liikettä kirjastossa
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateForm((prev) => !prev)}
          className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 text-sm font-bold text-zinc-950 hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          <span>Oma liike</span>
        </button>
      </header>

      <ErrorBanner message={error} onDismiss={() => setError(null)} />

      {showCreateForm && (
        <CreateCustomExerciseForm
          initialName={query.trim()}
          initialMuscleGroup={selectedGroup === 'Kaikki' ? 'Rinta' : selectedGroup}
          onSubmit={async (name, group) => {
            await onCreateCustomExercise(name, group);
            setShowCreateForm(false);
            setQuery('');
          }}
          onCancel={() => setShowCreateForm(false)}
        />
      )}

      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Hae liikettä (esim. penkki, mave, kyykky)..."
            className="min-h-[48px] w-full rounded-xl border border-zinc-800 bg-zinc-900 pl-11 pr-10 text-base text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Tyhjennä haku"
              className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
          {(['Kaikki', ...MUSCLE_GROUPS] as const).map((group) => {
            const active = selectedGroup === group;
            return (
              <button
                key={group}
                type="button"
                onClick={() => setSelectedGroup(group)}
                className={`min-h-[38px] shrink-0 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-emerald-500 text-zinc-950'
                    : 'border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                {group}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 text-center">
          <p className="text-sm font-medium text-zinc-200">
            Hakusanalla ei löytynyt liikkeitä.
          </p>
          <button
            type="button"
            onClick={() => setShowCreateForm(true)}
            className="mt-4 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-bold text-zinc-950 hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" />
            <span>Lisää oma liike</span>
          </button>
        </div>
      ) : (
        <ul className="space-y-2">
          {filtered.map((exercise) => {
            const hasNote = (notesByKey[exercise.key] ?? '').trim().length > 0;
            return (
              <li
                key={exercise.key}
                className="flex items-center justify-between gap-2 rounded-xl border border-zinc-800/80 bg-zinc-900 px-3.5 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-center gap-2">
                    <p
                      title={exercise.name}
                      className="min-w-0 whitespace-nowrap truncate text-sm font-semibold text-white"
                    >
                      {formatShortExerciseName(exercise.name)}
                    </p>
                    {exercise.isCustom && (
                      <span className="shrink-0 rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                        Oma
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-400">{exercise.muscleGroup}</p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setNoteTarget(exercise)}
                    aria-label={`Muistiinpano: ${exercise.name}`}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                      hasNote
                        ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <StickyNote className="h-4 w-4" />
                  </button>

                  {exercise.isCustom && exercise.customId && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(exercise)}
                      aria-label={`Poista oma liike: ${exercise.name}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-rose-500/40 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ExerciseNoteModal
        open={noteTarget !== null}
        mode="edit"
        exerciseName={noteTarget?.name ?? ''}
        currentNote={noteTarget ? (notesByKey[noteTarget.key] ?? '') : ''}
        onSwitchMode={() => {}}
        onSaveNote={async (note) => {
          if (!noteTarget) return;
          await onSaveNote(noteTarget.key, note);
        }}
        onClose={() => setNoteTarget(null)}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Poistetaanko oma liike?"
        description={`Haluatko varmasti poistaa oman liikkeen "${deleteTarget?.name ?? ''}"? Aiemmat treenimerkinnät säilyvät historiassa.`}
        confirmLabel="Poista"
        cancelLabel="Peruuta"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
