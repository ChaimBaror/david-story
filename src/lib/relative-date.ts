import { SPEECH_LANG, type Lang } from "./types";

const DAY = 86_400_000;

/** Whole calendar days between two instants, in local time. */
function calendarDaysBetween(from: number, to: number): number {
  const a = new Date(from);
  const b = new Date(to);
  const startA = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
  const startB = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime();
  return Math.round((startB - startA) / DAY);
}

/**
 * Relative publish date for story cards: "היום", "אתמול",
 * "לפני יומיים", "לפני 3 ימים", "לפני שבוע", "לפני שבועיים",
 * "לפני חודש", … via Intl.RelativeTimeFormat in the UI language.
 * Returns undefined for missing/invalid dates (card shows nothing).
 * Future dates read as "today" (scheduled/clock skew, never negative).
 */
export function formatRelativeDate(
  publishedAt: string | undefined,
  lang: Lang,
  now: number = Date.now(),
): string | undefined {
  if (!publishedAt) return undefined;
  const t = Date.parse(publishedAt);
  if (Number.isNaN(t)) return undefined;

  const days = Math.max(0, calendarDaysBetween(t, now));
  const auto = new Intl.RelativeTimeFormat(SPEECH_LANG[lang], {
    numeric: "auto",
  });
  const always = new Intl.RelativeTimeFormat(SPEECH_LANG[lang], {
    numeric: "always",
  });
  // Some ICU builds render Hebrew duals as "לפני יומיים (2)"; the
  // parenthetical is redundant next to the dual form itself.
  const clean = (s: string) =>
    lang === "he" ? s.replace(/\s\(\d+\)$/, "") : s;

  if (days === 0) return clean(auto.format(0, "day"));
  if (days === 1) return clean(auto.format(-1, "day"));
  if (days < 7) return clean(always.format(-days, "day"));
  if (days < 30) return clean(always.format(-Math.floor(days / 7), "week"));
  if (days < 365)
    return clean(always.format(-Math.max(1, Math.round(days / 30.44)), "month"));
  return clean(always.format(-Math.max(1, Math.round(days / 365.25)), "year"));
}
