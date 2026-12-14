import { BUILT_IN_EXERCISES } from './exercises';
import type { TemplateExerciseItem } from '../types';

export interface StarterTemplateSeed {
  name: string;
  exercises: TemplateExerciseItem[];
}

function fromCatalog(key: string, defaultSets = 3): TemplateExerciseItem {
  const found = BUILT_IN_EXERCISES.find((ex) => ex.key === key);
  if (!found) {
    throw new Error(`Tuntematon aloitusliike: ${key}`);
  }
  return {
    exerciseKey: found.key,
    exerciseName: found.name,
    muscleGroup: found.muscleGroup,
    defaultSets,
  };
}

export const STARTER_TEMPLATES: StarterTemplateSeed[] = [
  {
    name: 'Yläkroppa',
    exercises: [
      fromCatalog('penkkipunnerrus-tanko', 3),
      fromCatalog('ylatalja-levea-ote', 3),
      fromCatalog('vinopenkki-kasipainot', 3),
      fromCatalog('alataljasoutu', 3),
      fromCatalog('vipunostot-sivulle-kasipainot', 3),
      fromCatalog('ojentajapunnerrus-taljassa-koysi', 3),
      fromCatalog('hauiskaanto-kasipainot', 3),
    ],
  },
  {
    name: 'Alakroppa',
    exercises: [
      fromCatalog('takakyykky', 3),
      fromCatalog('suorin-jaloin-maastaveto', 3),
      fromCatalog('jalkaprassi', 3),
      fromCatalog('reiden-koukistus-istuen', 3),
      fromCatalog('pohjenousu-seisten', 3),
      fromCatalog('vatsarutistus-taljassa', 3),
    ],
  },
];
