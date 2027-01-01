import { describe, expect, it } from "vitest";
import { partnerDisplayTitle } from "./partner-title";

const book = {
  title: "הכוכב הקטן",
  titleTranslations: { en: "The Little Star", ar: "النجم الصغير" },
  originalTitle: "Little Star Original",
};

describe("partnerDisplayTitle", () => {
  it("Hebrew interface keeps Hebrew primary", () => {
    expect(partnerDisplayTitle(book, "he")).toEqual({
      primary: "הכוכב הקטן",
      primaryLang: "he",
    });
  });
  it("English interface uses translated title, Hebrew secondary", () => {
    expect(partnerDisplayTitle(book, "en")).toEqual({
      primary: "The Little Star",
      secondary: "הכוכב הקטן",
      primaryLang: "en",
    });
  });
  it("falls back to originalTitle for English", () => {
    expect(
      partnerDisplayTitle({ title: book.title, originalTitle: "Orig" }, "en")
        .primary,
    ).toBe("Orig");
  });
  it("no translation for Spanish keeps Hebrew", () => {
    expect(partnerDisplayTitle(book, "es").primary).toBe("הכוכב הקטן");
  });
});
