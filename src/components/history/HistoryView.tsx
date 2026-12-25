import { useState } from 'react';
import { Calendar, ChevronDown, ChevronUp, Clock, History, Trash2 } from 'lucide-react';
import {
  calculateSessionStats,
  formatDurationFi,
  formatFullDateTimeFi,
  formatSetCompact,
} from '../../logic/workoutHistory';
import { formatShortExerciseName } from '../../utils/formatExerciseName';
import type { WorkoutSession } from '../../types';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { ErrorBanner } from '../ui/ErrorBanner';

interface HistoryViewProps {
  sessions: WorkoutSession[];
  onDeleteSession: (id: string) => Promise<void>;
  embedded?: boolean;
}

export function HistoryView({
  sessions,
  onDeleteSession,
  embedded = false,
}: HistoryViewProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WorkoutSession | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    try {
      await onDeleteSession(deleteTarget.id);
      if (expandedId === deleteTarget.id) {
        setExpandedId(null);
      }
      setDeleteTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Treenin poisto epäonnistui.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className={embedded ? 'space-y-4' : 'space-y-4 pb-24'}>
      {embedded ? (
        <p className="text-xs font-medium text-zinc-400">
          {sessions.length} kirjattua treeniä
        </p>
      ) : (
        <header className="pt-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-white">Historia</h1>
          <p className="text-xs text-zinc-400">
            {sessions.length} kirjattua treeniä
          </p>
        </header>
      )}

      <ErrorBanner message={error} onDismiss={() => setError(null)} />

      {sessions.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-7 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-800 text-zinc-400">
            <History className="h-6 w-6" />
          </div>
          <h2 className="text-base font-bold text-white">Ei vielä treenihistoriaa</h2>
          <p className="mt-1.5 text-sm text-zinc-400">
            Kun viimeistelet ensimmäisen treenisi, se ilmestyy tänne automaattisesti.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {sessions.map((session) => {
            const isExpanded = expandedId === session.id;
            const stats = calculateSessionStats(session.entries);
            const duration = formatDurationFi(session.startedAt, session.completedAt);

            return (
              <li
                key={session.id}
                className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900"
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedId((prev) => (prev === session.id ? null : session.id))
                  }
                  className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-zinc-800/40"
                >
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-base font-bold text-white">
                      {session.templateName}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatFullDateTimeFi(session.completedAt)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {duration}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-lg bg-zinc-800 px-2.5 py-1 font-medium text-zinc-200">
                        {stats.exercisesWithSets} liikettä
                      </span>
                      <span className="rounded-lg bg-zinc-800 px-2.5 py-1 font-medium text-zinc-200">
                        {stats.completedSets} sarjaa
                      </span>
                      {stats.totalVolumeKg > 0 && (
                        <span className="rounded-lg bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-300">
                          {stats.totalVolumeKg.toLocaleString('fi-FI')} kg
                        </span>
                      )}
                    </div>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="h-5 w-5 shrink-0 text-zinc-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 shrink-0 text-zinc-400" />
                  )}
                </button>

                {isExpanded && (
                  <div className="space-y-3 border-t border-zinc-800 bg-zinc-950/60 p-4">
                    {session.entries.map((entry, idx) => {
                      const doneSets = entry.sets.filter((s) => s.completed);
                      if (doneSets.length === 0) return null;
                      return (
                        <div
                          key={`${entry.exerciseKey}-${idx}`}
                          className="min-w-0 rounded-xl border border-zinc-800/80 bg-zinc-900/90 p-3"
                        >
                          <p
                            title={entry.exerciseName}
                            className="whitespace-nowrap truncate text-sm font-bold text-white"
                          >
                            {formatShortExerciseName(entry.exerciseName)}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {doneSets.map((set, setIdx) => (
                              <span
                                key={set.id}
                                className="rounded-lg bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-200"
                              >
                                {setIdx + 1}. {formatSetCompact(set.weightKg, set.reps)}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(session)}
                      className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-sm font-semibold text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Poista treeni</span>
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Poistetaanko treeni historiasta?"
        description={`Treeni "${deleteTarget?.templateName ?? ''}" poistetaan pysyvästi.`}
        confirmLabel="Poista treeni"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
