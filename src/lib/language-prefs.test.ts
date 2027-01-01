import { describe, expect, it } from "vitest";
import { adjustLanguagePair, normalizeLanguagePair } from "./language-prefs";

describe("language pair", () => {
  it("repairs native = target", () => {
    expect(normalizeLanguagePair("en", "en")).toEqual({ native: "en", target: "he" });
    expect(normalizeLanguagePair("he", "he")).toEqual({ native: "he", target: "en" });
    expect(normalizeLanguagePair("en", "he")).toEqual({ native: "en", target: "he" });
  });

  it("the side just changed wins", () => {
    expect(adjustLanguagePair({ native: "en", target: "he" }, { native: "he" }))
      .toEqual({ native: "he", target: "en" });
    expect(adjustLanguagePair({ native: "en", target: "he" }, { target: "en" }))
      .toEqual({ native: "he", target: "en" });
    expect(adjustLanguagePair({ native: "en", target: "he" }, { target: "es" }))
      .toEqual({ native: "en", target: "es" });
  });
});
