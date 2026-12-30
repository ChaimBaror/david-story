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

/**
 * Global single-playback guard.
 *
 * Exactly one narration may sound at a time across the whole app.
 * A reader claims playback (with a stable owner token and its stop
 * function) whenever it starts or resumes narration; claiming stops
 * whoever held playback before, so two voices can never overlap —
 * even if a reader's unmount cleanup was somehow missed. Releasing
 * only clears the holder when the caller still owns it, so a reader
 * that was already stopped by a newer claim cannot evict the new
 * holder.
 */
interface NarrationHolder {
  owner: object;
  stop: () => void;
}

let narrationHolder: NarrationHolder | null = null;

export function claimNarration(owner: object, stop: () => void): void {
  if (narrationHolder && narrationHolder.owner !== owner) {
    try {
      narrationHolder.stop();
    } catch {
      // A broken stop must never block the new narration.
    }
  }
  narrationHolder = { owner, stop };
}

export function releaseNarration(owner: object): void {
  if (narrationHolder?.owner === owner) narrationHolder = null;
}

export function stopAllNarration(): void {
  const holder = narrationHolder;
  narrationHolder = null;
  holder?.stop();
}
