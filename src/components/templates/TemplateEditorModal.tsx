import { useEffect, useState, type FormEvent } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Loader2, Minus, Plus, Trash2, X } from 'lucide-react';
import { restrictToVerticalAxis, triggerDragHaptic } from '../../logic/dnd';
import { getSuggestedDefaultSets } from '../../utils/defaultSetCount';
import { formatShortExerciseName } from '../../utils/formatExerciseName';
import type {
  Exercise,
  MuscleGroup,
  TemplateExerciseItem,
  WorkoutTemplate,
} from '../../types';
import { ExercisePickerModal } from '../exercises/ExercisePickerModal';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { ErrorBanner } from '../ui/ErrorBanner';

interface TemplateEditorModalProps {
  open: boolean;
  editingTemplate: WorkoutTemplate | null;
  exercises: Exercise[];
  onCreateCustomExercise: (name: string, muscleGroup: MuscleGroup) => Promise<Exercise>;
  onSave: (name: string, items: TemplateExerciseItem[]) => Promise<void>;
  onClose: () => void;
}

interface SortableTemplateRow {
  uid: string;
  item: TemplateExerciseItem;
}

function createRowUid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `row_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

interface SortableTemplateItemRowProps {
  row: SortableTemplateRow;
  index: number;
  onChangeSets: (nextSets: number) => void;
  onRequestRemove: () => void;
}

function SortableTemplateItemRow({
  row,
  index,
  onChangeSets,
  onRequestRemove,
}: SortableTemplateItemRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: row.uid });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const setsCount = row.item.defaultSets ?? 3;

  return (
    <li
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onContextMenu={(e) => e.preventDefault()}
      className={`dnd-draggable-row flex items-center gap-2 rounded-xl border p-2.5 transition-colors ${
        isDragging
          ? 'border-dashed border-emerald-500/50 bg-zinc-900/40 opacity-35'
          : 'border-zinc-800 bg-zinc-900 active:bg-zinc-800/80'
      }`}
    >
      <GripVertical className="h-5 w-5 shrink-0 text-zinc-500" aria-hidden="true" />
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-xs font-bold text-zinc-300">
        {index + 1}
      </span>
      <div className="min-w-0 flex-1">
        <p
          title={row.item.exerciseName}
          className="whitespace-nowrap truncate text-sm font-semibold text-white"
        >
          {formatShortExerciseName(row.item.exerciseName)}
        </p>
        <p className="text-xs text-zinc-400">{row.item.muscleGroup}</p>
      </div>

      {/* Sets Count Stepper */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        className="flex shrink-0 items-center overflow-hidden rounded-lg border border-zinc-700 bg-zinc-950"
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onChangeSets(Math.max(1, setsCount - 1));
          }}
          disabled={setsCount <= 1}
          aria-label={`Vähennä sarjoja: ${row.item.exerciseName}`}
          className="flex h-9 w-7 items-center justify-center text-zinc-300 hover:bg-zinc-800 disabled:opacity-35"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="min-w-[2.25rem] text-center text-xs font-bold tabular-nums text-zinc-100">
          {setsCount} s
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onChangeSets(Math.min(12, setsCount + 1));
          }}
          disabled={setsCount >= 12}
          aria-label={`Lisää sarjoja: ${row.item.exerciseName}`}
          className="flex h-9 w-7 items-center justify-center text-zinc-300 hover:bg-zinc-800 disabled:opacity-35"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          onRequestRemove();
        }}
        aria-label={`Poista liike ${row.item.exerciseName}`}
        className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-rose-500/40 hover:text-rose-400"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </li>
  );
}

export function TemplateEditorModal({
  open,
  editingTemplate,
  exercises,
  onCreateCustomExercise,
  onSave,
  onClose,
}: TemplateEditorModalProps) {
  const [name, setName] = useState('');
  const [rows, setRows] = useState<SortableTemplateRow[]>([]);
  const [activeUid, setActiveUid] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<{ uid: string; name: string } | null>(
    null,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 5 },
    }),
    useSensor(MouseSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  useEffect(() => {
    if (open) {
      setName(editingTemplate?.name ?? '');
      setRows(
        editingTemplate
          ? editingTemplate.exercises.map((item) => ({
              uid: createRowUid(),
              item,
            }))
          : [],
      );
      setActiveUid(null);
      setError(null);
      setPickerOpen(false);
      setRemoveTarget(null);
    }
  }, [open, editingTemplate]);

  if (!open) return null;

  function removeRowByUid(uid: string) {
    setRows((prev) => prev.filter((row) => row.uid !== uid));
  }

  function updateRowSets(uid: string, nextSets: number) {
    setRows((prev) =>
      prev.map((row) =>
        row.uid === uid
          ? {
              ...row,
              item: { ...row.item, defaultSets: nextSets },
            }
          : row,
      ),
    );
  }

  function handleAddExercises(selected: Exercise[]) {
    if (selected.length === 0) {
      setPickerOpen(false);
      return;
    }
    setRows((prev) => {
      const existingKeys = new Set(prev.map((r) => r.item.exerciseKey));
      const runningExisting = prev.map((r) => ({
        name: r.item.exerciseName,
        setsCount: r.item.defaultSets ?? 3,
      }));
      const added: SortableTemplateRow[] = [];

      for (const exercise of selected) {
        if (existingKeys.has(exercise.key)) continue;
        existingKeys.add(exercise.key);

        const defaultSets = getSuggestedDefaultSets({
          workoutName: name,
          existingExercises: runningExisting,
          newExerciseName: exercise.name,
        });

        added.push({
          uid: createRowUid(),
          item: {
            exerciseKey: exercise.key,
            exerciseName: exercise.name,
            muscleGroup: exercise.muscleGroup,
            defaultSets,
          },
        });

        runningExisting.push({
          name: exercise.name,
          setsCount: defaultSets,
        });
      }

      return [...prev, ...added];
    });
    setPickerOpen(false);
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveUid(String(event.active.id));
    triggerDragHaptic();
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveUid(null);
    if (!over || active.id === over.id) return;

    setRows((prev) => {
      const oldIndex = prev.findIndex((r) => r.uid === active.id);
      const newIndex = prev.findIndex((r) => r.uid === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return arrayMove(prev, oldIndex, newIndex);
    });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Anna treenipohjalle nimi.');
      return;
    }
    if (rows.length === 0) {
      setError('Lisää treenipohjaan vähintään yksi liike.');
      return;
    }

    setError(null);
    setSaving(true);
    try {
      await onSave(
        trimmed,
        rows.map((r) => r.item),
      );
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Treenipohjan tallennus epäonnistui.',
      );
    } finally {
      setSaving(false);
    }
  }

  const activeRowIndex = activeUid
    ? rows.findIndex((r) => r.uid === activeUid)
    : -1;
  const activeRow = activeRowIndex >= 0 ? rows[activeRowIndex] : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-40 flex flex-col bg-zinc-950 text-zinc-50"
    >
      <div className="mx-auto flex h-full w-full max-w-md flex-col">
        <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
          <h2 className="text-lg font-bold text-white">
            {editingTemplate ? 'Muokkaa treenipohjaa' : 'Uusi treenipohja'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Sulje"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-zinc-300 hover:bg-zinc-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
            <ErrorBanner message={error} onDismiss={() => setError(null)} />

            <div>
              <label
                htmlFor="template-name-input"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400"
              >
                Treenipohjan nimi
              </label>
              <input
                id="template-name-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Esim. Yläkroppa, Työntävät, Jalat"
                className="min-h-[48px] w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 text-base text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Liikkeet ({rows.length})
                </span>
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
                >
                  <Plus className="h-4 w-4" />
                  <span>Lisää liike</span>
                </button>
              </div>

              {rows.length > 1 && (
                <p className="mb-2.5 text-xs text-zinc-500">
                  Pidä pohjassa ja vedä muuttaaksesi järjestystä
                </p>
              )}

              {rows.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="flex min-h-[96px] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/50 p-4 text-sm text-zinc-400 hover:border-emerald-500/50 hover:text-emerald-300"
                >
                  <Plus className="h-5 w-5" />
                  <span>Napauta lisätäksesi ensimmäisen liikkeen</span>
                </button>
              ) : (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  modifiers={[restrictToVerticalAxis]}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                  onDragCancel={() => setActiveUid(null)}
                >
                  <SortableContext
                    items={rows.map((r) => r.uid)}
                    strategy={verticalListSortingStrategy}
                  >
                    <ul className="space-y-2">
                      {rows.map((row, idx) => (
                        <SortableTemplateItemRow
                          key={row.uid}
                          row={row}
                          index={idx}
                          onChangeSets={(nextSets) => updateRowSets(row.uid, nextSets)}
                          onRequestRemove={() =>
                            setRemoveTarget({
                              uid: row.uid,
                              name: row.item.exerciseName,
                            })
                          }
                        />
                      ))}
                    </ul>
                  </SortableContext>

                  <DragOverlay>
                    {activeRow ? (
                      <div className="dnd-draggable-row flex scale-[1.02] items-center gap-2.5 rounded-xl border border-emerald-400 bg-zinc-900 p-3 shadow-2xl shadow-black/70 ring-2 ring-emerald-400/60">
                        <GripVertical
                          className="h-5 w-5 shrink-0 text-emerald-400"
                          aria-hidden="true"
                        />
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-xs font-bold text-emerald-300">
                          {activeRowIndex + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            title={activeRow.item.exerciseName}
                            className="whitespace-nowrap truncate text-sm font-semibold text-white"
                          >
                            {formatShortExerciseName(activeRow.item.exerciseName)}
                          </p>
                          <p className="text-xs text-zinc-400">
                            {activeRow.item.muscleGroup}
                          </p>
                        </div>
                      </div>
                    ) : null}
                  </DragOverlay>
                </DndContext>
              )}
            </div>
          </div>

          <div className="border-t border-zinc-800 bg-zinc-950 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="min-h-[48px] rounded-xl border border-zinc-700 bg-zinc-900 px-4 text-sm font-semibold text-zinc-100 hover:bg-zinc-800"
              >
                Peruuta
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-zinc-950 hover:bg-emerald-400 disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Tallenna pohja</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      <ExercisePickerModal
        open={pickerOpen}
        exercises={exercises}
        title="Lisää liikkeitä treenipohjaan"
        excludeKeys={rows.map((r) => r.item.exerciseKey)}
        onSelect={handleAddExercises}
        onCreateCustomExercise={onCreateCustomExercise}
        onClose={() => setPickerOpen(false)}
      />

      <ConfirmDialog
        open={removeTarget !== null}
        title="Poistetaanko liike?"
        description={`Haluatko varmasti poistaa liikkeen "${removeTarget?.name ?? ''}" tästä treenipohjasta?`}
        confirmLabel="Poista"
        cancelLabel="Peruuta"
        variant="danger"
        onConfirm={() => {
          if (removeTarget) {
            removeRowByUid(removeTarget.uid);
          }
          setRemoveTarget(null);
        }}
        onCancel={() => setRemoveTarget(null)}
      />
    </div>
  );
}
