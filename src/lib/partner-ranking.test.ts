import { describe, expect, it } from "vitest";
import {
  ageFit,
  applyFeedback,
  filterPartnerBooks,
  searchPartnerBooks,
  DEFAULT_PROFILE,
  EMPTY_FEEDBACK,
  rankPartnerBooks,
  rankPartnerBooksPaged,
  recencyScore,
  type PartnerBook,
  type PreferenceProfile,
} from "@/lib/partner-ranking";

const NOW = Date.parse("2026-12-30T12:00:00Z");
const daysAgo = (days: number) =>
  new Date(NOW - days * 86_400_000).toISOString();

function book(partial: Partial<PartnerBook> & { slug: string }): PartnerBook {
  return {
    title: partial.slug,
    url: `https://my1story.top/book/${partial.slug}`,
    ages: ["3-5"],
    minutes: 3,
    categories: [],
    themes: [],
    collections: [],
    publishedAt: daysAgo(60),
    isNew: false,
    ...partial,
  };
}

const profile: PreferenceProfile = { ...DEFAULT_PROFILE };

describe("recency", () => {
  it("decays with age and has a floor", () => {
    expect(recencyScore(daysAgo(1), NOW)).toBeGreaterThan(0.95);
    expect(recencyScore(daysAgo(30), NOW)).toBeGreaterThan(0.5);
    expect(recencyScore(daysAgo(30), NOW)).toBeLessThan(0.7);
    expect(recencyScore(daysAgo(90), NOW)).toBeGreaterThan(0.15);
    expect(recencyScore(daysAgo(900), NOW)).toBe(0.15);
    expect(recencyScore(undefined, NOW)).toBe(0.15);
  });
});

describe("age gate", () => {
  it("hard-excludes books far outside the reader's age", () => {
    const teen = book({ slug: "teen", ages: ["11-17"] });
    expect(ageFit(teen, "0-2").hard).toBe(true);
    expect(ageFit(teen, "adult").hard).toBe(false);
    const rails = rankPartnerBooks(
      [teen, book({ slug: "toddler", ages: ["0-2"] })],
      { ...profile, age: "0-2" },
      EMPTY_FEEDBACK,
      NOW,
    );
    const mainSlugs = [...rails.newestForYou, ...rails.recommended].map(
      (r) => r.book.slug,
    );
    expect(mainSlugs).toContain("toddler");
    expect(mainSlugs).not.toContain("teen");
    // Still visible in the unfiltered chronological list.
    expect(rails.allNewest.map((r) => r.book.slug)).toContain("teen");
  });
});

describe("ranking", () => {
  it("newest-for-you leads with new books that fit", () => {
    const books = [
      book({ slug: "old-fit", publishedAt: daysAgo(200), categories: ["animals"] }),
      book({ slug: "new-fit", publishedAt: daysAgo(2), categories: ["animals"], isNew: true }),
      book({ slug: "mid-fit", publishedAt: daysAgo(40), categories: ["animals"] }),
    ];
    const rails = rankPartnerBooks(
      books,
      { ...profile, topics: ["animals"] },
      EMPTY_FEEDBACK,
      NOW,
    );
    expect(rails.newestForYou[0].book.slug).toBe("new-fit");
    expect(rails.newestForYou[0].reasons.some((r) => r.kind === "new")).toBe(true);
    expect(
      rails.newestForYou[0].reasons.some(
        (r) => r.kind === "topic" && r.topic === "animals",
      ),
    ).toBe(true);
  });

  it("preference match can outrank a newer off-topic book in recommended", () => {
    const books = Array.from({ length: 8 }, (_, i) =>
      book({ slug: `filler-${i}`, publishedAt: daysAgo(i + 1) }),
    );
    books.push(
      book({ slug: "old-animals", publishedAt: daysAgo(300), categories: ["animals"] }),
    );
    const rails = rankPartnerBooks(
      books,
      { ...profile, topics: ["animals"] },
      EMPTY_FEEDBACK,
      NOW,
      4,
    );
    const recommended = rails.recommended.map((r) => r.book.slug);
    expect(recommended).toContain("old-animals");
  });

  it("bedtime mode boosts bedtime books", () => {
    const books = [
      book({ slug: "funny", categories: ["humor"], publishedAt: daysAgo(5) }),
      book({ slug: "sleepy", categories: ["bedtime"], minutes: 2, publishedAt: daysAgo(5) }),
    ];
    const rails = rankPartnerBooks(
      books,
      { ...profile, bedtime: true },
      EMPTY_FEEDBACK,
      NOW,
    );
    expect(rails.newestForYou[0].book.slug).toBe("sleepy");
  });

  it("diversifies categories within a rail", () => {
    const books = Array.from({ length: 10 }, (_, i) =>
      book({
        slug: `animals-${i}`,
        categories: ["animals"],
        publishedAt: daysAgo(i + 1),
      }),
    );
    books.push(book({ slug: "nature-1", categories: ["nature"], publishedAt: daysAgo(30) }));
    const rails = rankPartnerBooks(books, profile, EMPTY_FEEDBACK, NOW, 6);
    const slugs = rails.newestForYou.map((r) => r.book.slug);
    expect(slugs).toContain("nature-1");
    expect(slugs.filter((s) => s.startsWith("animals-")).length).toBeLessThanOrEqual(5);
  });

  it("cold start uses defaults and still returns rails", () => {
    const books = Array.from({ length: 20 }, (_, i) =>
      book({ slug: `b-${i}`, publishedAt: daysAgo(i * 7) }),
    );
    const rails = rankPartnerBooks(books, DEFAULT_PROFILE, EMPTY_FEEDBACK, NOW);
    expect(rails.newestForYou.length).toBeGreaterThan(0);
    expect(rails.recommended.length).toBeGreaterThan(0);
    const overlap = rails.newestForYou.filter((r) =>
      rails.recommended.some((x) => x.book.slug === r.book.slug),
    );
    expect(overlap).toHaveLength(0);
  });
});

describe("feedback", () => {
  it("not-interested hides the book and weakens its topics", () => {
    const target = book({ slug: "nope", categories: ["humor"] });
    const feedback = applyFeedback(EMPTY_FEEDBACK, target, "notInterested");
    expect(feedback.topicWeights.humor).toBe(-1);
    const rails = rankPartnerBooks([target, book({ slug: "ok" })], profile, feedback, NOW);
    expect(rails.allNewest.map((r) => r.book.slug)).not.toContain("nope");
  });

  it("favorite strengthens topics and marks the reason", () => {
    const target = book({ slug: "love", categories: ["animals"] });
    const feedback = applyFeedback(EMPTY_FEEDBACK, target, "favorite");
    expect(feedback.topicWeights.animals).toBe(1);
    const rails = rankPartnerBooks([target], profile, feedback, NOW);
    expect(
      rails.newestForYou[0].reasons.some((r) => r.kind === "favorite"),
    ).toBe(true);
  });

  it("read books are dampened but not hidden", () => {
    const a = book({ slug: "read-one", publishedAt: daysAgo(2) });
    const b = book({ slug: "unread", publishedAt: daysAgo(2) });
    const feedback = applyFeedback(EMPTY_FEEDBACK, a, "read");
    const rails = rankPartnerBooks([a, b], profile, feedback, NOW);
    expect(rails.newestForYou[0].book.slug).toBe("unread");
    expect(rails.allNewest).toHaveLength(2);
  });
});

describe("expanded filters", () => {
  const books = [
    book({ slug: "a", categories: ["animals"], themes: ["kindness"], hasAudio: true, isNew: true, translationLanguages: ["ar"], viewCount: 5 }),
    book({ slug: "b", categories: ["humor"], themes: ["courage"], hasAudio: false, isNew: false, viewCount: 50 }),
    book({ slug: "c", categories: ["animals", "nature"], hasAudio: true, isNew: false, translationLanguages: ["en"], viewCount: 20 }),
  ];

  it("categories are a hard any-match filter", () => {
    const out = filterPartnerBooks(books, { ...profile, categories: ["animals"] }, EMPTY_FEEDBACK);
    expect(out.map((b) => b.slug)).toEqual(["a", "c"]);
  });

  it("onlyAudio / onlyNew / language / hideRead exclude outright", () => {
    expect(filterPartnerBooks(books, { ...profile, onlyAudio: true }, EMPTY_FEEDBACK).map((b) => b.slug)).toEqual(["a", "c"]);
    expect(filterPartnerBooks(books, { ...profile, onlyNew: true }, EMPTY_FEEDBACK).map((b) => b.slug)).toEqual(["a"]);
    expect(filterPartnerBooks(books, { ...profile, language: "ar" }, EMPTY_FEEDBACK).map((b) => b.slug)).toEqual(["a"]);
    const fb = applyFeedback(EMPTY_FEEDBACK, books[0], "read");
    expect(filterPartnerBooks(books, { ...profile, hideRead: true }, fb).map((b) => b.slug)).toEqual(["b", "c"]);
  });

  it("selected themes filter partner books like categories", () => {
    const rails = rankPartnerBooks(books, { ...profile, themes: ["kindness"] }, EMPTY_FEEDBACK, NOW);
    expect(rails.allNewest).toHaveLength(1);
    expect(rails.recommended.concat(rails.newestForYou).map((r) => r.book.slug)).toContain("a");
  });

  it("sort preference orders the newest rail", () => {
    const popular = rankPartnerBooks(books, { ...profile, sort: "popular" }, EMPTY_FEEDBACK, NOW);
    expect(popular.newestForYou[0].book.slug).toBe("b");
    const byTitle = rankPartnerBooks(
      [book({ slug: "z", title: "זברה" }), book({ slug: "a2", title: "אריה" })],
      { ...profile, sort: "title" },
      EMPTY_FEEDBACK,
      NOW,
    );
    expect(byTitle.newestForYou[0].book.title).toBe("אריה");
  });
});

describe("search", () => {
  it("matches title without nikud, author and tags; needs 2+ chars", () => {
    const books = [
      book({ slug: "x", title: "הַכּוֹכָב הַקָּטָן", author: "דב בר", tags: ["לילה"] }),
      book({ slug: "y", title: "השבלול", author: "אחר" }),
    ];
    expect(searchPartnerBooks(books, "הכוכב").map((b) => b.slug)).toEqual(["x"]);
    expect(searchPartnerBooks(books, "דב").map((b) => b.slug)).toEqual(["x"]);
    expect(searchPartnerBooks(books, "לילה").map((b) => b.slug)).toEqual(["x"]);
    expect(searchPartnerBooks(books, "ה")).toEqual([]);
  });
});

describe("paged rails (scroll pagination)", () => {
  const many = Array.from({ length: 40 }, (_, i) =>
    book({ slug: `b-${i}`, publishedAt: daysAgo(i + 1) }),
  );

  it("page 1 shows 6 per rail, no overlap, hasMore", () => {
    const rails = rankPartnerBooksPaged(many, profile, EMPTY_FEEDBACK, NOW, 1);
    expect(rails.newestForYou).toHaveLength(6);
    expect(rails.recommended).toHaveLength(6);
    expect(rails.hasMore).toBe(true);
    const slugs = [...rails.newestForYou, ...rails.recommended].map(
      (r) => r.book.slug,
    );
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("growing pages only appends — shown cards never move or repeat", () => {
    const p1 = rankPartnerBooksPaged(many, profile, EMPTY_FEEDBACK, NOW, 1);
    const p2 = rankPartnerBooksPaged(many, profile, EMPTY_FEEDBACK, NOW, 2);
    const p3 = rankPartnerBooksPaged(many, profile, EMPTY_FEEDBACK, NOW, 3);
    for (const key of ["newestForYou", "recommended"] as const) {
      expect(p2[key].slice(0, 6).map((r) => r.book.slug)).toEqual(
        p1[key].map((r) => r.book.slug),
      );
      expect(p3[key].slice(0, 12).map((r) => r.book.slug)).toEqual(
        p2[key].map((r) => r.book.slug),
      );
    }
    expect(p2.newestForYou).toHaveLength(12);
    const all = [...p3.newestForYou, ...p3.recommended].map((r) => r.book.slug);
    expect(new Set(all).size).toBe(all.length);
  });

  it("exhausts the catalog and reports no more pages", () => {
    const rails = rankPartnerBooksPaged(many, profile, EMPTY_FEEDBACK, NOW, 10);
    expect(rails.hasMore).toBe(false);
    expect(rails.newestForYou.length + rails.recommended.length).toBe(40);
  });
});
