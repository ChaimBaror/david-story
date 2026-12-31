"use client";

import Image from "next/image";
import Link from "next/link";
import { useModeration } from "@/components/useModeration";
import { useReadStatus } from "@/components/useReadStatus";
import { GUEST_SERIES_EPISODES } from "@/lib/data/guest-series";
import { fill } from "@/lib/i18n/dict";
import { useUiLang } from "@/lib/i18n/UiLang";
import { langQuery } from "@/lib/lang-params";
import { isVisible, ownKey } from "@/lib/moderation";
import { SPEECH_LANG, isRtl, type Lang, type Story } from "@/lib/types";
import type { StorySummary } from "@/lib/content/provider";

/** Shape of one entry in GUEST_SERIES_EPISODES (slug null = not published yet). */
interface Episode {
  number: number;
  slug: string | null;
  titles: Record<Lang, string>;
  topic: Record<Lang, string>;
}

interface SeriesShelfProps {
  /** All library stories; episode covers are looked up here by slug. */
  stories: StorySummary[];
  native: Lang;
  target: Lang;
}

/**
 * "David's Guest" series rail: the 10 episodes in order as a horizontal
 * snap-scrolling shelf. Published episodes link to their story; the rest
 * are muted "coming soon" cards. Episode titles are shown in the language
 * being learned; the word topic is in the interface language, so it stays
 * readable while choosing what to read next.
 */
export function SeriesShelf({ stories, native, target }: SeriesShelfProps) {
  const { uiLang } = useUiLang();
  const moderation = useModeration();
  const bySlug = new Map(stories.map((story) => [story.slug, story]));
  return (
    <div
      dir={isRtl(uiLang) ? "rtl" : "ltr"}
      className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-0.5 py-1"
    >
      {GUEST_SERIES_EPISODES.map((episode: Episode) =>
        episode.slug && isVisible(moderation, ownKey(episode.slug)) ? (
          <AvailableEpisode
            key={episode.number}
            episode={episode}
            slug={episode.slug}
            story={bySlug.get(episode.slug)}
            native={native}
            target={target}
          />
        ) : (
          <ComingSoonEpisode key={episode.number} episode={episode} target={target} />
        ),
      )}
    </div>
  );
}

function EpisodeNumberBadge({ number, muted = false }: { number: number; muted?: boolean }) {
  const { t } = useUiLang();
  return (
    <span
      className={`absolute start-2 top-2 rounded-full px-2 py-0.5 text-xs font-bold shadow-sm ${
        muted ? "bg-stone-200 text-stone-500" : "bg-amber-400 text-amber-950"
      }`}
    >
      {fill(t.episodeLabel, { number })}
    </span>
  );
}

function EpisodeText({ episode, target, muted = false }: { episode: Episode; target: Lang; muted?: boolean }) {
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

function AvailableEpisode({
  episode,
  slug,
  story,
  native,
  target,
}: {
  episode: Episode;
  slug: string;
  story: StorySummary | undefined;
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
            🚪
          </div>
        )}
        <EpisodeNumberBadge number={episode.number} />
        {isRead && (
          <span className="absolute end-2 top-2 rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800 shadow-sm">
            {t.readBadge}
          </span>
        )}
      </div>
      <div className="p-3">
        <EpisodeText episode={episode} target={target} />
      </div>
    </Link>
  );
}

function ComingSoonEpisode({ episode, target }: { episode: Episode; target: Lang }) {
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
          🚪
        </div>
        <EpisodeNumberBadge number={episode.number} muted />
      </div>
      <div className="p-3">
        <EpisodeText episode={episode} target={target} muted />
        <span className="mt-2 inline-block rounded-full bg-stone-200 px-2 py-0.5 text-xs font-semibold text-stone-500">
          {t.comingSoon}
        </span>
      </div>
    </div>
  );
}
