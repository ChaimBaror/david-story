"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { FilterControls } from "@/components/FilterControls";
import { useHomePrefs } from "@/components/useHomePrefs";
import { useModeration } from "@/components/useModeration";
import { usePartnerBooks } from "@/components/usePartnerBooks";
import {
  usePartnerFeedback,
  usePartnerProfile,
} from "@/components/usePartnerPrefs";
import { trackActivity } from "@/components/useLearnedPrefs";
import { STORIES } from "@/lib/data/stories";
import { fill, term } from "@/lib/i18n/dict";
import { useUiLang } from "@/lib/i18n/UiLang";
import { isVisible, ownKey, partnerKey } from "@/lib/moderation";
import { normalizeSearch, searchPartnerBooks } from "@/lib/partner-ranking";
import { matchesStoryFilter } from "@/lib/repo";
import {
  countActiveFilters,
  filterPartnerForSearch,
} from "@/lib/search-filters";

/**
 * Small search at the top of the home page: our stories (any language
 * title) + partner stories (title/author/tags, nikud-insensitive).
 * A "סינון" (filters) button beside the search opens the same filter
 * controls as the settings sheet — one shared state, so search results,
 * the library and the partner rails always agree.
 */
export function StorySearch() {
  const { t, uiLang } = useUiLang();
  const allBooks = usePartnerBooks();
  const moderation = useModeration();
  const [homePrefs, setHomePrefs] = useHomePrefs();
  const [partnerProfile, setPartnerProfile] = usePartnerProfile();
  const [feedback] = usePartnerFeedback();
  const [query, setQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  const activeCount = countActiveFilters(homePrefs, partnerProfile);

  const books = useMemo(() => {
    const visible = allBooks.filter((book) =>
      isVisible(moderation, partnerKey(book.slug)),
    );
    return filterPartnerForSearch(visible, homePrefs, partnerProfile, feedback);
  }, [allBooks, moderation, homePrefs, partnerProfile, feedback]);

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
        matchesStoryFilter(story, homePrefs) &&
        Object.values(story.titles).some((title) =>
          normalizeSearch(title).includes(q),
        ),
    ).slice(0, 4);
  }, [query, moderation, homePrefs]);
  const searching = normalizeSearch(query).length >= 2;

  useEffect(() => {
    if (!filtersOpen) return;
    closeRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setFiltersOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [filtersOpen]);

  function clearAllFilters() {
    setHomePrefs({ native: homePrefs.native, target: homePrefs.target });
    setPartnerProfile({
      ...partnerProfile,
      age: undefined,
      categories: [],
      themes: [],
      maxMinutes: undefined,
      bedtime: false,
      onlyAudio: false,
      onlyNew: false,
      hideRead: false,
      language: "any",
      sort: "new",
    });
  }

  // Quick chips for the active filters, each removable in one tap.
  const chips: { key: string; label: string; clear: () => void }[] = [];
  if (homePrefs.ageGroup) {
    chips.push({
      key: "age",
      label: t.ageGroups[homePrefs.ageGroup],
      clear: () => {
        setHomePrefs({ ...homePrefs, ageGroup: undefined });
        setPartnerProfile({ ...partnerProfile, age: undefined });
      },
    });
  }
  if (homePrefs.maxMinutes) {
    chips.push({
      key: "minutes",
      label: fill(t.upToMinutes, { minutes: homePrefs.maxMinutes }),
      clear: () => {
        setHomePrefs({ ...homePrefs, maxMinutes: undefined });
        setPartnerProfile({ ...partnerProfile, maxMinutes: undefined });
      },
    });
  }
  if (homePrefs.level) {
    chips.push({
      key: "level",
      label: fill(t.levelBadge, { level: homePrefs.level }),
      clear: () => setHomePrefs({ ...homePrefs, level: undefined }),
    });
  }
  if (homePrefs.audience) {
    chips.push({
      key: "audience",
      label: t.audienceLabels[homePrefs.audience],
      clear: () => setHomePrefs({ ...homePrefs, audience: undefined }),
    });
  }
  if (homePrefs.topic) {
    chips.push({
      key: "topic",
      label: term(t, homePrefs.topic),
      clear: () => setHomePrefs({ ...homePrefs, topic: undefined }),
    });
  }
  if (homePrefs.value) {
    chips.push({
      key: "value",
      label: term(t, homePrefs.value),
      clear: () => setHomePrefs({ ...homePrefs, value: undefined }),
    });
  }
  for (const cat of partnerProfile.categories) {
    chips.push({
      key: `cat-${cat}`,
      label: t.partnerCats[cat] ?? cat,
      clear: () =>
        setPartnerProfile({
          ...partnerProfile,
          categories: partnerProfile.categories.filter((x) => x !== cat),
        }),
    });
  }
  for (const theme of partnerProfile.themes) {
    chips.push({
      key: `theme-${theme}`,
      label: t.partnerCats[theme] ?? theme,
      clear: () =>
        setPartnerProfile({
          ...partnerProfile,
          themes: partnerProfile.themes.filter((x) => x !== theme),
        }),
    });
  }
  const toggles = [
    ["bedtime", t.partnerBedtime],
    ["onlyAudio", t.partnerOnlyAudio],
    ["onlyNew", t.partnerOnlyNew],
    ["hideRead", t.partnerHideRead],
  ] as const;
  for (const [key, label] of toggles) {
    if (partnerProfile[key]) {
      chips.push({
        key,
        label,
        clear: () => setPartnerProfile({ ...partnerProfile, [key]: false }),
      });
    }
  }
  if (partnerProfile.language !== "any") {
    chips.push({
      key: "language",
      label:
        partnerProfile.language === "ar" ? t.partnerLangAr : t.partnerLangEn,
      clear: () => setPartnerProfile({ ...partnerProfile, language: "any" }),
    });
  }
  if (partnerProfile.sort !== "new") {
    chips.push({
      key: "sort",
      label:
        partnerProfile.sort === "popular"
          ? t.partnerSortPopular
          : t.partnerSortTitle,
      clear: () => setPartnerProfile({ ...partnerProfile, sort: "new" }),
    });
  }

  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="flex items-stretch gap-2">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t.searchPlaceholder}
          aria-label={t.searchPlaceholder}
          className="min-w-0 flex-1 rounded-full border border-amber-200 bg-white px-5 py-2.5 text-base text-stone-800 shadow-sm outline-none placeholder:text-stone-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
        />
        <button
          type="button"
          onClick={() => setFiltersOpen(true)}
          aria-haspopup="dialog"
          aria-label={
            activeCount > 0
              ? fill(t.filtersActive, { count: activeCount })
              : t.filters
          }
          className={`relative flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2.5 text-base font-semibold shadow-sm ring-1 transition ${
            activeCount > 0
              ? "bg-amber-500 text-white ring-amber-500 hover:bg-amber-600"
              : "bg-white text-amber-900 ring-amber-200 hover:bg-amber-100"
          }`}
        >
          <span aria-hidden="true">🎛️</span>
          {t.filters}
          {activeCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-xs font-bold text-amber-700">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {chips.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.clear}
              aria-label={`${t.clearFilters}: ${chip.label}`}
              className="flex max-w-full items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-sm font-medium text-amber-900 ring-1 ring-amber-200 transition hover:bg-amber-200"
            >
              <span className="truncate">{chip.label}</span>
              <span aria-hidden="true">✕</span>
            </button>
          ))}
          <button
            type="button"
            onClick={clearAllFilters}
            className="rounded-full px-2.5 py-1 text-sm font-semibold text-amber-700 underline-offset-2 transition hover:underline"
          >
            {t.clearFilters}
          </button>
        </div>
      )}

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

      {filtersOpen && (
        <div
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label={t.filters}
        >
          <button
            type="button"
            aria-label={t.close}
            onClick={() => setFiltersOpen(false)}
            className="absolute inset-0 h-full w-full cursor-default bg-stone-900/40"
          />
          {/* Bottom sheet on mobile, centered panel on larger screens. */}
          <div className="absolute inset-x-0 bottom-0 no-scrollbar max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl sm:inset-x-auto sm:top-1/2 sm:right-1/2 sm:bottom-auto sm:w-[min(34rem,92vw)] sm:translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:p-7">
            <div className="safe-bottom">
              <div className="mb-2 flex items-center justify-between gap-3">
                <h2 className="text-xl font-extrabold text-stone-800">
                  🎛️ {t.filters}
                  {activeCount > 0 && (
                    <span className="ms-2 rounded-full bg-amber-500 px-2 py-0.5 align-middle text-sm font-bold text-white">
                      {activeCount}
                    </span>
                  )}
                </h2>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  aria-label={t.close}
                  className="rounded-full bg-amber-100 px-3 py-1.5 font-semibold text-amber-900 transition hover:bg-amber-200"
                >
                  ✕
                </button>
              </div>

              <FilterControls active={filtersOpen} />

              <div className="mt-6 flex gap-2 border-t border-amber-100 pt-4">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="rounded-full bg-white px-4 py-2.5 font-semibold text-amber-900 ring-1 ring-amber-200 transition hover:bg-amber-100"
                >
                  {t.clearFilters}
                </button>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  className="flex-1 rounded-full bg-amber-500 px-4 py-2.5 font-bold text-white transition hover:bg-amber-600"
                >
                  {t.close}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
