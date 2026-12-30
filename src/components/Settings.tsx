"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  resetPartnerPrefs,
  usePartnerProfile,
} from "@/components/usePartnerPrefs";
import { facetOptions, usePartnerBooks } from "@/components/usePartnerBooks";
import { useHomePrefs } from "@/components/useHomePrefs";
import { setStoryLang } from "@/components/useStoryLang";
import {
  resetLearnedPrefs,
  useLearnedPrefs,
} from "@/components/useLearnedPrefs";
import { STORIES } from "@/lib/data/stories";
import { useUiLang } from "@/lib/i18n/UiLang";
import { fill, term } from "@/lib/i18n/dict";
import { topLearnedTopics } from "@/lib/preference-learning";
import type {
  AgePref,
  LanguagePref,
  SortPref,
} from "@/lib/partner-ranking";
import { parseAutoAdvance } from "@/lib/playback";
import { parseBookView } from "@/lib/book-view";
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
 * All settings in one place, under one ⚙️ icon.
 *
 * The sheet holds the global settings (interface language, auto-advance
 * narration). Story-specific settings (story language, mixed-mode pair /
 * dosage / transliteration) are contributed by the reader
 * through <SettingsSection>, which portals its controls into the sheet —
 * so there is exactly one settings surface, opened from the header gear,
 * the mobile bottom navbar, or a reader summary chip.
 */

const AUTO_ADVANCE_KEY = "sipurei-dod:auto-advance";
const AUTO_ADVANCE_EVENT = "sipurei-dod:auto-advance";

function subscribeAutoAdvance(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(AUTO_ADVANCE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(AUTO_ADVANCE_EVENT, onChange);
  };
}

/** Auto-advance narration to the next page. Default ON; persisted. */
export function useAutoAdvance(): [boolean, (value: boolean) => void] {
  const autoAdvance = useSyncExternalStore(
    subscribeAutoAdvance,
    () => parseAutoAdvance(window.localStorage.getItem(AUTO_ADVANCE_KEY)),
    () => true,
  );
  function setAutoAdvance(value: boolean) {
    window.localStorage.setItem(AUTO_ADVANCE_KEY, value ? "1" : "0");
    window.dispatchEvent(new Event(AUTO_ADVANCE_EVENT));
  }
  return [autoAdvance, setAutoAdvance];
}

const BOOK_VIEW_KEY = "sipurei-dod:book-view";
const BOOK_VIEW_EVENT = "sipurei-dod:book-view";

function subscribeBookView(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(BOOK_VIEW_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(BOOK_VIEW_EVENT, onChange);
  };
}

/** Book view: two pages side by side like an open book. Default OFF. */
export function useBookView(): [boolean, (value: boolean) => void] {
  const bookView = useSyncExternalStore(
    subscribeBookView,
    () => parseBookView(window.localStorage.getItem(BOOK_VIEW_KEY)),
    () => false,
  );
  function setBookView(value: boolean) {
    window.localStorage.setItem(BOOK_VIEW_KEY, value ? "1" : "0");
    window.dispatchEvent(new Event(BOOK_VIEW_EVENT));
  }
  return [bookView, setBookView];
}

interface SettingsValue {
  open: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  sheetEl: HTMLElement | null;
  setSheetEl: (el: HTMLElement | null) => void;
}

const SettingsContext = createContext<SettingsValue>({
  open: false,
  openSettings: () => {},
  closeSettings: () => {},
  sheetEl: null,
  setSheetEl: () => {},
});

export function useSettings(): SettingsValue {
  return useContext(SettingsContext);
}

/** Gear button that opens the settings sheet. */
export function SettingsButton({ className = "" }: { className?: string }) {
  const { openSettings } = useSettings();
  const { t } = useUiLang();
  return (
    <button
      type="button"
      onClick={openSettings}
      aria-label={t.settings}
      title={t.settings}
      className={`rounded-full bg-white px-3 py-2 text-lg leading-none ring-1 ring-amber-200 transition hover:bg-amber-100 ${className}`}
    >
      <span aria-hidden="true">⚙️</span>
    </button>
  );
}

/**
 * Story-specific settings contributed by a reader. Rendered (via portal)
 * inside the one settings sheet, under a "This story" heading.
 */
export function SettingsSection({ children }: { children: ReactNode }) {
  const { open, sheetEl } = useSettings();
  const { t } = useUiLang();
  if (!open || !sheetEl) return null;
  return createPortal(
    <section className="space-y-4 border-t border-amber-100 pt-5">
      <h3 className="text-sm font-bold tracking-wide text-stone-500 uppercase">
        {t.thisStorySettings}
      </h3>
      {children}
    </section>,
    sheetEl,
  );
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [sheetEl, setSheetEl] = useState<HTMLElement | null>(null);
  const { uiLang, setUiLang, t } = useUiLang();
  const [autoAdvance, setAutoAdvance] = useAutoAdvance();
  const [bookView, setBookView] = useBookView();
  const [partnerProfile, setPartnerProfile] = usePartnerProfile();
  const [homePrefs, setHomePrefs] = useHomePrefs();
  const [learned, setLearned] = useLearnedPrefs();
  const ownTopics = [...new Set(STORIES.flatMap((story) => story.topics ?? []))];
  const ownValues = [...new Set(STORIES.flatMap((story) => story.values ?? []))];
  // One age control and one time control drive both our library filter
  // and the partner ranking (no duplicates in the sheet).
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
  const partnerBooks = usePartnerBooks(open);
  const categoryOptions = facetOptions(partnerBooks, "categories");
  const themeOptions = facetOptions(partnerBooks, "themes");
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const chipClass = (active: boolean) =>
    `rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition ${
      active
        ? "bg-amber-500 text-white ring-amber-500"
        : "bg-white text-amber-900 ring-amber-200 hover:bg-amber-100"
    }`;

  const value: SettingsValue = {
    open,
    openSettings: () => setOpen(true),
    closeSettings: () => setOpen(false),
    sheetEl,
    setSheetEl,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t.settings}>
          <button
            type="button"
            aria-label={t.close}
            onClick={() => setOpen(false)}
            className="absolute inset-0 h-full w-full cursor-default bg-stone-900/40"
          />
          {/* Bottom sheet on mobile, centered panel on larger screens. */}
          <div className="absolute inset-x-0 bottom-0 no-scrollbar max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl sm:inset-x-auto sm:top-1/2 sm:right-1/2 sm:bottom-auto sm:w-[min(34rem,92vw)] sm:translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:p-7">
            <div
              className="safe-bottom"
            >
              <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="text-xl font-extrabold text-stone-800">
                  ⚙️ {t.settings}
                </h2>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={t.close}
                  className="rounded-full bg-amber-100 px-3 py-1.5 font-semibold text-amber-900 transition hover:bg-amber-200"
                >
                  ✕
                </button>
              </div>

              <section className="space-y-5">
                <h3 className="text-sm font-bold tracking-wide text-stone-500 uppercase">
                  {t.generalSettings}
                </h3>
                <label className="flex items-center justify-between gap-4 text-base font-semibold text-stone-700">
                  <span>🌐 {t.uiLanguage}</span>
                  <select
                    aria-label={t.uiLanguage}
                    value={uiLang}
                    onChange={(event) => setUiLang(event.target.value as Lang)}
                    className="rounded-full border border-amber-200 bg-white px-4 py-2 font-semibold text-stone-800"
                  >
                    {LANGS.map((lang) => (
                      <option key={lang} value={lang}>
                        {LANG_LABELS[lang]}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="space-y-1">
                  <label className="flex items-center justify-between gap-4 text-base font-semibold text-stone-700">
                    <span>▶️ {t.autoAdvance}</span>
                    <input
                      type="checkbox"
                      role="switch"
                      checked={autoAdvance}
                      onChange={(event) => setAutoAdvance(event.target.checked)}
                      className="h-6 w-6 shrink-0 accent-amber-500"
                    />
                  </label>
                  <p className="text-sm text-stone-500">{t.autoAdvanceHint}</p>
                </div>
                <div className="space-y-1">
                  <label className="flex items-center justify-between gap-4 text-base font-semibold text-stone-700">
                    <span>📖 {t.bookView}</span>
                    <input
                      type="checkbox"
                      role="switch"
                      checked={bookView}
                      onChange={(event) => setBookView(event.target.checked)}
                      className="h-6 w-6 shrink-0 accent-amber-500"
                    />
                  </label>
                  <p className="text-sm text-stone-500">{t.bookViewHint}</p>
                </div>
              </section>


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


              <section className="mt-5 space-y-4 border-t border-amber-100 pt-5">
                <h3 className="text-sm font-bold tracking-wide text-stone-500 uppercase">
                  💛 {t.learnedTitle}
                </h3>
                <p className="text-sm text-stone-500">{t.learnedHint}</p>
                {topLearnedTopics(learned).length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-sm">
                    <span className="font-semibold text-stone-700">{t.learnedTop}</span>
                    {topLearnedTopics(learned).map(({ topic }) => (
                      <span
                        key={topic}
                        className="rounded-full bg-rose-50 px-2.5 py-0.5 font-medium text-rose-800 ring-1 ring-rose-100"
                      >
                        {t.partnerCats[topic] ?? term(t, topic)}
                      </span>
                    ))}
                  </div>
                )}
                <label className="flex items-center justify-between gap-4 text-base font-semibold text-stone-700">
                  <span>{t.learnedPause}</span>
                  <input
                    type="checkbox"
                    role="switch"
                    checked={learned.paused}
                    onChange={(event) =>
                      setLearned({ ...learned, paused: event.target.checked })
                    }
                    className="h-6 w-6 shrink-0 accent-amber-500"
                  />
                </label>
                <button
                  type="button"
                  onClick={resetLearnedPrefs}
                  className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-amber-900 ring-1 ring-amber-200 transition hover:bg-amber-100"
                >
                  {t.learnedReset}
                </button>
              </section>

              {/* Story-specific settings portal in here. */}
              <div ref={setSheetEl} className="mt-5 empty:mt-0" />
            </div>
          </div>
        </div>
      )}
    </SettingsContext.Provider>
  );
}
