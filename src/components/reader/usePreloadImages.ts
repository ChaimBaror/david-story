"use client";

import { getImageProps } from "next/image";
import { useEffect } from "react";

/**
 * Preload every illustration of a story as soon as it opens, so page
 * turns (and the flip animation) never wait on the network.
 *
 * The preload uses the same `sizes` the reader displays with, via
 * next/image's getImageProps, so the browser picks — and caches — the
 * exact optimizer URL the <Image> will later request: no duplicate
 * downloads. SVGs (our own illustrations, and partner SVGs which
 * PartnerImage serves direct) bypass the optimizer in both places, so
 * they preload by their plain URL, matching the displayed src.
 *
 * Work is deferred to idle time and each image is fetched at low
 * priority, one after another, so preloading never competes with the
 * cover/first page or with narration. Failures are silent — the
 * displayed <Image> keeps its own error handling/fallbacks.
 */

/** src+sizes pairs already preloaded this session (no re-downloads). */
const preloaded = new Set<string>();

function preloadOne(src: string, sizes: string): Promise<void> {
  const key = `${src}|${sizes}`;
  if (preloaded.has(key)) return Promise.resolve();
  preloaded.add(key);
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.fetchPriority = "low";
    img.onload = () => resolve();
    img.onerror = () => resolve();
    if (src.endsWith(".svg")) {
      img.src = src;
    } else {
      const { props } = getImageProps({ src, alt: "", fill: true, sizes });
      if (props.srcSet) img.srcset = props.srcSet;
      img.sizes = sizes;
      img.src = props.src;
    }
  });
}

/**
 * @param srcs  cover + page illustration URLs (undefined entries skipped)
 * @param sizes the `sizes` attribute the reader displays them with
 */
export function usePreloadImages(
  srcs: readonly (string | undefined)[],
  sizes: string,
): void {
  // Stable dependency: the joined list, not array identity.
  const listKey = srcs.filter(Boolean).join("\n");
  useEffect(() => {
    const urls = [...new Set(listKey.split("\n").filter(Boolean))];
    if (urls.length === 0) return;
    let cancelled = false;
    const run = async () => {
      // Sequential + low priority: warm the cache without a burst
      // that could delay narration audio or the visible page.
      for (const url of urls) {
        if (cancelled) return;
        await preloadOne(url, sizes);
      }
    };
    let idleId: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(() => void run(), {
        timeout: 2000,
      });
    } else {
      timer = setTimeout(() => void run(), 300);
    }
    return () => {
      cancelled = true;
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [listKey, sizes]);
}
