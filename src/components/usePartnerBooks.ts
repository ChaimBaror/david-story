"use client";

import { useEffect, useState } from "react";
import { FALLBACK_PARTNER_BOOKS } from "@/lib/partner-catalog";
import type { PartnerBook } from "@/lib/partner-ranking";

/**
 * Partner catalog (metadata only), fetched once per page load and
 * shared by the rails, the small search box and the settings filter
 * options. Starts from the static fallback so UI never breaks.
 */

let cache: PartnerBook[] | null = null;
let inflight: Promise<PartnerBook[]> | null = null;

function load(): Promise<PartnerBook[]> {
  if (cache) return Promise.resolve(cache);
  inflight ??= fetch("/api/partner-books")
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error("api"))))
    .then((data: { books?: PartnerBook[] }) => {
      if (data.books && data.books.length > 0) cache = data.books;
      return cache ?? FALLBACK_PARTNER_BOOKS;
    })
    .catch(() => FALLBACK_PARTNER_BOOKS);
  return inflight;
}

export function usePartnerBooks(enabled = true): PartnerBook[] {
  const [books, setBooks] = useState<PartnerBook[]>(
    cache ?? FALLBACK_PARTNER_BOOKS,
  );
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    load().then((loaded) => {
      if (!cancelled) setBooks(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [enabled]);
  return books;
}

/** Distinct category/theme slugs present in the catalog, most common first. */
export function facetOptions(
  books: PartnerBook[],
  key: "categories" | "themes",
): string[] {
  const counts = new Map<string, number>();
  for (const book of books) {
    for (const slug of book[key]) counts.set(slug, (counts.get(slug) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([slug]) => slug);
}
