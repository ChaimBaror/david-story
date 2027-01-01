"use client";

import Image from "next/image";
import Link from "next/link";
import { useReadStatus } from "@/components/useReadStatus";
import { fill } from "@/lib/i18n/dict";
import { termLabel } from "@/lib/display-languages";
import { PublishDateChip } from "@/components/PublishDateChip";
import { useUiLang } from "@/lib/i18n/UiLang";
import { langQuery } from "@/lib/lang-params";
import { SPEECH_LANG, isRtl, type Lang, type Story } from "@/lib/types";
import type { StorySummary } from "@/lib/content/provider";

interface StoryCardProps {
  story: StorySummary;
  native: Lang;
  target: Lang;
  /** "Because you read …" chip from learned preferences. */
  learnedReason?: string;
}

export function StoryCard({ story, native, target, learnedReason }: StoryCardProps) {
  const isRead = useReadStatus(story.slug);
  const { t, uiLang } = useUiLang();
  return (
    <Link
      href={`/story/${story.slug}?${langQuery(native, target)}`}
      className="relative flex h-full min-w-0 gap-3 rounded-3xl bg-white p-3.5 sm:gap-4 sm:p-4 shadow-sm ring-1 ring-amber-100 transition hover:shadow-md hover:ring-amber-300"
    >
      {story.coverImage && (
        <Image
          src={story.coverImage}
          alt={fill(t.coverAlt, { title: story.titles[target] })}
          width={600}
          height={800}
          sizes="(max-width: 640px) 80px, 112px"
          className="aspect-[3/4] w-20 shrink-0 self-start rounded-2xl object-cover ring-1 ring-amber-100 sm:w-28"
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col">
      <div className="flex items-start justify-between gap-2">
        <h3
          dir={isRtl(target) ? "rtl" : "ltr"}
          lang={SPEECH_LANG[target]}
          className="min-w-0 text-lg font-bold break-words text-stone-800 sm:text-xl"
        >
          {story.titles[target]}
        </h3>
        {isRead && (
          <span className="shrink-0 rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">
            {t.readBadge}
          </span>
        )}
      </div>
      {uiLang !== target && story.titles[uiLang] && (
        <p
          dir={isRtl(uiLang) ? "rtl" : "ltr"}
          lang={SPEECH_LANG[uiLang]}
          className="mt-1 text-sm break-words text-stone-500"
        >
          {story.titles[uiLang]}
        </p>
      )}
      <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-medium">
        <span className="max-w-full rounded-full bg-amber-100 px-2 py-0.5 text-amber-900 [overflow-wrap:anywhere]">
          {fill(t.levelBadge, { level: story.level })}
        </span>
        <span className="max-w-full rounded-full bg-orange-100 px-2 py-0.5 text-orange-900 [overflow-wrap:anywhere]">
          {t.audienceLabels[story.audience]}
        </span>
        <span className="max-w-full rounded-full bg-stone-100 px-2 py-0.5 text-stone-700 [overflow-wrap:anywhere]">
          {t.ageGroups[story.ageGroup].split("·")[0].trim()}
        </span>
        <span className="max-w-full rounded-full bg-stone-100 px-2 py-0.5 text-stone-700 [overflow-wrap:anywhere]">
          {fill(t.minutes, { minutes: story.minutes })}
        </span>
        <PublishDateChip publishedAt={story.publishedAt} />
        {learnedReason && (
          <span className="max-w-full rounded-full bg-rose-50 px-2 py-0.5 text-rose-800 [overflow-wrap:anywhere]">
            {learnedReason}
          </span>
        )}
        {story.topics.map((topic) => (
          <span
            key={topic}
            className="max-w-full rounded-full bg-sky-50 px-2 py-0.5 text-sky-800 [overflow-wrap:anywhere]"
          >
            {termLabel(topic, uiLang, target)}
          </span>
        ))}
      </div>
      {story.values.length > 0 && (
        <p className="mt-auto pt-2 text-sm break-words text-stone-500">
          {fill(t.talkAfter, {
            values: story.values.map((v) => termLabel(v, uiLang, target)).join(" · "),
          })}
        </p>
      )}
      </div>
    </Link>
  );
}
