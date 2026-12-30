import { describe, expect, it } from "vitest";
import {
  estimateWordTimings,
  parsePartnerBookJson,
  parsePartnerBookMarkdown,
  partnerMediaUrl,
  resolveWordTimings,
} from "./partner-book";

// Synthetic fixture only — no partner story text is copied into this repo.
const FIXTURE_BOOK = {
  slug: "example-book",
  title: "סיפור לדוגמה",
  author: "מחברת לדוגמה",
  illustrator: "מאייר לדוגמה",
  license: "CC BY 4.0",
  ageGroup: "3-5",
  extraAgeGroups: ["0-2"],
  readingMinutes: 2,
  coverImage: "books/example/cover.webp",
  categories: ["animals"],
  themes: ["kindness"],
  discussionQuestions: ["מה למדנו?"],
  credits: { translator: "מתרגם לדוגמה", attributionLine: "Example credit" },
  pages: [
    {
      index: 1,
      text: "עמוד שני.",
      image: "books/example/page-02.webp",
      audio: "books/example/narration-02.mp3",
    },
    {
      index: 0,
      text: "עמוד ראשון.",
      textNikud: "עַמּוּד רִאשׁוֹן.",
      image: "books/example/page-01.webp",
      audio: "books/example/narration-01.mp3",
      wordTimings: [
        { word: "עַמּוּד", start: 0, end: 0.5 },
        { word: "רִאשׁוֹן.", start: 0.5, end: 1 },
        { word: "bad", start: 2, end: 1 },
      ],
    },
    { index: 2, text: "   " },
  ],
};

describe("partnerMediaUrl", () => {
  it("absolutizes partner media paths", () => {
    expect(partnerMediaUrl("books/x/page-01.webp")).toBe(
      "https://my1story.top/media/books/x/page-01.webp",
    );
  });

  it("normalizes leading slash and media/ prefix", () => {
    expect(partnerMediaUrl("/books/x/cover.webp")).toBe(
      "https://my1story.top/media/books/x/cover.webp",
    );
    expect(partnerMediaUrl("media/books/x/cover.webp")).toBe(
      "https://my1story.top/media/books/x/cover.webp",
    );
    expect(partnerMediaUrl("/media/books/x/page-01.webp")).toBe(
      "https://my1story.top/media/books/x/page-01.webp",
    );
  });

  it("rejects traversal and foreign hosts", () => {
    expect(partnerMediaUrl("../secret")).toBeUndefined();
    expect(partnerMediaUrl("books/../secret")).toBeUndefined();
    expect(partnerMediaUrl("https://evil.example/x.webp")).toBeUndefined();
    expect(partnerMediaUrl("")).toBeUndefined();
    expect(partnerMediaUrl(undefined)).toBeUndefined();
  });
});

describe("parsePartnerBookJson", () => {
  it("parses pages sorted, with hotlinked media and credits", () => {
    const book = parsePartnerBookJson(FIXTURE_BOOK, "example-book");
    expect(book).not.toBeNull();
    expect(book?.via).toBe("api");
    expect(book?.pages.map((p) => p.text)).toEqual(["עמוד ראשון.", "עמוד שני."]);
    expect(book?.pages[0].textNikud).toBe("עַמּוּד רִאשׁוֹן.");
    expect(book?.pages[0].imageUrl).toBe(
      "https://my1story.top/media/books/example/page-01.webp",
    );
    expect(book?.pages[0].audioUrl).toContain("/media/books/example/");
    expect(book?.pages[0].wordTimings).toHaveLength(2);
    expect(book?.coverUrl).toContain("cover.webp");
    expect(book?.translator).toBe("מתרגם לדוגמה");
    expect(book?.sourceUrl).toBe("https://my1story.top/book/example-book");
    expect(book?.hasAudio).toBe(true);
    expect(book?.ages).toEqual(["3-5", "0-2"]);
  });

  it("returns null for malformed payloads", () => {
    expect(parsePartnerBookJson(null, "x")).toBeNull();
    expect(parsePartnerBookJson({ title: "t" }, "x")).toBeNull();
    expect(parsePartnerBookJson({ title: "t", pages: [] }, "x")).toBeNull();
  });
});

describe("parsePartnerBookMarkdown", () => {
  const markdown = [
    "# סיפור לדוגמה",
    "",
    "> תקציר לדוגמה",
    "- כתיבה: מחברת לדוגמה",
    "- איור: מאייר לדוגמה",
    "- זמן קריאה: 3 דקות",
    "- עמודים: 2",
    "",
    "## הסיפור",
    "### עמוד 1",
    "",
    "טקסט עמוד ראשון.",
    "",
    "### עמוד 2",
    "",
    "טקסט עמוד שני.",
    "",
    "## שאלות לשיחה",
    "1. שאלה ראשונה?",
    "2. שאלה שנייה?",
    "",
    "## קרדיטים ורישיון",
    "- רישיון: CC BY 4.0",
  ].join("\n");

  it("parses title, facts, pages and questions", () => {
    const book = parsePartnerBookMarkdown(
      markdown,
      "example-book",
      "https://my1story.top/media/books/example/cover.webp",
    );
    expect(book?.via).toBe("markdown");
    expect(book?.title).toBe("סיפור לדוגמה");
    expect(book?.author).toBe("מחברת לדוגמה");
    expect(book?.illustrator).toBe("מאייר לדוגמה");
    expect(book?.minutes).toBe(3);
    expect(book?.pages.map((p) => p.text)).toEqual([
      "טקסט עמוד ראשון.",
      "טקסט עמוד שני.",
    ]);
    expect(book?.questions).toEqual(["שאלה ראשונה?", "שאלה שנייה?"]);
    expect(book?.hasAudio).toBe(false);
    expect(book?.coverUrl).toContain("cover.webp");
  });

  it("returns null without story pages", () => {
    expect(parsePartnerBookMarkdown("# כותרת\n", "x")).toBeNull();
  });
});

describe("partner word timings", () => {
  it("estimates timings covering every word within the duration", () => {
    const timings = estimateWordTimings("אחד שתיים שלושה ארבעה", 4);
    expect(timings).toHaveLength(4);
    expect(timings[0].start).toBeGreaterThanOrEqual(0);
    expect(timings[3].end).toBeLessThanOrEqual(4);
    for (let i = 1; i < timings.length; i++) {
      expect(timings[i].start).toBeGreaterThan(timings[i - 1].start);
    }
  });

  it("keeps source timings when they align, estimates otherwise", () => {
    const source = [
      { word: "אחד", start: 0, end: 0.5 },
      { word: "שתיים", start: 0.5, end: 1 },
    ];
    expect(resolveWordTimings("אחד שתיים", source, 2)).toBe(source);
    // Empty/mismatched source timings (common at the partner) estimate.
    expect(resolveWordTimings("אחד שתיים", [], 2)).toHaveLength(2);
    expect(resolveWordTimings("אחד שתיים", undefined, 2)).toHaveLength(2);
    expect(resolveWordTimings("אחד שתיים שלושה", source, 3)).toHaveLength(3);
  });
});
