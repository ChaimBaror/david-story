import { describe, expect, it } from "vitest";
import { browserLang, resolveUiLang } from "./language-preference";

describe("resolveUiLang (browser language on first visit)", () => {
  it("opens in the browser's configured language", () => {
    expect(resolveUiLang(null, ["he-IL", "en-US"])).toBe("he");
    expect(resolveUiLang(null, ["es-ES"])).toBe("es");
    expect(resolveUiLang(null, ["fr-FR", "en"])).toBe("fr");
    expect(resolveUiLang(null, ["en-US", "he-IL"])).toBe("en");
  });

  it("a stored manual choice always wins over the browser", () => {
    expect(resolveUiLang("en", ["he-IL"])).toBe("en");
    expect(resolveUiLang("he", ["en-US"])).toBe("he");
  });

  it("falls back to English for unsupported browser languages", () => {
    expect(resolveUiLang(null, ["de-DE"])).toBe("en");
    expect(resolveUiLang(null, [])).toBe("en");
    expect(resolveUiLang("de", ["de-DE"])).toBe("en");
  });

  it("skips unsupported entries to the first supported one", () => {
    expect(browserLang(["de-DE", "fr-FR"])).toBe("fr");
    expect(browserLang(["de-DE"])).toBeNull();
  });
});
