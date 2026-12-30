"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { fill } from "@/lib/i18n/dict";
import { useUiLang } from "@/lib/i18n/UiLang";
import { nextPageIndex, prevPageIndex } from "@/lib/book-view";

const HINT_KEY = "sipurei-edge-nav-hint-seen";

/**
 * Page navigation without prev/next buttons (user request,
 * 2026-12-30 — "think of something better"):
 *
 * - Swipe (handled by each reader's section) and tap the left/right
 *   edge of the illustration to turn, like tapping a book's margin.
 *   A soft chevron hint shows until the first edge tap, then fades
 *   to hover/focus only.
 * - Keyboard arrows on desktop (direction follows reading order).
 * - Below the page: a progress bar + dots and "Page X of Y"; tapping
 *   the label opens a thumbnail strip to jump to any page.
 * - In book view, tapping an illustration activates it (BookSpread),
 *   and edge taps step the active page within the spread first.
 */

interface NavProps {
  pageIndex: number;
  totalPages: number;
  bookView: boolean;
  /** Reading direction of the story text. */
  rtl: boolean;
  onGo: (index: number) => void;
}

function useEdgeHint() {
  const stored = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return window.localStorage.getItem(HINT_KEY) === "1";
      } catch {
        return true;
      }
    },
    () => true,
  );
  const [dismissed, setDismissed] = useState(false);
  const seen = stored || dismissed;
  function markSeen() {
    setDismissed(true);
    try {
      window.localStorage.setItem(HINT_KEY, "1");
    } catch {
      // Private mode etc. — hint just shows again next time.
    }
  }
  return { seen, markSeen };
}

/**
 * Invisible tap zones over the illustration's left/right edges.
 * Height tracks the illustration (4:3 full width, or two halves in
 * book view) via container-query units, so the text below and the
 * listen button stay tappable. Parent must be `relative @container`.
 */
export function EdgeTurn({ pageIndex, totalPages, bookView, rtl, onGo }: NavProps) {
  const { t } = useUiLang();
  const { seen, markSeen } = useEdgeHint();
  const prev = prevPageIndex(pageIndex, totalPages, bookView);
  const next = nextPageIndex(pageIndex, totalPages, bookView);
  const canPrev = pageIndex > -1;
  const canNext = pageIndex < totalPages - 1;

  // Keyboard arrows (desktop), following reading direction.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const target = event.target as HTMLElement | null;
      if (
        target?.closest("input, select, textarea, [contenteditable='true']")
      ) {
        return;
      }
      const forward = rtl ? event.key === "ArrowLeft" : event.key === "ArrowRight";
      if (forward && canNext) onGo(next);
      if (!forward && canPrev) onGo(prev);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [rtl, canNext, canPrev, next, prev, onGo]);

  const height = bookView
    ? "h-[37.5cqw] max-h-72"
    : "h-[75cqw] max-h-[36rem]";
  // Left edge: next in RTL, previous in LTR. Right edge mirrors.
  const zones = [
    {
      side: "left-0",
      chevron: "‹",
      label: rtl ? (pageIndex === -1 ? t.startReading : t.next) : t.prev,
      enabled: rtl ? canNext : canPrev,
      target: rtl ? next : prev,
    },
    {
      side: "right-0",
      chevron: "›",
      label: rtl ? t.prev : pageIndex === -1 ? t.startReading : t.next,
      enabled: rtl ? canPrev : canNext,
      target: rtl ? prev : next,
    },
  ];
  return (
    <>
      {zones.map((zone) => (
        <button
          key={zone.side}
          type="button"
          aria-label={zone.label}
          disabled={!zone.enabled}
          onClick={() => {
            markSeen();
            onGo(zone.target);
          }}
          className={`group absolute top-0 z-20 flex w-[16%] max-w-24 items-center justify-center ${height} ${zone.side} ${
            zone.enabled ? "cursor-pointer" : "pointer-events-none"
          }`}
        >
          <span
            aria-hidden="true"
            className={`flex h-11 w-11 items-center justify-center rounded-full bg-stone-900/35 text-3xl leading-none text-white backdrop-blur-sm transition duration-500 ${
              !zone.enabled
                ? "opacity-0"
                : seen
                  ? "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                  : "animate-pulse opacity-90"
            }`}
          >
            {zone.chevron}
          </span>
        </button>
      ))}
    </>
  );
}

/**
 * Progress + page label; tapping the label opens a thumbnail strip
 * (cover + every page) for jumping around the story.
 */
export function ReaderProgress({
  pageIndex,
  totalPages,
  visiblePages,
  thumbnails,
  onGo,
}: {
  pageIndex: number;
  totalPages: number;
  visiblePages: number[];
  /** Cover first, then one thumbnail per page (undefined = placeholder). */
  thumbnails: (string | undefined)[];
  onGo: (index: number) => void;
}) {
  const { t } = useUiLang();
  const [stripOpen, setStripOpen] = useState(false);
  const fraction =
    totalPages > 0 ? Math.max(0, pageIndex + 1) / totalPages : 0;
  const label =
    pageIndex === -1
      ? t.cover
      : visiblePages.length === 2
        ? fill(t.pagesOf, {
            from: visiblePages[0] + 1,
            to: visiblePages[1] + 1,
            total: totalPages,
          })
        : fill(t.pageOf, { page: pageIndex + 1, total: totalPages });

  return (
    <div className="px-5 pb-5 sm:px-7 sm:pb-7">
      <div
        aria-hidden="true"
        className="h-1.5 overflow-hidden rounded-full bg-amber-100"
      >
        <div
          className="h-full rounded-full bg-amber-500 transition-all duration-500"
          style={{ width: `${fraction * 100}%` }}
        />
      </div>
      <div className="flex items-center justify-center gap-3 pt-2.5">
        {totalPages <= 12 && (
          <span aria-hidden="true" className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => (
              <span
                key={i}
                className={`rounded-full transition-all ${
                  i === pageIndex
                    ? "h-2 w-5 bg-amber-500"
                    : visiblePages.includes(i)
                      ? "h-2 w-2 bg-amber-300"
                      : "h-2 w-2 bg-stone-200"
                }`}
              />
            ))}
          </span>
        )}
        <button
          type="button"
          aria-expanded={stripOpen}
          onClick={() => setStripOpen((open) => !open)}
          className="min-h-11 rounded-full px-3 text-sm font-semibold whitespace-nowrap text-stone-600 transition hover:bg-amber-50 hover:text-amber-800"
          aria-live="polite"
        >
          {label} <span aria-hidden="true">{stripOpen ? "▾" : "▸"}</span>
        </button>
      </div>
      {stripOpen && (
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pt-1 pb-2">
          {thumbnails.map((src, i) => {
            const index = i - 1; // cover first
            const active = index === pageIndex;
            return (
              <button
                key={index}
                type="button"
                aria-label={
                  index === -1
                    ? t.cover
                    : fill(t.pageOf, { page: index + 1, total: totalPages })
                }
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  onGo(index);
                  setStripOpen(false);
                }}
                className="w-16 shrink-0 cursor-pointer"
              >
                <span
                  className={`relative block aspect-[4/3] overflow-hidden rounded-lg bg-amber-50 ${
                    active
                      ? "outline-3 -outline-offset-3 outline-amber-500"
                      : "opacity-75 hover:opacity-100"
                  }`}
                >
                  {src ? (
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-full items-center justify-center text-2xl"
                    >
                      📖
                    </span>
                  )}
                </span>
                <span
                  className={`mt-1 block text-center text-xs font-semibold ${
                    active ? "text-amber-700" : "text-stone-500"
                  }`}
                >
                  {index === -1 ? t.cover : index + 1}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
