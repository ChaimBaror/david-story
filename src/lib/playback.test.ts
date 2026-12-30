import { afterEach, describe, expect, it, vi } from "vitest";
import {
  claimNarration,
  nextUnitIndex,
  parseAutoAdvance,
  releaseNarration,
  stopAllNarration,
} from "@/lib/playback";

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

describe("global single-playback guard", () => {
  afterEach(() => stopAllNarration());

  it("claiming narration stops the previous reader", () => {
    const stopA = vi.fn();
    const stopB = vi.fn();
    claimNarration({}, stopA);
    claimNarration({}, stopB);
    expect(stopA).toHaveBeenCalledTimes(1);
    expect(stopB).not.toHaveBeenCalled();
  });

  it("re-claiming by the same owner does not stop itself (resume/auto-advance)", () => {
    const owner = {};
    const stop = vi.fn();
    claimNarration(owner, stop);
    claimNarration(owner, stop);
    expect(stop).not.toHaveBeenCalled();
  });

  it("a stopped reader releasing late cannot evict the new holder", () => {
    const ownerA = {};
    const ownerB = {};
    const stopB = vi.fn();
    claimNarration(ownerA, vi.fn());
    claimNarration(ownerB, stopB);
    releaseNarration(ownerA);
    stopAllNarration();
    expect(stopB).toHaveBeenCalledTimes(1);
  });

  it("release by the holder clears playback; stopAll then does nothing", () => {
    const owner = {};
    const stop = vi.fn();
    claimNarration(owner, stop);
    releaseNarration(owner);
    stopAllNarration();
    expect(stop).not.toHaveBeenCalled();
  });

  it("a throwing stop does not block the new claim", () => {
    const stopB = vi.fn();
    claimNarration({}, () => {
      throw new Error("boom");
    });
    expect(() => claimNarration({}, stopB)).not.toThrow();
    stopAllNarration();
    expect(stopB).toHaveBeenCalledTimes(1);
  });
});
