import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import type { Exercise, MuscleGroup, WorkoutSession } from '../../types';
import { formatShortExerciseName } from '../../utils/formatExerciseName';
import {
  VOLUME_TIER_LABELS,
  VOLUME_TIMEFRAMES,
  aggregateMuscleVolume,
  formatSetCountFi,
  type VolumeTier,
  type VolumeTimeframe,
} from '../../utils/muscleVolume';
import { MuscleHeatmapSvg, VOLUME_TIER_STYLES } from '../MuscleHeatmapSvg';
import { LoadingSpinner } from '../ui/LoadingSpinner';

interface MuscleHeatmapViewProps {
  sessions: WorkoutSession[];
  exercises: Exercise[];
  loading?: boolean;
}

export function MuscleHeatmapView({
  sessions,
  exercises,
  loading = false,
}: MuscleHeatmapViewProps) {
  const [timeframe, setTimeframe] = useState<VolumeTimeframe>('7d');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | null>(null);

  const summary = useMemo(
    () => aggregateMuscleVolume(sessions, exercises, timeframe),
    [sessions, exercises, timeframe],
  );

  const tiersByGroup = useMemo(() => {
    const map = {} as Record<MuscleGroup, VolumeTier>;
    for (const item of summary.orderedGroups) {
      map[item.muscleGroup] = item.tier;
    }
    return map;
  }, [summary]);

  const setsByGroup = useMemo(() => {
    const map = {} as Record<MuscleGroup, number>;
    for (const item of summary.orderedGroups) {
      map[item.muscleGroup] = item.completedSets;
    }
    return map;
  }, [summary]);

  function handleToggleMuscle(group: MuscleGroup) {
    setSelectedMuscle((prev) => (prev === group ? null : group));
  }

  if (loading) {
    return <LoadingSpinner label="Lasketaan lihasvolyymia..." />;
  }

  const selectedItem = selectedMuscle
    ? summary.byMuscleGroup[selectedMuscle]
    : null;
  const activeTimeframeLabel =
    VOLUME_TIMEFRAMES.find((tf) => tf.id === timeframe)?.label ?? '';

  return (
    <div className="space-y-4">
      {/* Timeframe Selector Pills */}
      <div
        role="tablist"
        aria-label="Aikaväli"
        className="grid grid-cols-4 gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 p-1"
      >
        {VOLUME_TIMEFRAMES.map((tf) => {
          const active = timeframe === tf.id;
          return (
            <button
              key={tf.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTimeframe(tf.id)}
              className={`min-h-[42px] rounded-lg px-2 text-xs font-bold transition-colors ${
                active
                  ? 'bg-emerald-500 text-zinc-950 shadow'
                  : 'text-zinc-300 hover:bg-zinc-800/70 hover:text-white'
              }`}
            >
              {tf.label}
            </button>
          );
        })}
      </div>

      {/* Front & Back SVG Heatmap Card */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              {activeTimeframeLabel}
            </p>
            <p className="text-sm font-semibold text-white tabular-nums">
              {formatSetCountFi(summary.totalCompletedSets)}
              <span className="text-zinc-400">
                {' '}
                · {summary.totalWorkouts}{' '}
                {summary.totalWorkouts === 1 ? 'treeni' : 'treeniä'}
              </span>
            </p>
          </div>
          {!selectedItem && summary.totalCompletedSets > 0 && (
            <span className="text-[11px] font-medium text-zinc-500">
              Napauta lihasta
            </span>
          )}
        </div>

        <MuscleHeatmapSvg
          tiersByGroup={tiersByGroup}
          setsByGroup={setsByGroup}
          selectedMuscle={selectedMuscle}
          onSelectMuscle={handleToggleMuscle}
        />

        {/* Empty State Message (keeps neutral silhouette visible above) */}
        {summary.totalCompletedSets === 0 && (
          <div className="mt-3 rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-3 text-center">
            <p className="text-sm font-semibold text-zinc-200">
              Ei kirjattuja sarjoja tällä aikavälillä.
            </p>
            <p className="mt-0.5 text-xs text-zinc-400">
              Viimeistele treeni nähdäksesi lihasvolyymin täällä.
            </p>
          </div>
        )}

        {/* Inline Selected Muscle Detail Strip */}
        {selectedItem && (
          <div className="mt-3 rounded-xl border border-emerald-500/40 bg-zinc-950/90 p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-white">
                    {selectedItem.muscleGroup}
                  </h3>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${VOLUME_TIER_STYLES[selectedItem.tier].badgeClass}`}
                  >
                    {VOLUME_TIER_LABELS[selectedItem.tier]}
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-semibold tabular-nums text-emerald-300">
                  {formatSetCountFi(selectedItem.completedSets)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMuscle(null)}
                aria-label="Sulje lihaksen tiedot"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {selectedItem.exercises.length === 0 ? (
              <p className="mt-2 text-xs text-zinc-400">
                Ei tehtyjä liikkeitä tällä aikavälillä.
              </p>
            ) : (
              <ul className="mt-2.5 space-y-1.5 border-t border-zinc-800 pt-2.5">
                {selectedItem.exercises.map((ex) => (
                  <li
                    key={ex.exerciseKey}
                    className="flex min-w-0 items-center justify-between gap-3 text-xs"
                  >
                    <span
                      title={ex.exerciseName}
                      className="min-w-0 flex-1 whitespace-nowrap truncate font-medium text-zinc-200"
                    >
                      {formatShortExerciseName(ex.exerciseName)}
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums text-zinc-300">
                      {formatSetCountFi(ex.completedSets)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* Muscle Group Volume Breakdown List */}
      <section className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
          Volyymi lihasryhmittäin
        </h2>
        <ul className="space-y-2">
          {summary.orderedGroups.map((item) => {
            const isSelected = selectedMuscle === item.muscleGroup;
            const style = VOLUME_TIER_STYLES[item.tier];

            return (
              <li
                key={item.muscleGroup}
                className={`overflow-hidden rounded-xl border transition-colors ${
                  isSelected
                    ? 'border-emerald-500/60 bg-zinc-900'
                    : 'border-zinc-800 bg-zinc-900/90'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleToggleMuscle(item.muscleGroup)}
                  aria-expanded={isSelected}
                  className="flex min-h-[58px] w-full flex-col justify-center gap-2 px-4 py-3 text-left hover:bg-zinc-800/40"
                >
                  <div className="flex w-full min-w-0 items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="whitespace-nowrap truncate text-sm font-bold text-white">
                        {item.muscleGroup}
                      </span>
                      <span
                        className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold ${style.badgeClass}`}
                      >
                        {VOLUME_TIER_LABELS[item.tier]}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="text-xs font-bold tabular-nums text-zinc-200">
                        {formatSetCountFi(item.completedSets)}
                      </span>
                      {isSelected ? (
                        <ChevronUp className="h-4 w-4 text-zinc-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-zinc-500" />
                      )}
                    </div>
                  </div>

                  {/* Slim Color-Coded Progress Bar */}
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${style.barClass}`}
                      style={{ width: `${item.progressPercent}%` }}
                    />
                  </div>
                </button>

                {isSelected && (
                  <div className="border-t border-zinc-800/80 bg-zinc-950/60 px-4 py-3">
                    {item.exercises.length === 0 ? (
                      <p className="text-xs text-zinc-400">
                        Ei kirjattuja liikkeitä tällä aikavälillä.
                      </p>
                    ) : (
                      <ul className="space-y-1.5">
                        {item.exercises.map((ex) => (
                          <li
                            key={ex.exerciseKey}
                            className="flex min-w-0 items-center justify-between gap-3 text-xs"
                          >
                            <span
                              title={ex.exerciseName}
                              className="min-w-0 flex-1 whitespace-nowrap truncate font-medium text-zinc-200"
                            >
                              {formatShortExerciseName(ex.exerciseName)}
                            </span>
                            <span className="shrink-0 font-semibold tabular-nums text-emerald-300">
                              {formatSetCountFi(ex.completedSets)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
