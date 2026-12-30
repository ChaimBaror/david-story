/**
 * Auto-advance decision for narration playback.
 *
 * When a page/sentence finishes playing naturally and auto-advance is on
 * (the default), playback continues on the next unit. Returns the next
 * unit index, or null when playback should stop (auto-advance off, or
 * the finished unit was the last one).
 */
export function nextUnitIndex(
  finishedIndex: number,
  totalUnits: number,
  autoAdvance: boolean,
): number | null {
  if (!autoAdvance) return null;
  const next = finishedIndex + 1;
  return next < totalUnits ? next : null;
}

/** Parse the stored auto-advance preference; default is ON. */
export function parseAutoAdvance(stored: string | null): boolean {
  return stored !== "0";
}
