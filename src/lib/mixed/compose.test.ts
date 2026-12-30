import { describe, expect, it } from "vitest";
import {
  MIXED_STORIES,
  composePage,
  needsTransliteration,
  readerNameForms,
  substituteNames,
  transliterationFor,
  type Dosage,
  type StoryLang,
} from "./core";

const story = MIXED_STORIES["little-star-goes-to-sleep"];
const forms = readerNameForms("חיים");

function compose(
  pageIndex: number,
  base: StoryLang,
  target: StoryLang,
  dosage: Dosage,
) {
  return composePage(story.pages[pageIndex], base, target, dosage, forms);
}

describe("mixed story content", () => {
  it("has 7 pages, each with narrator + character + echo lines in 5 languages", () => {
    expect(story.pages).toHaveLength(7);
    for (const page of story.pages) {
      expect(page.lines).toHaveLength(3);
      for (const line of page.lines) {
        for (const lang of ["he", "en", "es", "fr", "ar"] as const) {
          expect(line.text[lang].length).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe("composePage dosage ladder (he -> ar)", () => {
  it("dosage 1: narrator in Hebrew, character greeting word in Arabic", () => {
    const lines = compose(1, "he", "ar", 1);
    expect(lines[0].lang).toBe("he");
    expect(lines[1].lang).toBe("ar");
    expect(lines[1].isShort).toBe(true);
    expect(lines[1].text).toBe("ليلة سعيدة!");
    expect(lines[2].lang).toBe("he");
  });

  it("dosage 2: character full sentence in Arabic, narrator still Hebrew", () => {
    const lines = compose(1, "he", "ar", 2);
    expect(lines[0].lang).toBe("he");
    expect(lines[1].lang).toBe("ar");
    expect(lines[1].isShort).toBe(false);
    expect(lines[1].text).toContain("الغيمة الناعمة");
    expect(lines[2].lang).toBe("he");
  });

  it("dosage 3: some narrator lines flip to Arabic, echo stays Hebrew", () => {
    const lines = compose(1, "he", "ar", 3);
    expect(lines[0].lang).toBe("ar");
    expect(lines[1].lang).toBe("ar");
    expect(lines[2].lang).toBe("he");
  });

  it("dosage 4: everything in the target language", () => {
    for (let p = 0; p < story.pages.length; p++) {
      for (const line of compose(p, "he", "ar", 4)) {
        expect(line.lang).toBe("ar");
      }
    }
  });
});

describe("composePage other pairs", () => {
  it("he -> en dosage 1 greets in English, narrates in Hebrew", () => {
    const lines = compose(0, "he", "en", 1);
    expect(lines[0].lang).toBe("he");
    expect(lines[1].text).toBe("Hello!");
    expect(lines[2].lang).toBe("he");
  });

  it("en -> he dosage 2: character speaks Hebrew, narrator English", () => {
    const lines = compose(2, "en", "he", 2);
    expect(lines[0].lang).toBe("en");
    expect(lines[1].lang).toBe("he");
    expect(lines[1].text).toContain("ירח עגול");
    expect(lines[2].lang).toBe("en");
  });

  it("no placeholder survives composition in any pair/dosage", () => {
    const pairs: [StoryLang, StoryLang][] = [
      ["he", "ar"],
      ["he", "en"],
      ["en", "he"],
    ];
    for (const [base, target] of pairs) {
      for (const dosage of [1, 2, 3, 4] as Dosage[]) {
        for (let p = 0; p < story.pages.length; p++) {
          for (const line of compose(p, base, target, dosage)) {
            expect(line.text).not.toMatch(/\{|\}/);
            expect(line.audioText).not.toMatch(/\{|\}/);
          }
        }
      }
    }
  });
});

describe("reader name personalization", () => {
  it("known name gets customary forms per language", () => {
    expect(readerNameForms("חיים")).toEqual({
      he: "חיים",
      en: "Chaim",
      es: "Jaime",
      fr: "Haïm",
      ar: "حاييم",
    });
    expect(readerNameForms("chaim").ar).toBe("حاييم");
  });

  it("unknown name keeps its spelling in every language", () => {
    const unknown = readerNameForms("זיו");
    expect(unknown.he).toBe("זיו");
    expect(unknown.en).toBe("זיו");
    expect(unknown.ar).toBe("זיו");
  });

  it("empty name falls back to a friendly generic address", () => {
    expect(readerNameForms("").he).toBe("חבר");
    expect(readerNameForms("").en).toBe("friend");
  });

  it("character greets the reader by adapted name; recording omits it", () => {
    const lines = compose(0, "he", "ar", 2);
    expect(lines[1].text).toBe("مرحبا، حاييم!");
    expect(lines[1].audioText).toBe("مرحبا!");
    const echo = compose(0, "en", "he", 2);
    expect(echo[2].text).toContain("Chaim");
    expect(echo[2].audioText).not.toContain("Chaim");
  });
});

describe("character name placeholders", () => {
  it("localized names and vocative forms substitute per language", () => {
    expect(substituteNames("{star}", "he", forms)).toBe("הכוכב הקטן");
    expect(substituteNames("{star}", "ar", forms)).toBe("النجمة الصغيرة");
    expect(substituteNames("{moon!}", "en", forms)).toBe("round moon");
    expect(substituteNames("{reader}", "es", forms)).toBe("Jaime");
  });
});

describe("transliteration rules", () => {
  it("needed only across scripts", () => {
    expect(needsTransliteration("he", "ar")).toBe(true);
    expect(needsTransliteration("he", "en")).toBe(true);
    expect(needsTransliteration("en", "he")).toBe(true);
    expect(needsTransliteration("en", "es")).toBe(false);
    expect(needsTransliteration("he", "he")).toBe(false);
  });

  it("Arabic word read in Hebrew letters for a Hebrew base", () => {
    expect(transliterationFor("مرحبا،", "he", "ar")).toBe("מרחבא");
    expect(transliterationFor("القمر", "he", "ar")).toBe("אל־קמר");
  });

  it("English word read in Hebrew letters; Hebrew word in Latin", () => {
    expect(transliterationFor("Hello,", "he", "en")).toBe("הלו");
    expect(transliterationFor("שלום,", "en", "he")).toBe("shalom");
    expect(transliterationFor("ירח", "en", "he")).toBe("yareach");
  });

  it("same-script pairs and unknown words get no transliteration", () => {
    expect(transliterationFor("hola", "en", "es")).toBeUndefined();
    expect(transliterationFor("xyzzy", "he", "en")).toBeUndefined();
  });
});
