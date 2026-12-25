export const MUSCLE_GROUPS = [
  'Rinta',
  'Yläselkä',
  'Alaselkä',
  'Olkapäät',
  'Hauis',
  'Ojentajat',
  'Etureidet',
  'Takareidet',
  'Pakarat',
  'Pohkeet',
  'Vatsa',
] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

const UNIFIED_SET = new Set<string>(MUSCLE_GROUPS);

export function isUnifiedMuscleGroup(value: unknown): value is MuscleGroup {
  return typeof value === 'string' && UNIFIED_SET.has(value);
}

/**
 * Resolves an exercise's primary granular MuscleGroup from its name and stored label.
 * Provides seamless backward compatibility for legacy broad categories
 * ("Jalat", "Selkä", "Kädet", "Vatsa / Keskivartalo") without database migrations.
 */
export function resolveMuscleGroup(
  exerciseName: string,
  storedMuscleGroup?: string,
): MuscleGroup {
  const stored = storedMuscleGroup?.trim() ?? '';

  if (isUnifiedMuscleGroup(stored)) {
    return stored;
  }

  if (stored === 'Vatsa / Keskivartalo') {
    return 'Vatsa';
  }

  const name = (exerciseName ?? '').trim().toLowerCase();
  const storedLower = stored.toLowerCase();

  // 1. Calves
  if (
    name.includes('pohje') ||
    name.includes('pohkeet') ||
    name.includes('calf') ||
    name.includes('calves')
  ) {
    return 'Pohkeet';
  }

  // 2. Straight-leg / Romanian deadlift variants -> Takareidet
  if (
    name.includes('suorin jaloin') ||
    name.includes('sjmv') ||
    /\brdl\b/.test(name) ||
    name.includes('romanialainen') ||
    name.includes('good morning') ||
    name.includes('hyvää huomenta')
  ) {
    return 'Takareidet';
  }

  // 3. Glutes & Sumo deadlift
  if (
    name.includes('sumo') ||
    name.includes('pakara') ||
    name.includes('hip thrust') ||
    name.includes('lantionnosto') ||
    name.includes('glute') ||
    name.includes('loitonnus') ||
    name.includes('loitontaja') ||
    name.includes('abductor')
  ) {
    return 'Pakarat';
  }

  // 4. Explicit lower back
  if (
    name.includes('selänojennus') ||
    name.includes('selanojennus') ||
    name.includes('selkäpenkki') ||
    name.includes('alaselkä') ||
    name.includes('alaselka') ||
    name.includes('hyperextension') ||
    name.includes('back extension')
  ) {
    return 'Alaselkä';
  }

  // 5. General deadlift
  if (
    name.includes('maastaveto') ||
    name.includes('mave') ||
    name.includes('deadlift')
  ) {
    return storedLower.includes('jalat') ? 'Takareidet' : 'Alaselkä';
  }

  // 6. Hamstrings
  if (
    name.includes('takareisi') ||
    name.includes('takareidet') ||
    name.includes('koukistus') ||
    name.includes('leg curl') ||
    name.includes('hamstring') ||
    name.includes('nordic')
  ) {
    return 'Takareidet';
  }

  // 7. Biceps
  if (
    name.includes('hauis') ||
    name.includes('vasarakääntö') ||
    name.includes('vasarakaanto') ||
    name.includes('hammer') ||
    name.includes('scott') ||
    name.includes('preacher') ||
    name.includes('bicep') ||
    name.includes('curl')
  ) {
    return 'Hauis';
  }

  // 8. Triceps
  if (
    name.includes('ojentaja') ||
    name.includes('ranskalainen') ||
    name.includes('ranskis') ||
    name.includes('skull crusher') ||
    name.includes('pushdown') ||
    name.includes('tricep') ||
    name.includes('kapea penkki')
  ) {
    return 'Ojentajat';
  }

  // 9. Dips (chest vs triceps)
  if (name.includes('dippi') || name.includes('dips')) {
    return storedLower.includes('rinta') || name.includes('rinta')
      ? 'Rinta'
      : 'Ojentajat';
  }

  // 10. Quads
  if (
    name.includes('etureisi') ||
    name.includes('etureidet') ||
    name.includes('ojennus') ||
    name.includes('leg extension') ||
    name.includes('kyykky') ||
    name.includes('squat') ||
    name.includes('prässi') ||
    name.includes('prassi') ||
    name.includes('leg press') ||
    name.includes('lunge') ||
    name.includes('hack')
  ) {
    return 'Etureidet';
  }

  // 11. Abs / Core
  if (
    name.includes('vatsa') ||
    name.includes('keskivartalo') ||
    name.includes('lankku') ||
    name.includes('plank') ||
    name.includes('voimapyörä') ||
    name.includes('voimapyora') ||
    name.includes('ab wheel') ||
    name.includes('pallof') ||
    name.includes('venäläinen kierto') ||
    name.includes('russian twist') ||
    name.includes('kylki') ||
    name.includes('jalkojen nosto') ||
    name.includes('polvien nosto') ||
    name.includes('istumaannousu') ||
    name.includes('crunch') ||
    name.includes('core')
  ) {
    return 'Vatsa';
  }

  // 12. Shoulders
  if (
    name.includes('olkap') ||
    name.includes('pystypunnerrus') ||
    name.includes('pystäri') ||
    name.includes('pystari') ||
    name.includes('arnold') ||
    name.includes('vipunosto') ||
    name.includes('viparit') ||
    name.includes('face pull') ||
    name.includes('kasvoveto') ||
    name.includes('lateral raise') ||
    name.includes('shoulder') ||
    /\bohp\b/.test(name) ||
    name.includes('rear delt')
  ) {
    return 'Olkapäät';
  }

  // 13. Chest
  if (
    name.includes('rinta') ||
    name.includes('penkki') ||
    name.includes('vinopenkki') ||
    name.includes('pec deck') ||
    name.includes('ristikkäisveto') ||
    name.includes('ristitalja') ||
    name.includes('fly') ||
    name.includes('etunojapunnerrus') ||
    name.includes('push up') ||
    name.includes('bench') ||
    name.includes('chest')
  ) {
    return 'Rinta';
  }

  // 14. Upper back
  if (
    name.includes('yläselkä') ||
    name.includes('ylätalja') ||
    name.includes('ylatalja') ||
    name.includes('alatalja') ||
    name.includes('leuanveto') ||
    name.includes('leuat') ||
    name.includes('kulmasoutu') ||
    name.includes('soutu') ||
    name.includes('t-tanko') ||
    name.includes('pullover') ||
    name.includes('olankohautus') ||
    name.includes('kohautus') ||
    name.includes('epäkkäät') ||
    name.includes('row') ||
    name.includes('pulldown') ||
    name.includes('pull-up') ||
    name.includes('chin-up') ||
    /\blat\b/.test(name) ||
    name.includes('shrug')
  ) {
    return 'Yläselkä';
  }

  // Safe fallbacks for legacy broad category names
  if (storedLower.includes('jalat') || storedLower.includes('jalka')) return 'Etureidet';
  if (storedLower.includes('selkä') || storedLower.includes('selka')) return 'Yläselkä';
  if (storedLower.includes('käde') || storedLower.includes('kasi')) return 'Hauis';
  if (storedLower.includes('rinta')) return 'Rinta';
  if (storedLower.includes('olkap')) return 'Olkapäät';
  if (storedLower.includes('vatsa')) return 'Vatsa';

  return 'Rinta';
}
