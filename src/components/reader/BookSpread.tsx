"use client";

import type { ReactNode } from "react";

/** Which slice of a page a reader should render. */
export type PagePart = "full" | "illustration" | "text";

/**
 * Book view, redesigned for comfort (user feedback, 2026-12-30): two
 * narrow text columns with two listen buttons were cramped on a
 * phone. Instead the spread shows the two ILLUSTRATIONS side by side
 * like an open book (spine/crease down the middle, page numbers),
 * and below them ONE text area with only the ACTIVE page's text in
 * large type plus its single listen button. The inactive page's
 * illustration is dimmed; the active one is ringed. Tapping an
 * illustration makes that page active; next/prev step the active
 * page within the spread first, then turn to the next spread
 * (see nextPageIndex/prevPageIndex). Narration auto-advance moves
 * the active page the same way, and the text area fades over.
 *
 * DOM order is reading order; the container `dir` places the first
 * page on the right in RTL (Hebrew/Arabic) and on the left in LTR.
 * The cover (-1) and single view render one full page. The last
 * page of an odd-length story sits on its own side of the spread
 * with a blank facing page, keeping the book shape.
 */
export function BookSpread({
  bookView,
  rtl,
  pages,
  activeIndex,
  renderPage,
  onSelectPage,
  pageLabel,
}: {
  bookView: boolean;
  rtl: boolean;
  /** Visible page indexes from spreadPages(); [-1] is the cover. */
  pages: number[];
  /** Page narration/highlighting is currently on. */
  activeIndex: number;
  renderPage: (index: number, part: PagePart) => ReactNode;
  /** Tapping an illustration activates that page. */
  onSelectPage?: (index: number) => void;
  /** Accessible name for an illustration button, e.g. "Page 3 of 8". */
  pageLabel?: (index: number) => string;
}) {
  if (!bookView || pages[0] === -1) {
    return <>{renderPage(pages[0], "full")}</>;
  }

  const blankFacing = pages.length === 1;
  return (
    <div>
      <div dir={rtl ? "rtl" : "ltr"} className="relative grid grid-cols-2">
        {pages.map((index, position) => {
          // Inner (spine) edge: first page is on the right in RTL, on
          // the left in LTR; the second page mirrors it.
          const spineOnLeft = rtl === (position === 0);
          const active = index === activeIndex;
          return (
            <button
              key={index}
              type="button"
              aria-pressed={active}
              aria-label={pageLabel?.(index) ?? `${index + 1}`}
              onClick={() => { if (!active) onSelectPage?.(index); }}
              className={`relative block min-w-0 cursor-pointer text-start transition duration-300 ${
                active
                  ? "opacity-100 outline-4 -outline-offset-4 outline-amber-400"
                  : "opacity-55 saturate-75 hover:opacity-80"
              }`}
            >
              {renderPage(index, "illustration")}
              {/* Page number, like a printed book. */}
              <span
                aria-hidden="true"
                className={`absolute bottom-1.5 left-1/2 -translate-x-1/2 rounded-full px-2 py-0.5 text-xs font-bold ${
                  active
                    ? "bg-amber-500 text-white"
                    : "bg-white/80 text-stone-500"
                }`}
              >
                {index + 1}
              </span>
              {/* Shading into the spine. */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-0 w-8 ${
                  spineOnLeft
                    ? "left-0 bg-gradient-to-r from-stone-900/10 to-transparent"
                    : "right-0 bg-gradient-to-l from-stone-900/10 to-transparent"
                }`}
              />
            </button>
          );
        })}
        {blankFacing && (
          <div
            aria-hidden="true"
            className="relative min-w-0 bg-gradient-to-br from-amber-50 to-orange-50/60"
          />
        )}
        {/* Spine crease down the middle. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-px -translate-x-1/2 bg-stone-900/15 shadow-[0_0_18px_6px_rgba(0,0,0,0.10)]"
        />
      </div>
      {/* One readable text area: only the active page. Keyed by page
          so switching within the spread fades the new text in. */}
      <div key={activeIndex} className="book-text-in">
        {renderPage(activeIndex, "text")}
      </div>
    </div>
  );
}
