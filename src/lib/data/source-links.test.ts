import { describe, expect, it } from "vitest";
import { SOURCE_LINKS } from "@/lib/data/source-links";
import { STORIES } from "@/lib/data/stories";
import { LANGS } from "@/lib/types";

describe("source links (partnership with the original site)", () => {
  it("links out to the original site, with no copied content fields", () => {
    expect(SOURCE_LINKS.length).toBeGreaterThan(0);
    for (const link of SOURCE_LINKS) {
      expect(link.url).toMatch(/^https:\/\/my1story\.top\/book\/[a-z0-9-]+$/);
      // No cover art / pages / text from the source — link cards only.
      const allowed = new Set([
        "id", "url", "emoji", "gradient", "titles", "descriptions",
        "publishedAt", "updatedAt", "ageGroup", "extraAgeGroups",
        "minutes", "categories", "collections", "themes",
      ]);
      for (const key of Object.keys(link)) {
        expect(allowed.has(key), `${link.id}.${key}`).toBe(true);
      }
      for (const lang of LANGS) {
        expect(link.titles[lang].trim().length).toBeGreaterThan(0);
        expect(link.descriptions[lang].trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("ids are unique and do not shadow bundled stories", () => {
    const ids = SOURCE_LINKS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    const slugs = new Set(STORIES.map((s) => s.slug));
    for (const id of ids) expect(slugs.has(id)).toBe(false);
  });
});
