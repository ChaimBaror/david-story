"use client";

import { useSyncExternalStore } from "react";
import { resolveStoryLang } from "@/lib/story-lang";
import type { Lang } from "@/lib/types";

/**
 * The reader's story language, persisted across stories and visits.
 * Shared by the reader (chips), the story header (title/meta) and the
 * settings sheet (learning-language select) so all three always agree
 * — see resolveStoryLang for why the stored choice wins over ?target=.
 */
const KEY = "sipurei-dod:story-lang";
const EVENT = "sipurei-dod:story-lang";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

export function setStoryLang(lang: Lang): void {
  window.localStorage.setItem(KEY, lang);
  window.dispatchEvent(new Event(EVENT));
}

export function useStoryLang(
  fallback: Lang,
): [Lang, (lang: Lang) => void] {
  const lang = useSyncExternalStore(
    subscribe,
    () => resolveStoryLang(window.localStorage.getItem(KEY), fallback),
    () => fallback,
  );
  return [lang, setStoryLang];
}
