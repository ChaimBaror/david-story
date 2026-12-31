import { describe, expect, it } from "vitest";
import {
  GUEST_SERIES_BOOKS,
  GUEST_SERIES_EPISODES,
} from "@/lib/data/guest-series";
import { CONCEPTS, MIXED_STORIES, STORY_LANGS } from "@/lib/mixed/core";
import { LANGS, StorySchema } from "@/lib/types";

const GUEST_SPEAKERS = ["omar", "sam", "salma"];

describe("guest series books (האורח של דוד, episodes 1-3)", () => {
  it("has 3 schema-valid books with 8 pages each", () => {
    expect(GUEST_SERIES_BOOKS).toHaveLength(3);
    for (const book of GUEST_SERIES_BOOKS) {
      expect(() => StorySchema.parse(book)).not.toThrow();
      expect(book.pages).toHaveLength(8);
      expect(book.coverImage).toBe(`/stories/${book.slug}/cover.svg`);
      book.pages?.forEach((page, i) => {
        expect(page.image).toBe(
          `/stories/${book.slug}/page-${String(i + 1).padStart(2, "0")}.svg`,
        );
        expect(page.textNikud?.trim().length).toBeGreaterThan(0);
        expect(page.glosses ?? []).toHaveLength(0);
      });
    }
  });

  it("every book has summaries, tags and credits", () => {
    for (const book of GUEST_SERIES_BOOKS) {
      // summaries/tags are schema additions landing separately; read them
      // off the authored objects so this passes before and after.
      const extra = book as {
        summaries?: Record<string, string>;
        tags?: string[];
      };
      for (const lang of LANGS) {
        expect(extra.summaries?.[lang]?.trim().length).toBeGreaterThan(0);
      }
      expect(extra.tags?.length).toBeGreaterThan(0);
      expect(book.credits?.author).toBe("סיפור מקורי של סיפורי דוד");
      expect(book.credits?.illustrator).toBe("סיפורי דוד");
      expect(book.credits?.source).toBe("סיפור מקורי של סיפורי דוד");
      expect(book.questions).toHaveLength(3);
    }
  });
});

describe("guest series mixed stories", () => {
  it("a mixed story exists per book slug, with 8 pages", () => {
    for (const book of GUEST_SERIES_BOOKS) {
      const story = MIXED_STORIES[book.slug];
      expect(story, book.slug).toBeDefined();
      expect(story.pages).toHaveLength(8);
      story.pages.forEach((page, i) => {
        expect(page.image).toBe(
          `/stories/${book.slug}/page-${String(i + 1).padStart(2, "0")}.svg`,
        );
      });
    }
  });

  it("all line texts exist in 5 languages; guest lines start at dosage 2", () => {
    for (const book of GUEST_SERIES_BOOKS) {
      const story = MIXED_STORIES[book.slug];
      const lineIds = new Set<string>();
      for (const page of story.pages) {
        for (const line of page.lines) {
          expect(lineIds.has(line.id)).toBe(false);
          lineIds.add(line.id);
          for (const lang of STORY_LANGS) {
            expect(line.text[lang].trim().length).toBeGreaterThan(0);
          }
          if (GUEST_SPEAKERS.includes(line.speaker)) {
            expect(line.minDosage).toBe(2);
            expect(line.short).toBeDefined();
          }
          expect(line.text.he).not.toContain("{reader}");
        }
      }
    }
  });

  it("every tagged concept exists, and each episode concept repeats 3+ times in guest/echo lines", () => {
    const known = new Set(CONCEPTS.map((c) => c.id));
    for (const book of GUEST_SERIES_BOOKS) {
      const story = MIXED_STORIES[book.slug];
      expect(story.concepts).toHaveLength(8);
      const counts = new Map<string, number>();
      for (const page of story.pages) {
        for (const line of page.lines) {
          for (const concept of line.concepts) {
            expect(known.has(concept), `${book.slug}: ${concept}`).toBe(true);
          }
          // Guest lines (dosage 2) and narrator echo lines (dosage 3)
          // carry the repetition; scene narration does not count.
          if (line.speaker !== "narrator" || line.minDosage === 3) {
            for (const concept of line.concepts) {
              counts.set(concept, (counts.get(concept) ?? 0) + 1);
            }
          }
        }
      }
      for (const concept of story.concepts) {
        expect(
          counts.get(concept) ?? 0,
          `${book.slug}: ${concept}`,
        ).toBeGreaterThanOrEqual(3);
      }
    }
  });
});

describe("guest series episode shelf metadata", () => {
  it("lists 10 episodes, the first 3 matching the books and episode 4 published from the content repo", () => {
    expect(GUEST_SERIES_EPISODES).toHaveLength(10);
    GUEST_SERIES_EPISODES.forEach((episode, i) => {
      expect(episode.number).toBe(i + 1);
      for (const lang of LANGS) {
        expect(episode.titles[lang].trim().length).toBeGreaterThan(0);
        expect(episode.topic[lang].trim().length).toBeGreaterThan(0);
      }
      if (i < 3) {
        expect(episode.slug).toBe(GUEST_SERIES_BOOKS[i].slug);
      } else if (i === 3) {
        expect(episode.slug).toBe("davids-guest-4-family");
      } else {
        expect(episode.slug).toBeNull();
      }
    });
  });
});
