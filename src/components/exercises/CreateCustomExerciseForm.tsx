import { useState, type FormEvent } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { MUSCLE_GROUPS, type MuscleGroup } from '../../types';
import { ErrorBanner } from '../ui/ErrorBanner';

interface CreateCustomExerciseFormProps {
  initialName?: string;
  initialMuscleGroup?: MuscleGroup;
  onSubmit: (name: string, muscleGroup: MuscleGroup) => Promise<void>;
  onCancel?: () => void;
}

export function CreateCustomExerciseForm({
  initialName = '',
  initialMuscleGroup = 'Rinta',
  onSubmit,
  onCancel,
}: CreateCustomExerciseFormProps) {
  const [name, setName] = useState(initialName);
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup>(initialMuscleGroup);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Anna liikkeelle nimi (vähintään 2 merkkiä).');
      return;
    }

    setError(null);
    setSaving(true);
    try {
      await onSubmit(trimmed, muscleGroup);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Liikkeen tallentaminen epäonnistui.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-emerald-500/30 bg-zinc-900 p-4"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-white">Luo oma liike</h3>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-sm font-medium text-zinc-400 hover:text-zinc-200"
          >
            Peruuta
          </button>
        )}
      </div>

      <ErrorBanner message={error} onDismiss={() => setError(null)} />

      <div>
        <label
          htmlFor="custom-exercise-name"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400"
        >
          Liikkeen nimi
        </label>
        <input
          id="custom-exercise-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Esim. Pendlay-soutu tai Vyökyykky"
          autoFocus
          className="min-h-[48px] w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 text-base text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <div>
        <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Lihasryhmä
        </span>
        <div className="flex flex-wrap gap-2">
          {MUSCLE_GROUPS.map((group) => {
            const active = muscleGroup === group;
            return (
              <button
                key={group}
                type="button"
                onClick={() => setMuscleGroup(group)}
                className={`min-h-[40px] rounded-xl px-3 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-emerald-500 font-semibold text-zinc-950'
                    : 'border border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-zinc-500'
                }`}
              >
                {group}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-zinc-950 hover:bg-emerald-400 active:bg-emerald-600 disabled:opacity-60"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
        <span>Tallenna liike</span>
      </button>
    </form>
  );
}
