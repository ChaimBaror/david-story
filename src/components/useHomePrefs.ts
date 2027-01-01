"use client";

import { useSyncExternalStore } from "react";
import { firstVisitPair, normalizeLanguagePair } from "@/lib/language-prefs";
import type { AgeGroup, Audience, Lang, Level } from "@/lib/types";

/**
 * Home/library filter preferences. These used to be a big filter card
 * on the home page; they now live in the settings sheet and persist
 * here (localStorage). URL params (?native=…&level=…) still seed the
 * first visit / shared links via `initial` when nothing is stored.
 */

export interface HomePrefs {
  native: Lang;
  target: Lang;
  level?: Level;
  audience?: Audience;
  ageGroup?: AgeGroup;
  maxMinutes?: number;
  topic?: string;
  value?: string;
}

export const DEFAULT_HOME_PREFS: HomePrefs = { native: "en", target: "he" };

const KEY = "sipurei-dod:home-prefs";
const EVENT = "sipurei-dod:home-prefs";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

let cache: { raw: string | null; value: HomePrefs | null } | null = null;

function getStored(): HomePrefs | null {
  const raw = window.localStorage.getItem(KEY);
  if (!cache || cache.raw !== raw) {
    let value: HomePrefs | null = null;
    try {
      if (raw) {
        const parsed = { ...DEFAULT_HOME_PREFS, ...JSON.parse(raw) };
        value = {
          ...parsed,
          ...normalizeLanguagePair(parsed.native, parsed.target),
        };
      }
    } catch {
      value = null;
    }
    cache = { raw, value };
  }
  return cache.value;
}

export function setHomePrefs(next: HomePrefs) {
  const normalized = {
    ...next,
    ...normalizeLanguagePair(next.native, next.target),
  };
  window.localStorage.setItem(KEY, JSON.stringify(normalized));
  window.dispatchEvent(new Event(EVENT));
}

let firstVisitCache: { key: string; value: HomePrefs } | null = null;

/** Cached so useSyncExternalStore sees a stable snapshot. */
function getFirstVisit(): HomePrefs {
  const languages = window.navigator.languages ?? [window.navigator.language];
  const key = languages.join(",");
  if (!firstVisitCache || firstVisitCache.key !== key) {
    firstVisitCache = { key, value: firstVisitPair(languages) };
  }
  return firstVisitCache.value;
}

/**
 * Stored prefs win; otherwise an explicit URL seed (shared link);
 * otherwise the first visit follows the browser's configured language
 * (native = browser language, usual default target). `initial` must
 * be a stable object from the server page; only fields actually
 * present in the URL are seeded, the rest come from the browser.
 */
export function useHomePrefs(
  initial: Partial<HomePrefs> = {},
): [HomePrefs, (next: HomePrefs) => void] {
  const stored = useSyncExternalStore(subscribe, getStored, () => null);
  const firstVisit = useSyncExternalStore(
    () => () => {},
    getFirstVisit,
    () => DEFAULT_HOME_PREFS,
  );
  if (stored) return [stored, setHomePrefs];
  const seeded = Object.fromEntries(
    Object.entries(initial).filter(([, value]) => value !== undefined),
  );
  return [{ ...firstVisit, ...seeded }, setHomePrefs];
}
