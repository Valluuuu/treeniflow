import { CheckCircle2, Clock, Dumbbell, Layers, Scale } from 'lucide-react';
import { calculateSessionStats, formatDurationFi } from '../../logic/workoutHistory';
import { formatShortExerciseName } from '../../utils/formatExerciseName';
import type { WorkoutSession } from '../../types';

interface WorkoutSummaryScreenProps {
  session: WorkoutSession;
  onDone: () => void;
}

export function WorkoutSummaryScreen({ session, onDone }: WorkoutSummaryScreenProps) {
  const stats = calculateSessionStats(session.entries);
  const duration = formatDurationFi(session.startedAt, session.completedAt);
  const loggedExercises = session.entries.filter((entry) =>
    entry.sets.some((s) => s.completed),
  );

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col justify-center bg-zinc-950 px-5 py-8 text-zinc-50">
      <div className="rounded-3xl border border-emerald-500/30 bg-zinc-900 p-6 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
          Treeni suoritettu
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-white">
          {session.templateName}
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Hieno työ! Treeni on tallennettu historiaan.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 text-left">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Clock className="h-3.5 w-3.5 text-emerald-400" />
              <span>Kesto</span>
            </div>
            <p className="mt-1 text-xl font-extrabold text-white">{duration}</p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Layers className="h-3.5 w-3.5 text-emerald-400" />
              <span>Sarjat</span>
            </div>
            <p className="mt-1 text-xl font-extrabold text-white">
              {stats.completedSets}
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Scale className="h-3.5 w-3.5 text-emerald-400" />
              <span>Kokonaiskuorma</span>
            </div>
            <p className="mt-1 text-xl font-extrabold text-white">
              {stats.totalVolumeKg.toLocaleString('fi-FI')} kg
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Dumbbell className="h-3.5 w-3.5 text-emerald-400" />
              <span>Liikkeet</span>
            </div>
            <p className="mt-1 text-xl font-extrabold text-white">
              {stats.exercisesWithSets}
            </p>
          </div>
        </div>

        {loggedExercises.length > 0 && (
          <div className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-950 p-3.5 text-left">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
              Tehdyt liikkeet
            </p>
            <ul className="space-y-1.5">
              {loggedExercises.map((entry, idx) => {
                const doneSets = entry.sets.filter((s) => s.completed).length;
                return (
                  <li
                    key={`${entry.exerciseKey}-${idx}`}
                    className="flex min-w-0 items-center justify-between gap-3 text-sm"
                  >
                    <span
                      title={entry.exerciseName}
                      className="min-w-0 flex-1 whitespace-nowrap truncate font-semibold text-zinc-100"
                    >
                      {formatShortExerciseName(entry.exerciseName)}
                    </span>
                    <span className="shrink-0 text-xs font-semibold tabular-nums text-emerald-400">
                      {doneSets} sarjaa
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <button
          type="button"
          onClick={onDone}
          className="mt-6 flex min-h-[52px] w-full items-center justify-center rounded-xl bg-emerald-500 px-5 text-base font-bold text-zinc-950 hover:bg-emerald-400 active:bg-emerald-600"
        >
          Palaa treeneihin
        </button>
      </div>
    </div>
  );
}
