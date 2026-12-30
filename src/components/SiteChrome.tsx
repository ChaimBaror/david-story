"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { SettingsButton, useSettings } from "@/components/Settings";
import { useUiLang } from "@/lib/i18n/UiLang";

/** Header with the site name and the one settings (⚙️) entry point. */
export function SiteHeader() {
  const { t } = useUiLang();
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
          {/* Mobile reaches settings via the bottom navbar — one gear only. */}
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
      {t.siteName} · English · Español · Français · עברית
    </footer>
  );
}

export const LAST_STORY_KEY = "sipurei-dod:last-story";
export const LAST_STORY_EVENT = "sipurei-dod:last-story";

function subscribeLastStory(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(LAST_STORY_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(LAST_STORY_EVENT, onChange);
  };
}

/** Remember the last opened story so "Continue" in the navbar is real. */
export function rememberLastStory(slug: string) {
  window.localStorage.setItem(LAST_STORY_KEY, slug);
  window.dispatchEvent(new Event(LAST_STORY_EVENT));
}

function useLastStory(): string | null {
  return useSyncExternalStore(
    subscribeLastStory,
    () => window.localStorage.getItem(LAST_STORY_KEY),
    () => null,
  );
}

/**
 * Mobile bottom navigation bar (hidden from md up, where the header is
 * enough). Fixed flush to the bottom edge; safe-area padding applies
 * only in standalone display mode (see .safe-bottom in globals.css —
 * in a Chrome tab the inset double-counts and left a white gap).
 * Solid background + own compositor layer so it doesn't lag/jump when
 * the Android browser chrome shows/hides during scroll. Page content
 * gets constant bottom padding in the layout/footer.
 */
export function MobileNav() {
  const { t } = useUiLang();
  const { openSettings } = useSettings();
  const pathname = usePathname();
  const lastStory = useLastStory();
  const onStory = pathname?.startsWith("/story/") ?? false;

  const itemClass = (active: boolean) =>
    `flex min-w-0 flex-1 flex-col items-center gap-0.5 px-1 py-2 text-xs font-semibold transition ${
      active ? "text-amber-700" : "text-stone-500 hover:text-amber-700"
    }`;

  return (
    <nav
      aria-label={t.siteName}
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 [transform:translateZ(0)] border-t border-amber-100 bg-white will-change-transform md:hidden"
    >
      <div className="mx-auto flex max-w-md items-stretch">
        <Link href="/" aria-current={pathname === "/" ? "page" : undefined} className={itemClass(pathname === "/")}>
          <span aria-hidden="true" className="text-xl leading-none">🏠</span>
          {t.navHome}
        </Link>
        <Link href="/#library" className={itemClass(false)}>
          <span aria-hidden="true" className="text-xl leading-none">📚</span>
          {t.navLibrary}
        </Link>
        <Link
          href={lastStory ? `/story/${lastStory}` : "/#library"}
          aria-current={onStory ? "page" : undefined}
          className={itemClass(onStory)}
        >
          <span aria-hidden="true" className="text-xl leading-none">📖</span>
          {t.continueReading}
        </Link>
        <button type="button" onClick={openSettings} className={itemClass(false)}>
          <span aria-hidden="true" className="text-xl leading-none">⚙️</span>
          {t.settings}
        </button>
      </div>
    </nav>
  );
}
