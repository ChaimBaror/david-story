import { DICT, term } from "./i18n/dict";
import type { Lang } from "./types";

/**
 * Chaim's display rule: titles and categories appear only in the
 * interface language plus the language being learned — no extra
 * languages. English interface + learning French = English and
 * French; learning the interface language itself = that language only.
 * (The native language still drives mixed mode; it is not a third
 * display language.)
 */
export function displayLanguages(uiLang: Lang, target: Lang): Lang[] {
  return uiLang === target ? [uiLang] : [uiLang, target];
}

/** "Animals · Animaux" when learning another language, else one label. */
export function bilingualLabel(
  uiLabel: string,
  targetLabel: string,
  uiLang: Lang,
  target: Lang,
): string {
  if (uiLang === target || uiLabel === targetLabel) return uiLabel;
  return `${uiLabel} · ${targetLabel}`;
}

/** Partner category/theme label in interface + learning language only. */
export function partnerCategoryLabel(
  category: string,
  uiLang: Lang,
  target: Lang,
): string {
  return bilingualLabel(
    DICT[uiLang].partnerCats[category] ?? category,
    DICT[target].partnerCats[category] ?? category,
    uiLang,
    target,
  );
}

/** Own-story topic/value label in interface + learning language only. */
export function termLabel(value: string, uiLang: Lang, target: Lang): string {
  return bilingualLabel(
    term(DICT[uiLang], value),
    term(DICT[target], value),
    uiLang,
    target,
  );
}

/** Learned-topic chip: may be a partner category or an own-story term. */
export function topicLabel(topic: string, uiLang: Lang, target: Lang): string {
  const label = (lang: Lang) =>
    DICT[lang].partnerCats[topic] ?? term(DICT[lang], topic);
  return bilingualLabel(label(uiLang), label(target), uiLang, target);
}

/**
 * A story that exists in only one language appears only when that
 * language is the interface language or the language being learned
 * (Hebrew-only story: Hebrew interface or learning Hebrew). In
 * general a story is shown when at least one of its languages is a
 * display language.
 */
export function isVisibleInDisplayLanguages(
  availableLanguages: readonly string[],
  uiLang: Lang,
  target: Lang,
): boolean {
  if (availableLanguages.length === 0) return true;
  const display = displayLanguages(uiLang, target);
  return availableLanguages.some((lang) => display.includes(lang as Lang));
}

/** Languages a partner book exists in: source language + translations. */
export function partnerAvailableLanguages(book: {
  language?: string;
  translationLanguages?: string[];
}): string[] {
  return [...new Set([book.language ?? "he", ...(book.translationLanguages ?? [])])];
}
