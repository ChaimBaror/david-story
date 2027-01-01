import { describe, expect, it } from "vitest";
import { partnerDisplayTitle } from "./partner-title";

const book = {
  title: "הכוכב הקטן",
  titleTranslations: { en: "The Little Star", ar: "النجم الصغير", fr: "La petite étoile" },
  originalTitle: "Little Star Original",
};

describe("partnerDisplayTitle", () => {
  it("English interface, learning English: English only", () => {
    expect(partnerDisplayTitle(book, "en", "en")).toEqual({
      primary: "The Little Star",
      primaryLang: "en",
    });
  });
  it("English interface, learning French: English + French, no Hebrew", () => {
    expect(partnerDisplayTitle(book, "en", "fr")).toEqual({
      primary: "The Little Star",
      primaryLang: "en",
      secondary: "La petite étoile",
      secondaryLang: "fr",
    });
  });
  it("English interface, learning Hebrew: English + Hebrew", () => {
    expect(partnerDisplayTitle(book, "en", "he")).toEqual({
      primary: "The Little Star",
      primaryLang: "en",
      secondary: "הכוכב הקטן",
      secondaryLang: "he",
    });
  });
  it("no French title: English only, Hebrew not added", () => {
    const noFr = { title: book.title, titleTranslations: { en: "The Little Star" } };
    expect(partnerDisplayTitle(noFr, "en", "fr")).toEqual({
      primary: "The Little Star",
      primaryLang: "en",
    });
  });
  it("Hebrew interface, learning English: Hebrew + English", () => {
    expect(partnerDisplayTitle(book, "he", "en")).toEqual({
      primary: "הכוכב הקטן",
      primaryLang: "he",
      secondary: "The Little Star",
      secondaryLang: "en",
    });
  });
  it("falls back to originalTitle for English", () => {
    expect(
      partnerDisplayTitle({ title: book.title, originalTitle: "Orig" }, "en", "en")
        .primary,
    ).toBe("Orig");
  });
  it("no title in either display language: Hebrew original as last resort", () => {
    expect(partnerDisplayTitle({ title: book.title }, "es", "fr")).toEqual({
      primary: "הכוכב הקטן",
      primaryLang: "he",
    });
  });
});
