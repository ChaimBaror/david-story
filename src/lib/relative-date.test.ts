import { describe, expect, it } from "vitest";
import { formatRelativeDate } from "./relative-date";

// Local noon, so calendar-day math is timezone-stable in tests.
const NOW = new Date(2026, 11, 30, 12, 0, 0).getTime();
const daysAgo = (n: number) =>
  new Date(NOW - n * 86_400_000).toISOString();

describe("formatRelativeDate", () => {
  it("Hebrew: today / yesterday / dual / days / week / weeks / month", () => {
    expect(formatRelativeDate(daysAgo(0), "he", NOW)).toBe("היום");
    expect(formatRelativeDate(daysAgo(1), "he", NOW)).toBe("אתמול");
    expect(formatRelativeDate(daysAgo(2), "he", NOW)).toBe("לפני יומיים");
    expect(formatRelativeDate(daysAgo(3), "he", NOW)).toBe("לפני 3 ימים");
    expect(formatRelativeDate(daysAgo(6), "he", NOW)).toBe("לפני 6 ימים");
    expect(formatRelativeDate(daysAgo(7), "he", NOW)).toBe("לפני שבוע");
    expect(formatRelativeDate(daysAgo(13), "he", NOW)).toBe("לפני שבוע");
    expect(formatRelativeDate(daysAgo(14), "he", NOW)).toBe("לפני שבועיים");
    expect(formatRelativeDate(daysAgo(21), "he", NOW)).toBe("לפני 3 שבועות");
    expect(formatRelativeDate(daysAgo(30), "he", NOW)).toBe("לפני חודש");
    expect(formatRelativeDate(daysAgo(61), "he", NOW)).toBe("לפני חודשיים");
    expect(formatRelativeDate(daysAgo(400), "he", NOW)).toBe("לפני שנה");
  });

  it("English / Spanish / French", () => {
    expect(formatRelativeDate(daysAgo(0), "en", NOW)).toBe("today");
    expect(formatRelativeDate(daysAgo(1), "en", NOW)).toBe("yesterday");
    expect(formatRelativeDate(daysAgo(2), "en", NOW)).toBe("2 days ago");
    expect(formatRelativeDate(daysAgo(7), "en", NOW)).toBe("1 week ago");
    expect(formatRelativeDate(daysAgo(14), "en", NOW)).toBe("2 weeks ago");
    expect(formatRelativeDate(daysAgo(30), "es", NOW)).toBe("hace 1 mes");
    expect(formatRelativeDate(daysAgo(0), "es", NOW)).toBe("hoy");
    expect(formatRelativeDate(daysAgo(1), "fr", NOW)).toBe("hier");
    expect(formatRelativeDate(daysAgo(7), "fr", NOW)).toBe("il y a 1 semaine");
  });

  it("calendar days, not 24h: late yesterday evening is still yesterday", () => {
    const lateYesterday = new Date(2026, 11, 29, 23, 30).toISOString();
    expect(formatRelativeDate(lateYesterday, "he", NOW)).toBe("אתמול");
    const earlyToday = new Date(2026, 11, 30, 0, 30).toISOString();
    expect(formatRelativeDate(earlyToday, "he", NOW)).toBe("היום");
  });

  it("future dates read as today; missing/invalid give undefined", () => {
    expect(formatRelativeDate(daysAgo(-3), "he", NOW)).toBe("היום");
    expect(formatRelativeDate(undefined, "he", NOW)).toBeUndefined();
    expect(formatRelativeDate("not-a-date", "he", NOW)).toBeUndefined();
  });
});

import { publishDateInfo } from "./relative-date";

describe("publishDateInfo", () => {
  it("isNew within a week, exact date localized", () => {
    const info = publishDateInfo(daysAgo(3), "he", NOW);
    expect(info?.label).toBe("לפני 3 ימים");
    expect(info?.isNew).toBe(true);
    expect(info?.days).toBe(3);
    expect(info?.exact).toContain("2026");
    expect(publishDateInfo(daysAgo(7), "en", NOW)?.isNew).toBe(true);
    expect(publishDateInfo(daysAgo(8), "en", NOW)?.isNew).toBe(false);
    expect(publishDateInfo(undefined, "en", NOW)).toBeUndefined();
  });
});
