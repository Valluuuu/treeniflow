import { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import {
  formatWeight,
  parseDecimalInput,
  parseIntegerInput,
} from '../../logic/workoutHistory';
import type { LoggedSet } from '../../types';

export interface PreviousSetReference {
  weightKg: number | null;
  reps: number | null;
}

interface SetRowProps {
  index: number;
  set: LoggedSet;
  previousSet: PreviousSetReference | null;
  canRemove: boolean;
  onChange: (updated: LoggedSet) => void;
  onRemove: () => void;
}

function formatPreviousSetLabel(prev: PreviousSetReference | null): string | null {
  if (!prev) return null;
  if (prev.weightKg !== null && prev.reps !== null) {
    return `Viimeksi ${formatWeight(prev.weightKg)} × ${prev.reps}`;
  }
  if (prev.weightKg === null && prev.reps !== null) {
    return `Viimeksi ${prev.reps} toistoa`;
  }
  if (prev.weightKg !== null) {
    return `Viimeksi ${formatWeight(prev.weightKg)} kg`;
  }
  return null;
}

export function SetRow({
  index,
  set,
  previousSet,
  canRemove,
  onChange,
  onRemove,
}: SetRowProps) {
  const [weightText, setWeightText] = useState(
    set.weightKg !== null ? formatWeight(set.weightKg) : '',
  );
  const [repsText, setRepsText] = useState(
    set.reps !== null ? String(set.reps) : '',
  );

  // Sync local text when set changes from external updates (e.g. exercise change or stepper)
  useEffect(() => {
    const parsedCurrent = parseDecimalInput(weightText);
    if (parsedCurrent !== set.weightKg) {
      setWeightText(set.weightKg !== null ? formatWeight(set.weightKg) : '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [set.id, set.weightKg]);

  useEffect(() => {
    const parsedCurrent = parseIntegerInput(repsText);
    if (parsedCurrent !== set.reps) {
      setRepsText(set.reps !== null ? String(set.reps) : '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [set.id, set.reps]);

  function handleWeightTextChange(raw: string) {
    setWeightText(raw);
    const parsed = parseDecimalInput(raw);
    onChange({ ...set, weightKg: parsed });
  }

  function handleRepsTextChange(raw: string) {
    setRepsText(raw);
    const parsed = parseIntegerInput(raw);
    onChange({ ...set, reps: parsed });
  }

  function stepWeight(delta: number) {
    const base = set.weightKg ?? 0;
    const next = Math.max(0, Math.round((base + delta) * 100) / 100);
    setWeightText(formatWeight(next));
    onChange({ ...set, weightKg: next });
  }

  function stepReps(delta: number) {
    const base = set.reps ?? set.suggestedReps ?? 0;
    const next = Math.max(0, base + delta);
    setRepsText(String(next));
    onChange({ ...set, reps: next });
  }

  function toggleCompleted() {
    const nextCompleted = !set.completed;
    let nextReps = set.reps;
    if (nextCompleted && nextReps === null && set.suggestedReps != null) {
      nextReps = set.suggestedReps;
      setRepsText(String(nextReps));
    }
    onChange({
      ...set,
      reps: nextReps,
      completed: nextCompleted,
    });
  }

  const previousLabel = formatPreviousSetLabel(previousSet);

  return (
    <div
      className={`rounded-2xl border px-4 py-3 transition-colors ${
        set.completed
          ? 'border-emerald-500/50 bg-emerald-950/25'
          : 'border-zinc-800 bg-zinc-900/90'
      }`}
    >
      {/* Set Card Header Row */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <span
          className={`text-xs font-bold uppercase tracking-wider ${
            set.completed ? 'text-emerald-300' : 'text-zinc-400'
          }`}
        >
          Sarja {index + 1}
        </span>

        <div className="flex items-center gap-2">
          {previousLabel && (
            <span className="text-xs font-medium tabular-nums text-zinc-400">
              {previousLabel}
            </span>
          )}
          {canRemove && (
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Poista sarja ${index + 1}`}
              className="inline-flex h-6 items-center gap-1 rounded-md bg-rose-500/15 px-2 text-[11px] font-bold text-rose-300 hover:bg-rose-500/25"
            >
              <X className="h-3 w-3 stroke-[2.5]" />
              <span>Poista</span>
            </button>
          )}
        </div>
      </div>

      {/* Inputs + Done Toggle */}
      <div className="flex items-stretch gap-2.5">
        {/* Weight Column */}
        <div className="flex min-w-0 flex-[1.15] flex-col gap-1.5">
          <label
            htmlFor={`set-${set.id}-weight`}
            className="text-center text-[11px] font-medium leading-none text-zinc-400"
          >
            Paino (kg)
          </label>
          <input
            id={`set-${set.id}-weight`}
            type="text"
            inputMode="decimal"
            value={weightText}
            onChange={(e) => handleWeightTextChange(e.target.value)}
            placeholder="0"
            aria-label={`Sarja ${index + 1} paino kilogrammoina`}
            className="h-12 w-full min-w-0 rounded-xl border border-zinc-700 bg-zinc-950 px-2 text-center text-2xl font-black tabular-nums text-white placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none"
          />
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => stepWeight(-2.5)}
              aria-label="Vähennä painoa 2,5 kg"
              className="flex h-12 items-center justify-center rounded-xl border border-zinc-700/80 bg-zinc-800/90 text-zinc-100 hover:bg-zinc-700 active:bg-zinc-600"
            >
              <Minus className="h-5 w-5 stroke-[2.75]" />
            </button>
            <button
              type="button"
              onClick={() => stepWeight(2.5)}
              aria-label="Lisää painoa 2,5 kg"
              className="flex h-12 items-center justify-center rounded-xl border border-zinc-700/80 bg-zinc-800/90 text-zinc-100 hover:bg-zinc-700 active:bg-zinc-600"
            >
              <Plus className="h-5 w-5 stroke-[2.75]" />
            </button>
          </div>
        </div>

        {/* Reps Column */}
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <label
            htmlFor={`set-${set.id}-reps`}
            className="text-center text-[11px] font-medium leading-none text-zinc-400"
          >
            Toistot
          </label>
          <input
            id={`set-${set.id}-reps`}
            type="text"
            inputMode="numeric"
            value={repsText}
            onChange={(e) => handleRepsTextChange(e.target.value)}
            placeholder={
              set.suggestedReps != null ? String(set.suggestedReps) : '0'
            }
            aria-label={`Sarja ${index + 1} toistot`}
            className="h-12 w-full min-w-0 rounded-xl border border-zinc-700 bg-zinc-950 px-2 text-center text-2xl font-black tabular-nums text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
          />
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => stepReps(-1)}
              aria-label="Vähennä toistoja"
              className="flex h-12 items-center justify-center rounded-xl border border-zinc-700/80 bg-zinc-800/90 text-zinc-100 hover:bg-zinc-700 active:bg-zinc-600"
            >
              <Minus className="h-5 w-5 stroke-[2.75]" />
            </button>
            <button
              type="button"
              onClick={() => stepReps(1)}
              aria-label="Lisää toistoja"
              className="flex h-12 items-center justify-center rounded-xl border border-zinc-700/80 bg-zinc-800/90 text-zinc-100 hover:bg-zinc-700 active:bg-zinc-600"
            >
              <Plus className="h-5 w-5 stroke-[2.75]" />
            </button>
          </div>
        </div>

        {/* Done Toggle */}
        <button
          type="button"
          onClick={toggleCompleted}
          aria-pressed={set.completed}
          aria-label={
            set.completed
              ? `Merkitse sarja ${index + 1} tekemättömäksi`
              : `Merkitse sarja ${index + 1} tehdyksi`
          }
          className={`mt-[17px] flex w-16 shrink-0 items-center justify-center rounded-xl border transition-all active:scale-95 ${
            set.completed
              ? 'border-emerald-400 bg-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/20'
              : 'border-zinc-700 bg-zinc-800 text-zinc-300 hover:border-zinc-500 hover:text-white'
          }`}
        >
          <Check className="h-8 w-8 stroke-[3]" />
        </button>
      </div>
    </div>
  );
}
