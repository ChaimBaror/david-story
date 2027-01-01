import { LANGS, type Lang } from "@/lib/types";

/**
 * First visit opens in the browser's configured language (Chaim,
 * 2027-01-01): interface and native language follow
 * navigator.languages, with no suggestion banner. A stored manual
 * choice always wins and is never overwritten by detection; an
 * unsupported browser language falls back to English.
 */
export const DEFAULT_UI_LANG: Lang = "en";
export const UI_LANG_STORAGE_KEY = "sipurei-dod:ui-lang";

export function isSupportedLang(
  value: string | null | undefined,
): value is Lang {
  return value != null && (LANGS as readonly string[]).includes(value);
}

/** First supported language in the browser's preference list, or null. */
export function browserLang(
  browserLanguages: readonly string[],
): Lang | null {
  for (const tag of browserLanguages) {
    const base = tag.slice(0, 2).toLowerCase();
    if (isSupportedLang(base)) return base;
  }
  return null;
}

/** Stored choice wins; otherwise the browser language; else English. */
export function resolveUiLang(
  stored: string | null | undefined,
  browserLanguages: readonly string[] = [],
): Lang {
  if (isSupportedLang(stored)) return stored;
  return browserLang(browserLanguages) ?? DEFAULT_UI_LANG;
}
