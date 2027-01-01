import { LANGS, type Lang } from "./types";

/**
 * Which language a story opens in: the learning target. The card title
 * is in the target language with the native title under it, so opening
 * in the native language contradicted the card ("Learning Hebrew" over
 * an English story). A one-off in-reader switch is a session override
 * only — it never rewrites the stored "I'm learning" choice.
 */
export function resolveStoryLang(
  override: string | null,
  target: Lang,
): Lang {
  return override !== null && (LANGS as readonly string[]).includes(override)
    ? (override as Lang)
    : target;
}
