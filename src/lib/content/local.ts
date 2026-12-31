import { STORIES } from "@/lib/data/stories";
import type { ModerationState, ModerationStatus } from "@/lib/moderation";
import { StorySchema, type Story, type StoryInput } from "@/lib/types";
import { matchesStoryFilter, type StoryFilter } from "./filter";
import type { ContentProvider } from "./provider";

/**
 * Local provider: stories bundled in the repo (today's behavior, unchanged).
 * Stays as the fallback even after an external provider goes live.
 */
export class LocalContentProvider implements ContentProvider {
  readonly id = "local";
  readonly capabilities = { moderation: false, write: false, realtime: false };

  private readonly stories: Story[];

  constructor(stories: StoryInput[] = STORIES) {
    // Fail fast at startup if the bundled data ever breaks the schema.
    this.stories = stories.map((story) => StorySchema.parse(story));
  }

  async listStories(filter: StoryFilter = {}): Promise<Story[]> {
    return this.stories.filter((story) => matchesStoryFilter(story, filter));
  }

  async getStory(slug: string): Promise<Story | null> {
    return this.stories.find((story) => story.slug === slug) ?? null;
  }

  async listSlugs(): Promise<string[]> {
    return this.stories.map((story) => story.slug);
  }

  async featured(): Promise<Story | null> {
    return this.stories.find((story) => story.featured) ?? null;
  }

  async topics(): Promise<string[]> {
    return [...new Set(this.stories.flatMap((story) => story.topics))];
  }

  async values(): Promise<string[]> {
    return [...new Set(this.stories.flatMap((story) => story.values))];
  }

  mediaUrl(key: string): string {
    // Locally, narration still ships as base64 text (upload constraint);
    // the canonical key is the plain .mp3 an external provider would serve.
    const localKey = key.endsWith(".mp3") ? `${key}.b64` : key;
    return `/stories/${localKey}`;
  }

  async getModeration(): Promise<ModerationState> {
    return {};
  }

  async setModeration(_key: string, _status: ModerationStatus): Promise<void> {
    throw new Error("local provider does not support server-side moderation");
  }
}
