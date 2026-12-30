"use client";

import { useSyncExternalStore } from "react";

/**
 * Narration speed shared by all readers: 1× or a gentler 0.75× for
 * learners. Persisted; changing it in one reader updates the others.
 */

export type NarrationRate = 1 | 0.75;

const KEY = "sipurei-dod:narration-rate";
const EVENT = "sipurei-dod:narration-rate";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

export function parseNarrationRate(raw: string | null): NarrationRate {
  return raw === "0.75" ? 0.75 : 1;
}

export function useNarrationRate(): [
  NarrationRate,
  (rate: NarrationRate) => void,
] {
  const rate = useSyncExternalStore(
    subscribe,
    () => parseNarrationRate(window.localStorage.getItem(KEY)),
    () => 1 as NarrationRate,
  );
  function setRate(next: NarrationRate) {
    window.localStorage.setItem(KEY, String(next));
    window.dispatchEvent(new Event(EVENT));
  }
  return [rate, setRate];
}
