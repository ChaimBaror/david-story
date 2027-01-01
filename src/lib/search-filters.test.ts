import { describe, expect, it } from "vitest";
import {
  DEFAULT_PROFILE,
  EMPTY_FEEDBACK,
  type PartnerBook,
} from "./partner-ranking";
import {
  countActiveFilters,
  filterPartnerForSearch,
  partnerAgeFor,
} from "./search-filters";

const book = (partial: Partial<PartnerBook>): PartnerBook => ({
  slug: "x",
  title: "x",
  url: "https://example.com",
  ages: ["3-5"],
  categories: [],
  themes: [],
  collections: [],
  isNew: false,
  ...partial,
});

describe("countActiveFilters", () => {
  it("defaults count as no active filters", () => {
    expect(countActiveFilters({}, DEFAULT_PROFILE)).toBe(0);
  });

  it("counts home fields and partner selections", () => {
    expect(
      countActiveFilters(
        { level: "A1", ageGroup: "3-5", maxMinutes: 5, topic: "animals" },
        {
          ...DEFAULT_PROFILE,
          categories: ["animals", "jewish"],
          themes: ["kindness"],
          onlyAudio: true,
          language: "ar",
          sort: "popular",
        },
      ),
    ).toBe(4 + 2 + 1 + 1 + 1 + 1);
  });
});

describe("partnerAgeFor", () => {
  it("maps home age groups to partner ages", () => {
    expect(partnerAgeFor(undefined)).toBeUndefined();
    expect(partnerAgeFor("3-5")).toBe("3-5");
    expect(partnerAgeFor("11-17")).toBe("6-10");
    expect(partnerAgeFor("18+")).toBe("adult");
  });
});

describe("filterPartnerForSearch", () => {
  const books = [
    book({ slug: "toddler", ages: ["0-2"], minutes: 2, categories: ["animals"] }),
    book({ slug: "kids", ages: ["6-8"], minutes: 12, categories: ["jewish"], hasAudio: true }),
    book({ slug: "any", ages: [], minutes: undefined }),
  ];

  it("without explicit filters keeps everything", () => {
    const result = filterPartnerForSearch(books, {}, DEFAULT_PROFILE, EMPTY_FEEDBACK);
    expect(result.map((b) => b.slug)).toEqual(["toddler", "kids", "any"]);
  });

  it("explicit age and minutes exclude far-out books, unknown minutes pass", () => {
    const result = filterPartnerForSearch(
      books,
      { ageGroup: "0-2", maxMinutes: 5 },
      DEFAULT_PROFILE,
      EMPTY_FEEDBACK,
    );
    expect(result.map((b) => b.slug)).toEqual(["toddler", "any"]);
  });

  it("hard profile filters apply (categories, only audio)", () => {
    const result = filterPartnerForSearch(
      books,
      {},
      { ...DEFAULT_PROFILE, categories: ["jewish"], onlyAudio: true },
      EMPTY_FEEDBACK,
    );
    expect(result.map((b) => b.slug)).toEqual(["kids"]);
  });
});

describe("explicit partner filters (my1story)", () => {
  const books = [
    book({ slug: "toddler", ages: ["0-2"], minutes: 2, categories: ["animals"], themes: ["kindness"], hasAudio: true }),
    book({ slug: "kids", ages: ["6-8"], minutes: 12, categories: ["judaism"], themes: ["family"] }),
    book({ slug: "any", ages: [], minutes: undefined }),
  ];

  it("age 6-10 overlaps 6-8 but not 0-2; 18+ matches none known", () => {
    expect(
      filterPartnerForSearch(books, { ageGroup: "6-10" }, DEFAULT_PROFILE, EMPTY_FEEDBACK)
        .map((b) => b.slug),
    ).toEqual(["kids", "any"]);
    expect(
      filterPartnerForSearch(books, { ageGroup: "18+" }, DEFAULT_PROFILE, EMPTY_FEEDBACK)
        .map((b) => b.slug),
    ).toEqual(["any"]);
  });

  it("explicit minutes and themes are hard filters", () => {
    expect(
      filterPartnerForSearch(books, { maxMinutes: 5 }, DEFAULT_PROFILE, EMPTY_FEEDBACK)
        .map((b) => b.slug),
    ).toEqual(["toddler", "any"]);
    expect(
      filterPartnerForSearch(
        books,
        {},
        { ...DEFAULT_PROFILE, themes: ["kindness"] },
        EMPTY_FEEDBACK,
      ).map((b) => b.slug),
    ).toEqual(["toddler"]);
  });
});
