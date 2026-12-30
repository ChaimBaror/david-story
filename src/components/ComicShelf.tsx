"use client";

import Image from "next/image";
import Link from "next/link";
import { useModeration } from "@/components/useModeration";
import { useReadStatus } from "@/components/useReadStatus";
import { COMIC_EPISODES, type ComicEpisode } from "@/lib/data/comics";
import { fill } from "@/lib/i18n/dict";
import { useUiLang } from "@/lib/i18n/UiLang";
import { langQuery } from "@/lib/lang-params";
import { isVisible, ownKey } from "@/lib/moderation";
import { SPEECH_LANG, isRtl, type Lang, type Story } from "@/lib/types";

interface ComicShelfProps {
  /** All library stories; comic covers are looked up here by slug. */
  stories: Story[];
  native: Lang;
  target: Lang;
}

/**
 * "Comics for Kids" rail: short panel stories about listening, kind
 * words and an open heart. Published comics link to their story; the
 * next themes are muted "coming soon" cards. Titles are shown in the
 * language being learned; the theme is in the interface language.
 */
export function ComicShelf({ stories, native, target }: ComicShelfProps) {
  const { uiLang } = useUiLang();
  const moderation = useModeration();
  const bySlug = new Map(stories.map((story) => [story.slug, story]));
  return (
    <div
      dir={isRtl(uiLang) ? "rtl" : "ltr"}
      className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-0.5 py-1"
    >
      {COMIC_EPISODES.map((episode) =>
        episode.slug && isVisible(moderation, ownKey(episode.slug)) ? (
          <AvailableComic
            key={episode.number}
            episode={episode}
            slug={episode.slug}
            story={bySlug.get(episode.slug)}
            native={native}
            target={target}
          />
        ) : (
          <ComingSoonComic key={episode.number} episode={episode} target={target} />
        ),
      )}
    </div>
  );
}

function ComicBadge({ number, muted = false }: { number: number; muted?: boolean }) {
  const { t } = useUiLang();
  return (
    <span
      className={`absolute start-2 top-2 rounded-full px-2 py-0.5 text-xs font-bold shadow-sm ${
        muted ? "bg-stone-200 text-stone-500" : "bg-amber-400 text-amber-950"
      }`}
    >
      💬 {fill(t.comicLabel, { number })}
    </span>
  );
}

function ComicText({
  episode,
  target,
  muted = false,
}: {
  episode: ComicEpisode;
  target: Lang;
  muted?: boolean;
}) {
  const { uiLang } = useUiLang();
  return (
    <>
      <h3
        dir={isRtl(target) ? "rtl" : "ltr"}
        lang={SPEECH_LANG[target]}
        className={`line-clamp-2 font-bold leading-snug ${
          muted ? "text-stone-500" : "text-stone-800"
        }`}
      >
        {episode.titles[target]}
      </h3>
      <p
        dir={isRtl(uiLang) ? "rtl" : "ltr"}
        lang={SPEECH_LANG[uiLang]}
        className={`mt-1 line-clamp-2 text-xs ${muted ? "text-stone-400" : "text-stone-500"}`}
      >
        {episode.topic[uiLang]}
      </p>
    </>
  );
}

function AvailableComic({
  episode,
  slug,
  story,
  native,
  target,
}: {
  episode: ComicEpisode;
  slug: string;
  story: Story | undefined;
  native: Lang;
  target: Lang;
}) {
  const { t } = useUiLang();
  const isRead = useReadStatus(slug);
  return (
    <Link
      href={`/story/${slug}?${langQuery(native, target)}`}
      className="w-40 shrink-0 snap-start overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-amber-100 transition hover:shadow-md hover:ring-amber-300"
    >
      <div className="relative">
        {story?.coverImage ? (
          <Image
            src={story.coverImage}
            alt={fill(t.coverAlt, { title: episode.titles[target] })}
            width={600}
            height={450}
            sizes="160px"
            className="aspect-[4/3] w-full object-cover"
          />
        ) : (
          <div
            aria-hidden
            className="flex aspect-[4/3] w-full items-center justify-center bg-amber-50 text-5xl"
          >
            💬
          </div>
        )}
        <ComicBadge number={episode.number} />
        {isRead && (
          <span className="absolute end-2 top-2 rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800 shadow-sm">
            {t.readBadge}
          </span>
        )}
      </div>
      <div className="p-3">
        <ComicText episode={episode} target={target} />
      </div>
    </Link>
  );
}

function ComingSoonComic({
  episode,
  target,
}: {
  episode: ComicEpisode;
  target: Lang;
}) {
  const { t } = useUiLang();
  return (
    <div
      aria-disabled="true"
      className="w-40 shrink-0 snap-start overflow-hidden rounded-3xl bg-stone-50 ring-1 ring-stone-200"
    >
      <div className="relative">
        <div
          aria-hidden
          className="flex aspect-[4/3] w-full items-center justify-center bg-stone-100 text-5xl opacity-50 grayscale"
        >
          💬
        </div>
        <ComicBadge number={episode.number} muted />
      </div>
      <div className="p-3">
        <ComicText episode={episode} target={target} muted />
        <span className="mt-2 inline-block rounded-full bg-stone-200 px-2 py-0.5 text-xs font-semibold text-stone-500">
          {t.comingSoon}
        </span>
      </div>
    </div>
  );
}
