"use client";

import { facetOptions, usePartnerBooks } from "@/components/usePartnerBooks";
import { useHomePrefs } from "@/components/useHomePrefs";
import {
  resetPartnerPrefs,
  usePartnerProfile,
} from "@/components/usePartnerPrefs";
import { setStoryLang } from "@/components/useStoryLang";
import { STORIES } from "@/lib/data/stories";
import { fill, term } from "@/lib/i18n/dict";
import { useUiLang } from "@/lib/i18n/UiLang";
import type { AgePref, LanguagePref, SortPref } from "@/lib/partner-ranking";
import {
  AGE_GROUPS,
  LANGS,
  LANG_LABELS,
  LEVELS,
  type AgeGroup,
  type Audience,
  type Lang,
  type Level,
} from "@/lib/types";

/**
 * Story + partner filter controls, shared by the settings sheet and
 * the search filter sheet. Both surfaces edit the same persisted prefs
 * (useHomePrefs + usePartnerProfile), so they always stay in sync.
 * `active` gates loading the partner catalog for facet options.
 */
export function FilterControls({ active }: { active: boolean }) {
  const { t } = useUiLang();
  const [partnerProfile, setPartnerProfile] = usePartnerProfile();
  const [homePrefs, setHomePrefs] = useHomePrefs();
  const ownTopics = [...new Set(STORIES.flatMap((story) => story.topics ?? []))];
  const ownValues = [...new Set(STORIES.flatMap((story) => story.values ?? []))];
  // One age control and one time control drive both our library filter
  // and the partner ranking (no duplicates).
  const ageValue =
    homePrefs.ageGroup ??
    (partnerProfile.age === "adult" ? "18+" : (partnerProfile.age ?? ""));
  function setAge(value: string) {
    setHomePrefs({
      ...homePrefs,
      ageGroup: value ? (value as AgeGroup) : undefined,
    });
    const partnerAge: AgePref | undefined =
      value === "" ? undefined
      : value === "18+" ? "adult"
      : value === "11-17" ? "6-10"
      : (value as AgePref);
    setPartnerProfile({ ...partnerProfile, age: partnerAge });
  }
  const minutesValue = homePrefs.maxMinutes ?? partnerProfile.maxMinutes;
  function setMinutes(minutes: number | undefined) {
    setHomePrefs({ ...homePrefs, maxMinutes: minutes });
    setPartnerProfile({ ...partnerProfile, maxMinutes: minutes });
  }
  const partnerBooks = usePartnerBooks(active);
  const categoryOptions = facetOptions(partnerBooks, "categories");
  const themeOptions = facetOptions(partnerBooks, "themes");

  const chipClass = (isActive: boolean) =>
    `rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition ${
      isActive
        ? "bg-amber-500 text-white ring-amber-500"
        : "bg-white text-amber-900 ring-amber-200 hover:bg-amber-100"
    }`;

  return (
    <>
      <section className="mt-5 space-y-4 border-t border-amber-100 pt-5">
        <h3 className="text-sm font-bold tracking-wide text-stone-500 uppercase">
          📚 {t.storyFiltersTitle}
        </h3>
        <label className="flex items-center justify-between gap-4 text-base font-semibold text-stone-700">
          <span>{t.nativeLanguage}</span>
          <select
            aria-label={t.nativeLanguage}
            value={homePrefs.native}
            onChange={(event) =>
              setHomePrefs({ ...homePrefs, native: event.target.value as Lang })
            }
            className="rounded-full border border-amber-200 bg-white px-4 py-2 font-semibold text-stone-800"
          >
            {LANGS.map((lang) => (
              <option key={lang} value={lang}>{LANG_LABELS[lang]}</option>
            ))}
          </select>
        </label>
        <label className="flex items-center justify-between gap-4 text-base font-semibold text-stone-700">
          <span>{t.learning}</span>
          <select
            aria-label={t.learning}
            value={homePrefs.target}
            onChange={(event) => {
              const next = event.target.value as Lang;
              setHomePrefs({ ...homePrefs, target: next });
              // The reader's story language follows, so the
              // sheet and the reader never disagree.
              setStoryLang(next);
            }}
            className="rounded-full border border-amber-200 bg-white px-4 py-2 font-semibold text-stone-800"
          >
            {LANGS.map((lang) => (
              <option key={lang} value={lang}>{LANG_LABELS[lang]}</option>
            ))}
          </select>
        </label>
        <label className="flex items-center justify-between gap-4 text-base font-semibold text-stone-700">
          <span>{t.level}</span>
          <select
            aria-label={t.level}
            value={homePrefs.level ?? ""}
            onChange={(event) =>
              setHomePrefs({
                ...homePrefs,
                level: event.target.value ? (event.target.value as Level) : undefined,
              })
            }
            className="rounded-full border border-amber-200 bg-white px-4 py-2 font-semibold text-stone-800"
          >
            <option value="">{t.allLevels}</option>
            {LEVELS.map((level) => (
              <option key={level} value={level}>{level}</option>
            ))}
          </select>
        </label>
        <label className="flex items-center justify-between gap-4 text-base font-semibold text-stone-700">
          <span>{t.audience}</span>
          <select
            aria-label={t.audience}
            value={homePrefs.audience ?? ""}
            onChange={(event) =>
              setHomePrefs({
                ...homePrefs,
                audience: event.target.value
                  ? (event.target.value as Audience)
                  : undefined,
              })
            }
            className="rounded-full border border-amber-200 bg-white px-4 py-2 font-semibold text-stone-800"
          >
            <option value="">{t.everyone}</option>
            <option value="kids">{t.audienceLabels.kids}</option>
            <option value="adults">{t.audienceLabels.adults}</option>
          </select>
        </label>
        <label className="flex items-center justify-between gap-4 text-base font-semibold text-stone-700">
          <span>{t.age}</span>
          <select
            aria-label={t.age}
            value={ageValue}
            onChange={(event) => setAge(event.target.value)}
            className="rounded-full border border-amber-200 bg-white px-4 py-2 font-semibold text-stone-800"
          >
            <option value="">{t.allAges}</option>
            {AGE_GROUPS.map((group) => (
              <option key={group} value={group}>{t.ageGroups[group]}</option>
            ))}
          </select>
        </label>
        <div className="space-y-2">
          <p className="text-base font-semibold text-stone-700">{t.readingTime}</p>
          <div className="flex flex-wrap gap-1.5">
            {[2, 5, 10, 15, 20].map((minutes) => (
              <button
                key={minutes}
                type="button"
                aria-pressed={minutesValue === minutes}
                onClick={() => setMinutes(minutes)}
                className={chipClass(minutesValue === minutes)}
              >
                {fill(t.upToMinutes, { minutes })}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={!minutesValue}
              onClick={() => setMinutes(undefined)}
              className={chipClass(!minutesValue)}
            >
              {t.anyTime}
            </button>
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-base font-semibold text-stone-700">{t.topicsAndTalk}</p>
          <div className="flex flex-wrap gap-1.5">
            {ownTopics.map((topic) => (
              <button
                key={topic}
                type="button"
                aria-pressed={homePrefs.topic === topic}
                onClick={() =>
                  setHomePrefs({
                    ...homePrefs,
                    topic: homePrefs.topic === topic ? undefined : topic,
                  })
                }
                className={chipClass(homePrefs.topic === topic)}
              >
                {term(t, topic)}
              </button>
            ))}
            {ownValues.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={homePrefs.value === value}
                onClick={() =>
                  setHomePrefs({
                    ...homePrefs,
                    value: homePrefs.value === value ? undefined : value,
                  })
                }
                className={chipClass(homePrefs.value === value)}
              >
                💬 {term(t, value)}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            setHomePrefs({ native: homePrefs.native, target: homePrefs.target })
          }
          className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-amber-900 ring-1 ring-amber-200 transition hover:bg-amber-100"
        >
          {t.clearFilters}
        </button>
      </section>

      <section className="mt-5 space-y-4 border-t border-amber-100 pt-5">
        <h3 className="text-sm font-bold tracking-wide text-stone-500 uppercase">
          🤝 {t.partnerPrefsTitle}
        </h3>
        <div className="space-y-2">
          <p className="text-base font-semibold text-stone-700">
            {t.partnerCategoriesQ}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {categoryOptions.map((cat) => {
              const active = partnerProfile.categories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setPartnerProfile({
                      ...partnerProfile,
                      categories: active
                        ? partnerProfile.categories.filter((x) => x !== cat)
                        : [...partnerProfile.categories, cat],
                    })
                  }
                  className={chipClass(active)}
                >
                  {t.partnerCats[cat] ?? cat}
                </button>
              );
            })}
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-base font-semibold text-stone-700">
            {t.partnerThemesQ}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {themeOptions.map((theme) => {
              const active = partnerProfile.themes.includes(theme);
              return (
                <button
                  key={theme}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setPartnerProfile({
                      ...partnerProfile,
                      themes: active
                        ? partnerProfile.themes.filter((x) => x !== theme)
                        : [...partnerProfile.themes, theme],
                    })
                  }
                  className={chipClass(active)}
                >
                  {t.partnerCats[theme] ?? theme}
                </button>
              );
            })}
          </div>
        </div>
        <label className="flex items-center justify-between gap-4 text-base font-semibold text-stone-700">
          <span>{t.partnerLanguageQ}</span>
          <select
            aria-label={t.partnerLanguageQ}
            value={partnerProfile.language}
            onChange={(event) =>
              setPartnerProfile({
                ...partnerProfile,
                language: event.target.value as LanguagePref,
              })
            }
            className="rounded-full border border-amber-200 bg-white px-4 py-2 font-semibold text-stone-800"
          >
            <option value="any">{t.partnerLangAny}</option>
            <option value="ar">{t.partnerLangAr}</option>
            <option value="en">{t.partnerLangEn}</option>
          </select>
        </label>
        <label className="flex items-center justify-between gap-4 text-base font-semibold text-stone-700">
          <span>{t.partnerSortQ}</span>
          <select
            aria-label={t.partnerSortQ}
            value={partnerProfile.sort}
            onChange={(event) =>
              setPartnerProfile({
                ...partnerProfile,
                sort: event.target.value as SortPref,
              })
            }
            className="rounded-full border border-amber-200 bg-white px-4 py-2 font-semibold text-stone-800"
          >
            <option value="new">{t.partnerSortNew}</option>
            <option value="popular">{t.partnerSortPopular}</option>
            <option value="title">{t.partnerSortTitle}</option>
          </select>
        </label>
        {(
          [
            ["bedtime", t.partnerBedtime],
            ["onlyAudio", t.partnerOnlyAudio],
            ["onlyNew", t.partnerOnlyNew],
            ["hideRead", t.partnerHideRead],
          ] as const
        ).map(([key, label]) => (
          <label
            key={key}
            className="flex items-center justify-between gap-4 text-base font-semibold text-stone-700"
          >
            <span>{label}</span>
            <input
              type="checkbox"
              role="switch"
              checked={partnerProfile[key]}
              onChange={(event) =>
                setPartnerProfile({
                  ...partnerProfile,
                  [key]: event.target.checked,
                })
              }
              className="h-6 w-6 shrink-0 accent-amber-500"
            />
          </label>
        ))}
        <button
          type="button"
          onClick={resetPartnerPrefs}
          className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-amber-900 ring-1 ring-amber-200 transition hover:bg-amber-100"
        >
          {t.partnerReset}
        </button>
      </section>
    </>
  );
}
