import { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import {
  formatWeight,
  parseDecimalInput,
  parseIntegerInput,
} from '../../logic/workoutHistory';
import type { LoggedSet } from '../../types';

interface SetRowProps {
  index: number;
  set: LoggedSet;
  canRemove: boolean;
  onChange: (updated: LoggedSet) => void;
  onRemove: () => void;
}

export function SetRow({
  index,
  set,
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

  return (
    <div
      className={`rounded-2xl border p-3 transition-colors ${
        set.completed
          ? 'border-emerald-500/50 bg-emerald-950/25'
          : 'border-zinc-800 bg-zinc-900/90'
      }`}
    >
      <div className="mb-2 flex items-center justify-between">
        <span
          className={`text-xs font-bold uppercase tracking-wider ${
            set.completed ? 'text-emerald-300' : 'text-zinc-400'
          }`}
        >
          Sarja {index + 1}
        </span>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Poista sarja ${index + 1}`}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-800 hover:text-rose-400"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex items-end gap-2">
        {/* Weight Input */}
        <div className="min-w-0 flex-1">
          <label className="mb-1 block text-[11px] font-medium text-zinc-400">
            Paino (kg)
          </label>
          <div className="flex min-h-[48px] items-center overflow-hidden rounded-xl border border-zinc-700 bg-zinc-950">
            <button
              type="button"
              onClick={() => stepWeight(-2.5)}
              aria-label="Vähennä painoa 2,5 kg"
              className="flex h-12 w-9 shrink-0 items-center justify-center text-zinc-400 hover:bg-zinc-800 hover:text-white active:bg-zinc-700"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              type="text"
              inputMode="decimal"
              value={weightText}
              onChange={(e) => handleWeightTextChange(e.target.value)}
              placeholder="0"
              aria-label={`Sarja ${index + 1} paino kilogrammoina`}
              className="h-12 w-full min-w-0 bg-transparent text-center text-base font-bold text-white placeholder:text-zinc-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => stepWeight(2.5)}
              aria-label="Lisää painoa 2,5 kg"
              className="flex h-12 w-9 shrink-0 items-center justify-center text-zinc-400 hover:bg-zinc-800 hover:text-white active:bg-zinc-700"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Reps Input */}
        <div className="min-w-0 flex-1">
          <label className="mb-1 block text-[11px] font-medium text-zinc-400">
            Toistot
          </label>
          <div className="flex min-h-[48px] items-center overflow-hidden rounded-xl border border-zinc-700 bg-zinc-950">
            <button
              type="button"
              onClick={() => stepReps(-1)}
              aria-label="Vähennä toistoja"
              className="flex h-12 w-9 shrink-0 items-center justify-center text-zinc-400 hover:bg-zinc-800 hover:text-white active:bg-zinc-700"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              type="text"
              inputMode="numeric"
              value={repsText}
              onChange={(e) => handleRepsTextChange(e.target.value)}
              placeholder={
                set.suggestedReps != null ? String(set.suggestedReps) : '0'
              }
              aria-label={`Sarja ${index + 1} toistot`}
              className="h-12 w-full min-w-0 bg-transparent text-center text-base font-bold text-white placeholder:text-zinc-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => stepReps(1)}
              aria-label="Lisää toistoja"
              className="flex h-12 w-9 shrink-0 items-center justify-center text-zinc-400 hover:bg-zinc-800 hover:text-white active:bg-zinc-700"
            >
              <Plus className="h-4 w-4" />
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
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition-all active:scale-95 ${
            set.completed
              ? 'border-emerald-400 bg-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/20'
              : 'border-zinc-700 bg-zinc-800 text-zinc-300 hover:border-zinc-500 hover:text-white'
          }`}
        >
          <Check className="h-6 w-6 stroke-[2.75]" />
        </button>
      </div>
    </div>
  );
}
