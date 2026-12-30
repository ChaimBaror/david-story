import { LANGS, type Lang } from "@/lib/types";

/**
 * Which language a story opens in.
 *
 * An explicit in-reader switch is persisted and wins over the URL's
 * ?target= on later visits — otherwise links without language params
 * (search, continue-reading, admin) fell back to the server default
 * (English) and the reader felt "stuck on English" no matter how
 * often the language was switched. With nothing stored yet, the
 * URL/home learning language seeds the first open.
 */
export function resolveStoryLang(
  stored: string | null,
  fallback: Lang,
): Lang {
  return stored !== null && (LANGS as readonly string[]).includes(stored)
    ? (stored as Lang)
    : fallback;
}
