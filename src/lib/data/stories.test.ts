import { describe, expect, it } from "vitest";
import { STORIES } from "@/lib/data/stories";
import { LANGS, StorySchema } from "@/lib/types";

describe("bundled stories", () => {
  it("has at least one kids story and one adults story", () => {
    expect(STORIES.some((s) => s.audience === "kids")).toBe(true);
    expect(STORIES.some((s) => s.audience === "adults")).toBe(true);
  });

  it("every story passes the schema", () => {
    for (const story of STORIES) {
      expect(() => StorySchema.parse(story)).not.toThrow();
    }
  });

  it("slugs and sentence ids are unique", () => {
    const slugs = STORIES.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const sentenceIds = STORIES.flatMap((s) => s.sentences.map((x) => x.id));
    expect(new Set(sentenceIds).size).toBe(sentenceIds.length);
  });

  it("every title and sentence exists in all four languages", () => {
    for (const story of STORIES) {
      for (const lang of LANGS) {
        expect(story.titles[lang].trim().length).toBeGreaterThan(0);
        for (const sentence of story.sentences) {
          expect(sentence.text[lang].trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("every gloss form actually appears in its sentence, in every language", () => {
    for (const story of STORIES) {
      for (const sentence of story.sentences) {
        for (const gloss of sentence.glosses) {
          for (const lang of LANGS) {
            expect(
              sentence.text[lang]
                .toLocaleLowerCase()
                .includes(gloss.forms[lang].toLocaleLowerCase()),
              `${story.slug}/${sentence.id} gloss "${gloss.forms[lang]}" (${lang})`,
            ).toBe(true);
            expect(gloss.meaning[lang].trim().length).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it("every story has comprehension questions with a valid answer", () => {
    for (const story of STORIES) {
      expect(story.questions.length).toBeGreaterThanOrEqual(3);
      for (const question of story.questions) {
        for (const lang of LANGS) {
          expect(question.prompt[lang].trim().length).toBeGreaterThan(0);
          expect(question.options[lang].length).toBeGreaterThanOrEqual(2);
          expect(question.correctIndex).toBeLessThan(
            question.options[lang].length,
          );
        }
      }
    }
  });

  it("exactly one story is featured as story of the week", () => {
    expect(STORIES.filter((s) => s.featured)).toHaveLength(1);
  });
});
