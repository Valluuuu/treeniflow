import type { CustomExerciseRow, Exercise, MuscleGroup } from '../types';

/**
 * Lowercases text and strips diacritics (e.g. ä -> a, ö -> o, å -> a) for accent-insensitive search.
 */
export function normalizeSearchText(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Merges built-in catalog exercises with the user's custom exercises.
 */
export function mergeExercises(
  builtIn: Exercise[],
  customRows: CustomExerciseRow[],
): Exercise[] {
  const customExercises: Exercise[] = customRows.map((row) => ({
    key: `custom:${row.id}`,
    name: row.name,
    muscleGroup: row.muscleGroup,
    aliases: [],
    isCustom: true,
    customId: row.id,
  }));
  return [...customExercises, ...builtIn];
}

function scoreExercise(exercise: Exercise, normalizedQuery: string): number {
  const normName = normalizeSearchText(exercise.name);
  const normGroup = normalizeSearchText(exercise.muscleGroup);
  const normAliases = exercise.aliases.map(normalizeSearchText);

  if (normName === normalizedQuery) return 0;
  if (normName.startsWith(normalizedQuery)) return 1;
  if (normAliases.some((alias) => alias === normalizedQuery)) return 2;
  if (normAliases.some((alias) => alias.startsWith(normalizedQuery))) return 3;
  if (normName.includes(normalizedQuery)) return 4;
  if (normAliases.some((alias) => alias.includes(normalizedQuery))) return 5;
  if (normGroup.includes(normalizedQuery)) return 6;
  return 7;
}

/**
 * Filters and ranks exercises using accent-insensitive token matching against name, aliases, and muscle group.
 */
export function searchExercises(
  exercises: Exercise[],
  query: string,
  muscleGroup: MuscleGroup | 'Kaikki' = 'Kaikki',
): Exercise[] {
  const byGroup =
    muscleGroup === 'Kaikki'
      ? exercises
      : exercises.filter((ex) => ex.muscleGroup === muscleGroup);

  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) {
    return [...byGroup].sort((a, b) => a.name.localeCompare(b.name, 'fi'));
  }

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);

  const matched = byGroup.filter((exercise) => {
    const haystack = [
      normalizeSearchText(exercise.name),
      normalizeSearchText(exercise.muscleGroup),
      ...exercise.aliases.map(normalizeSearchText),
    ].join(' ');

    return tokens.every((token) => haystack.includes(token));
  });

  return matched.sort((a, b) => {
    const diff = scoreExercise(a, normalizedQuery) - scoreExercise(b, normalizedQuery);
    if (diff !== 0) return diff;
    return a.name.localeCompare(b.name, 'fi');
  });
}
