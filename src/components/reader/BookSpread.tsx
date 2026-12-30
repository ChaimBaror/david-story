"use client";

import type { ReactNode } from "react";

/**
 * Two-page spread layout for book view: the story's pages side by side
 * like an open book, spine/crease down the middle.
 *
 * DOM order is reading order; the container `dir` places the first
 * page on the right in RTL (Hebrew/Arabic) and on the left in LTR.
 * The cover (-1) and single view render one full-width page. The last
 * page of an odd-length story sits on its own side of the spread with
 * a blank facing page, keeping the book shape.
 *
 * Each page's content is supplied by the reader via renderPage(index,
 * compact); compact asks for smaller text/padding so two pages fit
 * even on a narrow phone (the setting is honored, just scaled).
 */
export function BookSpread({
  bookView,
  rtl,
  pages,
  activeIndex,
  renderPage,
}: {
  bookView: boolean;
  rtl: boolean;
  /** Visible page indexes from spreadPages(); [-1] is the cover. */
  pages: number[];
  /** Page narration/highlighting is currently on. */
  activeIndex: number;
  renderPage: (index: number, compact: boolean) => ReactNode;
}) {
  if (!bookView || pages[0] === -1) {
    return <>{renderPage(pages[0], false)}</>;
  }

  const blankFacing = pages.length === 1;
  return (
    <div dir={rtl ? "rtl" : "ltr"} className="relative grid grid-cols-2">
      {pages.map((index, position) => {
        // Inner (spine) edge: first page is on the right in RTL, on
        // the left in LTR; the second page mirrors it.
        const spineOnLeft = rtl === (position === 0);
        return (
          <div
            key={index}
            className={`relative min-w-0 ${
              index === activeIndex ? "bg-amber-50/70" : ""
            }`}
          >
            {renderPage(index, true)}
            {/* Page number, like a printed book. */}
            <p
              aria-hidden="true"
              className="pb-2 text-center text-xs font-medium text-stone-400"
            >
              {index + 1}
            </p>
            {/* Shading into the spine. */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 w-8 ${
                spineOnLeft
                  ? "left-0 bg-gradient-to-r from-stone-900/10 to-transparent"
                  : "right-0 bg-gradient-to-l from-stone-900/10 to-transparent"
              }`}
            />
          </div>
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
  );
}
