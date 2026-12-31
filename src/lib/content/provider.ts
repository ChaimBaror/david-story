import type { ModerationState, ModerationStatus } from "@/lib/moderation";
import type { Story } from "@/lib/types";
import type { StoryFilter } from "./filter";

export type { StoryFilter } from "./filter";
export { matchesStoryFilter } from "./filter";

/**
 * Generic content boundary (docs/generic-content-architecture.md, stage 1).
 * The site talks only to this async interface; the provider behind it is
 * chosen with CONTENT_PROVIDER=local|github|supabase|mongo. Only `local`
 * exists so far — external providers arrive in stage 3 without UI changes.
 */
export interface ContentProvider {
  /** Provider id, e.g. "local". */
  readonly id: string;

  listStories(filter?: StoryFilter): Promise<Story[]>;
  getStory(slug: string): Promise<Story | null>;
  listSlugs(): Promise<string[]>;
  featured(): Promise<Story | null>;
  topics(): Promise<string[]>;
  values(): Promise<string[]>;

  /** Logical media key ("<slug>/page-01.svg") -> public URL for this provider. */
  mediaUrl(key: string): string;

  /**
   * Moderation (admin). Providers without server-side moderation report
   * capabilities.moderation=false; the admin UI then keeps its current
   * browser-local overlay.
   */
  getModeration(): Promise<ModerationState>;
  setModeration(key: string, status: ModerationStatus): Promise<void>;

  readonly capabilities: {
    moderation: boolean;
    write: boolean;
    realtime: boolean;
  };
}
