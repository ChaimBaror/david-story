"use client";

import Link from "next/link";
import { LoadMore } from "@/components/LoadMore";
import { PartnerImage } from "@/components/PartnerImage";
import { useMemo, useState } from "react";
import { trackActivity, useLearnedPrefs } from "@/components/useLearnedPrefs";
import { useModeration } from "@/components/useModeration";
import { usePartnerBooks } from "@/components/usePartnerBooks";
import { useHomePrefs } from "@/components/useHomePrefs";
import {
  usePartnerFeedback,
  usePartnerProfile,
} from "@/components/usePartnerPrefs";
import { fill } from "@/lib/i18n/dict";
import { partnerDisplayTitle } from "@/lib/partner-title";
import {
  isVisibleInDisplayLanguages,
  partnerAvailableLanguages,
  partnerCategoryLabel,
} from "@/lib/display-languages";
import { PublishDateChip } from "@/components/PublishDateChip";
import { publishDateInfo } from "@/lib/relative-date";
import { isVisible, partnerKey } from "@/lib/moderation";
import { useUiLang } from "@/lib/i18n/UiLang";
import {
  applyFeedback,
  rankPartnerBooksPaged,
  type PartnerBook,
  type RankedBook,
  type Reason,
} from "@/lib/partner-ranking";

const CATEGORY_ART: Record<string, { emoji: string; gradient: string }> = {
  animals: { emoji: "🐰", gradient: "from-emerald-200 to-lime-100" },
  bedtime: { emoji: "🌙", gradient: "from-indigo-200 to-purple-100" },
  humor: { emoji: "😄", gradient: "from-yellow-200 to-amber-100" },
  adventures: { emoji: "🧭", gradient: "from-orange-200 to-amber-100" },
  friendship: { emoji: "🤝", gradient: "from-pink-200 to-rose-100" },
  nature: { emoji: "🌿", gradient: "from-green-200 to-emerald-100" },
  values: { emoji: "💛", gradient: "from-amber-200 to-yellow-100" },
  fables: { emoji: "🦊", gradient: "from-orange-200 to-red-100" },
  fantasy: { emoji: "✨", gradient: "from-purple-200 to-pink-100" },
  judaism: { emoji: "🕯️", gradient: "from-sky-200 to-blue-100" },
  educational: { emoji: "🎓", gradient: "from-teal-200 to-cyan-100" },
};
const DEFAULT_ART = { emoji: "📖", gradient: "from-amber-200 to-orange-100" };

function artFor(book: PartnerBook) {
  for (const cat of book.categories) {
    if (CATEGORY_ART[cat]) return CATEGORY_ART[cat];
  }
  return DEFAULT_ART;
}

/**
 * Partner cover illustration, hotlinked from the source through the
 * Next image optimizer (runtime cache only — no file copied here;
 * caching explicitly allowed). Falls back to our emoji/gradient art
 * if the cover is missing or fails to load.
 */
function PartnerCover({ book }: { book: PartnerBook }) {
  const art = artFor(book);
  return (
    <div
      className={`relative flex aspect-[3/4] w-20 shrink-0 items-center justify-center self-start overflow-hidden rounded-2xl bg-gradient-to-br text-4xl ring-1 ring-amber-100 sm:w-28 ${art.gradient}`}
    >
      {book.coverUrl ? (
        <PartnerImage
          src={book.coverUrl}
          alt={book.title}
          sizes="(max-width: 640px) 80px, 112px"
          className="object-cover"
          fallback={<span aria-hidden="true">{art.emoji}</span>}
        />
      ) : (
        <span aria-hidden="true">{art.emoji}</span>
      )}
    </div>
  );
}

export function PartnerSection() {
  const { t, uiLang } = useUiLang();
  const [profile] = usePartnerProfile();
  const [homePrefs] = useHomePrefs();
  const [feedback, setFeedback] = usePartnerFeedback();
  const [learned] = useLearnedPrefs();
  const allBooks = usePartnerBooks();
  const moderation = useModeration();
  const books = useMemo(
    () =>
      allBooks.filter(
        (book) =>
          isVisible(moderation, partnerKey(book.slug)) &&
          isVisibleInDisplayLanguages(
            partnerAvailableLanguages(book),
            uiLang,
            homePrefs.target,
          ),
      ),
    [allBooks, moderation, uiLang, homePrefs.target],
  );

  const [now] = useState(() => Date.now());
  // Scroll pagination: each page appends 6 more cards per rail.
  // Keyed by profile so changing filters restarts from page 1.
  const profileKey = JSON.stringify({
    profile,
    ageGroup: homePrefs.ageGroup,
    maxMinutes: homePrefs.maxMinutes,
  });
  const [pageState, setPageState] = useState({ key: profileKey, pages: 1 });
  const pages = pageState.key === profileKey ? pageState.pages : 1;
  const loadMore = () =>
    setPageState({ key: profileKey, pages: pages + 1 });
  const rails = useMemo(
    () =>
      rankPartnerBooksPaged(books, profile, feedback, now, pages, learned, 6, {
        ageGroup: homePrefs.ageGroup,
        maxMinutes: homePrefs.maxMinutes,
      }),
    [books, profile, feedback, now, pages, learned, homePrefs],
  );

  function track(book: PartnerBook, kind: "open" | "favorite" | "notInterested") {
    trackActivity({
      kind,
      source: "partner",
      slug: book.slug,
      topics: [...book.categories, ...book.themes],
      ageGroup: book.ages[0],
      minutes: book.minutes,
    });
  }

  function reasonLabel(reason: Reason): string {
    switch (reason.kind) {
      case "new":
        return t.reasonNew;
      case "age":
        return fill(t.reasonAge, { age: reason.age });
      case "minutes":
        return fill(t.minutes, { minutes: reason.minutes });
      case "topic":
        return partnerCategoryLabel(reason.topic, uiLang, homePrefs.target);
      case "bedtime":
        return t.partnerBedtime;
      case "favorite":
        return `❤️ ${t.partnerFavorite}`;
      case "learned":
        return fill(t.reasonLearned, {
          topic: partnerCategoryLabel(reason.topic, uiLang, homePrefs.target),
        });
    }
  }

  function card({ book, reasons }: RankedBook) {
    const isFavorite = feedback.favorites.includes(book.slug);
    const isRead = feedback.read.includes(book.slug);
    const hasDate = publishDateInfo(book.publishedAt, uiLang, now) !== undefined;
    const displayTitle = partnerDisplayTitle(book, uiLang, homePrefs.target);
    return (
      <article
        key={book.slug}
        className="relative flex h-full min-w-0 gap-3 rounded-3xl bg-white p-3.5 sm:p-4 shadow-sm ring-1 ring-amber-100 transition hover:shadow-md hover:ring-amber-300 focus-within:ring-2 focus-within:ring-amber-400 sm:gap-4"
      >
        {/* Favorite + dismiss live in the card's top corners
            (favorite top-start over the cover, ✕ top-end),
            RTL-aware via logical inset utilities. */}
        <button
          type="button"
          aria-label={t.partnerFavorite}
          title={t.partnerFavorite}
          aria-pressed={isFavorite}
          onClick={() => {
            setFeedback(applyFeedback(feedback, book, "favorite"));
            track(book, "favorite");
          }}
          className={`absolute start-2.5 top-2.5 z-10 flex h-11 w-11 sm:start-3 sm:top-3 sm:h-10 sm:w-10 items-center justify-center rounded-full text-base shadow-sm ring-1 backdrop-blur transition ${
            isFavorite
              ? "bg-rose-100/90 ring-rose-300"
              : "bg-white/85 ring-amber-200 hover:bg-rose-50"
          }`}
        >
          {isFavorite ? "❤️" : "🤍"}
        </button>
        <button
          type="button"
          aria-label={t.partnerNotInterested}
          title={t.partnerNotInterested}
          onClick={() => {
            setFeedback(applyFeedback(feedback, book, "notInterested"));
            track(book, "notInterested");
          }}
          className="absolute end-2.5 top-2.5 z-10 flex h-11 w-11 sm:end-3 sm:top-3 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white/85 text-sm text-stone-500 shadow-sm ring-1 ring-amber-200 backdrop-blur transition hover:bg-amber-100 hover:text-stone-700"
        >
          ✕
        </button>
        <PartnerCover book={book} />
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Reserve room at the inline-end for the ✕ corner button;
              wrapper keeps UI direction so padding lands on its side
              even though the Hebrew title itself is RTL. */}
          <div className="pe-12 sm:pe-11">
          <h4 dir={displayTitle.primaryLang === "he" || displayTitle.primaryLang === "ar" ? "rtl" : "ltr"} lang={displayTitle.primaryLang} className="text-base leading-snug font-bold break-words sm:text-lg text-stone-800">
            {/* Stretched link: the whole card opens the story.
                Favorite/✕/source link sit above it (z-10). */}
            <Link
              href={`/partner/${book.slug}`}
              onClick={() => {
                setFeedback(applyFeedback(feedback, book, "read"));
                track(book, "open");
              }}
              className="after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus:outline-none"
            >
              {displayTitle.primary}
            </Link>
            {displayTitle.secondary && (
              <span dir={displayTitle.secondaryLang === "he" || displayTitle.secondaryLang === "ar" ? "rtl" : "ltr"} lang={displayTitle.secondaryLang} className="block text-sm font-medium text-stone-500">
                {displayTitle.secondary}
              </span>
            )}
          </h4>
          {book.author && (
            <p
              className="mt-0.5 truncate text-xs text-stone-500"
              title={`${fill(t.creditsAuthor, { name: book.author })}${
                book.illustrator && book.illustrator !== book.author
                  ? ` · ${fill(t.creditsIllustrator, { name: book.illustrator })}`
                  : ""
              }`}
            >
              {fill(t.creditsAuthor, { name: book.author })}
              {book.illustrator && book.illustrator !== book.author
                ? ` · ${fill(t.creditsIllustrator, { name: book.illustrator })}`
                : ""}
            </p>
          )}
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500">
            <span>
              {[
                book.ages.length > 0 ? book.ages.join(" · ") : undefined,
                book.minutes
                  ? fill(t.minutes, { minutes: book.minutes })
                  : undefined,
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
            <PublishDateChip publishedAt={book.publishedAt} now={now} />
          </p>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-medium">
            {reasons
              .filter((reason) => !(hasDate && reason.kind === "new"))
              .map((reason, i) => (
              <span
                key={i}
                className="max-w-full rounded-full bg-amber-100 px-2 py-0.5 text-amber-900 [overflow-wrap:anywhere]"
              >
                {reasonLabel(reason)}
              </span>
            ))}
            {isRead && (
              <span className="max-w-full rounded-full bg-green-100 px-2 py-0.5 text-green-800 [overflow-wrap:anywhere]">
                {t.readBadge}
              </span>
            )}
          </div>
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-1 sm:pt-3">
            <a
              href={book.url}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 -mx-1 inline-flex min-h-11 items-center px-1 text-xs font-medium text-amber-700 hover:underline sm:min-h-0"
            >
              {t.sourceRead}
            </a>
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="space-y-8">
      {rails.newestForYou.length === 0 && rails.recommended.length === 0 && (
        <p className="rounded-2xl bg-white p-6 text-stone-500 ring-1 ring-amber-100">
          {t.partnerNoResults}
        </p>
      )}

      {rails.newestForYou.length > 0 && (
        <section aria-label={t.partnerNewest}>
          <h3 className="mb-3 text-xl font-bold">{t.partnerNewest}</h3>
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            {rails.newestForYou.map(card)}
          </div>
        </section>
      )}

      {rails.recommended.length > 0 && (
        <section aria-label={t.partnerRecommended}>
          <h3 className="mb-3 text-xl font-bold">{t.partnerRecommended}</h3>
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            {rails.recommended.map(card)}
          </div>
        </section>
      )}

      {rails.hasMore && (
        <LoadMore onLoadMore={loadMore} />
      )}
    </div>
  );
}
