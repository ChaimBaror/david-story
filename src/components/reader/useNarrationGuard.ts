"use client";

import { useCallback, useEffect, useRef } from "react";
import { claimNarration, releaseNarration } from "@/lib/playback";

/**
 * Wires a reader into the global single-playback guard and guarantees
 * silence on exit:
 *
 * - `claim()` — call whenever narration starts or resumes; stops any
 *   other reader that was speaking.
 * - `release()` — call from the reader's stop function.
 * - `registerStop(stop)` — in an effect, so unmount/claim can stop
 *   this reader even from outside it.
 * - On unmount (route change / back navigation) the reader's stop
 *   runs and speech synthesis is cancelled outright, so narration
 *   never keeps talking after leaving the story.
 */
export function useNarrationGuard() {
  const ownerRef = useRef<object>({});
  const stopRef = useRef<() => void>(() => {});

  /** Readers register their stop function (latest closure wins). */
  const registerStop = useCallback((stop: () => void) => {
    stopRef.current = stop;
  }, []);

  const claim = useCallback(() => {
    claimNarration(ownerRef.current, () => stopRef.current());
  }, []);

  const release = useCallback(() => {
    releaseNarration(ownerRef.current);
  }, []);

  useEffect(
    () => () => {
      releaseNarration(ownerRef.current);
      stopRef.current();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    },
    [],
  );

  return { claim, release, registerStop };
}
