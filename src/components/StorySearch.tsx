"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useModeration } from "@/components/useModeration";
import { usePartnerBooks } from "@/components/usePartnerBooks";
import { trackActivity } from "@/components/useLearnedPrefs";
import { STORIES } from "@/lib/data/stories";
import { useUiLang } from "@/lib/i18n/UiLang";
import { isVisible, ownKey, partnerKey } from "@/lib/moderation";
import { normalizeSearch, searchPartnerBooks } from "@/lib/partner-ranking";

/**
 * Small search at the top of the home page: our stories (any language
 * title) + partner stories (title/author/tags, nikud-insensitive).
 * All filtering lives in the settings sheet; this is search only.
 */
export function StorySearch() {
  const { t, uiLang } = useUiLang();
  const allBooks = usePartnerBooks();
  const moderation = useModeration();
  const books = useMemo(
    () => allBooks.filter((book) => isVisible(moderation, partnerKey(book.slug))),
    [allBooks, moderation],
  );
  const [query, setQuery] = useState("");

  const partnerResults = useMemo(
    () => searchPartnerBooks(books, query, 6),
    [books, query],
  );
  const ownResults = useMemo(() => {
    const q = normalizeSearch(query);
    if (q.length < 2) return [];
    return STORIES.filter(
      (story) =>
        isVisible(moderation, ownKey(story.slug)) &&
        Object.values(story.titles).some((title) =>
          normalizeSearch(title).includes(q),
        ),
    ).slice(0, 4);
  }, [query, moderation]);
  const searching = normalizeSearch(query).length >= 2;

  return (
    <div className="relative mx-auto w-full max-w-md">
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t.searchPlaceholder}
        aria-label={t.searchPlaceholder}
        className="w-full rounded-full border border-amber-200 bg-white px-5 py-2.5 text-base text-stone-800 shadow-sm outline-none placeholder:text-stone-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
      />
      {searching && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-amber-100">
          {partnerResults.length === 0 && ownResults.length === 0 ? (
            <p className="px-4 py-3 text-sm text-stone-500">{t.searchNoResults}</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto py-1">
              {ownResults.map((story) => (
                <li key={story.slug}>
                  <Link
                    href={`/story/${story.slug}`}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-stone-800 transition hover:bg-amber-50"
                  >
                    <span aria-hidden="true">📚</span>
                    <span className="min-w-0 truncate">{story.titles[uiLang]}</span>
                  </Link>
                </li>
              ))}
              {partnerResults.map((book) => (
                <li key={book.slug}>
                  <Link
                    href={`/partner/${book.slug}`}
                    onClick={() =>
                      trackActivity({
                        kind: "open",
                        source: "partner",
                        slug: book.slug,
                        topics: [...book.categories, ...book.themes],
                        ageGroup: book.ages[0],
                        minutes: book.minutes,
                      })
                    }
                    className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-stone-800 transition hover:bg-amber-50"
                  >
                    <span aria-hidden="true">🤝</span>
                    <span dir="rtl" lang="he-IL" className="min-w-0 truncate">
                      {book.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
