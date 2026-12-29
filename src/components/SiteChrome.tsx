"use client";

import Link from "next/link";
import { useUiLang } from "@/lib/i18n/UiLang";
import { LANGS, LANG_LABELS, type Lang } from "@/lib/types";

/** Header with the site name and the interface-language selector. */
export function SiteHeader() {
  const { uiLang, setUiLang, t } = useUiLang();
  return (
    <header className="border-b border-amber-100 bg-white/80">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="text-xl font-extrabold text-amber-800">
          📚 {t.siteName}
        </Link>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-stone-500 sm:inline">
            {t.tagline}
          </span>
          <label className="flex items-center gap-1.5 text-sm font-medium text-stone-600">
            <span aria-hidden="true">🌐</span>
            <span className="sr-only">{t.uiLanguage}</span>
            <select
              aria-label={t.uiLanguage}
              value={uiLang}
              onChange={(event) => setUiLang(event.target.value as Lang)}
              className="rounded-xl border border-amber-200 bg-white px-2 py-1.5 text-sm font-semibold text-stone-800"
            >
              {LANGS.map((lang) => (
                <option key={lang} value={lang}>
                  {LANG_LABELS[lang]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { t } = useUiLang();
  return (
    <footer className="border-t border-amber-100 py-6 text-center text-sm text-stone-500">
      {t.siteName} · English · Español · Français · עברית
    </footer>
  );
}
