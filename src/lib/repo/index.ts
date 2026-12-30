import { STORIES } from "@/lib/data/stories";
import {
  StorySchema,
  type AgeGroup,
  type Audience,
  type Level,
  type Story,
  type StoryInput,
} from "@/lib/types";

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
 * Storage boundary for stories. The MVP reads local data; a Supabase-backed
 * implementation can replace it later without changing the UI.
 */
export interface StoryRepository {
  list(filter?: StoryFilter): Story[];
  getBySlug(slug: string): Story | undefined;
  featured(): Story | undefined;
  topics(): string[];
  values(): string[];
}

/** Shared by the server list and client-side settings/search filtering. */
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

class LocalStoryRepository implements StoryRepository {
  private readonly stories: Story[];

  constructor(stories: StoryInput[]) {
    // Fail fast at startup if the bundled data ever breaks the schema.
    this.stories = stories.map((story) => StorySchema.parse(story));
  }

  list(filter: StoryFilter = {}): Story[] {
    return this.stories.filter((story) => matchesStoryFilter(story, filter));
  }

  getBySlug(slug: string): Story | undefined {
    return this.stories.find((story) => story.slug === slug);
  }

  featured(): Story | undefined {
    return this.stories.find((story) => story.featured);
  }

  topics(): string[] {
    return [...new Set(this.stories.flatMap((story) => story.topics))];
  }

  values(): string[] {
    return [...new Set(this.stories.flatMap((story) => story.values))];
  }
}

let repo: StoryRepository | undefined;

export function getRepo(): StoryRepository {
  repo ??= new LocalStoryRepository(STORIES);
  return repo;
}
