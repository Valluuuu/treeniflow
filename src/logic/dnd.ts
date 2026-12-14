import type { Modifier } from '@dnd-kit/core';

/**
 * Restricts drag movement strictly to the vertical axis.
 */
export const restrictToVerticalAxis: Modifier = ({ transform }) => ({
  ...transform,
  x: 0,
});

/**
 * Triggers a subtle haptic tap on drag start on supported mobile devices.
 */
export function triggerDragHaptic(): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate(15);
  }
}

/**
 * Computes the updated active exercise index after moving an exercise from oldIndex to newIndex
 * so the user stays on the exact same exercise they were viewing.
 */
export function computeReorderedActiveIndex(
  currentIndex: number,
  oldIndex: number,
  newIndex: number,
): number {
  if (oldIndex === newIndex) return currentIndex;
  if (currentIndex === oldIndex) return newIndex;
  if (oldIndex < currentIndex && newIndex >= currentIndex) {
    return currentIndex - 1;
  }
  if (oldIndex > currentIndex && newIndex <= currentIndex) {
    return currentIndex + 1;
  }
  return currentIndex;
}
