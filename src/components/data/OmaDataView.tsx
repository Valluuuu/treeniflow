import { useState } from 'react';
import { Flame, History } from 'lucide-react';
import type { Exercise, WorkoutSession } from '../../types';
import { HistoryView } from '../history/HistoryView';
import { MuscleHeatmapView } from './MuscleHeatmapView';

export type DataSubViewId = 'heatmap' | 'history';

const DATA_SUB_VIEWS: Array<{
  id: DataSubViewId;
  label: string;
  Icon: typeof Flame;
}> = [
  { id: 'heatmap', label: 'Heatmap', Icon: Flame },
  { id: 'history', label: 'Historia', Icon: History },
];

interface OmaDataViewProps {
  sessions: WorkoutSession[];
  exercises: Exercise[];
  loading?: boolean;
  onDeleteSession: (id: string) => Promise<void>;
}

export function OmaDataView({
  sessions,
  exercises,
  loading = false,
  onDeleteSession,
}: OmaDataViewProps) {
  const [activeSubView, setActiveSubView] = useState<DataSubViewId>('heatmap');

  return (
    <div className="space-y-4 pb-24">
      <header className="space-y-3 pt-2">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            Oma data
          </h1>
          <p className="text-xs text-zinc-400">
            Lihasvolyymi ja treenihistoria
          </p>
        </div>

        {/* Extensible Sub-Navigation Bar */}
        <div
          role="tablist"
          aria-label="Oma data -näkymät"
          className="no-scrollbar flex gap-2 overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900 p-1"
        >
          {DATA_SUB_VIEWS.map(({ id, label, Icon }) => {
            const isActive = activeSubView === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveSubView(id)}
                className={`flex min-h-[44px] flex-1 shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-sm font-bold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-zinc-800 text-emerald-400 shadow'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {activeSubView === 'heatmap' && (
        <MuscleHeatmapView
          sessions={sessions}
          exercises={exercises}
          loading={loading}
        />
      )}

      {activeSubView === 'history' && (
        <HistoryView
          sessions={sessions}
          onDeleteSession={onDeleteSession}
          embedded
        />
      )}
    </div>
  );
}
