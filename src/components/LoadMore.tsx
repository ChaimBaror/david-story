"use client";

import { useEffect, useRef } from "react";
import { useUiLang } from "@/lib/i18n/UiLang";

/**
 * Scroll pagination trigger: an IntersectionObserver sentinel that
 * loads the next page as the reader scrolls near it, plus a clear
 * "more stories" button as fallback (accessibility, no-IO browsers).
 * Appending below the fold causes no layout jump for what's on screen.
 */
export function LoadMore({ onLoadMore }: { onLoadMore: () => void }) {
  const { t } = useUiLang();
  const sentinelRef = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(onLoadMore);
  useEffect(() => {
    callbackRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          callbackRef.current();
        }
      },
      // Start loading a bit before the sentinel is actually visible.
      { rootMargin: "400px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={sentinelRef} className="flex justify-center pt-2">
      <button
        type="button"
        onClick={onLoadMore}
        className="min-h-12 rounded-full bg-white px-6 py-2.5 font-semibold text-amber-800 ring-1 ring-amber-300 transition hover:bg-amber-100"
      >
        {t.loadMore}
      </button>
    </div>
  );
}
