import { useEffect, useMemo, useState } from 'react';
import { Check, Plus, Search, X } from 'lucide-react';
import { searchExercises } from '../../logic/exerciseSearch';
import { formatShortExerciseName } from '../../utils/formatExerciseName';
import { MUSCLE_GROUPS, type Exercise, type MuscleGroup } from '../../types';
import { CreateCustomExerciseForm } from './CreateCustomExerciseForm';

interface ExercisePickerModalProps {
  open: boolean;
  exercises: Exercise[];
  title?: string;
  excludeKeys?: string[];
  onSelect: (exercises: Exercise[]) => void;
  onCreateCustomExercise: (name: string, muscleGroup: MuscleGroup) => Promise<Exercise>;
  onClose: () => void;
}

export function ExercisePickerModal({
  open,
  exercises,
  title = 'Valitse liikkeitä',
  excludeKeys = [],
  onSelect,
  onCreateCustomExercise,
  onClose,
}: ExercisePickerModalProps) {
  const [query, setQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<MuscleGroup | 'Kaikki'>('Kaikki');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedExercises, setSelectedExercises] = useState<Exercise[]>([]);

  useEffect(() => {
    if (open) {
      setSelectedExercises([]);
      setQuery('');
      setSelectedGroup('Kaikki');
      setShowCreateForm(false);
    }
  }, [open]);

  const selectedKeySet = useMemo(
    () => new Set(selectedExercises.map((ex) => ex.key)),
    [selectedExercises],
  );

  const filteredExercises = useMemo(() => {
    const excludeSet = new Set(excludeKeys);
    const available = exercises.filter((ex) => !excludeSet.has(ex.key));
    return searchExercises(available, query, selectedGroup);
  }, [exercises, excludeKeys, query, selectedGroup]);

  if (!open) return null;

  function toggleExercise(exercise: Exercise) {
    setSelectedExercises((prev) => {
      if (prev.some((item) => item.key === exercise.key)) {
        return prev.filter((item) => item.key !== exercise.key);
      }
      return [...prev, exercise];
    });
  }

  async function handleCreateAndSelect(name: string, muscleGroup: MuscleGroup) {
    const created = await onCreateCustomExercise(name, muscleGroup);
    setSelectedExercises((prev) =>
      prev.some((item) => item.key === created.key) ? prev : [...prev, created],
    );
    setShowCreateForm(false);
    setQuery('');
  }

  function handleConfirmSelection() {
    if (selectedExercises.length === 0) return;
    onSelect(selectedExercises);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex flex-col bg-zinc-950 text-zinc-50"
    >
      <div className="mx-auto flex h-full w-full max-w-md flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
          <div>
            <h2 className="text-lg font-bold text-white">{title}</h2>
            {selectedExercises.length > 0 && (
              <p className="text-xs font-medium text-emerald-400">
                {selectedExercises.length} valittu
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setShowCreateForm(false);
              onClose();
            }}
            aria-label="Sulje"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-zinc-300 hover:bg-zinc-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search & Filter */}
        <div className="space-y-3 border-b border-zinc-800/80 px-4 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Hae liikettä tai lempinimeä (esim. penkki, mave, sjmv)..."
              autoFocus
              className="min-h-[48px] w-full rounded-xl border border-zinc-700 bg-zinc-900 pl-11 pr-10 text-base text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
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

          {!showCreateForm && (
            <button
              type="button"
              onClick={() => setShowCreateForm(true)}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-500/50 bg-emerald-500/10 px-4 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/15"
            >
              <Plus className="h-4 w-4" />
              <span>
                {query.trim()
                  ? `Luo oma liike: "${query.trim()}"`
                  : 'Luo uusi oma liike'}
              </span>
            </button>
          )}
        </div>

        {/* List or Create Form */}
        <div className="flex-1 overflow-y-auto px-4 py-3 pb-6">
          {showCreateForm ? (
            <CreateCustomExerciseForm
              initialName={query.trim()}
              initialMuscleGroup={
                selectedGroup === 'Kaikki' ? 'Rinta' : selectedGroup
              }
              onSubmit={handleCreateAndSelect}
              onCancel={() => setShowCreateForm(false)}
            />
          ) : filteredExercises.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 text-center">
              <p className="text-sm font-medium text-zinc-200">
                Hakusanalla ei löytynyt liikettä.
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Voit lisätä sen omaan liikekirjastoosi yhdellä napautuksella.
              </p>
              <button
                type="button"
                onClick={() => setShowCreateForm(true)}
                className="mt-4 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-bold text-zinc-950 hover:bg-emerald-400"
              >
                <Plus className="h-4 w-4" />
                <span>Luo oma liike</span>
              </button>
            </div>
          ) : (
            <ul className="space-y-2">
              {filteredExercises.map((exercise) => {
                const isSelected = selectedKeySet.has(exercise.key);
                return (
                  <li key={exercise.key}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => toggleExercise(exercise)}
                      className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                        isSelected
                          ? 'border-emerald-500/70 bg-emerald-500/15'
                          : 'border-zinc-800/80 bg-zinc-900 hover:border-zinc-700 active:bg-zinc-800'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            title={exercise.name}
                            className="min-w-0 whitespace-nowrap truncate text-base font-semibold text-white"
                          >
                            {formatShortExerciseName(exercise.name)}
                          </span>
                          {exercise.isCustom && (
                            <span className="shrink-0 rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                              Oma
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-zinc-400">{exercise.muscleGroup}</span>
                      </div>

                      {isSelected ? (
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-zinc-950">
                          <Check className="h-4 w-4 stroke-[3]" />
                        </span>
                      ) : (
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-950 text-zinc-500">
                          <Plus className="h-4 w-4" />
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Sticky Bottom Action Bar */}
        {!showCreateForm && (
          <div className="border-t border-zinc-800 bg-zinc-950 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[48px] rounded-xl border border-zinc-700 bg-zinc-900 px-4 text-sm font-semibold text-zinc-100 hover:bg-zinc-800"
              >
                Peruuta
              </button>
              <button
                type="button"
                onClick={handleConfirmSelection}
                disabled={selectedExercises.length === 0}
                className="min-h-[48px] flex-1 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-zinc-950 transition-colors hover:bg-emerald-400 active:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
              >
                {selectedExercises.length > 0
                  ? `Lisää valitut (${selectedExercises.length})`
                  : 'Valitse liikkeitä'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
