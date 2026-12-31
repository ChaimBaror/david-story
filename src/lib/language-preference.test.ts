import { describe, expect, it } from "vitest";
import { resolveUiLang, suggestedLang } from "./language-preference";

describe("resolveUiLang (English-first)", () => {
  it("defaults a new visitor to English", () => {
    expect(resolveUiLang(null)).toBe("en");
    expect(resolveUiLang(undefined)).toBe("en");
    expect(resolveUiLang("de")).toBe("en");
  });

  it("a stored manual choice always wins", () => {
    expect(resolveUiLang("he")).toBe("he");
    expect(resolveUiLang("es")).toBe("es");
  });
});

describe("suggestedLang (offer, never force)", () => {
  it("suggests Hebrew to a Hebrew-browser visitor with no stored choice", () => {
    expect(suggestedLang(null, null, ["he-IL", "en-US"])).toBe("he");
    expect(suggestedLang(null, null, ["es-ES"])).toBe("es");
  });

  it("does not suggest English (already the default)", () => {
    expect(suggestedLang(null, null, ["en-US", "he-IL"])).toBeNull();
  });

  it("never suggests over a stored choice or after dismissal", () => {
    expect(suggestedLang("en", null, ["he-IL"])).toBeNull();
    expect(suggestedLang(null, "1", ["he-IL"])).toBeNull();
  });

  it("ignores unsupported browser languages", () => {
    expect(suggestedLang(null, null, ["de-DE", "fr-FR"])).toBe("fr");
    expect(suggestedLang(null, null, ["de-DE"])).toBeNull();
  });
});
