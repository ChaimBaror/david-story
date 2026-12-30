/**
 * Shared story-filter state logic for the search bar and the settings
 * sheet. Both surfaces read/write the same persisted prefs
 * (useHomePrefs + usePartnerProfile); this module only counts and
 * applies them, so there is a single source of truth.
 */

import {
  ageFit,
  filterPartnerBooks,
  type AgePref,
  type Feedback,
  type PartnerBook,
  type PreferenceProfile,
} from "./partner-ranking";
import type { AgeGroup, Audience, Level } from "./types";

/** The filter fields of HomePrefs (native/target are languages, not filters). */
export interface HomeFilterFields {
  level?: Level;
  audience?: Audience;
  ageGroup?: AgeGroup;
  maxMinutes?: number;
  topic?: string;
  value?: string;
}

/**
 * How many filters the user has actively set. Partner-profile defaults
 * (age 3-5, up to 5 minutes, sort by newest) are cold-start ranking
 * defaults, not user filters, so they don't count; age/time count via
 * the synced home fields, which are only set explicitly.
 */
export function countActiveFilters(
  home: HomeFilterFields,
  partner: PreferenceProfile,
): number {
  let count = 0;
  if (home.level) count += 1;
  if (home.audience) count += 1;
  if (home.ageGroup) count += 1;
  if (home.maxMinutes) count += 1;
  if (home.topic) count += 1;
  if (home.value) count += 1;
  count += partner.categories.length;
  count += partner.themes.length;
  if (partner.bedtime) count += 1;
  if (partner.onlyAudio) count += 1;
  if (partner.onlyNew) count += 1;
  if (partner.hideRead) count += 1;
  if (partner.language !== "any") count += 1;
  if (partner.sort !== "new") count += 1;
  return count;
}

/** Partner age equivalent of an explicitly chosen home age group. */
export function partnerAgeFor(ageGroup: AgeGroup | undefined): AgePref | undefined {
  if (!ageGroup) return undefined;
  if (ageGroup === "18+") return "adult";
  if (ageGroup === "11-17") return "6-10";
  return ageGroup;
}

/**
 * Partner books passing the active filters, for search results: the
 * hard profile filters (categories, audio/new/language, feedback) plus
 * age and reading time when the user explicitly set them.
 */
export function filterPartnerForSearch(
  books: PartnerBook[],
  home: HomeFilterFields,
  partner: PreferenceProfile,
  feedback: Feedback,
): PartnerBook[] {
  const age = partnerAgeFor(home.ageGroup);
  return filterPartnerBooks(books, partner, feedback).filter((book) => {
    if (age && ageFit(book, age).hard) return false;
    if (
      home.maxMinutes &&
      book.minutes !== undefined &&
      book.minutes > home.maxMinutes
    ) {
      return false;
    }
    return true;
  });
}
