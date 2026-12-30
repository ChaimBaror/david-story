import { existsSync } from "node:fs";
import { join } from "node:path";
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
    const sentenceIds = STORIES.flatMap((s) =>
      [...(s.pages ?? []), ...(s.sentences ?? []), ...(s.panels ?? [])].map(
        (x) => x.id,
      ),
    );
    expect(new Set(sentenceIds).size).toBe(sentenceIds.length);
  });

  it("every title and sentence exists in all four languages", () => {
    for (const story of STORIES) {
      for (const lang of LANGS) {
        expect(story.titles[lang].trim().length).toBeGreaterThan(0);
        for (const sentence of [
          ...(story.pages ?? []),
          ...(story.sentences ?? []),
        ]) {
          expect(sentence.text[lang].trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("every gloss form actually appears in its sentence, in every language", () => {
    for (const story of STORIES) {
      for (const sentence of [
        ...(story.pages ?? []),
        ...(story.sentences ?? []),
      ]) {
        for (const gloss of sentence.glosses ?? []) {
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
      expect((story.questions ?? []).length).toBeGreaterThanOrEqual(3);
      for (const question of story.questions ?? []) {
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

  it("picture-book pages are aligned and their images exist", () => {
    const pictureBooks = STORIES.filter((s) => (s.pages ?? []).length > 0);
    expect(pictureBooks.length).toBeGreaterThanOrEqual(3);
    for (const story of pictureBooks) {
      expect(story.coverImage).toBeTruthy();
      expect(
        existsSync(join(process.cwd(), "public", story.coverImage!)),
        `${story.slug} cover`,
      ).toBe(true);
      for (const page of story.pages!) {
        for (const lang of LANGS) {
          expect(page.text[lang].trim().length).toBeGreaterThan(0);
        }
        expect(
          existsSync(join(process.cwd(), "public", page.image)),
          `${story.slug}/${page.id} image`,
        ).toBe(true);
        if (page.textNikud) {
          // Nikud is the same Hebrew text with vowel points added
          // (defective spelling: some vav/yod letters are dropped).
          const consonants = (text: string) =>
            text.replace(/[\u0591-\u05c7]/g, "").replace(/[וי]/g, "");
          expect(consonants(page.textNikud)).toBe(consonants(page.text.he));
        }
      }
    }
  });

  it("comic panels are aligned, illustrated and nikud matches", () => {
    const comics = STORIES.filter((s) => s.format === "comic");
    expect(comics.length).toBeGreaterThanOrEqual(1);
    const consonants = (text: string) =>
      text.replace(/[\u0591-\u05c7]/g, "").replace(/[וי]/g, "");
    for (const story of comics) {
      expect(story.coverImage).toBeTruthy();
      expect(
        existsSync(join(process.cwd(), "public", story.coverImage!)),
        `${story.slug} cover`,
      ).toBe(true);
      expect((story.panels ?? []).length).toBeGreaterThanOrEqual(8);
      for (const panel of story.panels!) {
        expect(
          existsSync(join(process.cwd(), "public", panel.image)),
          `${story.slug}/${panel.id} image`,
        ).toBe(true);
        expect((panel.bubbles ?? []).length).toBeGreaterThanOrEqual(1);
        if (panel.caption) {
          for (const lang of LANGS) {
            expect(panel.caption[lang].trim().length).toBeGreaterThan(0);
          }
          if (panel.captionNikud) {
            expect(consonants(panel.captionNikud)).toBe(
              consonants(panel.caption.he),
            );
          }
        }
        for (const bubble of panel.bubbles!) {
          for (const lang of LANGS) {
            expect(bubble.text[lang].trim().length).toBeGreaterThan(0);
          }
          if (bubble.textNikud) {
            expect(
              consonants(bubble.textNikud),
              `${story.slug}/${panel.id} bubble nikud`,
            ).toBe(consonants(bubble.text.he));
          }
        }
      }
    }
  });

  it("exactly one story is featured as story of the week", () => {
    expect(STORIES.filter((s) => s.featured)).toHaveLength(1);
  });
});
