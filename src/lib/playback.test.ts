import { describe, expect, it } from "vitest";
import { nextUnitIndex, parseAutoAdvance } from "@/lib/playback";

describe("auto-advance playback", () => {
  it("advances to the next unit by default", () => {
    expect(nextUnitIndex(0, 7, true)).toBe(1);
    expect(nextUnitIndex(5, 7, true)).toBe(6);
  });

  it("stops at the last unit", () => {
    expect(nextUnitIndex(6, 7, true)).toBeNull();
    expect(nextUnitIndex(0, 1, true)).toBeNull();
  });

  it("stays on the same page when the user turned it off", () => {
    expect(nextUnitIndex(0, 7, false)).toBeNull();
  });

  it("defaults to on unless explicitly stored off", () => {
    expect(parseAutoAdvance(null)).toBe(true);
    expect(parseAutoAdvance("1")).toBe(true);
    expect(parseAutoAdvance("0")).toBe(false);
  });
});
