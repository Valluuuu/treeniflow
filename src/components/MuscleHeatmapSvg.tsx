import type { KeyboardEvent } from 'react';
import type { MuscleGroup } from '../types';
import {
  VOLUME_TIER_LABELS,
  VOLUME_TIER_ORDER,
  formatSetCountFi,
  type VolumeTier,
} from '../utils/muscleVolume';

export interface TierStyle {
  fill: string;
  stroke: string;
  strokeWidth: number;
  glow?: string;
  barClass: string;
  badgeClass: string;
  swatchClass: string;
}

export const VOLUME_TIER_STYLES: Record<VolumeTier, TierStyle> = {
  0: {
    fill: '#27272a',
    stroke: '#52525b',
    strokeWidth: 1,
    barClass: 'bg-zinc-700',
    badgeClass: 'bg-zinc-800 text-zinc-400',
    swatchClass: 'bg-zinc-800 border-zinc-500',
  },
  1: {
    fill: '#dc2626',
    stroke: '#f87171',
    strokeWidth: 1,
    barClass: 'bg-red-500',
    badgeClass: 'bg-red-500/15 text-red-300 ring-1 ring-red-500/35',
    swatchClass: 'bg-red-600 border-red-400',
  },
  2: {
    fill: '#ea580c',
    stroke: '#fb923c',
    strokeWidth: 1,
    barClass: 'bg-orange-500',
    badgeClass: 'bg-orange-500/15 text-orange-300 ring-1 ring-orange-500/35',
    swatchClass: 'bg-orange-600 border-orange-400',
  },
  3: {
    fill: '#eab308',
    stroke: '#fde047',
    strokeWidth: 1,
    barClass: 'bg-yellow-400',
    badgeClass: 'bg-yellow-500/15 text-yellow-200 ring-1 ring-yellow-400/35',
    swatchClass: 'bg-yellow-500 border-yellow-300',
  },
  4: {
    fill: '#4ade80',
    stroke: '#86efac',
    strokeWidth: 1,
    barClass: 'bg-green-400',
    badgeClass: 'bg-green-500/20 text-green-300 ring-1 ring-green-400/40',
    swatchClass: 'bg-green-400 border-green-200',
  },
  5: {
    fill: '#047857',
    stroke: '#34d399',
    strokeWidth: 1.5,
    glow: 'drop-shadow(0 0 6px rgba(16, 185, 129, 0.5))',
    barClass:
      'bg-emerald-700 ring-1 ring-inset ring-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.4)]',
    badgeClass: 'bg-emerald-900/90 text-emerald-200 ring-1 ring-emerald-400/70',
    swatchClass:
      'bg-emerald-700 border-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.5)]',
  },
};

interface MuscleHeatmapSvgProps {
  tiersByGroup: Record<MuscleGroup, VolumeTier>;
  setsByGroup: Record<MuscleGroup, number>;
  selectedMuscle: MuscleGroup | null;
  onSelectMuscle: (group: MuscleGroup) => void;
}

interface MuscleRegionProps {
  group: MuscleGroup;
  tier: VolumeTier;
  sets: number;
  selectedMuscle: MuscleGroup | null;
  onSelect: (group: MuscleGroup) => void;
  children: React.ReactNode;
}

function MuscleRegion({
  group,
  tier,
  sets,
  selectedMuscle,
  onSelect,
  children,
}: MuscleRegionProps) {
  const isSelected = selectedMuscle === group;
  const isDimmed = selectedMuscle !== null && !isSelected;
  const style = VOLUME_TIER_STYLES[tier];

  function handleKeyDown(event: KeyboardEvent<SVGGElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(group);
    }
  }

  return (
    <g
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      aria-label={`${group}: ${formatSetCountFi(sets)} (${VOLUME_TIER_LABELS[tier]})`}
      onClick={() => onSelect(group)}
      onKeyDown={handleKeyDown}
      fill={style.fill}
      stroke={isSelected ? '#ffffff' : style.stroke}
      strokeWidth={isSelected ? 2 : style.strokeWidth}
      strokeLinejoin="round"
      style={{
        cursor: 'pointer',
        opacity: isDimmed ? 0.45 : 1,
        filter: isSelected
          ? 'drop-shadow(0 0 8px rgba(255, 255, 255, 0.35))'
          : style.glow,
        transition: 'fill 200ms ease, opacity 180ms ease, stroke 180ms ease',
        outline: 'none',
      }}
    >
      <title>{`${group} — ${formatSetCountFi(sets)} (${VOLUME_TIER_LABELS[tier]})`}</title>
      {children}
    </g>
  );
}

function BodyBaseSilhouette() {
  return (
    <g fill="#18181b" stroke="#52525b" strokeWidth={1.25} strokeLinejoin="round">
      {/* Head (minimalist, no facial features) */}
      <ellipse cx="100" cy="30" rx="15" ry="19" />
      {/* Neck */}
      <path d="M91 47 L109 47 L111 66 L89 66 Z" />
      {/* Torso frame */}
      <path d="M61 68 L89 64 L111 64 L139 68 L149 92 L135 128 L131 182 L134 218 L100 228 L66 218 L69 182 L65 128 L51 92 Z" />
      {/* Left arm frame & hand (forearms remain neutral decorative anatomy) */}
      <path d="M51 82 L39 118 L28 164 L21 196 L18 214 L25 220 L33 213 L36 196 L44 166 L58 124 L65 92 Z" />
      {/* Right arm frame & hand (forearms remain neutral decorative anatomy) */}
      <path d="M149 82 L161 118 L172 164 L179 196 L182 214 L175 220 L167 213 L164 196 L156 166 L142 124 L135 92 Z" />
      {/* Left leg frame & foot */}
      <path d="M66 214 L98 224 L95 292 L91 364 L92 384 L79 390 L69 388 L73 364 L68 292 L62 232 Z" />
      {/* Right leg frame & foot */}
      <path d="M134 214 L102 224 L105 292 L109 364 L108 384 L121 390 L131 388 L127 364 L132 292 L138 232 Z" />
    </g>
  );
}

export function MuscleHeatmapSvg({
  tiersByGroup,
  setsByGroup,
  selectedMuscle,
  onSelectMuscle,
}: MuscleHeatmapSvgProps) {
  return (
    <div className="space-y-3">
      {/* Side-by-side Front & Back Figures */}
      <div className="grid grid-cols-2 gap-2">
        {/* Front View (Edestä) */}
        <div className="flex flex-col items-center">
          <span className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            Edestä
          </span>
          <svg
            viewBox="0 0 200 400"
            className="h-auto w-full max-w-[168px] select-none"
            role="img"
            aria-label="Kehokartta edestä"
          >
            <BodyBaseSilhouette />

            {/* Olkapäät (Front/lateral delts) */}
            <MuscleRegion
              group="Olkapäät"
              tier={tiersByGroup['Olkapäät']}
              sets={setsByGroup['Olkapäät']}
              selectedMuscle={selectedMuscle}
              onSelect={onSelectMuscle}
            >
              <path d="M66 72 C55 72 47 80 46 93 C45 102 49 109 54 111 C59 103 63 92 67 84 Z" />
              <path d="M134 72 C145 72 153 80 154 93 C155 102 151 109 146 111 C141 103 137 92 133 84 Z" />
            </MuscleRegion>

            {/* Rinta (Pectorals) */}
            <MuscleRegion
              group="Rinta"
              tier={tiersByGroup['Rinta']}
              sets={setsByGroup['Rinta']}
              selectedMuscle={selectedMuscle}
              onSelect={onSelectMuscle}
            >
              <path d="M69 75 L98 78 L98 112 C90 116 78 116 68 110 C65 102 64 89 69 75 Z" />
              <path d="M131 75 L102 78 L102 112 C110 116 122 116 132 110 C135 102 136 89 131 75 Z" />
            </MuscleRegion>

            {/* Hauis (Front upper arms only — forearms stay decorative) */}
            <MuscleRegion
              group="Hauis"
              tier={tiersByGroup['Hauis']}
              sets={setsByGroup['Hauis']}
              selectedMuscle={selectedMuscle}
              onSelect={onSelectMuscle}
            >
              <path d="M49 112 C44 120 40 133 40 144 C45 148 51 145 55 136 C59 127 60 117 57 110 Z" />
              <path d="M151 112 C156 120 160 133 160 144 C155 148 149 145 145 136 C141 127 140 117 143 110 Z" />
            </MuscleRegion>

            {/* Vatsa (Abs & obliques) */}
            <MuscleRegion
              group="Vatsa"
              tier={tiersByGroup['Vatsa']}
              sets={setsByGroup['Vatsa']}
              selectedMuscle={selectedMuscle}
              onSelect={onSelectMuscle}
            >
              <rect x="87" y="119" width="11.5" height="19" rx="4" />
              <rect x="101.5" y="119" width="11.5" height="19" rx="4" />
              <rect x="87.5" y="142" width="11" height="19" rx="4" />
              <rect x="101.5" y="142" width="11" height="19" rx="4" />
              <path d="M88 165 L98.5 165 L98.5 193 C93 192 89 187 88 179 Z" />
              <path d="M101.5 165 L112 165 L112 179 C111 187 107 192 101.5 193 Z" />
              <path d="M72 119 L83 123 L83 176 L72 184 C70 164 69 138 72 119 Z" />
              <path d="M128 119 L117 123 L117 176 L128 184 C130 164 131 138 128 119 Z" />
            </MuscleRegion>

            {/* Etureidet (Front thighs only — no front shin/tibialis blocks) */}
            <MuscleRegion
              group="Etureidet"
              tier={tiersByGroup['Etureidet']}
              sets={setsByGroup['Etureidet']}
              selectedMuscle={selectedMuscle}
              onSelect={onSelectMuscle}
            >
              <path d="M70 218 L96 226 C96 248 93 272 89 286 L74 286 C68 268 65 242 70 218 Z" />
              <path d="M130 218 L104 226 C104 248 107 272 111 286 L126 286 C132 268 135 242 130 218 Z" />
            </MuscleRegion>
          </svg>
        </div>

        {/* Back View (Takaa) */}
        <div className="flex flex-col items-center">
          <span className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            Takaa
          </span>
          <svg
            viewBox="0 0 200 400"
            className="h-auto w-full max-w-[168px] select-none"
            role="img"
            aria-label="Kehokartta takaa"
          >
            <BodyBaseSilhouette />

            {/* Olkapäät (Rear delts) */}
            <MuscleRegion
              group="Olkapäät"
              tier={tiersByGroup['Olkapäät']}
              sets={setsByGroup['Olkapäät']}
              selectedMuscle={selectedMuscle}
              onSelect={onSelectMuscle}
            >
              <path d="M67 73 C56 73 48 81 47 94 C46 103 50 110 55 112 C60 104 65 93 69 85 Z" />
              <path d="M133 73 C144 73 152 81 153 94 C154 103 150 110 145 112 C140 104 135 93 131 85 Z" />
            </MuscleRegion>

            {/* Yläselkä (Upper/mid traps & lats) */}
            <MuscleRegion
              group="Yläselkä"
              tier={tiersByGroup['Yläselkä']}
              sets={setsByGroup['Yläselkä']}
              selectedMuscle={selectedMuscle}
              onSelect={onSelectMuscle}
            >
              <path d="M100 60 L126 75 L112 119 L100 128 L88 119 L74 75 Z" />
              <path d="M68 96 L87 122 L92 158 L73 153 C67 137 64 114 68 96 Z" />
              <path d="M132 96 L113 122 L108 158 L127 153 C133 137 136 114 132 96 Z" />
            </MuscleRegion>

            {/* Alaselkä (Lower back erectors) */}
            <MuscleRegion
              group="Alaselkä"
              tier={tiersByGroup['Alaselkä']}
              sets={setsByGroup['Alaselkä']}
              selectedMuscle={selectedMuscle}
              onSelect={onSelectMuscle}
            >
              <path d="M84 161 L98 166 L98 195 L80 191 C79 179 80 169 84 161 Z" />
              <path d="M116 161 L102 166 L102 195 L120 191 C121 179 120 169 116 161 Z" />
            </MuscleRegion>

            {/* Ojentajat (Back upper arms only — forearms stay decorative) */}
            <MuscleRegion
              group="Ojentajat"
              tier={tiersByGroup['Ojentajat']}
              sets={setsByGroup['Ojentajat']}
              selectedMuscle={selectedMuscle}
              onSelect={onSelectMuscle}
            >
              <path d="M49 113 C44 121 40 134 40 145 C46 149 52 146 56 137 C60 128 60 118 57 111 Z" />
              <path d="M151 113 C156 121 160 134 160 145 C154 149 148 146 144 137 C140 128 140 118 143 111 Z" />
            </MuscleRegion>

            {/* Pakarat (Glutes) */}
            <MuscleRegion
              group="Pakarat"
              tier={tiersByGroup['Pakarat']}
              sets={setsByGroup['Pakarat']}
              selectedMuscle={selectedMuscle}
              onSelect={onSelectMuscle}
            >
              <path d="M68 199 L98 202 L98 232 C85 235 72 232 66 222 C64 213 65 205 68 199 Z" />
              <path d="M132 199 L102 202 L102 232 C115 235 128 232 134 222 C136 213 135 205 132 199 Z" />
            </MuscleRegion>

            {/* Takareidet (Hamstrings) */}
            <MuscleRegion
              group="Takareidet"
              tier={tiersByGroup['Takareidet']}
              sets={setsByGroup['Takareidet']}
              selectedMuscle={selectedMuscle}
              onSelect={onSelectMuscle}
            >
              <path d="M69 236 L95 239 C95 258 92 277 89 290 L74 290 C68 274 66 254 69 236 Z" />
              <path d="M131 236 L105 239 C105 258 108 277 111 290 L126 290 C132 274 134 254 131 236 Z" />
            </MuscleRegion>

            {/* Pohkeet (Calves — back view only) */}
            <MuscleRegion
              group="Pohkeet"
              tier={tiersByGroup['Pohkeet']}
              sets={setsByGroup['Pohkeet']}
              selectedMuscle={selectedMuscle}
              onSelect={onSelectMuscle}
            >
              <path d="M74 303 C81 299 88 302 90 315 C91 330 89 348 86 359 L77 359 C72 344 69 322 74 303 Z" />
              <path d="M126 303 C119 299 112 302 110 315 C109 330 111 348 114 359 L123 359 C128 344 131 322 126 303 Z" />
            </MuscleRegion>
          </svg>
        </div>
      </div>

      {/* Color Legend (2 clean rows × 3 columns on mobile) */}
      <div
        aria-label="Väriselite"
        className="grid grid-cols-3 gap-x-2 gap-y-2 border-t border-zinc-800/80 pt-3"
      >
        {VOLUME_TIER_ORDER.map((tier) => (
          <div key={tier} className="inline-flex min-w-0 items-center gap-1.5">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-sm border ${VOLUME_TIER_STYLES[tier].swatchClass}`}
              aria-hidden="true"
            />
            <span className="whitespace-nowrap truncate text-[11px] font-medium text-zinc-300">
              {VOLUME_TIER_LABELS[tier]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
