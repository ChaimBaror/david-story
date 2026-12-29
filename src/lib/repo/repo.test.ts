import { describe, expect, it } from "vitest";
import { getRepo } from "@/lib/repo";

describe("story repository", () => {
  const repo = getRepo();

  it("lists all stories without a filter", () => {
    expect(repo.list().length).toBeGreaterThanOrEqual(3);
  });

  it("filters by level", () => {
    const a1 = repo.list({ level: "A1" });
    expect(a1.length).toBeGreaterThan(0);
    expect(a1.every((s) => s.level === "A1")).toBe(true);
  });

  it("filters by audience, including stories for both", () => {
    const adults = repo.list({ audience: "adults" });
    expect(adults.length).toBeGreaterThan(0);
    expect(
      adults.every((s) => s.audience === "adults" || s.audience === "both"),
    ).toBe(true);
    expect(adults.some((s) => s.level === "B1")).toBe(true);
  });

  it("filters by age group and reading time", () => {
    const short = repo.list({ maxMinutes: 5 });
    expect(short.every((s) => s.minutes <= 5)).toBe(true);
    const toddlers = repo.list({ ageGroup: "0-2" });
    expect(toddlers.length).toBeGreaterThan(0);
    expect(toddlers.every((s) => s.ageGroup === "0-2")).toBe(true);
  });

  it("filters by topic and value", () => {
    const topic = repo.topics()[0];
    expect(repo.list({ topic }).every((s) => s.topics.includes(topic))).toBe(
      true,
    );
    const value = repo.values()[0];
    expect(repo.list({ value }).every((s) => s.values.includes(value))).toBe(
      true,
    );
  });

  it("finds a story by slug and returns the featured story", () => {
    const first = repo.list()[0];
    expect(repo.getBySlug(first.slug)?.id).toBe(first.id);
    expect(repo.getBySlug("no-such-story")).toBeUndefined();
    expect(repo.featured()?.featured).toBe(true);
  });
});
