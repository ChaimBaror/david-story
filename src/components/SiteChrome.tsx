"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SettingsButton, useSettings } from "@/components/Settings";
import { lastReadHref, useLastRead } from "@/components/useLastRead";
import { useUiLang } from "@/lib/i18n/UiLang";
import { LANGS, LANG_LABELS, type Lang } from "@/lib/types";

/**
 * Header: site name, the always-visible language selector (every
 * language in its own name, one tap away on every screen — this is the
 * one interface-language entry point), and the settings gear (desktop;
 * mobile reaches settings via the bottom navbar).
 */
export function SiteHeader() {
  const { uiLang, setUiLang, t } = useUiLang();
  return (
    <header className="border-b border-amber-100 bg-white/80">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="text-xl font-extrabold text-amber-800">
          📚 {t.siteName}
        </Link>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-stone-500 lg:inline">
            {t.tagline}
          </span>
          <label className="flex items-center gap-1.5 text-sm font-semibold text-stone-600">
            <span aria-hidden="true">🌐</span>
            <select
              aria-label={t.uiLanguage}
              value={uiLang}
              onChange={(event) => setUiLang(event.target.value as Lang)}
              className="rounded-full bg-white px-2.5 py-1.5 font-semibold text-amber-900 ring-1 ring-amber-200 transition hover:bg-amber-100"
            >
              {LANGS.map((lang) => (
                <option key={lang} value={lang}>
                  {LANG_LABELS[lang]}
                </option>
              ))}
            </select>
          </label>
          <SettingsButton className="hidden md:inline-block" />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { t } = useUiLang();
  return (
    <footer className="border-t border-amber-100 px-4 pt-6 pb-28 text-center text-sm text-stone-500 md:pb-6">
      {t.siteName} · English · עברית · Español · Français ·{" "}
      <Link href="/privacy" className="underline hover:text-amber-700">
        {t.privacy}
      </Link>
    </footer>
  );
}

/**
 * Mobile bottom navigation bar (hidden from md up, where the header is
 * enough). Every tab is a real button with explicit behavior — plain
 * <Link href="/"> / "/#library" taps did nothing visible when already
 * on the home page, which read as "the navbar doesn't work":
 *  - בית: home; already home → smooth-scroll to the top.
 *  - ספרייה: home + scroll to the library section (from anywhere).
 *  - המשך קריאה: resume the last opened story, ours or partner;
 *    none yet → the library.
 *  - הגדרות: opens the settings sheet.
 * Fixed flush to the bottom edge; safe-area padding applies only in
 * standalone display mode (see .safe-bottom in globals.css). Solid
 * background + own compositor layer so it doesn't lag/jump when the
 * Android browser chrome shows/hides during scroll.
 */
export function MobileNav() {
  const { t } = useUiLang();
  const { open, openSettings } = useSettings();
  const pathname = usePathname();
  const router = useRouter();
  const lastRead = useLastRead();
  const [hash, setHash] = useState("");

  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [pathname]);

  const onHome = pathname === "/";
  const onStory =
    (pathname?.startsWith("/story/") ?? false) ||
    (pathname?.startsWith("/partner/") ?? false);
  const libraryActive = onHome && hash === "#library";

  function goHome() {
    if (onHome) {
      window.history.replaceState(null, "", "/");
      setHash("");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      router.push("/");
    }
  }

  function goLibrary() {
    if (onHome) {
      window.history.replaceState(null, "", "/#library");
      setHash("#library");
      document
        .getElementById("library")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      router.push("/#library");
    }
  }

  function goContinue() {
    if (!lastRead) {
      goLibrary();
      return;
    }
    const href = lastReadHref(lastRead);
    if (pathname === href) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      router.push(href);
    }
  }

  const itemClass = (active: boolean) =>
    `flex min-h-14 min-w-0 flex-1 touch-manipulation flex-col items-center justify-center gap-0.5 px-1 py-2 text-xs font-semibold transition ${
      active ? "text-amber-700" : "text-stone-500 active:text-amber-700"
    }`;

  return (
    <nav
      aria-label={t.siteName}
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 [transform:translateZ(0)] border-t border-amber-100 bg-white will-change-transform md:hidden"
    >
      <div className="mx-auto flex max-w-md items-stretch">
        <button
          type="button"
          onClick={goHome}
          aria-current={onHome && !libraryActive ? "page" : undefined}
          className={itemClass(onHome && !libraryActive)}
        >
          <span aria-hidden="true" className="text-xl leading-none">🏠</span>
          {t.navHome}
        </button>
        <button
          type="button"
          onClick={goLibrary}
          aria-current={libraryActive ? "page" : undefined}
          className={itemClass(libraryActive)}
        >
          <span aria-hidden="true" className="text-xl leading-none">📚</span>
          {t.navLibrary}
        </button>
        <button
          type="button"
          onClick={goContinue}
          aria-current={onStory ? "page" : undefined}
          className={itemClass(onStory)}
        >
          <span aria-hidden="true" className="text-xl leading-none">📖</span>
          {t.continueReading}
        </button>
        <button
          type="button"
          onClick={openSettings}
          aria-haspopup="dialog"
          aria-expanded={open}
          className={itemClass(open)}
        >
          <span aria-hidden="true" className="text-xl leading-none">⚙️</span>
          {t.settings}
        </button>
      </div>
    </nav>
  );
}
