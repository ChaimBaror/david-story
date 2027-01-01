import { describe, expect, it } from "vitest";
import {
  adjustLanguagePair,
  firstVisitPair,
  normalizeLanguagePair,
} from "./language-prefs";

describe("language pair", () => {
  it("allows learning the native language (no auto-correction)", () => {
    expect(normalizeLanguagePair("he", "he")).toEqual({ native: "he", target: "he" });
    expect(normalizeLanguagePair("en", "en")).toEqual({ native: "en", target: "en" });
    expect(normalizeLanguagePair("en", "he")).toEqual({ native: "en", target: "he" });
  });

  it("changing one side never moves the other", () => {
    expect(adjustLanguagePair({ native: "en", target: "he" }, { native: "he" }))
      .toEqual({ native: "he", target: "he" });
    expect(adjustLanguagePair({ native: "en", target: "he" }, { target: "en" }))
      .toEqual({ native: "en", target: "en" });
    expect(adjustLanguagePair({ native: "en", target: "he" }, { target: "es" }))
      .toEqual({ native: "en", target: "es" });
  });

  it("first visit follows the browser language", () => {
    expect(firstVisitPair(["he-IL", "en-US"])).toEqual({ native: "he", target: "en" });
    expect(firstVisitPair(["en-US"])).toEqual({ native: "en", target: "he" });
    expect(firstVisitPair(["es-ES"])).toEqual({ native: "es", target: "he" });
    expect(firstVisitPair(["fr-FR"])).toEqual({ native: "fr", target: "he" });
    expect(firstVisitPair(["de-DE", "fr-FR"])).toEqual({ native: "fr", target: "he" });
    expect(firstVisitPair(["de-DE"])).toEqual({ native: "en", target: "he" });
    expect(firstVisitPair([])).toEqual({ native: "en", target: "he" });
  });
});
