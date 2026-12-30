"use client";

import Link from "next/link";
import { PartnerImage } from "@/components/PartnerImage";
import { useMemo, useState } from "react";
import { usePartnerBooks } from "@/components/usePartnerBooks";
import { STORIES } from "@/lib/data/stories";
import {
  usePartnerFeedback,
  usePartnerProfile,
} from "@/components/usePartnerPrefs";
import { fill } from "@/lib/i18n/dict";
import { useUiLang } from "@/lib/i18n/UiLang";
import {
  applyFeedback,
  normalizeSearch,
  rankPartnerBooks,
  searchPartnerBooks,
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
      className={`relative flex aspect-[3/4] w-20 shrink-0 items-center justify-center self-start overflow-hidden rounded-2xl bg-gradient-to-br text-4xl ring-1 ring-amber-100 sm:w-24 ${art.gradient}`}
    >
      {book.coverUrl ? (
        <PartnerImage
          src={book.coverUrl}
          alt={book.title}
          sizes="(max-width: 640px) 80px, 96px"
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
  const [feedback, setFeedback] = usePartnerFeedback();
  const books = usePartnerBooks();
  const [query, setQuery] = useState("");

  const [now] = useState(() => Date.now());
  const rails = useMemo(
    () => rankPartnerBooks(books, profile, feedback, now, 6),
    [books, profile, feedback, now],
  );

  const partnerResults = useMemo(
    () => searchPartnerBooks(books, query, 6),
    [books, query],
  );
  const ownResults = useMemo(() => {
    const q = normalizeSearch(query);
    if (q.length < 2) return [];
    return STORIES.filter((story) =>
      Object.values(story.titles).some((title) =>
        normalizeSearch(title).includes(q),
      ),
    ).slice(0, 4);
  }, [query]);
  const searching = normalizeSearch(query).length >= 2;

  function reasonLabel(reason: Reason): string {
    switch (reason.kind) {
      case "new":
        return t.reasonNew;
      case "age":
        return fill(t.reasonAge, { age: reason.age });
      case "minutes":
        return fill(t.minutes, { minutes: reason.minutes });
      case "topic":
        return t.partnerCats[reason.topic] ?? reason.topic;
      case "bedtime":
        return t.partnerBedtime;
      case "favorite":
        return `❤️ ${t.partnerFavorite}`;
    }
  }

  function card({ book, reasons }: RankedBook) {
    const isFavorite = feedback.favorites.includes(book.slug);
    const isRead = feedback.read.includes(book.slug);
    return (
      <article
        key={book.slug}
        className="flex gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-amber-100 transition hover:shadow-md hover:ring-amber-300"
      >
        <PartnerCover book={book} />
        <div className="min-w-0 flex-1">
          <h4 dir="rtl" lang="he-IL" className="text-lg font-bold text-stone-800">
            {book.title}
          </h4>
          {book.author && (
            <p className="mt-0.5 text-xs text-stone-500">
              {fill(t.creditsAuthor, { name: book.author })}
              {book.illustrator && book.illustrator !== book.author
                ? ` · ${fill(t.creditsIllustrator, { name: book.illustrator })}`
                : ""}
            </p>
          )}
          <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-medium">
            {reasons.map((reason, i) => (
              <span
                key={i}
                className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-900"
              >
                {reasonLabel(reason)}
              </span>
            ))}
            {isRead && (
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-green-800">
                {t.readBadge}
              </span>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Link
              href={`/partner/${book.slug}`}
              onClick={() => setFeedback(applyFeedback(feedback, book, "read"))}
              className="rounded-full bg-amber-500 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-amber-600"
            >
              {t.partnerReadHere}
            </Link>
            <a
              href={book.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-amber-700 hover:underline"
            >
              {t.sourceRead}
            </a>
            <button
              type="button"
              aria-label={t.partnerFavorite}
              title={t.partnerFavorite}
              aria-pressed={isFavorite}
              onClick={() => setFeedback(applyFeedback(feedback, book, "favorite"))}
              className={`rounded-full px-2.5 py-1.5 text-sm ring-1 transition ${
                isFavorite
                  ? "bg-rose-100 ring-rose-300"
                  : "bg-white ring-amber-200 hover:bg-amber-100"
              }`}
            >
              {isFavorite ? "❤️" : "🤍"}
            </button>
            <button
              type="button"
              aria-label={t.partnerNotInterested}
              title={t.partnerNotInterested}
              onClick={() =>
                setFeedback(applyFeedback(feedback, book, "notInterested"))
              }
              className="rounded-full bg-white px-2.5 py-1.5 text-sm text-stone-500 ring-1 ring-amber-200 transition hover:bg-amber-100"
            >
              ✕
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="space-y-8">
      <div className="relative max-w-sm">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t.searchPlaceholder}
          aria-label={t.searchPlaceholder}
          className="w-full rounded-full border border-amber-200 bg-white px-4 py-2 text-sm text-stone-800 shadow-sm outline-none placeholder:text-stone-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
        />
        {searching && (
          <div className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-amber-100">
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
                        setFeedback(applyFeedback(feedback, book, "read"))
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

      {rails.newestForYou.length === 0 && rails.recommended.length === 0 && (
        <p className="rounded-2xl bg-white p-6 text-stone-500 ring-1 ring-amber-100">
          {t.partnerNoResults}
        </p>
      )}

      {rails.newestForYou.length > 0 && (
        <section aria-label={t.partnerNewest}>
          <h3 className="mb-3 text-xl font-bold">{t.partnerNewest}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {rails.newestForYou.map(card)}
          </div>
        </section>
      )}

      {rails.recommended.length > 0 && (
        <section aria-label={t.partnerRecommended}>
          <h3 className="mb-3 text-xl font-bold">{t.partnerRecommended}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {rails.recommended.map(card)}
          </div>
        </section>
      )}
    </div>
  );
}
