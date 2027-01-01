"use client";

import { useSyncExternalStore } from "react";
import { resolveStoryLang } from "@/lib/story-lang";
import type { Lang } from "@/lib/types";

/**
 * Story language for the current read. Seeded by the learning target
 * (so title, "Learning X" and the story agree); switching inside the
 * reader is a session-only override keyed to the native→target pair.
 * It is NOT persisted and never writes back to "I'm learning" — when
 * the pair changes in settings, the override clears and the story
 * follows the new target.
 */
const EVENT = "sipurei-dod:story-lang";
let override: { pair: string; lang: Lang } | null = null;

function subscribe(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

export function useStoryLang(
  native: Lang,
  target: Lang,
): [Lang, (lang: Lang) => void] {
  const pair = `${native}>${target}`;
  const lang = useSyncExternalStore(
    subscribe,
    () =>
      resolveStoryLang(
        override?.pair === pair ? override.lang : null,
        target,
      ),
    () => target,
  );
  const setLang = (next: Lang) => {
    override = { pair, lang: next };
    window.dispatchEvent(new Event(EVENT));
  };
  return [lang, setLang];
}
