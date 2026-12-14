const USERNAME_REGEX = /^[a-z0-9_-]+$/;

/**
 * Normalizes a raw username by trimming whitespace and lowercasing.
 */
export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

/**
 * Validates a username and returns a Finnish error message if invalid, or null if valid.
 */
export function validateUsername(raw: string): string | null {
  const normalized = normalizeUsername(raw);
  if (normalized.length === 0) {
    return 'Syötä käyttäjänimi.';
  }
  if (normalized.length < 3) {
    return 'Käyttäjänimen tulee olla vähintään 3 merkkiä pitkä.';
  }
  if (normalized.length > 30) {
    return 'Käyttäjänimi saa olla enintään 30 merkkiä pitkä.';
  }
  if (!USERNAME_REGEX.test(normalized)) {
    return 'Käytä vain merkkejä a–z, 0–9, _ tai - (ei välilyöntejä tai ääkkösiä).';
  }
  return null;
}

/**
 * Validates a password and returns a Finnish error message if invalid, or null if valid.
 */
export function validatePassword(password: string): string | null {
  if (password.length < 6) {
    return 'Salasanan tulee olla vähintään 6 merkkiä pitkä.';
  }
  return null;
}

/**
 * Maps a normalized username to the synthetic internal email used by Supabase Auth.
 */
export function usernameToAuthEmail(raw: string): string {
  return `${normalizeUsername(raw)}@treeniflow.local`;
}

/**
 * Extracts a clean display name from a Supabase user object.
 */
export function getDisplayName(user: {
  user_metadata?: Record<string, unknown>;
  email?: string;
}): string {
  const metaName = user.user_metadata?.display_name;
  if (typeof metaName === 'string' && metaName.trim().length > 0) {
    return metaName.trim();
  }
  if (user.email) {
    return user.email.split('@')[0] ?? 'Käyttäjä';
  }
  return 'Käyttäjä';
}
