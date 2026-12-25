export type WorkoutSplitType = 'full_body' | 'upper_lower' | null;

export interface ExistingExerciseSetInfo {
  name: string;
  setsCount: number;
}

export interface SuggestedSetCountParams {
  workoutName?: string;
  existingExercises: ExistingExerciseSetInfo[];
  newExerciseName: string;
}

const FULL_BODY_PATTERN =
  /(?<![\p{L}\p{N}])(?:fb|full\s*body|kokovartalo|koko\s+kropp(?:a|an))(?![\p{L}\p{N}])/iu;

const UPPER_LOWER_PATTERN =
  /(?<![\p{L}\p{N}])(?:upper|lower|yläkroppa|alakroppa|ylä|ala)(?![\p{L}\p{N}])/iu;

const HEAVY_COMPOUND_SUBSTRINGS = [
  'kyykky',
  'takakyykky',
  'etukyykky',
  'jalkaprässi',
  'prässi',
  'bulgarialainen',
  'squat',
  'leg press',
  'maastaveto',
  'mave',
  'romanialainen',
  'deadlift',
  'vinopenkki',
  'pystypunnerrus',
  'dippi',
  'bench',
  'overhead press',
  'kulmasoutu',
  't-tanko',
  'leuanveto',
  'ylätalja',
  'pendlay',
  'barbell row',
];

const HEAVY_COMPOUND_WORD_PATTERNS = [
  /(?<![\p{L}\p{N}])(?:hack|sumo|rdl|sjmv|ohp|pull[- ]?up|chin[- ]?up)(?![\p{L}\p{N}])/iu,
  /(?<![\p{L}\p{N}])(?:tasa|vino|kapea|alaviisto|tanko)?penkki(?:punnerrus)?(?![\p{L}\p{N}])/iu,
];

/**
 * Returns true if the given full exercise name corresponds to a heavy compound lift.
 */
export function isHeavyCompoundExercise(exerciseName: string): boolean {
  const lower = exerciseName.trim().toLowerCase();
  if (!lower) return false;

  if (HEAVY_COMPOUND_SUBSTRINGS.some((kw) => lower.includes(kw))) {
    return true;
  }

  return HEAVY_COMPOUND_WORD_PATTERNS.some((pattern) => pattern.test(lower));
}

/**
 * Detects whether a workout/template name indicates a Full Body or Upper/Lower split.
 */
export function detectSplitFromName(workoutName: string): WorkoutSplitType {
  const trimmed = workoutName.trim();
  if (!trimmed) return null;

  if (FULL_BODY_PATTERN.test(trimmed)) {
    return 'full_body';
  }
  if (UPPER_LOWER_PATTERN.test(trimmed)) {
    return 'upper_lower';
  }
  return null;
}

/**
 * Recommends an intelligent default set count for a newly added exercise
 * without retroactively altering existing exercises.
 */
export function getSuggestedDefaultSets({
  workoutName,
  existingExercises,
  newExerciseName,
}: SuggestedSetCountParams): number {
  const split = detectSplitFromName(workoutName ?? '');
  const newIsCompound = isHeavyCompoundExercise(newExerciseName);

  // Step 1: Determine base sets
  let base: number;
  if (existingExercises.length === 0) {
    if (split === 'full_body') {
      base = 1;
    } else if (split === 'upper_lower') {
      base = 2;
    } else {
      base = 3;
    }
  } else {
    const prev = existingExercises[existingExercises.length - 1];
    base = prev.setsCount;

    // Prevent heavy-compound floor (2) from bleeding through to non-compound exercises
    if (
      isHeavyCompoundExercise(prev.name) &&
      prev.setsCount === 2 &&
      !newIsCompound &&
      (split === 'full_body' || existingExercises.length >= 10)
    ) {
      let recentNonCompoundSets: number | null = null;
      for (let i = existingExercises.length - 2; i >= 0; i -= 1) {
        if (!isHeavyCompoundExercise(existingExercises[i].name)) {
          recentNonCompoundSets = existingExercises[i].setsCount;
          break;
        }
      }
      base = recentNonCompoundSets ?? 1;
    }
  }

  // Step 2: Apply exercise-count volume thresholds
  const newTotalCount = existingExercises.length + 1;
  if (newTotalCount > 10) {
    base = Math.min(base, 1);
  } else if (newTotalCount > 6) {
    base = Math.min(base, 2);
  }

  // Step 3: Heavy compound floor always wins last
  if (newIsCompound) {
    return Math.max(base, 2);
  }

  return Math.max(1, base);
}
