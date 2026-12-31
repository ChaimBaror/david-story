import { LANGS, type Lang } from "@/lib/types";

/**
 * English-first language choice (stage 1 of docs/usa-adaptation-plan.md):
 * a new visitor starts in English; the browser language is only ever a
 * suggestion (banner), never a forced switch; a stored manual choice
 * always wins and is never overwritten by detection.
 */
export const DEFAULT_UI_LANG: Lang = "en";
export const UI_LANG_STORAGE_KEY = "sipurei-dod:ui-lang";
export const LANG_SUGGESTION_DISMISSED_KEY =
  "sipurei-dod:lang-suggestion-dismissed";

export function isSupportedLang(
  value: string | null | undefined,
): value is Lang {
  return value != null && (LANGS as readonly string[]).includes(value);
}

/** Stored choice if valid, otherwise English — browser lang never forces. */
export function resolveUiLang(stored: string | null | undefined): Lang {
  return isSupportedLang(stored) ? stored : DEFAULT_UI_LANG;
}

/**
 * Language to suggest in the banner, or null: only for a visitor with no
 * stored choice who has not dismissed the suggestion, whose browser
 * prefers a supported non-English language.
 */
export function suggestedLang(
  stored: string | null | undefined,
  dismissed: string | null | undefined,
  browserLanguages: readonly string[],
): Lang | null {
  if (isSupportedLang(stored) || dismissed) return null;
  for (const tag of browserLanguages) {
    const base = tag.slice(0, 2).toLowerCase();
    if (isSupportedLang(base)) return base === DEFAULT_UI_LANG ? null : base;
  }
  return null;
}
