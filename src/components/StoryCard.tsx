"use client";

import Image from "next/image";
import Link from "next/link";
import { useReadStatus } from "@/components/useReadStatus";
import { langQuery } from "@/lib/lang-params";
import {
  AGE_GROUP_LABELS,
  SPEECH_LANG,
  isRtl,
  type Lang,
  type Story,
} from "@/lib/types";

const AUDIENCE_LABELS: Record<Story["audience"], string> = {
  kids: "ילדים",
  adults: "מבוגרים",
  both: "ילדים ומבוגרים",
};

interface StoryCardProps {
  story: Story;
  native: Lang;
  target: Lang;
}

export function StoryCard({ story, native, target }: StoryCardProps) {
  const isRead = useReadStatus(story.slug);
  return (
    <Link
      href={`/story/${story.slug}?${langQuery(native, target)}`}
      className="flex gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-amber-100 transition hover:shadow-md hover:ring-amber-300"
    >
      {story.coverImage && (
        <Image
          src={story.coverImage}
          alt={`כריכת הספר ${story.titles.he}`}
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
            ✓ נקרא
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
          רמה {story.level}
        </span>
        <span className="rounded-full bg-orange-100 px-2 py-0.5 text-orange-900">
          {AUDIENCE_LABELS[story.audience]}
        </span>
        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-stone-700">
          {AGE_GROUP_LABELS[story.ageGroup].split("·")[0].trim()}
        </span>
        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-stone-700">
          ⏱ {story.minutes} דקות
        </span>
        {story.topics.map((topic) => (
          <span
            key={topic}
            className="rounded-full bg-sky-50 px-2 py-0.5 text-sky-800"
          >
            {topic}
          </span>
        ))}
      </div>
      {story.values.length > 0 && (
        <p className="mt-3 text-sm text-stone-500">
          💬 לדבר אחרי הסיפור: {story.values.join(" · ")}
        </p>
      )}
      </div>
    </Link>
  );
}
