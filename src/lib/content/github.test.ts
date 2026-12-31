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

/** A story that exists only in the content repo, with a mixed block. */
const mixedStoryDoc = {
  ...storyDoc,
  id: "new-mixed-story",
  slug: "new-mixed-story",
  titles: { he: "האורחת החדשה", en: "The New Guest" },
  cover: { key: "new-mixed-story/cover.svg", mime: "image/svg+xml" },
  pages: [
    {
      id: "p1",
      image: { key: "new-mixed-story/page-01.svg", mime: "image/svg+xml" },
      text: { he: "דודה לילה באה", en: "Aunt Layla comes" },
      glosses: [],
    },
  ],
  mixed: {
    topic: "welcome",
    titles: { he: "ברוכה הבאה, דודה לילה", en: "Welcome, Aunt Layla", ar: "أهلا بالعمة ليلى" },
    concepts: ["welcome-home"],
    transliteration: { "أهلا": { he: "אהלן", latin: "ahlan" } },
    lines: [
      {
        id: "p1-narrator",
        pageIndex: 0,
        speaker: "narrator",
        minDosage: 4,
        concepts: [],
        text: {
          he: "{layla} דופקת בדלת",
          en: "{layla} knocks on the door",
          ar: "{layla} تطرق الباب",
        },
        audio: {
          he: {
            audio: {
              key: "new-mixed-story/audio/mixed/he/p1-narrator.mp3",
              mime: "audio/mpeg",
            },
            wordStarts: [0.1, 0.6],
          },
        },
      },
      {
        id: "p1-guest",
        pageIndex: 0,
        speaker: "layla",
        minDosage: 2,
        concepts: ["welcome-home"],
        text: { he: "ברוכים הבאים!", en: "Welcome!", ar: "أهلا وسهلا!" },
        short: { he: "ברוכים הבאים!", en: "Welcome!", ar: "أهلا!" },
        audio: {
          ar: {
            audio: {
              key: "new-mixed-story/audio/mixed/ar/p1-guest.mp3",
              mime: "audio/mpeg",
            },
            wordStarts: [0.1, 0.5],
          },
        },
        shortAudio: {
          ar: {
            audio: {
              key: "new-mixed-story/audio/mixed/ar/p1-guest-short.mp3",
              mime: "audio/mpeg",
            },
            wordStarts: [0.1],
          },
        },
      },
      {
        id: "p2-narrator",
        pageIndex: 1,
        speaker: "narrator",
        minDosage: 3,
        concepts: [],
        text: { he: "כולם מחייכים", en: "Everyone smiles", ar: "الجميع يبتسم" },
      },
    ],
  },
};

const charactersDoc = {
  layla: {
    names: { he: "דודה לילה", en: "Aunt Layla", ar: "العمة ليلى" },
    vocative: { he: "דודה לילה", en: "Aunt Layla", ar: "يا عمة ليلى" },
  },
  unused: {
    names: { he: "לא בשימוש" },
    vocative: { he: "לא בשימוש" },
  },
};

const conceptsDoc = [
  {
    id: "welcome-home",
    topic: "welcome",
    forms: { he: "ברוכים הבאים", en: "welcome", ar: "أهلا وسهلا" },
    variants: { he: ["ברוכים"], en: ["welcome"], ar: ["أهلا"] },
  },
  {
    id: "unused-concept",
    topic: "welcome",
    forms: { he: "אחר" },
    variants: {},
  },
];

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
    expect(stories[0]).not.toHaveProperty("mixed");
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

  it("attaches mixed mode from the content repo, with dictionaries", async () => {
    const provider = new GitHubContentProvider({
      fetchFn: mockFetch({
        "stories/new-mixed-story/story.json": mixedStoryDoc,
        "characters.json": charactersDoc,
        "concepts.json": conceptsDoc,
      }),
    });
    const story = await provider.getStory("new-mixed-story");
    const mixed = story?.mixed;
    expect(mixed).toBeDefined();
    expect(mixed!.story.topic).toBe("welcome");
    expect(mixed!.story.titles.ar).toBe("أهلا بالعمة ليلى");
    // Missing story languages are filled, never undefined.
    expect(mixed!.story.titles.es.length).toBeGreaterThan(0);
    // Lines are grouped by page; page images come from the story
    // (CDN), with the cover as fallback past the illustrated pages.
    expect(mixed!.story.pages).toHaveLength(2);
    expect(mixed!.story.pages[0].image).toContain(
      "cdn.jsdelivr.net/gh/ChaimBaror/david-story-content@main/stories/new-mixed-story/page-01.svg",
    );
    expect(mixed!.story.pages[1].image).toContain("/cover.svg");
    expect(mixed!.story.pages[0].lines.map((l) => l.id)).toEqual([
      "p1-narrator",
      "p1-guest",
    ]);
    expect(mixed!.story.pages[0].lines[1].short?.ar).toBe("أهلا!");
    // Per-line segments resolve to CDN .mp3.b64 with word timings,
    // including the dosage-1 short recording.
    expect(mixed!.segments["p1-narrator"]?.he?.audio).toContain(
      "/audio/mixed/he/p1-narrator.mp3.b64",
    );
    expect(mixed!.segments["p1-narrator"]?.he?.starts).toEqual([0.1, 0.6]);
    expect(mixed!.segments["p1-guest-short"]?.ar?.audio).toContain(
      "/audio/mixed/ar/p1-guest-short.mp3.b64",
    );
    // Only the referenced dictionary entries travel with the story —
    // including a character/concept that do not exist locally.
    expect(Object.keys(mixed!.characters)).toEqual(["layla"]);
    expect(mixed!.characters.layla.names.ar).toBe("العمة ليلى");
    expect(mixed!.characters.layla.vocative.es.length).toBeGreaterThan(0);
    expect(mixed!.concepts.map((c) => c.id)).toEqual(["welcome-home"]);
    expect(mixed!.concepts[0].forms.ar).toBe("أهلا وسهلا");
    expect(mixed!.concepts[0].variants.es).toEqual([]);
    expect(mixed!.transliteration?.["أهلا"]?.he).toBe("אהלן");
  });

  it("keeps mixed mode when the shared dictionaries are unavailable", async () => {
    const provider = new GitHubContentProvider({
      fetchFn: mockFetch({
        "stories/new-mixed-story/story.json": mixedStoryDoc,
      }),
    });
    const story = await provider.getStory("new-mixed-story");
    expect(story?.mixed?.story.pages).toHaveLength(2);
    expect(story?.mixed?.characters).toEqual({});
    expect(story?.mixed?.concepts).toEqual([]);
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
