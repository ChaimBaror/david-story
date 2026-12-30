"use client";

import { publishDateInfo } from "@/lib/relative-date";
import { useUiLang } from "@/lib/i18n/UiLang";

/**
 * Publish-date chip for story cards: clean text only, no icon —
 * "לפני חודש", emphasized "חדש · לפני 3 ימים" within the first
 * week. Exact date on
 * hover (title) and in the <time> element. Renders nothing when
 * the story has no publish date.
 */
export function PublishDateChip({
  publishedAt,
  now,
}: {
  publishedAt: string | undefined;
  now?: number;
}) {
  const { t, uiLang } = useUiLang();
  const info = publishDateInfo(publishedAt, uiLang, now);
  // "חדש" without the ✨ of the reason chip — date is plain text.
  const newLabel = t.reasonNew.replace(/^\S+\s+/, "");
  if (!info) return null;
  return (
    <time
      dateTime={publishedAt}
      title={info.exact}
      className={
        info.isNew
          ? "shrink-0 rounded-full bg-amber-200 whitespace-nowrap px-2 py-0.5 font-semibold text-amber-950 ring-1 ring-amber-300"
          : "shrink-0 rounded-full bg-stone-100 whitespace-nowrap px-2 py-0.5 text-stone-600"
      }
    >
      {info.isNew ? `${newLabel} · ${info.label}` : info.label}
    </time>
  );
}
