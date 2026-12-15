import type { ActiveWorkoutDraft } from '../types';

const DRAFT_KEY_PREFIX = 'treeniflow:active_draft:';

function getDraftKey(userId: string): string {
  return `${DRAFT_KEY_PREFIX}${userId}`;
}

/**
 * Persists the in-progress workout draft to localStorage to survive accidental refreshes.
 */
export function saveWorkoutDraft(userId: string, draft: ActiveWorkoutDraft): void {
  try {
    localStorage.setItem(getDraftKey(userId), JSON.stringify(draft));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

/**
 * Loads a previously saved in-progress workout draft for the given user.
 */
export function loadWorkoutDraft(userId: string): ActiveWorkoutDraft | null {
  try {
    const raw = localStorage.getItem(getDraftKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveWorkoutDraft>;
    if (
      typeof parsed.templateName !== 'string' ||
      typeof parsed.startedAt !== 'string' ||
      typeof parsed.currentIndex !== 'number' ||
      !Array.isArray(parsed.entries)
    ) {
      return null;
    }
    return {
      templateId: typeof parsed.templateId === 'string' ? parsed.templateId : null,
      templateName: parsed.templateName,
      startedAt: parsed.startedAt,
      currentIndex: Math.max(0, parsed.currentIndex),
      entries: parsed.entries,
      lastSetCompletedAt:
        typeof parsed.lastSetCompletedAt === 'string'
          ? parsed.lastSetCompletedAt
          : null,
    };
  } catch {
    return null;
  }
}

/**
 * Clears the saved active workout draft for the given user.
 */
export function clearWorkoutDraft(userId: string): void {
  try {
    localStorage.removeItem(getDraftKey(userId));
  } catch {
    // Ignore storage errors
  }
}
