import { useState } from 'react';
import {
  Dumbbell,
  Loader2,
  LogOut,
  Pencil,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Type,
  Zap,
} from 'lucide-react';
import type {
  Exercise,
  MuscleGroup,
  TemplateExerciseItem,
  WorkoutTemplate,
} from '../../types';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { ErrorBanner } from '../ui/ErrorBanner';
import { TemplateEditorModal } from './TemplateEditorModal';

interface TemplatesViewProps {
  displayName: string;
  clearMode: boolean;
  onToggleClearMode: () => void;
  templates: WorkoutTemplate[];
  exercises: Exercise[];
  onStartTemplateWorkout: (template: WorkoutTemplate) => void;
  onStartBlankWorkout: () => void;
  onCreateTemplate: (name: string, items: TemplateExerciseItem[]) => Promise<void>;
  onUpdateTemplate: (
    id: string,
    name: string,
    items: TemplateExerciseItem[],
  ) => Promise<void>;
  onDeleteTemplate: (id: string) => Promise<void>;
  onSeedStarterTemplates: () => Promise<void>;
  onCreateCustomExercise: (name: string, muscleGroup: MuscleGroup) => Promise<Exercise>;
  onSignOut: () => Promise<void>;
}

export function TemplatesView({
  displayName,
  clearMode,
  onToggleClearMode,
  templates,
  exercises,
  onStartTemplateWorkout,
  onStartBlankWorkout,
  onCreateTemplate,
  onUpdateTemplate,
  onDeleteTemplate,
  onSeedStarterTemplates,
  onCreateCustomExercise,
  onSignOut,
}: TemplatesViewProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<WorkoutTemplate | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WorkoutTemplate | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSeed() {
    setError(null);
    setSeeding(true);
    try {
      await onSeedStarterTemplates();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Aloituspohjien lataaminen epäonnistui.',
      );
    } finally {
      setSeeding(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setError(null);
    setDeleting(true);
    try {
      await onDeleteTemplate(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Treenipohjan poistaminen epäonnistui.',
      );
    } finally {
      setDeleting(false);
    }
  }

  async function handleSignOutClick() {
    setSigningOut(true);
    try {
      await onSignOut();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Uloskirjautuminen epäonnistui.');
      setSigningOut(false);
    }
  }

  return (
    <div className="space-y-5 pb-24">
      {/* Top Bar */}
      <header className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
            <Dumbbell className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-white">
              TreeniFlow
            </h1>
            <p className="text-xs text-zinc-400">Hei, {displayName}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleClearMode}
            aria-pressed={clearMode}
            aria-label="Selkeä lukutila"
            className={`flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
              clearMode
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700 hover:text-white'
            }`}
          >
            <Type className="h-4 w-4" />
            <span>Selkeä</span>
          </button>

          <button
            type="button"
            onClick={handleSignOutClick}
            disabled={signingOut}
            aria-label="Kirjaudu ulos"
            className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-xs font-semibold text-zinc-300 hover:border-zinc-700 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            <span>Ulos</span>
          </button>
        </div>
      </header>

      <ErrorBanner message={error} onDismiss={() => setError(null)} />

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            setEditingTemplate(null);
            setEditorOpen(true);
          }}
          className="flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-3 text-sm font-bold text-white hover:bg-zinc-800"
        >
          <Plus className="h-4 w-4 text-emerald-400" />
          <span>Uusi pohja</span>
        </button>
        <button
          type="button"
          onClick={onStartBlankWorkout}
          className="flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 text-sm font-bold text-emerald-300 hover:bg-emerald-500/20"
        >
          <Zap className="h-4 w-4" />
          <span>Vapaa treeni</span>
        </button>
      </div>

      {/* Templates Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400">
            Treenipohjat
          </h2>
          <span className="text-xs text-zinc-500">{templates.length} kpl</span>
        </div>

        {templates.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-white">Ei vielä treenipohjia</h3>
            <p className="mt-1.5 text-sm text-zinc-400">
              Luo oma treenipohja tai lataa valmiit Yläkroppa- ja Alakroppa-aloituspohjat
              yhdellä napautuksella.
            </p>
            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={handleSeed}
                disabled={seeding}
                className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-zinc-950 hover:bg-emerald-400 disabled:opacity-60"
              >
                {seeding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                <span>Lataa aloituspohjat</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingTemplate(null);
                  setEditorOpen(true);
                }}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800 px-4 text-sm font-semibold text-white hover:bg-zinc-700"
              >
                <Plus className="h-4 w-4" />
                <span>Luo oma pohja</span>
              </button>
            </div>
          </div>
        ) : (
          <ul className="space-y-3">
            {templates.map((template) => (
              <li
                key={template.id}
                className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-bold text-white">
                      {template.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      {template.exercises.length}{' '}
                      {template.exercises.length === 1 ? 'liike' : 'liikettä'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTemplate(template);
                        setEditorOpen(true);
                      }}
                      aria-label={`Muokkaa pohjaa ${template.name}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-300 hover:bg-zinc-800"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(template)}
                      aria-label={`Poista pohja ${template.name}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-rose-500/40 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {template.exercises.length > 0 && (
                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                    {template.exercises.map((ex) => ex.exerciseName).join(' • ')}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => onStartTemplateWorkout(template)}
                  className="mt-4 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-base font-bold text-zinc-950 transition-colors hover:bg-emerald-400 active:bg-emerald-600"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Aloita treeni</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <TemplateEditorModal
        open={editorOpen}
        editingTemplate={editingTemplate}
        exercises={exercises}
        onCreateCustomExercise={onCreateCustomExercise}
        onSave={async (name, items) => {
          if (editingTemplate) {
            await onUpdateTemplate(editingTemplate.id, name, items);
          } else {
            await onCreateTemplate(name, items);
          }
        }}
        onClose={() => setEditorOpen(false)}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Poistetaanko treenipohja?"
        description={`Treenipohja "${deleteTarget?.name ?? ''}" poistetaan pysyvästi. Aiemmat treenit säilyvät historiassa.`}
        confirmLabel="Poista pohja"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
