import { describe, expect, it } from "vitest";
import { resolveStoryLang } from "./story-lang";

describe("resolveStoryLang", () => {
  it("opens in the learning target, matching the card title", () => {
    expect(resolveStoryLang(null, "he")).toBe("he");
    expect(resolveStoryLang(null, "en")).toBe("en");
  });

  it("a session override wins for this read only", () => {
    expect(resolveStoryLang("fr", "he")).toBe("fr");
  });

  it("ignores invalid overrides", () => {
    expect(resolveStoryLang("ar", "he")).toBe("he");
    expect(resolveStoryLang("", "es")).toBe("es");
  });
});
