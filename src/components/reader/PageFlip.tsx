"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Book-like page-turn transition shared by all readers (picture-book,
 * mixed, partner). Illustration + text flip together as one leaf
 * around the book's spine: the right edge in RTL (Hebrew/Arabic),
 * the left edge in LTR.
 *
 * Forward: the outgoing page sits on top and rotates away around the
 * spine, revealing the new page underneath. Backward: the incoming
 * page rotates in over the current one. The leaf is hidden past 90°
 * (backface-visibility), so it reads as a real page turning rather
 * than a mirrored card. A soft shade sweeps across the leaf while it
 * turns. Transform/opacity only — no layout work, and the nav below
 * the page never moves.
 *
 * prefers-reduced-motion: no flip at all, the page just changes.
 */

export type FlipDirection = "forward" | "backward";

export const PAGE_FLIP_MS = 520;

/** Direction of a page change; null when the page did not change. */
export function flipDirection(
  from: number,
  to: number,
): FlipDirection | null {
  if (to === from) return null;
  return to > from ? "forward" : "backward";
}

/**
 * CSS class for the turning leaf. RTL books are bound on the right,
 * LTR books on the left; forward turns the old leaf away, backward
 * turns the new leaf in.
 */
export function flipClass(direction: FlipDirection, rtl: boolean): string {
  return `page-flip-${direction}-${rtl ? "rtl" : "ltr"}`;
}

interface FlipState {
  /** Page currently shown as the base layer. */
  key: number;
  /** Latest rendered page content (snapshot for the outgoing leaf). */
  node: ReactNode;
  /** Leaf currently turning, if any. */
  flip: {
    id: number;
    /** Content of the turning leaf itself. */
    node: ReactNode;
    /** Content underneath while turning (old page when going back). */
    baseNode: ReactNode;
    direction: FlipDirection;
  } | null;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function PageFlip({
  pageKey,
  rtl,
  children,
}: {
  pageKey: number;
  rtl: boolean;
  children: ReactNode;
}) {
  const [state, setState] = useState<FlipState>({
    key: pageKey,
    node: children,
    flip: null,
  });

  // Adjust state during render when the page changes (React's
  // recommended pattern for deriving state from props): capture the
  // outgoing page as the turning leaf before the new page paints, so
  // there is no flash of the new page before the flip starts.
  if (state.key !== pageKey) {
    const direction = flipDirection(state.key, pageKey);
    setState({
      key: pageKey,
      node: children,
      flip:
        direction && !prefersReducedMotion()
          ? {
              id: pageKey,
              // Forward flips the old leaf away over the new page;
              // backward flips the new leaf in over the old page.
              node: direction === "forward" ? state.node : children,
              baseNode: direction === "forward" ? children : state.node,
              direction,
            }
          : null,
    });
  } else if (state.node !== children) {
    // Keep the snapshot fresh (word highlighting, language switch)
    // without disturbing a flip in progress.
    setState({ ...state, node: children });
  }

  const flip = state.flip;
  useEffect(() => {
    if (!flip) return;
    const timer = setTimeout(
      () => setState((prev) => (prev.flip?.id === flip.id ? { ...prev, flip: null } : prev)),
      PAGE_FLIP_MS + 60,
    );
    return () => clearTimeout(timer);
  }, [flip]);

  return (
    <div className="relative" style={{ perspective: "1600px" }}>
      {/* Base layer under the turning leaf. */}
      <div
        className={`relative ${flip ? "pointer-events-none" : ""}`}
        aria-hidden={flip?.direction === "backward" ? true : undefined}
      >
        {flip ? flip.baseNode : children}
      </div>
      {flip && (
        <div
          key={flip.id}
          aria-hidden="true"
          className={`page-flip-leaf pointer-events-none absolute inset-0 z-10 overflow-hidden bg-white ${flipClass(flip.direction, rtl)}`}
        >
          {flip.node}
          <div
            className={`page-flip-shade absolute inset-0 ${
              rtl
                ? "bg-gradient-to-l from-stone-900/25 via-transparent to-stone-900/10"
                : "bg-gradient-to-r from-stone-900/25 via-transparent to-stone-900/10"
            }`}
          />
        </div>
      )}
      {/* Spine shadow, on the bound edge. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 z-20 w-6 ${
          rtl
            ? "right-0 bg-gradient-to-l from-stone-900/10 to-transparent"
            : "left-0 bg-gradient-to-r from-stone-900/10 to-transparent"
        }`}
      />
    </div>
  );
}
