"use client";

import { useSyncExternalStore } from "react";
import {
  EMPTY_LEARNED,
  recordActivity,
  type ActivityEvent,
  type LearnedPrefs,
} from "@/lib/preference-learning";

/**
 * Learned preference profile (see lib/preference-learning), persisted
 * in localStorage only — nothing is sent anywhere. Shared across the
 * home rails, library ordering and the settings sheet via an event.
 */

const KEY = "sipurei-dod:learned-prefs";
const EVENT = "sipurei-dod:learned-prefs";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

let cache: { raw: string | null; value: LearnedPrefs } | null = null;

function getLearned(): LearnedPrefs {
  const raw = window.localStorage.getItem(KEY);
  if (!cache || cache.raw !== raw) {
    let value = EMPTY_LEARNED;
    try {
      if (raw) value = { ...EMPTY_LEARNED, ...JSON.parse(raw) };
    } catch {
      value = EMPTY_LEARNED;
    }
    cache = { raw, value };
  }
  return cache.value;
}

function setLearned(next: LearnedPrefs) {
  window.localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(EVENT));
}

export function useLearnedPrefs(): [
  LearnedPrefs,
  (next: LearnedPrefs) => void,
] {
  const learned = useSyncExternalStore(subscribe, getLearned, () => EMPTY_LEARNED);
  return [learned, setLearned];
}

/** Record one in-app activity event (no-op while learning is paused). */
export function trackActivity(
  event: Omit<ActivityEvent, "hour"> & { hour?: number },
) {
  const current = getLearned();
  if (current.paused) return;
  setLearned(
    recordActivity(current, { ...event, hour: event.hour ?? new Date().getHours() }),
  );
}

export function resetLearnedPrefs() {
  window.localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}
