/**
 * Partner display mechanism: newest partner stories, ranked by the
 * reader's preferences. Pure logic (no fetch, no storage) so it is
 * unit-testable; see docs/display-mechanism.md for the design.
 *
 * Metadata only — books live on the partner site (my1story.top) and are
 * read there. Nothing here copies story content.
 */

import {
  learnedBoost,
  type LearnedPrefs,
} from "./preference-learning";

export interface PartnerBook {
  slug: string;
  title: string;
  url: string;
  author?: string;
  illustrator?: string;
  /** Age ranges as marked at the source, e.g. ["6-8", "3-5"]. */
  ages: string[];
  minutes?: number;
  categories: string[];
  themes: string[];
  collections: string[];
  publishedAt?: string;
  isNew: boolean;
  /** Cover illustration hotlinked live from the partner (never copied). */
  coverUrl?: string;
  viewCount?: number;
  hasAudio?: boolean;
  /** Book language at the source, e.g. "he". */
  language?: string;
  /** Languages with a translation version at the source, e.g. ["ar"]. */
  translationLanguages?: string[];
  /** Translated titles from the source by language, e.g. { en: "..." }. */
  titleTranslations?: Record<string, string>;
  /** Original (usually English) title of imported books, from credits. */
  originalTitle?: string;
  /** Hebrew tags from the source, used for search. */
  tags?: string[];
}

export type AgePref = "0-2" | "3-5" | "6-10" | "adult";
export type SortPref = "new" | "popular" | "title";
export type LanguagePref = "any" | "ar" | "en";

export interface PreferenceProfile {
  age?: AgePref;
  /** Legacy liked category/theme slugs (soft boost), e.g. "animals". */
  topics: string[];
  /** Category slugs; when non-empty a hard filter (any match). */
  categories: string[];
  /** Theme/value slugs (soft boost). */
  themes: string[];
  /** Preferred maximum reading time in minutes. */
  maxMinutes?: number;
  /** Calm bedtime mode: boosts bedtime/short, dampens humor/adventure. */
  bedtime: boolean;
  /** Hard filter: only books with narration at the source. */
  onlyAudio: boolean;
  /** Hard filter: only books marked new at the source (14 days). */
  onlyNew: boolean;
  /** Hard filter: hide books already opened. */
  hideRead: boolean;
  /** Hard filter: translation version available in this language. */
  language: LanguagePref;
  /** Ordering of the newest rail. */
  sort: SortPref;
}

export const DEFAULT_PROFILE: PreferenceProfile = {
  age: "3-5",
  topics: [],
  categories: [],
  themes: [],
  maxMinutes: 5,
  bedtime: false,
  onlyAudio: false,
  onlyNew: false,
  hideRead: false,
  language: "any",
  sort: "new",
};

export interface Feedback {
  /** Slugs opened at the source. */
  read: string[];
  favorites: string[];
  notInterested: string[];
  /** Learned topic weights from favorites / not-interested. */
  topicWeights: Record<string, number>;
}

export const EMPTY_FEEDBACK: Feedback = {
  read: [],
  favorites: [],
  notInterested: [],
  topicWeights: {},
};

/** Reason codes rendered as explanation chips in the UI language. */
export type Reason =
  | { kind: "new" }
  | { kind: "age"; age: AgePref }
  | { kind: "minutes"; minutes: number }
  | { kind: "topic"; topic: string }
  | { kind: "bedtime" }
  | { kind: "favorite" }
  /** Learned from reading habits: "because you read animal stories". */
  | { kind: "learned"; topic: string };

export interface RankedBook {
  book: PartnerBook;
  score: number;
  recency: number;
  match: number;
  /** Personal novelty: unread boost, read dampening, favorite boost. */
  novelty: number;
  reasons: Reason[];
}

const DAY = 86_400_000;

/** Recency decay: this week 1.0, a month ~0.6, 3 months ~0.35, floor 0.15. */
export function recencyScore(publishedAt: string | undefined, now: number): number {
  if (!publishedAt) return 0.15;
  const t = Date.parse(publishedAt);
  if (Number.isNaN(t)) return 0.15;
  const ageDays = Math.max(0, (now - t) / DAY);
  return Math.max(0.15, Math.exp(-ageDays / 55));
}

/** Numeric [min, max] for an age label like "3-5" or "6-8"; null if unknown. */
export function ageRange(label: string): [number, number] | null {
  const m = label.match(/^(\d+)-(\d+)$/);
  if (m) return [Number(m[1]), Number(m[2])];
  if (label === "adult" || label === "18+") return [18, 99];
  return null;
}

/**
 * Age fit 0..1. `hard` = far outside the reader's range: excluded from
 * the main rails even if it is the newest book on the partner site.
 */
export function ageFit(
  book: PartnerBook,
  age: AgePref | undefined,
): { fit: number; hard: boolean } {
  if (!age || age === "adult") return { fit: 1, hard: false };
  const want = ageRange(age);
  if (!want) return { fit: 1, hard: false };
  const ranges = book.ages
    .map(ageRange)
    .filter((r): r is [number, number] => r !== null);
  if (ranges.length === 0) return { fit: 0.7, hard: false };
  let best = 0;
  for (const [lo, hi] of ranges) {
    if (want[0] >= lo && want[1] <= hi + 2) best = Math.max(best, 1);
    else if (want[1] >= lo - 1 && want[0] <= hi + 1) best = Math.max(best, 0.55);
    else best = Math.max(best, 0.08);
  }
  return { fit: best, hard: best <= 0.08 };
}

function topicFit(book: PartnerBook, profile: PreferenceProfile, feedback: Feedback): number {
  const bookTopics = new Set([...book.categories, ...book.themes]);
  let fit = 1;
  const liked = [...profile.topics, ...(profile.themes ?? [])];
  if (liked.length > 0) {
    const hits = liked.filter((t) => bookTopics.has(t)).length;
    fit = hits > 0 ? 1 + 0.6 * Math.min(hits, 2) : 0.65;
  }
  let learned = 0;
  for (const t of bookTopics) learned += feedback.topicWeights[t] ?? 0;
  fit *= Math.min(1.5, Math.max(0.5, 1 + learned * 0.12));
  return fit;
}

function minutesFit(book: PartnerBook, profile: PreferenceProfile): number {
  if (!profile.maxMinutes || !book.minutes) return 1;
  if (book.minutes <= profile.maxMinutes) return 1.1;
  if (book.minutes <= profile.maxMinutes + 2) return 0.85;
  return 0.6;
}

function bedtimeFit(book: PartnerBook, profile: PreferenceProfile): number {
  if (!profile.bedtime) return 1;
  const topics = new Set([...book.categories, ...book.themes]);
  let fit = 1;
  if (topics.has("bedtime")) fit *= 1.45;
  if (book.minutes !== undefined && book.minutes <= 3) fit *= 1.15;
  if (topics.has("humor") || topics.has("adventures")) fit *= 0.8;
  return fit;
}

export function scoreBook(
  book: PartnerBook,
  profile: PreferenceProfile,
  feedback: Feedback,
  now: number,
  learned?: LearnedPrefs,
): RankedBook {
  const recency = recencyScore(book.publishedAt, now);
  const age = ageFit(book, profile.age);
  const learnedResult = learned
    ? learnedBoost(learned, {
        topics: [...book.categories, ...book.themes],
        ageGroup: book.ages[0],
        minutes: book.minutes,
        hour: new Date(now).getHours(),
      })
    : { factor: 1, reasonTopic: undefined };
  const match =
    age.fit *
    topicFit(book, profile, feedback) *
    minutesFit(book, profile) *
    bedtimeFit(book, profile) *
    learnedResult.factor;

  let novelty = 1;
  if (feedback.read.includes(book.slug)) novelty *= 0.55;
  if (feedback.favorites.includes(book.slug)) novelty *= 1.25;

  const score = recency * match * novelty;
  const reasons: Reason[] = [];
  if (book.isNew || recency > 0.85) reasons.push({ kind: "new" });
  const bookTopics = new Set([...book.categories, ...book.themes]);
  const likedTopic = [...profile.topics, ...(profile.themes ?? [])].find((t) =>
    bookTopics.has(t),
  );
  if (likedTopic) reasons.push({ kind: "topic", topic: likedTopic });
  else if (learnedResult.reasonTopic)
    reasons.push({ kind: "learned", topic: learnedResult.reasonTopic });
  if (profile.bedtime && bookTopics.has("bedtime")) reasons.push({ kind: "bedtime" });
  if (profile.age && age.fit >= 1) reasons.push({ kind: "age", age: profile.age });
  if (book.minutes) reasons.push({ kind: "minutes", minutes: book.minutes });
  if (feedback.favorites.includes(book.slug)) reasons.push({ kind: "favorite" });

  return { book, score, recency, match, novelty, reasons: reasons.slice(0, 3) };
}

/** Diversity pass: at most `maxPerKey` books sharing a category/collection. */
export function diversify(ranked: RankedBook[], limit: number, maxPerKey = 2): RankedBook[] {
  const picked: RankedBook[] = [];
  const counts = new Map<string, number>();
  const deferred: RankedBook[] = [];
  for (const item of ranked) {
    if (picked.length >= limit) break;
    const keys = [...item.book.collections, ...item.book.categories];
    if (keys.some((k) => (counts.get(k) ?? 0) >= maxPerKey)) {
      deferred.push(item);
      continue;
    }
    picked.push(item);
    for (const k of keys) counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  for (const item of deferred) {
    if (picked.length >= limit) break;
    picked.push(item);
  }
  return picked;
}

export interface PartnerRails {
  /** "הכי חדש בשבילך" — recency-led, preference-filtered. */
  newestForYou: RankedBook[];
  /** "מומלץ בשבילך" — match-led, recency secondary. */
  recommended: RankedBook[];
  /** Chronological, unfiltered (transparency: nothing hidden). */
  allNewest: RankedBook[];
}

/** Filters the user explicitly set (home age/time), applied hard. */
export interface ExplicitPartnerFilter {
  /** Own-library age group, e.g. "6-10", "11-17", "18+". */
  ageGroup?: string;
  maxMinutes?: number;
}

/** Explicit age: book age ranges must overlap; unknown ages pass. */
export function matchesExplicitAge(
  book: PartnerBook,
  ageGroup: string | undefined,
): boolean {
  if (!ageGroup) return true;
  const want = ageRange(ageGroup);
  if (!want) return true;
  const ranges = book.ages
    .map(ageRange)
    .filter((r): r is [number, number] => r !== null);
  if (ranges.length === 0) return true;
  return ranges.some(([lo, hi]) => lo <= want[1] && want[0] <= hi);
}

/**
 * Hard filters from the expanded settings: categories, themes,
 * audio/new/language/hide-read exclude outright, and so do an
 * explicitly chosen age group and reading time. (The profile's
 * cold-start age/time defaults stay soft ranking signals.)
 */
export function filterPartnerBooks(
  books: PartnerBook[],
  profile: PreferenceProfile,
  feedback: Feedback,
  explicit?: ExplicitPartnerFilter,
): PartnerBook[] {
  return books.filter((b) => {
    if (!matchesExplicitAge(b, explicit?.ageGroup)) return false;
    if (
      explicit?.maxMinutes &&
      b.minutes !== undefined &&
      b.minutes > explicit.maxMinutes
    ) {
      return false;
    }
    if (feedback.notInterested.includes(b.slug)) return false;
    if (profile.hideRead && feedback.read.includes(b.slug)) return false;
    if (profile.onlyAudio && !b.hasAudio) return false;
    if (profile.onlyNew && !b.isNew) return false;
    if (
      profile.language &&
      profile.language !== "any" &&
      !(b.translationLanguages ?? []).includes(profile.language) &&
      b.language !== profile.language
    ) {
      return false;
    }
    if (
      profile.categories?.length > 0 &&
      !profile.categories.some((c) => b.categories.includes(c))
    ) {
      return false;
    }
    if (
      profile.themes?.length > 0 &&
      !profile.themes.some(
        (theme) => b.themes.includes(theme) || b.categories.includes(theme),
      )
    ) {
      return false;
    }
    return true;
  });
}

/** Strip Hebrew nikud + lowercase, for forgiving title search. */
export function normalizeSearch(text: string): string {
  return text.replace(/[֑-ׇ]/g, "").toLowerCase().trim();
}

/** Search partner books by title, author or Hebrew tag. */
export function searchPartnerBooks(
  books: PartnerBook[],
  query: string,
  limit = 8,
): PartnerBook[] {
  const q = normalizeSearch(query);
  if (q.length < 2) return [];
  return books
    .filter((b) =>
      [
        b.title,
        b.author ?? "",
        ...(b.tags ?? []),
        ...b.categories,
        ...b.themes,
        ...b.collections,
      ].some((field) =>
        normalizeSearch(field).includes(q),
      ),
    )
    .slice(0, limit);
}

export function rankPartnerBooks(
  books: PartnerBook[],
  profile: PreferenceProfile,
  feedback: Feedback,
  now: number = Date.now(),
  railSize = 8,
  learned?: LearnedPrefs,
): PartnerRails {
  const visible = filterPartnerBooks(books, profile, feedback);
  const scored = visible.map((b) => scoreBook(b, profile, feedback, now, learned));
  const inGate = scored.filter((r) => !ageFit(r.book, profile.age).hard);

  const byNewest = [...inGate].sort((a, b) => {
    if (profile.sort === "popular") {
      return (b.book.viewCount ?? 0) - (a.book.viewCount ?? 0);
    }
    if (profile.sort === "title") {
      return a.book.title.localeCompare(b.book.title, "he");
    }
    return (
      b.recency * Math.sqrt(b.match) * b.novelty -
      a.recency * Math.sqrt(a.match) * a.novelty
    );
  });
  const newestForYou = diversify(byNewest, railSize);

  const newestSlugs = new Set(newestForYou.map((r) => r.book.slug));
  const byMatch = [...inGate]
    .filter((r) => !newestSlugs.has(r.book.slug))
    .sort(
      (a, b) =>
        b.match * (0.5 + b.recency) * b.novelty -
        a.match * (0.5 + a.recency) * a.novelty,
    );
  const recommended = diversify(byMatch, railSize);

  const allNewest = [...scored].sort((a, b) =>
    (b.book.publishedAt ?? "").localeCompare(a.book.publishedAt ?? ""),
  );

  return { newestForYou, recommended, allNewest };
}

export interface PagedPartnerRails extends PartnerRails {
  /** Another page exists beyond the ones already allocated. */
  hasMore: boolean;
}

/**
 * Rails with scroll pagination: `pages` pages of `pageSize` per rail.
 * Allocation runs in rounds (newest page, recommended page, …) from
 * each rail's full diversified ordering, skipping books already shown
 * in either rail — so growing `pages` only appends: ranked order is
 * preserved, shown cards never move or repeat, rails never overlap.
 */
export function rankPartnerBooksPaged(
  books: PartnerBook[],
  profile: PreferenceProfile,
  feedback: Feedback,
  now: number = Date.now(),
  pages = 1,
  learned?: LearnedPrefs,
  pageSize = 6,
  explicit?: ExplicitPartnerFilter,
): PagedPartnerRails {
  const visible = filterPartnerBooks(books, profile, feedback, explicit);
  const scored = visible.map((b) => scoreBook(b, profile, feedback, now, learned));
  const inGate = scored.filter((r) => !ageFit(r.book, profile.age).hard);

  const byNewest = [...inGate].sort((a, b) => {
    if (profile.sort === "popular") {
      return (b.book.viewCount ?? 0) - (a.book.viewCount ?? 0);
    }
    if (profile.sort === "title") {
      return a.book.title.localeCompare(b.book.title, "he");
    }
    return (
      b.recency * Math.sqrt(b.match) * b.novelty -
      a.recency * Math.sqrt(a.match) * a.novelty
    );
  });
  const byMatch = [...inGate].sort(
    (a, b) =>
      b.match * (0.5 + b.recency) * b.novelty -
      a.match * (0.5 + a.recency) * a.novelty,
  );
  const newestOrder = diversify(byNewest, byNewest.length);
  const matchOrder = diversify(byMatch, byMatch.length);

  const allocated = new Set<string>();
  const newestForYou: RankedBook[] = [];
  const recommended: RankedBook[] = [];
  const takePage = (order: RankedBook[], into: RankedBook[]) => {
    let taken = 0;
    for (const item of order) {
      if (taken >= pageSize) break;
      if (allocated.has(item.book.slug)) continue;
      allocated.add(item.book.slug);
      into.push(item);
      taken += 1;
    }
  };
  for (let round = 0; round < Math.max(1, pages); round += 1) {
    takePage(newestOrder, newestForYou);
    takePage(matchOrder, recommended);
  }
  const hasMore = inGate.some((r) => !allocated.has(r.book.slug));

  const allNewest = [...scored].sort((a, b) =>
    (b.book.publishedAt ?? "").localeCompare(a.book.publishedAt ?? ""),
  );

  return { newestForYou, recommended, allNewest, hasMore };
}

/** Apply a feedback action, returning new feedback with learned weights. */
export function applyFeedback(
  feedback: Feedback,
  book: PartnerBook,
  action: "read" | "favorite" | "notInterested",
): Feedback {
  const next: Feedback = {
    read: [...feedback.read],
    favorites: [...feedback.favorites],
    notInterested: [...feedback.notInterested],
    topicWeights: { ...feedback.topicWeights },
  };
  const list =
    action === "read" ? next.read : action === "favorite" ? next.favorites : next.notInterested;
  if (!list.includes(book.slug)) list.push(book.slug);
  if (action !== "read") {
    const delta = action === "favorite" ? 1 : -1;
    for (const t of [...book.categories, ...book.themes]) {
      next.topicWeights[t] = Math.max(-3, Math.min(3, (next.topicWeights[t] ?? 0) + delta));
    }
  }
  return next;
}
