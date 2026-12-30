"use client";

import Image from "next/image";
import Link from "next/link";
import { useReadStatus } from "@/components/useReadStatus";
import { fill, term } from "@/lib/i18n/dict";
import { formatRelativeDate } from "@/lib/relative-date";
import { useUiLang } from "@/lib/i18n/UiLang";
import { langQuery } from "@/lib/lang-params";
import { SPEECH_LANG, isRtl, type Lang, type Story } from "@/lib/types";

interface StoryCardProps {
  story: Story;
  native: Lang;
  target: Lang;
  /** "Because you read …" chip from learned preferences. */
  learnedReason?: string;
}

export function StoryCard({ story, native, target, learnedReason }: StoryCardProps) {
  const isRead = useReadStatus(story.slug);
  const { t, uiLang } = useUiLang();
  const publishedLabel = formatRelativeDate(story.publishedAt, uiLang);
  return (
    <Link
      href={`/story/${story.slug}?${langQuery(native, target)}`}
      className="flex gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-amber-100 transition hover:shadow-md hover:ring-amber-300"
    >
      {story.coverImage && (
        <Image
          src={story.coverImage}
          alt={fill(t.coverAlt, { title: story.titles[target] })}
          width={600}
          height={800}
          sizes="112px"
          className="aspect-[3/4] w-24 shrink-0 self-start rounded-2xl object-cover ring-1 ring-amber-100 sm:w-28"
        />
      )}
      <div className="min-w-0 flex-1">
      <div className="flex items-start justify-between gap-2">
        <h3
          dir={isRtl(target) ? "rtl" : "ltr"}
          lang={SPEECH_LANG[target]}
          className="text-xl font-bold text-stone-800"
        >
          {story.titles[target]}
        </h3>
        {isRead && (
          <span className="shrink-0 rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">
            {t.readBadge}
          </span>
        )}
      </div>
      {native !== target && (
        <p
          dir={isRtl(native) ? "rtl" : "ltr"}
          lang={SPEECH_LANG[native]}
          className="mt-1 text-sm text-stone-500"
        >
          {story.titles[native]}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-1.5 text-xs font-medium">
        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-900">
          {fill(t.levelBadge, { level: story.level })}
        </span>
        <span className="rounded-full bg-orange-100 px-2 py-0.5 text-orange-900">
          {t.audienceLabels[story.audience]}
        </span>
        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-stone-700">
          {t.ageGroups[story.ageGroup].split("·")[0].trim()}
        </span>
        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-stone-700">
          {fill(t.minutes, { minutes: story.minutes })}
        </span>
        {publishedLabel && (
          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-stone-700">
            📅 {publishedLabel}
          </span>
        )}
        {learnedReason && (
          <span className="rounded-full bg-rose-50 px-2 py-0.5 text-rose-800">
            {learnedReason}
          </span>
        )}
        {story.topics.map((topic) => (
          <span
            key={topic}
            className="rounded-full bg-sky-50 px-2 py-0.5 text-sky-800"
          >
            {term(t, topic)}
          </span>
        ))}
      </div>
      {story.values.length > 0 && (
        <p className="mt-3 text-sm text-stone-500">
          {fill(t.talkAfter, {
            values: story.values.map((v) => term(t, v)).join(" · "),
          })}
        </p>
      )}
      </div>
    </Link>
  );
}
