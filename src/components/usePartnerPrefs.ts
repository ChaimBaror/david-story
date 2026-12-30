"use client";

import { useSyncExternalStore } from "react";
import {
  DEFAULT_PROFILE,
  EMPTY_FEEDBACK,
  type Feedback,
  type PreferenceProfile,
} from "@/lib/partner-ranking";

/**
 * Partner-section preference profile + feedback, persisted in
 * localStorage (nothing is sent anywhere). Shared by the quick chips in
 * the partner section and the settings sheet via a window event.
 */

const PROFILE_KEY = "sipurei-dod:partner-profile";
const FEEDBACK_KEY = "sipurei-dod:partner-feedback";
const EVENT = "sipurei-dod:partner-prefs";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

let profileCache: { raw: string | null; value: PreferenceProfile } | null = null;
let feedbackCache: { raw: string | null; value: Feedback } | null = null;

function getProfile(): PreferenceProfile {
  const raw = window.localStorage.getItem(PROFILE_KEY);
  if (!profileCache || profileCache.raw !== raw) {
    profileCache = { raw, value: readJson(PROFILE_KEY, DEFAULT_PROFILE) };
  }
  return profileCache.value;
}

function getFeedback(): Feedback {
  const raw = window.localStorage.getItem(FEEDBACK_KEY);
  if (!feedbackCache || feedbackCache.raw !== raw) {
    feedbackCache = { raw, value: readJson(FEEDBACK_KEY, EMPTY_FEEDBACK) };
  }
  return feedbackCache.value;
}

export function usePartnerProfile(): [
  PreferenceProfile,
  (profile: PreferenceProfile) => void,
] {
  const profile = useSyncExternalStore(subscribe, getProfile, () => DEFAULT_PROFILE);
  function setProfile(next: PreferenceProfile) {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVENT));
  }
  return [profile, setProfile];
}

export function usePartnerFeedback(): [Feedback, (feedback: Feedback) => void] {
  const feedback = useSyncExternalStore(subscribe, getFeedback, () => EMPTY_FEEDBACK);
  function setFeedback(next: Feedback) {
    window.localStorage.setItem(FEEDBACK_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVENT));
  }
  return [feedback, setFeedback];
}

export function resetPartnerPrefs() {
  window.localStorage.removeItem(PROFILE_KEY);
  window.localStorage.removeItem(FEEDBACK_KEY);
  window.dispatchEvent(new Event(EVENT));
}
