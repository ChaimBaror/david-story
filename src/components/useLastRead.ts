"use client";

import { useSyncExternalStore } from "react";

/**
 * The last story opened — ours or a partner story — so the navbar's
 * "Continue reading" resumes the real thing. localStorage only.
 * Migrates the legacy own-story-only key.
 */

export interface LastRead {
  kind: "own" | "partner";
  slug: string;
  at: number;
}

const KEY = "sipurei-dod:last-read";
const LEGACY_KEY = "sipurei-dod:last-story";
const EVENT = "sipurei-dod:last-read";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

let cache: { raw: string | null; value: LastRead | null } | null = null;

function getLastRead(): LastRead | null {
  const raw = window.localStorage.getItem(KEY);
  if (!cache || cache.raw !== raw) {
    let value: LastRead | null = null;
    try {
      if (raw) value = JSON.parse(raw) as LastRead;
    } catch {
      value = null;
    }
    if (!value) {
      const legacy = window.localStorage.getItem(LEGACY_KEY);
      if (legacy) value = { kind: "own", slug: legacy, at: 0 };
    }
    cache = { raw, value };
  }
  return cache.value;
}

export function useLastRead(): LastRead | null {
  return useSyncExternalStore(subscribe, getLastRead, () => null);
}

export function rememberLastRead(kind: LastRead["kind"], slug: string) {
  const next: LastRead = { kind, slug, at: Date.now() };
  window.localStorage.setItem(KEY, JSON.stringify(next));
  if (kind === "own") window.localStorage.setItem(LEGACY_KEY, slug);
  window.dispatchEvent(new Event(EVENT));
}

export function lastReadHref(last: LastRead): string {
  return last.kind === "partner" ? `/partner/${last.slug}` : `/story/${last.slug}`;
}
