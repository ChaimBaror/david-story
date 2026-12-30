"use client";

import Link from "next/link";
import { StoryCard } from "@/components/StoryCard";
import { PartnerSection } from "@/components/PartnerSection";
import { fill, term } from "@/lib/i18n/dict";
import { useUiLang } from "@/lib/i18n/UiLang";
import { langQuery } from "@/lib/lang-params";
import {
  AGE_GROUPS,
  LANGS,
  LANG_LABELS,
  LEVELS,
  type Lang,
  type Story,
} from "@/lib/types";

const TIME_BUCKETS = [5, 10, 15, 20] as const;

export interface HomeClientProps {
  stories: Story[];
  featured: Story | undefined;
  topics: string[];
  values: string[];
  native: Lang;
  target: Lang;
  level: string | undefined;
  audience: string | undefined;
  ageGroup: string | undefined;
  maxMinutes: string | undefined;
}

export function HomeClient({
  stories,
  featured,
  topics,
  values,
  native,
  target,
  level,
  audience,
  ageGroup,
  maxMinutes,
}: HomeClientProps) {
  const { t } = useUiLang();
  const base = langQuery(native, target);

  const selectClass =
    "rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm font-medium text-stone-800";
  const chipClass =
    "rounded-full bg-white px-3 py-1.5 text-sm font-medium text-amber-900 ring-1 ring-amber-200 transition hover:bg-amber-100";

  return (
    <div className="space-y-12">
      <section className="rounded-3xl bg-gradient-to-l from-amber-100 to-orange-50 p-8 text-center ring-1 ring-amber-200">
        <p className="text-lg text-amber-800">{t.welcome}</p>
        <h1 className="mt-2 text-4xl font-extrabold text-stone-800">
          {t.siteName}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-lg text-stone-600">
          {t.heroText}
        </p>
      </section>

      <form
        method="get"
        className="flex flex-wrap items-end gap-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-amber-100"
      >
        <label className="flex flex-col gap-1 text-sm font-semibold">
          {t.nativeLanguage}
          <select name="native" defaultValue={native} className={selectClass}>
            {LANGS.map((lang) => (
              <option key={lang} value={lang}>
                {LANG_LABELS[lang]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          {t.learning}
          <select name="target" defaultValue={target} className={selectClass}>
            {LANGS.map((lang) => (
              <option key={lang} value={lang}>
                {LANG_LABELS[lang]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          {t.level}
          <select name="level" defaultValue={level ?? ""} className={selectClass}>
            <option value="">{t.allLevels}</option>
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          {t.audience}
          <select
            name="audience"
            defaultValue={audience ?? ""}
            className={selectClass}
          >
            <option value="">{t.everyone}</option>
            <option value="kids">{t.audienceLabels.kids}</option>
            <option value="adults">{t.audienceLabels.adults}</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          {t.age}
          <select
            name="ageGroup"
            defaultValue={ageGroup ?? ""}
            className={selectClass}
          >
            <option value="">{t.allAges}</option>
            {AGE_GROUPS.map((group) => (
              <option key={group} value={group}>
                {t.ageGroups[group]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          {t.readingTime}
          <select
            name="maxMinutes"
            defaultValue={maxMinutes ?? ""}
            className={selectClass}
          >
            <option value="">{t.anyTime}</option>
            {TIME_BUCKETS.map((minutes) => (
              <option key={minutes} value={minutes}>
                {fill(t.upToMinutes, { minutes })}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="rounded-xl bg-amber-500 px-5 py-2 font-semibold text-white transition hover:bg-amber-600"
        >
          {t.searchStories}
        </button>
        <Link
          href={`/?${base}`}
          className="px-2 py-2 text-sm font-medium text-amber-700 hover:underline"
        >
          {t.clearFilters}
        </Link>
      </form>

      {featured && (
        <section aria-label={t.featuredStory}>
          <h2 className="mb-3 text-2xl font-bold">{t.featuredStory}</h2>
          <StoryCard story={featured} native={native} target={target} />
        </section>
      )}

      <section aria-label={t.byAge}>
        <h2 className="mb-3 text-2xl font-bold">{t.byAge}</h2>
        <div className="flex flex-wrap gap-2">
          {AGE_GROUPS.map((group) => (
            <Link
              key={group}
              href={`/?${base}&ageGroup=${group}`}
              className={chipClass}
            >
              {t.ageGroups[group]}
            </Link>
          ))}
        </div>
      </section>

      <section aria-label={t.howMuchTime}>
        <h2 className="mb-3 text-2xl font-bold">{t.howMuchTime}</h2>
        <div className="flex flex-wrap gap-2">
          {TIME_BUCKETS.map((minutes) => (
            <Link
              key={minutes}
              href={`/?${base}&maxMinutes=${minutes}`}
              className={chipClass}
            >
              {fill(t.upToMinutes, { minutes })}
            </Link>
          ))}
        </div>
      </section>

      <section aria-label={t.topicsAndTalk}>
        <h2 className="mb-3 text-2xl font-bold">{t.topicsAndTalk}</h2>
        <div className="flex flex-wrap gap-2">
          {topics.map((topic) => (
            <Link
              key={topic}
              href={`/?${base}&topic=${encodeURIComponent(topic)}`}
              className={chipClass}
            >
              {term(t, topic)}
            </Link>
          ))}
          {values.map((value) => (
            <Link
              key={value}
              href={`/?${base}&value=${encodeURIComponent(value)}`}
              className="rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-900 ring-1 ring-emerald-200 transition hover:bg-emerald-100"
            >
              💬 {term(t, value)}
            </Link>
          ))}
        </div>
      </section>

      <section id="library" aria-label={t.library} className="scroll-mt-6">
        <h2 className="mb-3 text-2xl font-bold">
          {t.library}{" "}
          <span className="text-base font-medium text-stone-500">
            {fill(t.storiesCount, { count: stories.length })}
          </span>
        </h2>
        {stories.length === 0 ? (
          <p className="rounded-2xl bg-white p-6 text-stone-500 ring-1 ring-amber-100">
            {t.noStories}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {stories.map((story) => (
              <StoryCard
                key={story.id}
                story={story}
                native={native}
                target={target}
              />
            ))}
          </div>
        )}
      </section>

      <section aria-label={t.sourceTitle}>
        <h2 className="mb-1 text-2xl font-bold">{t.sourceTitle}</h2>
        <p className="mb-1 text-sm text-stone-500">{t.sourceHint}</p>
        <p className="mb-3 text-sm">
          <a
            href="https://my1story.top/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-amber-700 hover:underline"
          >
            {t.sourceHome}
          </a>
        </p>
        <PartnerSection />
      </section>
    </div>
  );
}
