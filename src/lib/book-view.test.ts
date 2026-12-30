import { describe, expect, it } from "vitest";
import {
  nextPageIndex,
  parseBookView,
  prevPageIndex,
  spreadIncludesLast,
  spreadKey,
  spreadPages,
  spreadStart,
} from "./book-view";

describe("parseBookView", () => {
  it("defaults off, on only for the stored flag", () => {
    expect(parseBookView(null)).toBe(false);
    expect(parseBookView("0")).toBe(false);
    expect(parseBookView("1")).toBe(true);
  });
});

describe("spread pairing", () => {
  it("cover is always single", () => {
    expect(spreadPages(-1, 8)).toEqual([-1]);
    expect(spreadStart(-1)).toBe(-1);
    expect(spreadKey(-1)).toBe(-1);
  });

  it("pairs pages (0,1), (2,3), … from either side of the spread", () => {
    expect(spreadPages(0, 8)).toEqual([0, 1]);
    expect(spreadPages(1, 8)).toEqual([0, 1]);
    expect(spreadPages(2, 8)).toEqual([2, 3]);
    expect(spreadPages(7, 8)).toEqual([6, 7]);
    expect(spreadKey(1)).toBe(0);
    expect(spreadKey(5)).toBe(4);
  });

  it("last page of an odd-length story is a single-page spread", () => {
    expect(spreadPages(6, 7)).toEqual([6]);
    expect(spreadPages(5, 7)).toEqual([4, 5]);
    expect(spreadPages(0, 1)).toEqual([0]);
  });

  it("spreadIncludesLast only for the final spread", () => {
    expect(spreadIncludesLast(6, 8)).toBe(true);
    expect(spreadIncludesLast(7, 8)).toBe(true);
    expect(spreadIncludesLast(5, 8)).toBe(false);
    expect(spreadIncludesLast(-1, 8)).toBe(false);
    expect(spreadIncludesLast(6, 7)).toBe(true);
  });
});

describe("page turns", () => {
  it("single view moves one page at a time, clamped", () => {
    expect(nextPageIndex(-1, 8, false)).toBe(0);
    expect(nextPageIndex(3, 8, false)).toBe(4);
    expect(nextPageIndex(7, 8, false)).toBe(7);
    expect(prevPageIndex(0, 8, false)).toBe(-1);
    expect(prevPageIndex(-1, 8, false)).toBe(-1);
  });

  it("book view steps the active page within the spread first", () => {
    expect(nextPageIndex(-1, 8, true)).toBe(0);
    // First page of a spread -> second page, same spread (text switch).
    expect(nextPageIndex(0, 8, true)).toBe(1);
    expect(nextPageIndex(2, 8, true)).toBe(3);
    // Second page -> next spread's first page.
    expect(nextPageIndex(1, 8, true)).toBe(2);
    expect(nextPageIndex(5, 8, true)).toBe(6);
    // Last page: nowhere further; odd length reaches its single page.
    expect(nextPageIndex(6, 8, true)).toBe(7);
    expect(nextPageIndex(7, 8, true)).toBe(7);
    expect(nextPageIndex(5, 7, true)).toBe(6);
    expect(nextPageIndex(6, 7, true)).toBe(6);
  });

  it("book view steps back within the spread, then to the cover", () => {
    expect(prevPageIndex(7, 8, true)).toBe(6);
    expect(prevPageIndex(6, 8, true)).toBe(5);
    expect(prevPageIndex(1, 8, true)).toBe(0);
    expect(prevPageIndex(0, 8, true)).toBe(-1);
    expect(prevPageIndex(-1, 8, true)).toBe(-1);
  });
});
