"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  parseModerationState,
  withStatus,
  type ModerationState,
  type ModerationStatus,
} from "@/lib/moderation";

/**
 * Moderation overlay storage. No backend DB yet: decisions live in
 * this browser's localStorage and apply site-wide on this device.
 * Swap this hook's storage for an API call when a backend lands —
 * the ModerationState shape stays the same.
 */
const KEY = "sipurei-dod:moderation";
const EVENT = "sipurei-dod:moderation";

let cache: { raw: string | null; state: ModerationState } = {
  raw: null,
  state: {},
};

function read(): ModerationState {
  const raw = window.localStorage.getItem(KEY);
  if (cache.raw !== raw) cache = { raw, state: parseModerationState(raw) };
  return cache.state;
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

const EMPTY: ModerationState = {};

export function useModeration(): ModerationState {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function setModerationStatus(
  key: string,
  status: ModerationStatus,
): void {
  const next = withStatus(read(), key, status);
  window.localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(EVENT));
}

/** Whether this browser holds a valid admin session (server-checked). */
let sessionCache: { configured: boolean; admin: boolean } | null = null;
let sessionInflight: Promise<{ configured: boolean; admin: boolean }> | null =
  null;

export function fetchAdminSession(): Promise<{
  configured: boolean;
  admin: boolean;
}> {
  sessionInflight ??= fetch("/api/admin/session")
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error("api"))))
    .then((data: { configured: boolean; admin: boolean }) => {
      sessionCache = data;
      return data;
    })
    .catch(() => ({ configured: false, admin: false }));
  return sessionInflight;
}

export function useAdminSession(): {
  configured: boolean;
  admin: boolean;
  ready: boolean;
} {
  const [session, setSession] = useState(sessionCache);
  useEffect(() => {
    let cancelled = false;
    fetchAdminSession().then((loaded) => {
      if (!cancelled) setSession(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return {
    configured: session?.configured ?? false,
    admin: session?.admin ?? false,
    ready: session !== null,
  };
}

export function resetAdminSessionCache(): void {
  sessionCache = null;
  sessionInflight = null;
}
