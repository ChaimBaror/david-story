"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { FilterControls } from "@/components/FilterControls";
import { useHomePrefs } from "@/components/useHomePrefs";
import { useModeration } from "@/components/useModeration";
import { facetOptions, usePartnerBooks } from "@/components/usePartnerBooks";
import {
  usePartnerFeedback,
  usePartnerProfile,
} from "@/components/usePartnerPrefs";
import { trackActivity } from "@/components/useLearnedPrefs";
import { STORIES } from "@/lib/data/stories";
import { partnerDisplayTitle } from "@/lib/partner-title";
import {
  isVisibleInDisplayLanguages,
  partnerAvailableLanguages,
  partnerCategoryLabel,
} from "@/lib/display-languages";
import { fill } from "@/lib/i18n/dict";
import { useUiLang } from "@/lib/i18n/UiLang";
import { isVisible, ownKey, partnerKey } from "@/lib/moderation";
import { normalizeSearch, searchPartnerBooks } from "@/lib/partner-ranking";
import { matchesStoryFilter } from "@/lib/content/filter";
import {
  countActiveFilters,
  filterPartnerForSearch,
  partnerAgeFor,
} from "@/lib/search-filters";
import { AGE_GROUPS, type AgeGroup } from "@/lib/types";
import { langQuery } from "@/lib/lang-params";

/**
 * Search at the top of the home page, Google/YouTube style: a search
 * bar with a "סינון" (filters) button for the full filter sheet, and
 * directly under it a horizontally scrollable chip row — הכול,
 * categories, ages, key toggles, sort. Chips and sheet edit the same
 * persisted prefs (useHomePrefs + usePartnerProfile), one source of
 * truth, so search results, the library and the partner rails agree.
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
  const categoryOptions = useMemo(
    () => facetOptions(allBooks, "categories"),
    [allBooks],
  );

  const books = useMemo(() => {
    const visible = allBooks.filter(
      (book) =>
        isVisible(moderation, partnerKey(book.slug)) &&
        isVisibleInDisplayLanguages(
          partnerAvailableLanguages(book),
          uiLang,
          homePrefs.target,
        ),
    );
    return filterPartnerForSearch(visible, homePrefs, partnerProfile, feedback);
  }, [allBooks, moderation, homePrefs, partnerProfile, feedback, uiLang]);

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
        isVisibleInDisplayLanguages(
          story.availableLanguages ?? Object.keys(story.titles),
          uiLang,
          homePrefs.target,
        ) &&
        matchesStoryFilter(story, homePrefs) &&
        Object.values(story.titles).some((title) =>
          normalizeSearch(title).includes(q),
        ),
    ).slice(0, 4);
  }, [query, moderation, homePrefs, uiLang]);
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

  // --- YouTube-style chip row -------------------------------------------
  // "הכול" is active when none of the chip-row filters is on; tapping
  // it clears just those (sheet-only filters stay, badge still counts).
  const chipFiltersOn =
    partnerProfile.categories.length > 0 ||
    homePrefs.ageGroup !== undefined ||
    partnerProfile.bedtime ||
    partnerProfile.onlyAudio ||
    partnerProfile.onlyNew;

  function clearChipFilters() {
    setHomePrefs({ ...homePrefs, ageGroup: undefined });
    setPartnerProfile({
      ...partnerProfile,
      age: undefined,
      categories: [],
      bedtime: false,
      onlyAudio: false,
      onlyNew: false,
    });
  }

  /** Single-select category, like YouTube topics. */
  function selectCategory(cat: string) {
    const sole =
      partnerProfile.categories.length === 1 &&
      partnerProfile.categories[0] === cat;
    setPartnerProfile({
      ...partnerProfile,
      categories: sole ? [] : [cat],
    });
  }

  function selectAge(group: AgeGroup) {
    const next = homePrefs.ageGroup === group ? undefined : group;
    setHomePrefs({ ...homePrefs, ageGroup: next });
    setPartnerProfile({ ...partnerProfile, age: partnerAgeFor(next) });
  }

  const sortLabel =
    partnerProfile.sort === "popular"
      ? t.partnerSortPopular
      : partnerProfile.sort === "title"
        ? t.partnerSortTitle
        : t.partnerSortNew;
  function cycleSort() {
    const next =
      partnerProfile.sort === "new"
        ? "popular"
        : partnerProfile.sort === "popular"
          ? "title"
          : "new";
    setPartnerProfile({ ...partnerProfile, sort: next });
  }

  const chipClass = (active: boolean) =>
    `shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition ${
      active
        ? "bg-stone-900 text-white"
        : "bg-amber-100 text-stone-800 hover:bg-amber-200"
    }`;
  const divider = (
    <span aria-hidden="true" className="my-1 w-px shrink-0 bg-stone-300" />
  );

  return (
    <div className="w-full">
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

        {searching && (
          <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-amber-100">
            {partnerResults.length === 0 && ownResults.length === 0 ? (
              <p className="px-4 py-3 text-sm text-stone-500">{t.searchNoResults}</p>
            ) : (
              <ul className="max-h-80 overflow-y-auto py-1">
                {ownResults.map((story) => (
                  <li key={story.slug}>
                    <Link
                      href={`/story/${story.slug}?${langQuery(homePrefs.native, homePrefs.target)}`}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-stone-800 transition hover:bg-amber-50"
                    >
                      <span aria-hidden="true">📚</span>
                      <span className="min-w-0 truncate">
                        {story.titles[uiLang]}
                        {homePrefs.target !== uiLang && story.titles[homePrefs.target] && (
                          <span className="text-stone-500"> · {story.titles[homePrefs.target]}</span>
                        )}
                      </span>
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
                      <span className="min-w-0 truncate">
                        {(() => {
                          const display = partnerDisplayTitle(book, uiLang, homePrefs.target);
                          return (
                            <>
                              {display.primary}
                              {display.secondary && (
                                <span className="text-stone-500"> · {display.secondary}</span>
                              )}
                            </>
                          );
                        })()}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Chip row, YouTube style: one line, scrolls sideways, no
          visible scrollbar, soft fade at both edges. */}
      <div
        role="group"
        aria-label={t.filters}
        className="no-scrollbar mt-3 flex gap-2 overflow-x-auto scroll-smooth px-4 py-0.5 [mask-image:linear-gradient(to_right,transparent,black_20px,black_calc(100%-20px),transparent)]"
      >
        <button
          type="button"
          aria-pressed={!chipFiltersOn}
          onClick={clearChipFilters}
          className={chipClass(!chipFiltersOn)}
        >
          {t.chipAll}
        </button>
        {categoryOptions.map((cat) => {
          const active = partnerProfile.categories.includes(cat);
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={active}
              onClick={() => selectCategory(cat)}
              className={chipClass(active)}
            >
              {partnerCategoryLabel(cat, uiLang, homePrefs.target)}
            </button>
          );
        })}
        {divider}
        {AGE_GROUPS.map((group) => {
          const active = homePrefs.ageGroup === group;
          return (
            <button
              key={group}
              type="button"
              aria-pressed={active}
              onClick={() => selectAge(group)}
              className={chipClass(active)}
            >
              {group === "18+"
                ? t.audienceLabels.adults
                : `${t.age} ${group.replace("-", "–")}`}
            </button>
          );
        })}
        {divider}
        {(
          [
            ["onlyAudio", t.partnerOnlyAudio],
            ["onlyNew", t.partnerOnlyNew],
            ["bedtime", t.partnerBedtime],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={partnerProfile[key]}
            onClick={() =>
              setPartnerProfile({ ...partnerProfile, [key]: !partnerProfile[key] })
            }
            className={chipClass(partnerProfile[key])}
          >
            {label}
          </button>
        ))}
        {divider}
        <button
          type="button"
          aria-pressed={partnerProfile.sort !== "new"}
          aria-label={`${t.partnerSortQ}: ${sortLabel}`}
          onClick={cycleSort}
          className={chipClass(partnerProfile.sort !== "new")}
        >
          ↕ {sortLabel}
        </button>
      </div>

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
