"use client";

import Link from "next/link";
import { PartnerImage } from "@/components/PartnerImage";
import { useEffect, useMemo, useState } from "react";
import {
  usePartnerFeedback,
  usePartnerProfile,
} from "@/components/usePartnerPrefs";
import { fill } from "@/lib/i18n/dict";
import { useUiLang } from "@/lib/i18n/UiLang";
import { FALLBACK_PARTNER_BOOKS } from "@/lib/partner-catalog";
import {
  applyFeedback,
  rankPartnerBooks,
  type AgePref,
  type PartnerBook,
  type RankedBook,
  type Reason,
} from "@/lib/partner-ranking";

const AGE_OPTIONS: AgePref[] = ["0-2", "3-5", "6-10", "adult"];
const TOPIC_OPTIONS = [
  "animals",
  "bedtime",
  "humor",
  "adventures",
  "friendship",
  "nature",
  "values",
  "judaism",
];
const TIME_OPTIONS = [2, 5, 10];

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
  const { t } = useUiLang();
  const [profile, setProfile] = usePartnerProfile();
  const [feedback, setFeedback] = usePartnerFeedback();
  const [books, setBooks] = useState<PartnerBook[]>(FALLBACK_PARTNER_BOOKS);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/partner-books")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("api"))))
      .then((data: { books?: PartnerBook[] }) => {
        if (!cancelled && data.books && data.books.length > 0) {
          setBooks(data.books);
        }
      })
      .catch(() => {
        /* Static fallback already shown; section never breaks. */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const [now] = useState(() => Date.now());
  const rails = useMemo(
    () => rankPartnerBooks(books, profile, feedback, now, 6),
    [books, profile, feedback, now],
  );

  const chip = (active: boolean) =>
    `rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition ${
      active
        ? "bg-amber-500 text-white ring-amber-500"
        : "bg-white text-amber-900 ring-amber-200 hover:bg-amber-100"
    }`;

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
      <div className="space-y-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-amber-100">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-stone-700">{t.partnerAgeQ}</span>
          {AGE_OPTIONS.map((age) => (
            <button
              key={age}
              type="button"
              aria-pressed={profile.age === age}
              onClick={() => setProfile({ ...profile, age })}
              className={chip(profile.age === age)}
            >
              {age === "adult" ? t.partnerAdult : age}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={profile.bedtime}
            onClick={() => setProfile({ ...profile, bedtime: !profile.bedtime })}
            className={chip(profile.bedtime)}
          >
            {t.partnerBedtime}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-stone-700">{t.partnerTopicsQ}</span>
          {TOPIC_OPTIONS.map((topic) => {
            const active = profile.topics.includes(topic);
            return (
              <button
                key={topic}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setProfile({
                    ...profile,
                    topics: active
                      ? profile.topics.filter((x) => x !== topic)
                      : [...profile.topics, topic],
                  })
                }
                className={chip(active)}
              >
                {t.partnerCats[topic] ?? topic}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-stone-700">{t.partnerTimeQ}</span>
          {TIME_OPTIONS.map((minutes) => (
            <button
              key={minutes}
              type="button"
              aria-pressed={profile.maxMinutes === minutes}
              onClick={() => setProfile({ ...profile, maxMinutes: minutes })}
              className={chip(profile.maxMinutes === minutes)}
            >
              {fill(t.upToMinutes, { minutes })}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={!profile.maxMinutes}
            onClick={() => setProfile({ ...profile, maxMinutes: undefined })}
            className={chip(!profile.maxMinutes)}
          >
            {t.anyTime}
          </button>
        </div>
      </div>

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
