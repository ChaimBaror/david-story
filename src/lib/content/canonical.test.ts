import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { NARRATION } from "@/lib/data/narration";
import { STORIES } from "@/lib/data/stories";
import { MIXED_SEGMENTS } from "@/lib/mixed/audio";
import { CHARACTERS, CONCEPTS, MIXED_STORIES } from "@/lib/mixed/core";
import { StorySchema } from "@/lib/types";
import {
  CanonicalStorySchema,
  CharactersDictionarySchema,
  ConceptsDictionarySchema,
  collectMediaKeys,
  availableLanguagesOf,
  mediaKeyFromLocalPath,
  toCanonicalStory,
} from "./canonical";

const UPDATED_AT = "2026-12-31T00:00:00.000Z";
const documents = STORIES.map((input) => {
  const story = StorySchema.parse(input);
  return {
    story,
    doc: toCanonicalStory(story, {
      narration: NARRATION[story.slug],
      mixed: MIXED_STORIES[story.slug],
      mixedSegments: MIXED_SEGMENTS[story.slug],
      updatedAt: UPDATED_AT,
    }),
  };
});

describe("canonical story documents", () => {
  it("exports every bundled story and validates against the schema", () => {
    expect(documents.length).toBe(STORIES.length);
    for (const { doc } of documents) {
      expect(CanonicalStorySchema.parse(doc)).toEqual(doc);
      expect(doc.schemaVersion).toBe(1);
      expect(doc.status).toBe("approved");
    }
  });

  it("keeps titles, pages/sentences and questions intact", () => {
    for (const { story, doc } of documents) {
      expect(doc.titles).toEqual(story.titles);
      expect(doc.pages.length).toBe(story.pages.length);
      expect(doc.sentences.length).toBe(story.sentences.length);
      expect(doc.questions).toEqual(story.questions);
      doc.pages.forEach((page, i) => {
        expect(page.text).toEqual(story.pages[i].text);
        expect(page.image.key).toBe(mediaKeyFromLocalPath(story.pages[i].image));
      });
    }
  });

  it("folds narration with word timings into pages, as plain mp3 keys", () => {
    const withNarration = documents.filter(({ doc }) =>
      doc.pages.some((page) => page.narration),
    );
    expect(withNarration.length).toBeGreaterThan(0);
    for (const { doc } of withNarration) {
      for (const page of doc.pages) {
        for (const unit of Object.values(page.narration ?? {})) {
          expect(unit?.audio.key.endsWith(".mp3")).toBe(true);
          expect(unit?.audio.mime).toBe("audio/mpeg");
          expect(unit?.wordStarts.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("folds mixed-mode lines and segment audio into the document", () => {
    const mixed = documents.filter(({ doc }) => doc.mixed);
    expect(mixed.map(({ doc }) => doc.slug).sort()).toEqual(
      Object.keys(MIXED_STORIES).sort(),
    );
    for (const { doc } of mixed) {
      expect(doc.mixed!.lines.length).toBeGreaterThan(0);
      expect(doc.mixed!.lines.some((line) => line.audio)).toBe(true);
      for (const line of doc.mixed!.lines) {
        expect(line.text.ar?.length).toBeGreaterThan(0);
      }
    }
  });

  it("references only media files that exist locally", () => {
    for (const { doc } of documents) {
      for (const key of collectMediaKeys(doc)) {
        const localRel = key.endsWith(".mp3") ? `${key}.b64` : key;
        expect(
          existsSync(join(process.cwd(), "public/stories", localRel)),
          key,
        ).toBe(true);
      }
    }
  });

  it("validates the shared characters/concepts dictionaries", () => {
    expect(CharactersDictionarySchema.parse(CHARACTERS)).toEqual(CHARACTERS);
    expect(ConceptsDictionarySchema.parse(CONCEPTS)).toEqual(CONCEPTS);
  });

  it("committed content/ export matches the bundled stories", () => {
    const index = JSON.parse(
      readFileSync(join(process.cwd(), "content/index.json"), "utf8"),
    ) as { stories: { slug: string }[] };
    expect(index.stories.map((s) => s.slug).sort()).toEqual(
      documents.map(({ doc }) => doc.slug).sort(),
    );
    for (const { doc } of documents) {
      const exported = CanonicalStorySchema.parse(
        JSON.parse(
          readFileSync(
            join(process.cwd(), "content/stories", doc.slug, "story.json"),
            "utf8",
          ),
        ),
      );
      // updatedAt differs per export run; everything else must match.
      expect({ ...exported, updatedAt: UPDATED_AT }).toEqual(doc);
    }
  });

  it("supports a bilingual story, and adding a language is values-only", () => {
    const bilingual = {
      schemaVersion: 1,
      contentVersion: 1,
      id: "bilingual-sample",
      slug: "bilingual-sample",
      status: "approved",
      updatedAt: UPDATED_AT,
      featured: false,
      availableLanguages: ["he", "en"],
      level: "A1",
      audience: "kids",
      ageGroup: "3-5",
      minutes: 2,
      topics: [],
      values: [],
      tags: [],
      titles: { he: "סיפור דו־לשוני", en: "A Bilingual Story" },
      credits: {},
      pages: [
        {
          id: "p1",
          image: {
            key: "bilingual-sample/page-01.svg",
            mime: "image/svg+xml",
          },
          text: { he: "שלום עולם", en: "Hello world" },
          glosses: [],
        },
      ],
      sentences: [],
      questions: [
        {
          id: "q1",
          prompt: { he: "מה אמרנו?", en: "What did we say?" },
          options: {
            he: ["שלום", "להתראות"],
            en: ["Hello", "Goodbye"],
          },
          correctIndex: 0,
        },
      ],
    };
    const parsed = CanonicalStorySchema.parse(bilingual);
    expect(parsed.availableLanguages).toEqual(["he", "en"]);
    expect(availableLanguagesOf(parsed)).toEqual(["he", "en"]);

    // Adding Spanish later = adding values to the same maps, no schema change.
    const withSpanish = CanonicalStorySchema.parse({
      ...bilingual,
      availableLanguages: ["he", "en", "es"],
      titles: { ...bilingual.titles, es: "Un cuento bilingüe" },
      pages: bilingual.pages.map((page) => ({
        ...page,
        text: { ...page.text, es: "Hola mundo" },
      })),
    });
    expect(availableLanguagesOf(withSpanish)).toEqual(["he", "en", "es"]);
  });

  it("derives availableLanguages for every bundled story", () => {
    for (const { doc } of documents) {
      expect(doc.availableLanguages).toEqual(availableLanguagesOf(doc));
      expect(doc.availableLanguages).toEqual(["he", "en", "es", "fr"]);
    }
  });
});
