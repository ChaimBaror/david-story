import { describe, expect, it } from "vitest";
import {
  displayLanguages,
  partnerCategoryLabel,
  termLabel,
} from "./display-languages";

describe("displayLanguages", () => {
  it("English only when learning English", () => {
    expect(displayLanguages("en", "en")).toEqual(["en"]);
  });
  it("English + French when learning French", () => {
    expect(displayLanguages("en", "fr")).toEqual(["en", "fr"]);
  });
});

describe("category labels", () => {
  it("one language when interface = learning", () => {
    const label = partnerCategoryLabel("animals", "en", "en");
    expect(label).not.toContain("·");
  });
  it("interface + learning, no third language", () => {
    const label = partnerCategoryLabel("animals", "en", "fr");
    expect(label).toContain("·");
    expect(label).not.toMatch(/[\u0590-\u05FF]/); // no Hebrew
  });
  it("own-story terms follow the same rule", () => {
    expect(termLabel("חיות", "en", "en")).not.toContain("·");
    expect(termLabel("חיות", "en", "fr")).not.toMatch(/[\u0590-\u05FF]/);
  });
});

import {
  isVisibleInDisplayLanguages,
  partnerAvailableLanguages,
} from "./display-languages";

describe("single-language story visibility", () => {
  it("Hebrew-only: hidden for English interface learning French", () => {
    expect(isVisibleInDisplayLanguages(["he"], "en", "fr")).toBe(false);
  });
  it("Hebrew-only: shown for Hebrew interface", () => {
    expect(isVisibleInDisplayLanguages(["he"], "he", "en")).toBe(true);
  });
  it("Hebrew-only: shown when learning Hebrew", () => {
    expect(isVisibleInDisplayLanguages(["he"], "en", "he")).toBe(true);
  });
  it("French-only: shown only for French interface or learning French", () => {
    expect(isVisibleInDisplayLanguages(["fr"], "en", "es")).toBe(false);
    expect(isVisibleInDisplayLanguages(["fr"], "fr", "en")).toBe(true);
    expect(isVisibleInDisplayLanguages(["fr"], "en", "fr")).toBe(true);
  });
  it("partner book languages include translations", () => {
    expect(
      partnerAvailableLanguages({ language: "he", translationLanguages: ["en"] }),
    ).toEqual(["he", "en"]);
    expect(partnerAvailableLanguages({})).toEqual(["he"]);
  });
});
