"use client";

import { useSyncExternalStore } from "react";

const EVENT = "sipurei-dod:progress";

function key(slug: string): string {
  return `sipurei-dod:read:${slug}`;
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

/** Whether the story is marked as read in this browser (localStorage). */
export function useReadStatus(slug: string): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(key(slug)) === "1",
    () => false,
  );
}

export function setReadStatus(slug: string, read: boolean): void {
  if (read) {
    window.localStorage.setItem(key(slug), "1");
  } else {
    window.localStorage.removeItem(key(slug));
  }
  window.dispatchEvent(new Event(EVENT));
}
