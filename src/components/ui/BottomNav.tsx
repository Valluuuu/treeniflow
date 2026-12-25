import { BarChart3, BookOpen, Dumbbell } from 'lucide-react';
import type { AppTab } from '../../types';

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const NAV_ITEMS: Array<{ id: AppTab; label: string; Icon: typeof Dumbbell }> = [
  { id: 'workouts', label: 'Treenit', Icon: Dumbbell },
  { id: 'exercises', label: 'Liikkeet', Icon: BookOpen },
  { id: 'data', label: 'Oma data', Icon: BarChart3 },
];

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Päävalikko"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-zinc-800/90 bg-zinc-950/95 backdrop-blur-md"
    >
      <div className="mx-auto grid max-w-md grid-cols-3 pb-[env(safe-area-inset-bottom)]">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`flex min-h-[60px] flex-col items-center justify-center gap-1 px-2 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? 'text-emerald-400'
                  : 'text-zinc-400 hover:text-zinc-200 active:text-zinc-100'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
