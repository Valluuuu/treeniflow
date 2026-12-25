import { useRef, useState } from 'react';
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
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Check, GripVertical, Plus, Trash2, X } from 'lucide-react';
import { restrictToVerticalAxis, triggerDragHaptic } from '../../logic/dnd';
import { formatShortExerciseName } from '../../utils/formatExerciseName';
import type { WorkoutExerciseEntry } from '../../types';

interface ExerciseSwitcherModalProps {
  open: boolean;
  entries: WorkoutExerciseEntry[];
  currentIndex: number;
  onJumpTo: (index: number) => void;
  onReorderExercises: (oldIndex: number, newIndex: number) => void;
  onRequestRemoveExercise: (index: number) => void;
  onAddExercise: () => void;
  onClose: () => void;
}

interface SortableSwitcherRowProps {
  id: string;
  entry: WorkoutExerciseEntry;
  index: number;
  isCurrent: boolean;
  onJump: () => void;
  onRequestRemove: () => void;
}

function SortableSwitcherRow({
  id,
  entry,
  index,
  isCurrent,
  onJump,
  onRequestRemove,
}: SortableSwitcherRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const doneCount = entry.sets.filter((s) => s.completed).length;
  const totalCount = entry.sets.length;
  const allDone = totalCount > 0 && doneCount === totalCount;

  return (
    <li
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onContextMenu={(e) => e.preventDefault()}
      className={`dnd-draggable-row flex min-h-[58px] items-center gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
        isDragging
          ? 'border-dashed border-emerald-500/50 bg-zinc-950/40 opacity-35'
          : isCurrent
            ? 'border-emerald-500/60 bg-emerald-500/15'
            : 'border-zinc-800 bg-zinc-950/70 hover:border-zinc-700'
      }`}
    >
      <GripVertical className="h-5 w-5 shrink-0 text-zinc-500" aria-hidden="true" />

      <button
        type="button"
        onClick={onJump}
        className="flex min-w-0 flex-1 items-center justify-between gap-2.5 text-left"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
              allDone
                ? 'bg-emerald-500 text-zinc-950'
                : isCurrent
                  ? 'bg-emerald-500/25 text-emerald-300'
                  : 'bg-zinc-800 text-zinc-300'
            }`}
          >
            {allDone ? <Check className="h-4 w-4 stroke-[3]" /> : index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <p
              title={entry.exerciseName}
              className="whitespace-nowrap truncate text-sm font-bold text-white"
            >
              {formatShortExerciseName(entry.exerciseName)}
            </p>
            <p className="text-xs text-zinc-400">{entry.muscleGroup}</p>
          </div>
        </div>

        <span
          className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold ${
            doneCount > 0
              ? 'bg-emerald-500/15 text-emerald-300'
              : 'bg-zinc-800 text-zinc-400'
          }`}
        >
          {doneCount}/{totalCount}
        </span>
      </button>

      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          onRequestRemove();
        }}
        aria-label={`Poista liike ${entry.exerciseName}`}
        className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/90 text-zinc-400 hover:border-rose-500/40 hover:text-rose-400"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </li>
  );
}

export function ExerciseSwitcherModal({
  open,
  entries,
  currentIndex,
  onJumpTo,
  onReorderExercises,
  onRequestRemoveExercise,
  onAddExercise,
  onClose,
}: ExerciseSwitcherModalProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const entryIdsRef = useRef<WeakMap<WorkoutExerciseEntry, string>>(new WeakMap());
  const idCounterRef = useRef(0);

  function getEntryId(entry: WorkoutExerciseEntry): string {
    const existing = entryIdsRef.current.get(entry);
    if (existing) return existing;
    idCounterRef.current += 1;
    const created = `workout-entry-${idCounterRef.current}`;
    entryIdsRef.current.set(entry, created);
    return created;
  }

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

  if (!open) return null;

  const entryIds = entries.map(getEntryId);
  const activeIndex = activeId ? entryIds.indexOf(activeId) : -1;
  const activeEntry = activeIndex >= 0 ? entries[activeIndex] : null;

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
    triggerDragHaptic();
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    if (!over || active.id === over.id) return;

    const oldIndex = entryIds.indexOf(String(active.id));
    const newIndex = entryIds.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1) return;

    onReorderExercises(oldIndex, newIndex);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
    >
      <div className="flex max-h-[85dvh] w-full max-w-md flex-col rounded-t-3xl border border-zinc-800 bg-zinc-900 shadow-2xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-white">Treenin liikkeet</h2>
            <p className="text-xs text-zinc-400">
              Vaihda järjestystä lennossa, lisää tai poista liike
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Sulje"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3">
          {entries.length === 0 ? (
            <p className="py-6 text-center text-sm text-zinc-400">
              Treenissä ei ole vielä liikkeitä.
            </p>
          ) : (
            <>
              {entries.length > 1 && (
                <p className="mb-2.5 text-xs text-zinc-500">
                  Pidä pohjassa ja vedä muuttaaksesi järjestystä
                </p>
              )}

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                modifiers={[restrictToVerticalAxis]}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDragCancel={() => setActiveId(null)}
              >
                <SortableContext items={entryIds} strategy={verticalListSortingStrategy}>
                  <ul className="space-y-2">
                    {entries.map((entry, idx) => (
                      <SortableSwitcherRow
                        key={entryIds[idx]}
                        id={entryIds[idx]}
                        entry={entry}
                        index={idx}
                        isCurrent={idx === currentIndex}
                        onJump={() => {
                          onJumpTo(idx);
                          onClose();
                        }}
                        onRequestRemove={() => onRequestRemoveExercise(idx)}
                      />
                    ))}
                  </ul>
                </SortableContext>

                <DragOverlay>
                  {activeEntry ? (
                    <div className="dnd-draggable-row flex min-h-[58px] scale-[1.02] items-center gap-2.5 rounded-xl border border-emerald-400 bg-zinc-900 px-3 py-2.5 shadow-2xl shadow-black/70 ring-2 ring-emerald-400/60">
                      <GripVertical
                        className="h-5 w-5 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-xs font-bold text-emerald-300">
                        {activeIndex + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          title={activeEntry.exerciseName}
                          className="whitespace-nowrap truncate text-sm font-bold text-white"
                        >
                          {formatShortExerciseName(activeEntry.exerciseName)}
                        </p>
                        <p className="text-xs text-zinc-400">
                          {activeEntry.muscleGroup}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </DragOverlay>
              </DndContext>
            </>
          )}
        </div>

        <div className="border-t border-zinc-800 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => {
              onClose();
              onAddExercise();
            }}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-zinc-950 hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" />
            <span>Lisää liikkeitä treeniin</span>
          </button>
        </div>
      </div>
    </div>
  );
}
