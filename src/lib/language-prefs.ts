import { browserLang } from "./language-preference";
import type { Lang } from "./types";

/**
 * The three languages stay separate: interface, native ("my language")
 * and learning target. Native may equal the target — Chaim decided a
 * Hebrew speaker may also learn Hebrew (reading practice), so the pair
 * is never auto-corrected. Mixed mode still needs two different
 * languages internally; the reader picks a local partner language for
 * that session only and never rewrites these settings.
 */
export function defaultTargetFor(native: Lang): Lang {
  return native === "he" ? "en" : "he";
}

export function normalizeLanguagePair(
  native: Lang,
  target: Lang,
): { native: Lang; target: Lang } {
  return { native, target };
}

/** Changing one side never moves the other side. */
export function adjustLanguagePair(
  current: { native: Lang; target: Lang },
  change: Partial<{ native: Lang; target: Lang }>,
): { native: Lang; target: Lang } {
  return { ...current, ...change };
}

/**
 * First-visit pair from the browser's configured language: native =
 * browser language, target = the usual default for it (Hebrew browser
 * learns English, everyone else learns Hebrew). No supported browser
 * language falls back to English native learning Hebrew. A stored
 * choice or an explicit link seed always wins over this.
 */
export function firstVisitPair(browserLanguages: readonly string[]): {
  native: Lang;
  target: Lang;
} {
  const native = browserLang(browserLanguages) ?? "en";
  return { native, target: defaultTargetFor(native) };
}
