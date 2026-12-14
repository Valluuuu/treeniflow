import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Pencil, StickyNote, Trash2, X } from 'lucide-react';
import { ErrorBanner } from '../ui/ErrorBanner';

export type ExerciseNoteModalMode = 'view' | 'edit';

interface ExerciseNoteModalProps {
  open: boolean;
  mode: ExerciseNoteModalMode;
  exerciseName: string;
  currentNote: string;
  onSwitchMode: (mode: ExerciseNoteModalMode) => void;
  onSaveNote: (note: string) => Promise<void>;
  onClose: () => void;
}

export function ExerciseNoteModal({
  open,
  mode,
  exerciseName,
  currentNote,
  onSwitchMode,
  onSaveNote,
  onClose,
}: ExerciseNoteModalProps) {
  const [draft, setDraft] = useState(currentNote);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setDraft(currentNote);
      setError(null);
    }
  }, [open, currentNote, exerciseName]);

  if (!open) return null;

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSaveNote(draft);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Muistiinpanon tallennus epäonnistui.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setError(null);
    setSaving(true);
    try {
      await onSaveNote('');
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Muistiinpanon poisto epäonnistui.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
    >
      <div className="w-full max-w-md rounded-2xl border border-zinc-700/80 bg-zinc-900 p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
              <StickyNote className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Liikemuistiinpano
              </p>
              <h2 className="text-base font-bold text-white">{exerciseName}</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Sulje muistiinpano"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {mode === 'view' ? (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-4 text-base leading-relaxed text-amber-50 whitespace-pre-wrap">
              {currentNote}
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => onSwitchMode('edit')}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800 px-4 text-sm font-semibold text-zinc-100 hover:bg-zinc-700"
              >
                <Pencil className="h-4 w-4" />
                <span>Muokkaa</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[48px] flex-1 rounded-xl bg-emerald-500 px-4 text-base font-bold text-zinc-950 hover:bg-emerald-400 active:bg-emerald-600"
              >
                Selvä, jatka
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="mt-4 space-y-4">
            <ErrorBanner message={error} onDismiss={() => setError(null)} />
            <div>
              <label
                htmlFor="exercise-note-input"
                className="mb-1.5 block text-xs font-medium text-zinc-400"
              >
                Muistiinpano näkyy automaattisesti, kun avaat liikkeen treenin aikana.
              </label>
              <textarea
                id="exercise-note-input"
                rows={4}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Esim. Penkin korkeus 4, kapea ote. Käytä remmejä työsarjoissa."
                autoFocus
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3.5 text-base text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2.5">
              {currentNote.trim().length > 0 && (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={saving}
                  aria-label="Poista muistiinpano"
                  className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 disabled:opacity-50"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="min-h-[48px] flex-1 rounded-xl border border-zinc-700 bg-zinc-800 px-4 text-sm font-semibold text-zinc-100 hover:bg-zinc-700 disabled:opacity-50"
              >
                Peruuta
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Tallenna</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
