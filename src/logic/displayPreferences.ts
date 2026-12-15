const CLEAR_MODE_KEY = 'treeniflow:clear_mode';

/**
 * Loads the user's saved "Selkeä tila" (large-font & high-clarity) preference.
 */
export function loadClearMode(): boolean {
  try {
    const raw = localStorage.getItem(CLEAR_MODE_KEY);
    return raw === '1' || raw === 'true';
  } catch {
    return false;
  }
}

/**
 * Persists the "Selkeä tila" preference to localStorage.
 */
export function saveClearMode(enabled: boolean): void {
  try {
    localStorage.setItem(CLEAR_MODE_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

/**
 * Applies or removes the `clear-mode` class on the root HTML element.
 */
export function applyClearModeToDocument(enabled: boolean): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('clear-mode', enabled);
}
