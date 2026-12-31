import type { ModerationState, ModerationStatus } from "@/lib/moderation";
import type { Lang, Story } from "@/lib/types";
import type { StoryFilter } from "./filter";

export type { StoryFilter } from "./filter";
export { matchesStoryFilter } from "./filter";

/**
 * Generic content boundary (docs/generic-content-architecture.md, stage 1).
 * The site talks only to this async interface; the provider behind it is
 * chosen with CONTENT_PROVIDER=local|github|supabase|mongo. Only `local`
 * exists so far — external providers arrive in stage 3 without UI changes.
 */
/**
 * Metadata-only view for lists/cards: no pages, sentences or questions,
 * so a reader who wants one language never downloads the rest.
 */
export type StorySummary = Omit<
  Story,
  "pages" | "sentences" | "questions" | "mixed"
> & {
  availableLanguages: Lang[];
};

export interface ContentProvider {
  /** Provider id, e.g. "local". */
  readonly id: string;

  /** Metadata only — never page/sentence text. */
  listStories(filter?: StoryFilter): Promise<StorySummary[]>;
  /**
   * One story. With `lang`, only that language's text is returned
   * (titles/summaries/pages/questions/glosses projected server-side by
   * external providers; the local provider projects in memory), plus
   * `availableLanguages` so the UI knows what else exists. Without
   * `lang`, all languages are returned (today's reader switches instantly).
   */
  getStory(slug: string, lang?: Lang): Promise<Story | null>;
  listSlugs(): Promise<string[]>;
  featured(): Promise<StorySummary | null>;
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
