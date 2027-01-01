import type { Lang } from "./types";

/**
 * The three languages stay separate: interface, native ("my language")
 * and learning target. Native and target must differ — a mixed story
 * from a language into itself teaches nothing — so any pair that
 * collides is repaired deterministically instead of being stored.
 */
export function fallbackTarget(native: Lang): Lang {
  return native === "he" ? "en" : "he";
}

export function normalizeLanguagePair(
  native: Lang,
  target: Lang,
): { native: Lang; target: Lang } {
  return native === target
    ? { native, target: fallbackTarget(native) }
    : { native, target };
}

/** Changing one side onto the other moves the other side out of the way. */
export function adjustLanguagePair(
  current: { native: Lang; target: Lang },
  change: Partial<{ native: Lang; target: Lang }>,
): { native: Lang; target: Lang } {
  const next = { ...current, ...change };
  if (next.native !== next.target) return next;
  // The side the user just touched wins; move the other one.
  if (change.native !== undefined && change.target === undefined) {
    return { native: next.native, target: fallbackTarget(next.native) };
  }
  return {
    native: next.target === "he" ? "en" : "he",
    target: next.target,
  };
}
