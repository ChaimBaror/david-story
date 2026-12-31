import { describe, expect, it } from "vitest";
import { getContentProvider, LocalContentProvider } from "@/lib/content";

describe("content provider (local)", () => {
  const provider = getContentProvider();

  it("is the local provider by default, without server moderation", () => {
    expect(provider.id).toBe("local");
    expect(provider.capabilities.moderation).toBe(false);
  });

  it("lists all stories without a filter", async () => {
    expect((await provider.listStories()).length).toBeGreaterThanOrEqual(3);
  });

  it("filters by level", async () => {
    const a1 = await provider.listStories({ level: "A1" });
    expect(a1.length).toBeGreaterThan(0);
    expect(a1.every((s) => s.level === "A1")).toBe(true);
  });

  it("filters by audience, including stories for both", async () => {
    const adults = await provider.listStories({ audience: "adults" });
    expect(adults.length).toBeGreaterThan(0);
    expect(
      adults.every((s) => s.audience === "adults" || s.audience === "both"),
    ).toBe(true);
    expect(adults.some((s) => s.level === "B1")).toBe(true);
  });

  it("filters by age group and reading time", async () => {
    const short = await provider.listStories({ maxMinutes: 5 });
    expect(short.every((s) => s.minutes <= 5)).toBe(true);
    const toddlers = await provider.listStories({ ageGroup: "0-2" });
    expect(toddlers.length).toBeGreaterThan(0);
    expect(toddlers.every((s) => s.ageGroup === "0-2")).toBe(true);
  });

  it("filters by topic and value", async () => {
    const topic = (await provider.topics())[0];
    expect(
      (await provider.listStories({ topic })).every((s) =>
        s.topics.includes(topic),
      ),
    ).toBe(true);
    const value = (await provider.values())[0];
    expect(
      (await provider.listStories({ value })).every((s) =>
        s.values.includes(value),
      ),
    ).toBe(true);
  });

  it("finds a story by slug, lists slugs, returns the featured story", async () => {
    const first = (await provider.listStories())[0];
    expect((await provider.getStory(first.slug))?.id).toBe(first.id);
    expect(await provider.getStory("no-such-story")).toBeNull();
    expect(await provider.listSlugs()).toContain(first.slug);
    expect((await provider.featured())?.featured).toBe(true);
  });

  it("builds local media URLs, mapping canonical mp3 to bundled b64", () => {
    const local = new LocalContentProvider();
    expect(local.mediaUrl("davids-ears/cover.svg")).toBe(
      "/stories/davids-ears/cover.svg",
    );
    expect(local.mediaUrl("davids-ears/audio/he/page-01.mp3")).toBe(
      "/stories/davids-ears/audio/he/page-01.mp3.b64",
    );
  });

  it("listStories returns metadata only, no page text", async () => {
    const list = await provider.listStories();
    for (const summary of list) {
      expect(summary).not.toHaveProperty("pages");
      expect(summary).not.toHaveProperty("sentences");
      expect(summary).not.toHaveProperty("questions");
      expect(summary.availableLanguages).toEqual(["he", "en", "es", "fr"]);
    }
  });

  it("getStory(slug, lang) returns only that language plus availableLanguages", async () => {
    const slug = (await provider.listSlugs())[0];
    const english = await provider.getStory(slug, "en");
    expect(english).not.toBeNull();
    expect(Object.keys(english!.titles)).toEqual(["en"]);
    expect(english!.availableLanguages).toEqual(["he", "en", "es", "fr"]);
    for (const page of english!.pages) {
      expect(Object.keys(page.text)).toEqual(["en"]);
      expect(page.textNikud).toBeUndefined();
    }
    for (const question of english!.questions) {
      expect(Object.keys(question.prompt)).toEqual(["en"]);
      expect(Object.keys(question.options)).toEqual(["en"]);
    }
    // Without lang: all languages (today's instant-switch reader).
    const full = await provider.getStory(slug);
    expect(Object.keys(full!.titles).sort()).toEqual(["en", "es", "fr", "he"]);
  });
});
