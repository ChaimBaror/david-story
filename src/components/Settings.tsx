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
import { FilterControls } from "@/components/FilterControls";
import {
  resetLearnedPrefs,
  useLearnedPrefs,
} from "@/components/useLearnedPrefs";
import { useUiLang } from "@/lib/i18n/UiLang";
import { term } from "@/lib/i18n/dict";
import { topLearnedTopics } from "@/lib/preference-learning";
import { parseAutoAdvance } from "@/lib/playback";
import { parseBookView } from "@/lib/book-view";
import { LANGS, LANG_LABELS, type Lang } from "@/lib/types";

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
  const [learned, setLearned] = useLearnedPrefs();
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


              <FilterControls active={open} />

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
