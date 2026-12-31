import type { AgeGroup, Audience, Level, Story } from "@/lib/types";

export interface StoryFilter {
  level?: Level;
  audience?: Audience;
  ageGroup?: AgeGroup;
  /** Only stories that take at most this many minutes. */
  maxMinutes?: number;
  topic?: string;
  value?: string;
}

/**
 * Shared by the server list and client-side settings/search filtering.
 * Filtering stays in the app (not the provider) so behavior is identical
 * no matter which content provider serves the stories.
 */
export function matchesStoryFilter(
  story: Pick<Story, "level" | "audience" | "ageGroup" | "minutes"> & {
    topics?: string[];
    values?: string[];
  },
  filter: StoryFilter,
): boolean {
  if (filter.level && story.level !== filter.level) return false;
  if (
    filter.audience &&
    story.audience !== filter.audience &&
    story.audience !== "both"
  ) {
    return false;
  }
  if (filter.ageGroup && story.ageGroup !== filter.ageGroup) return false;
  if (filter.maxMinutes && story.minutes > filter.maxMinutes) return false;
  if (filter.topic && !(story.topics ?? []).includes(filter.topic)) return false;
  if (filter.value && !(story.values ?? []).includes(filter.value)) return false;
  return true;
}
