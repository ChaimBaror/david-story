"use client";

import { useEffect, useMemo, useState } from "react";
import { LoadMore } from "@/components/LoadMore";
import { StoryCard } from "@/components/StoryCard";
import { StorySearch } from "@/components/StorySearch";
import { PartnerSection } from "@/components/PartnerSection";
import { SeriesShelf } from "@/components/SeriesShelf";
import { useHomePrefs, type HomePrefs } from "@/components/useHomePrefs";
import { useLearnedPrefs } from "@/components/useLearnedPrefs";
import { useModeration } from "@/components/useModeration";
import { fill } from "@/lib/i18n/dict";
import { isVisibleInDisplayLanguages, termLabel } from "@/lib/display-languages";
import { useUiLang } from "@/lib/i18n/UiLang";
import { learnedBoost } from "@/lib/preference-learning";
import { isVisible, ownKey } from "@/lib/moderation";
import { matchesStoryFilter } from "@/lib/content/filter";
import type { Story } from "@/lib/types";
import type { StorySummary } from "@/lib/content/provider";

export interface HomeClientProps {
  stories: StorySummary[];
  featured: StorySummary | undefined;
  /** URL-param seed for first visit / shared links. */
  initialPrefs: Partial<HomePrefs>;
}

/**
 * Clean home: small search at the top, then stories and rails only.
 * All filtering (native/learning language, level, audience, age, time,
 * topics) lives in the settings sheet; library order also learns from
 * what the reader actually reads (local only).
 */
export function HomeClient({ stories, featured, initialPrefs }: HomeClientProps) {
  const { t, uiLang } = useUiLang();
  const [prefs] = useHomePrefs(initialPrefs);
  const [learned] = useLearnedPrefs();
  const moderation = useModeration();
  const approvedStories = useMemo(
    () =>
      stories.filter(
        (story) =>
          isVisible(moderation, ownKey(story.slug)) &&
          isVisibleInDisplayLanguages(
            story.availableLanguages,
            uiLang,
            prefs.target,
          ),
      ),
    [stories, moderation, uiLang, prefs.target],
  );
  const visibleFeatured =
    featured &&
    isVisible(moderation, ownKey(featured.slug)) &&
    isVisibleInDisplayLanguages(featured.availableLanguages, uiLang, prefs.target)
      ? featured
      : undefined;

  // Navbar "Library" from another page lands on /#library: make sure
  // the scroll actually happens after client navigation.
  useEffect(() => {
    if (window.location.hash === "#library") {
      document
        .getElementById("library")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const visible = useMemo(() => {
    const hour = new Date().getHours();
    return approvedStories
      .filter((story) =>
        matchesStoryFilter(story, {
          level: prefs.level,
          audience: prefs.audience,
          ageGroup: prefs.ageGroup,
          maxMinutes: prefs.maxMinutes,
          topic: prefs.topic,
          value: prefs.value,
        }),
      )
      .map((story) => ({
        story,
        boost: learnedBoost(learned, {
          topics: [...story.topics, ...story.values],
          ageGroup: story.ageGroup,
          minutes: story.minutes,
          hour,
        }),
      }))
      .sort((a, b) => b.boost.factor - a.boost.factor);
  }, [approvedStories, prefs, learned]);

  // Library scroll pagination: 6 cards per page, reset on filter change.
  const prefsKey = JSON.stringify(prefs);
  const [pageState, setPageState] = useState({ key: prefsKey, pages: 1 });
  const libraryPages = pageState.key === prefsKey ? pageState.pages : 1;
  const visiblePage = visible.slice(0, libraryPages * 6);

  return (
    <div className="space-y-10">
      <StorySearch />

      {visibleFeatured && (
        <section aria-label={t.featuredStory}>
          <h2 className="mb-3 text-2xl font-bold">{t.featuredStory}</h2>
          <StoryCard story={visibleFeatured} native={prefs.native} target={prefs.target} />
        </section>
      )}

      <section aria-label={t.seriesTitle}>
        <h2 className="mb-1 text-2xl font-bold">{t.seriesTitle}</h2>
        <p className="mb-3 text-sm text-stone-500">{t.seriesHint}</p>
        <SeriesShelf stories={approvedStories} native={prefs.native} target={prefs.target} />
      </section>

      <section id="library" aria-label={t.library} className="scroll-mt-6">
        <h2 className="mb-3 text-2xl font-bold">
          {t.library}{" "}
          <span className="text-base font-medium text-stone-500">
            {fill(t.storiesCount, { count: visible.length })}
          </span>
        </h2>
        {visible.length === 0 ? (
          <p className="rounded-2xl bg-white p-6 text-stone-500 ring-1 ring-amber-100">
            {t.noStories}
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            {visiblePage.map(({ story, boost }) => (
              <StoryCard
                key={story.id}
                story={story}
                native={prefs.native}
                target={prefs.target}
                learnedReason={
                  boost.reasonTopic
                    ? fill(t.reasonLearned, {
                        topic: termLabel(boost.reasonTopic, uiLang, prefs.target),
                      })
                    : undefined
                }
              />
            ))}
          </div>
        )}
        {visible.length > visiblePage.length && (
          <div className="mt-4">
            <LoadMore
              onLoadMore={() =>
                setPageState({ key: prefsKey, pages: libraryPages + 1 })
              }
            />
          </div>
        )}
      </section>

      <section aria-label={t.sourceTitle}>
        <h2 className="mb-1 text-2xl font-bold">{t.sourceTitle}</h2>
        <p className="mb-1 text-sm text-stone-500">{t.sourceHint}</p>
        <p className="mb-3 text-sm">
          <a
            href="https://my1story.top/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-amber-700 hover:underline"
          >
            {t.sourceHome}
          </a>
        </p>
        <PartnerSection />
      </section>
    </div>
  );
}
