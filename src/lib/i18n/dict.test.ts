import { describe, expect, it } from "vitest";
import { DICT, fill, term } from "@/lib/i18n/dict";
import { LANGS } from "@/lib/types";

function flatten(value: unknown, prefix = ""): [string, string][] {
  if (typeof value === "string") return [[prefix, value]];
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, nested]) =>
      flatten(nested, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [];
}

describe("UI dictionary", () => {
  it("has identical keys in every locale", () => {
    const reference = flatten(DICT.he)
      .map(([key]) => key)
      .sort();
    for (const lang of LANGS) {
      const keys = flatten(DICT[lang])
        .map(([key]) => key)
        .sort();
      expect(keys, lang).toEqual(reference);
    }
  });

  it("has no empty strings", () => {
    for (const lang of LANGS) {
      for (const [key, value] of flatten(DICT[lang])) {
        expect(value.trim(), `${lang}.${key}`).not.toBe("");
      }
    }
  });

  it("uses the same placeholders in every locale", () => {
    const placeholders = (template: string) =>
      [...template.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const [key, value] of flatten(DICT.he)) {
      for (const lang of LANGS) {
        const other = flatten(DICT[lang]).find(([k]) => k === key)?.[1] ?? "";
        expect(placeholders(other), `${lang}.${key}`).toEqual(
          placeholders(value),
        );
      }
    }
  });

  it("fills placeholders and translates known terms", () => {
    expect(fill(DICT.en.pageOf, { page: 2, total: 8 })).toBe("Page 2 of 8");
    expect(term(DICT.fr, "חיות")).toBe("Animaux");
    expect(term(DICT.fr, "unknown-term")).toBe("unknown-term");
  });
});
