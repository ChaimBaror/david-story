import { describe, expect, it } from "vitest";
import {
  MIXED_STORIES,
  composePage,
  conceptById,
  conceptForToken,
  needsTransliteration,
  substituteNames,
  transliterationFor,
  type CharacterNames,
  type Concept,
  type Dosage,
  type MixedPage,
  type StoryLang,
} from "./core";

const story = MIXED_STORIES["little-star-goes-to-sleep"];

function compose(
  pageIndex: number,
  base: StoryLang,
  target: StoryLang,
  dosage: Dosage,
) {
  return composePage(story.pages[pageIndex], base, target, dosage);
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

describe("no reader-name personalization", () => {
  it("greetings address the reader generically, text matches recording", () => {
    const lines = compose(0, "he", "ar", 2);
    expect(lines[1].text).toBe("مرحبا!");
    expect(lines[1].audioText).toBe(lines[1].text);
  });
});

describe("character name placeholders", () => {
  it("localized names and vocative forms substitute per language", () => {
    expect(substituteNames("{star}", "he")).toBe("הכוכב הקטן");
    expect(substituteNames("{star}", "ar")).toBe("النجمة الصغيرة");
    expect(substituteNames("{moon!}", "en")).toBe("round moon");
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

describe("provider-supplied dictionaries (content repo stories)", () => {
  const characters: Record<string, CharacterNames> = {
    layla: {
      names: {
        he: "דודה לילה",
        en: "Aunt Layla",
        es: "tía Layla",
        fr: "tante Layla",
        ar: "العمة ليلى",
      },
      vocative: {
        he: "דודה לילה",
        en: "Aunt Layla",
        es: "tía Layla",
        fr: "tante Layla",
        ar: "يا عمة ليلى",
      },
    },
  };
  const concepts: Concept[] = [
    {
      id: "welcome-home",
      topic: "welcome",
      forms: {
        he: "ברוכים הבאים",
        en: "welcome",
        es: "bienvenidos",
        fr: "bienvenue",
        ar: "أهلا وسهلا",
      },
      variants: {
        he: ["ברוכים"],
        en: ["welcome"],
        es: ["bienvenidos"],
        fr: ["bienvenue"],
        ar: ["أهلا"],
      },
    },
  ];
  const page: MixedPage = {
    image: "/cover.svg",
    lines: [
      {
        id: "p1-guest",
        speaker: "layla",
        minDosage: 2,
        concepts: ["welcome-home"],
        text: {
          he: "{layla} אומרת ברוכים הבאים",
          en: "{layla} says welcome",
          es: "{layla} dice bienvenidos",
          fr: "{layla} dit bienvenue",
          ar: "{layla} تقول أهلا وسهلا",
        },
        short: {
          he: "ברוכים הבאים!",
          en: "Welcome!",
          es: "¡Bienvenidos!",
          fr: "Bienvenue !",
          ar: "أهلا!",
        },
      },
    ],
  };

  it("composes with a character that does not exist locally", () => {
    const [dosage1] = composePage(page, "he", "ar", 1, characters);
    expect(dosage1.isShort).toBe(true);
    expect(dosage1.text).toBe("أهلا!");
    const [dosage2] = composePage(page, "he", "ar", 2, characters);
    expect(dosage2.lang).toBe("ar");
    expect(dosage2.text).toBe("العمة ليلى تقول أهلا وسهلا");
    expect(substituteNames("{layla!}", "en", characters)).toBe("Aunt Layla");
  });

  it("highlights concepts from the supplied dictionary", () => {
    expect(conceptForToken("أهلا", "ar", ["welcome-home"], concepts)).toBe(
      "welcome-home",
    );
    expect(conceptById("welcome-home", concepts)?.forms.he).toBe("ברוכים הבאים");
    // Without the supplied dictionary the new concept is unknown.
    expect(conceptById("welcome-home")).toBeUndefined();
  });

  it("transliteration entries from the provider win, local table falls back", () => {
    const extra = { "أهلا": { he: "אהלן" } };
    expect(transliterationFor("أهلا", "he", "ar", extra)).toBe("אהלן");
    expect(transliterationFor("مرحبا", "he", "ar", extra)).toBe("מרחבא");
  });
});
