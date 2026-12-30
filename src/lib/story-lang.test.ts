import { describe, expect, it } from "vitest";
import { resolveStoryLang } from "./story-lang";

describe("resolveStoryLang", () => {
  it("stored explicit switch wins over the URL/default target", () => {
    // Switched to Hebrew in the reader; a later param-less link whose
    // server default is English must not drag it back to English.
    expect(resolveStoryLang("he", "en")).toBe("he");
    expect(resolveStoryLang("fr", "en")).toBe("fr");
  });

  it("falls back to the target language when nothing is stored", () => {
    expect(resolveStoryLang(null, "en")).toBe("en");
    expect(resolveStoryLang(null, "he")).toBe("he");
  });

  it("ignores invalid stored values", () => {
    expect(resolveStoryLang("ar", "en")).toBe("en");
    expect(resolveStoryLang("", "es")).toBe("es");
  });
});
