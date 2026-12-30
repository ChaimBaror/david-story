/**
 * Book view (two-page spread) pairing logic, shared by all readers.
 *
 * Page indexes: -1 is the cover, 0..total-1 are story pages. The cover
 * is always shown single; story pages pair up as (0,1), (2,3), … so a
 * spread always starts on an even index. The last page of an odd-length
 * story forms a single-page spread. Reading direction (which side the
 * first page of a spread sits on) is a layout concern handled by the
 * component via `dir`, not by this logic.
 */

/** Parse the persisted book-view setting. Default OFF. */
export function parseBookView(raw: string | null): boolean {
  return raw === "1";
}

/** First page index of the spread containing `pageIndex` (-1 = cover). */
export function spreadStart(pageIndex: number): number {
  if (pageIndex < 0) return -1;
  return pageIndex - (pageIndex % 2);
}

/**
 * Page indexes visible together with `pageIndex` in book view:
 * [-1] for the cover, [start, start+1] for a full spread, or [start]
 * for the single last page of an odd-length story.
 */
export function spreadPages(pageIndex: number, total: number): number[] {
  if (pageIndex < 0 || total <= 0) return [-1];
  const start = spreadStart(Math.min(pageIndex, total - 1));
  return start + 1 < total ? [start, start + 1] : [start];
}

/**
 * Key identifying the visible unit for the flip animation: the cover,
 * or the spread's first page. Narration advancing within a spread keeps
 * the same key, so the spread does not flip until the next spread.
 */
export function spreadKey(pageIndex: number): number {
  return spreadStart(pageIndex);
}

/** Does the spread containing `pageIndex` include the last page? */
export function spreadIncludesLast(pageIndex: number, total: number): boolean {
  return total > 0 && spreadPages(pageIndex, total).includes(total - 1);
}

/**
 * Target of a "next" page turn. Single view: one page forward. Book
 * view: cover → first spread, then a whole spread at a time; stays put
 * when the current spread already holds the last page.
 */
export function nextPageIndex(
  pageIndex: number,
  total: number,
  bookView: boolean,
): number {
  if (total <= 0) return -1;
  if (!bookView) return Math.min(pageIndex + 1, total - 1);
  if (pageIndex < 0) return 0;
  const next = spreadStart(pageIndex) + 2;
  return next < total ? next : pageIndex;
}

/**
 * Target of a "previous" page turn. Single view: one page back. Book
 * view: a whole spread back, and from the first spread back to the
 * cover.
 */
export function prevPageIndex(
  pageIndex: number,
  total: number,
  bookView: boolean,
): number {
  if (!bookView) return Math.max(pageIndex - 1, -1);
  if (pageIndex < 0) return -1;
  const start = spreadStart(pageIndex);
  return start === 0 ? -1 : start - 2;
}
