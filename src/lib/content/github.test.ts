import { describe, expect, it, vi } from "vitest";
import { GitHubContentProvider } from "./github";
import { LocalContentProvider } from "./local";

const index = {
  schemaVersion: 1,
  stories: [
    {
      slug: "new-bilingual-story",
      status: "approved",
      publishedAt: "2026-12-31",
      featured: false,
      level: "A1",
      audience: "kids",
      ageGroup: "3-5",
      minutes: 2,
      topics: ["חיות"],
      values: [],
      tags: [],
      titles: { he: "סיפור חדש", en: "A New Story" },
      cover: { key: "new-bilingual-story/cover.svg", mime: "image/svg+xml" },
      availableLanguages: ["he", "en"],
    },
    {
      slug: "hidden-story",
      status: "hidden",
      featured: false,
      level: "A1",
      audience: "kids",
      ageGroup: "3-5",
      minutes: 2,
      topics: [],
      values: [],
      tags: [],
      titles: { he: "מוסתר" },
      availableLanguages: ["he"],
    },
  ],
};

const storyDoc = {
  schemaVersion: 1,
  contentVersion: 1,
  id: "new-bilingual-story",
  slug: "new-bilingual-story",
  status: "approved",
  publishedAt: "2026-12-31",
  updatedAt: "2026-12-31T00:00:00Z",
  featured: false,
  availableLanguages: ["he", "en"],
  level: "A1",
  audience: "kids",
  ageGroup: "3-5",
  minutes: 2,
  topics: ["חיות"],
  values: [],
  tags: [],
  titles: { he: "סיפור חדש", en: "A New Story" },
  credits: { author: "סיפורי דוד" },
  cover: { key: "new-bilingual-story/cover.svg", mime: "image/svg+xml" },
  pages: [
    {
      id: "p1",
      image: { key: "new-bilingual-story/page-01.svg", mime: "image/svg+xml" },
      text: { he: "שלום עולם", en: "Hello world" },
      glosses: [],
      narration: {
        he: {
          audio: {
            key: "new-bilingual-story/audio/he/page-01.mp3",
            mime: "audio/mpeg",
          },
          wordStarts: [0.1, 0.5],
        },
      },
    },
  ],
  sentences: [],
  questions: [],
};

function mockFetch(routes: Record<string, unknown>) {
  return vi.fn(async (url: string) => {
    const path = Object.keys(routes).find((route) => url.endsWith(route));
    if (!path) return new Response("not found", { status: 404 });
    return Response.json(routes[path]);
  }) as unknown as typeof fetch;
}

describe("github content provider", () => {
  it("lists approved stories from the content repo index, metadata only", async () => {
    const provider = new GitHubContentProvider({
      fetchFn: mockFetch({ "index.json": index }),
    });
    const stories = await provider.listStories();
    expect(stories.map((s) => s.slug)).toEqual(["new-bilingual-story"]);
    expect(stories[0].availableLanguages).toEqual(["he", "en"]);
    expect(stories[0].coverImage).toContain(
      "cdn.jsdelivr.net/gh/ChaimBaror/david-story-content@main/stories/new-bilingual-story/cover.svg",
    );
    expect(stories[0]).not.toHaveProperty("pages");
  });

  it("reads a new bilingual story with CDN media and embedded narration", async () => {
    const provider = new GitHubContentProvider({
      fetchFn: mockFetch({
        "stories/new-bilingual-story/story.json": storyDoc,
      }),
    });
    const story = await provider.getStory("new-bilingual-story");
    expect(story?.titles.en).toBe("A New Story");
    expect(story?.availableLanguages).toEqual(["he", "en"]);
    expect(story?.pages[0].image).toContain("/page-01.svg");
    expect(story?.pages[0].narration?.he?.audio).toContain(
      "/audio/he/page-01.mp3.b64",
    );
    expect(story?.pages[0].narration?.he?.starts).toEqual([0.1, 0.5]);
    // Language projection: English only, availableLanguages stays truthful.
    const en = await provider.getStory("new-bilingual-story", "en");
    expect(Object.keys(en?.titles ?? {})).toEqual(["en"]);
    expect(en?.availableLanguages).toEqual(["he", "en"]);
  });

  it("returns null for a story missing from the content repo", async () => {
    const provider = new GitHubContentProvider({
      fetchFn: mockFetch({}),
    });
    expect(await provider.getStory("no-such-story")).toBeNull();
  });

  it("falls back to local stories when the content repo is unreachable", async () => {
    const provider = new GitHubContentProvider({
      fetchFn: vi.fn(async () => {
        throw new Error("network down");
      }) as unknown as typeof fetch,
      fallback: new LocalContentProvider(),
    });
    const stories = await provider.listStories();
    expect(stories.length).toBeGreaterThanOrEqual(12);
    const first = stories[0];
    expect((await provider.getStory(first.slug))?.slug).toBe(first.slug);
  });
});
