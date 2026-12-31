import { z } from "zod";
import type { ModerationState, ModerationStatus } from "@/lib/moderation";
import { LANGS, type Lang, type Story } from "@/lib/types";
import {
  CanonicalStorySchema,
  CharactersDictionarySchema,
  ConceptsDictionarySchema,
  mixedBundleFromCanonical,
  type CanonicalStory,
  type CharactersDictionary,
  type ConceptsDictionary,
} from "./canonical";
import { matchesStoryFilter, type StoryFilter } from "./filter";
import { LocalContentProvider, projectLanguage } from "./local";
import type { ContentProvider, StorySummary } from "./provider";

/**
 * GitHub content-repo provider (stage 3, docs/generic-content-architecture.md).
 *
 * Stories live in a separate public repo (ChaimBaror/david-story-content):
 * index.json + stories/<slug>/story.json + media next to each story.
 * Publishing a story is a commit there — the site reads it at runtime with
 * a short revalidate window, no rebuild. Any fetch failure falls back to
 * the bundled Local provider so the live site never depends on GitHub.
 *
 * JSON is read from raw.githubusercontent.com (fresh within minutes);
 * media is served from the jsDelivr CDN. Audio files are stored as
 * `<name>.mp3.b64` text (upload constraint), same as the local bundle;
 * the reader already decodes that form.
 */

export const DEFAULT_CONTENT_REPO = "ChaimBaror/david-story-content";
const REVALIDATE_SECONDS = 60;

const IndexEntrySchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  status: z.enum(["draft", "pending", "approved", "hidden", "deleted"]),
  publishedAt: z.string().optional(),
  featured: z.boolean().default(false),
  level: z.enum(["A1", "A2", "B1", "B2", "C1"]),
  audience: z.enum(["kids", "adults", "both"]),
  ageGroup: z.enum(["0-2", "3-5", "6-10", "11-17", "18+"]),
  minutes: z.number().int().positive(),
  topics: z.array(z.string()).default([]),
  values: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  titles: z.partialRecord(z.enum(LANGS), z.string().min(1)),
  cover: z.object({ key: z.string(), mime: z.string() }).optional(),
  availableLanguages: z.array(z.enum(LANGS)).min(1),
});
const IndexSchema = z.object({ stories: z.array(IndexEntrySchema) });
type IndexEntry = z.infer<typeof IndexEntrySchema>;

type FetchFn = typeof fetch;

export class GitHubContentProvider implements ContentProvider {
  readonly id = "github";
  readonly capabilities = { moderation: false, write: false, realtime: false };

  private readonly repo: string;
  private readonly fetchFn: FetchFn;
  private readonly fallback: ContentProvider;
  private indexCache: { at: number; entries: IndexEntry[] } | undefined;
  private dictionariesCache:
    | {
        at: number;
        characters: CharactersDictionary;
        concepts: ConceptsDictionary;
      }
    | undefined;

  constructor(
    options: {
      repo?: string;
      fetchFn?: FetchFn;
      fallback?: ContentProvider;
    } = {},
  ) {
    this.repo =
      options.repo ?? process.env.CONTENT_REPO ?? DEFAULT_CONTENT_REPO;
    this.fetchFn = options.fetchFn ?? fetch;
    this.fallback = options.fallback ?? new LocalContentProvider();
  }

  /** Logical media key "<slug>/<path>" -> CDN URL in the content repo. */
  mediaUrl(key: string): string {
    const [slug, ...rest] = key.split("/");
    const path = rest.join("/");
    const file = path.endsWith(".mp3") ? `${path}.b64` : path;
    return `https://cdn.jsdelivr.net/gh/${this.repo}@main/stories/${slug}/${file}`;
  }

  private async fetchJson(path: string): Promise<unknown | null> {
    const url = `https://raw.githubusercontent.com/${this.repo}/main/${path}`;
    const response = await this.fetchFn(url, {
      // Next.js data cache: a story committed to the content repo shows
      // up within a minute, without a site rebuild.
      next: { revalidate: REVALIDATE_SECONDS },
    } as RequestInit);
    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(`content repo fetch failed: ${response.status} ${path}`);
    }
    return response.json();
  }

  private async index(): Promise<IndexEntry[]> {
    const now = Date.now();
    if (this.indexCache && now - this.indexCache.at < REVALIDATE_SECONDS * 1000) {
      return this.indexCache.entries;
    }
    const raw = await this.fetchJson("index.json");
    if (raw === null) throw new Error("content repo index.json not found");
    const entries = IndexSchema.parse(raw).stories.filter(
      (entry) => entry.status === "approved",
    );
    this.indexCache = { at: now, entries };
    return entries;
  }

  private toSummary(entry: IndexEntry): StorySummary {
    return {
      id: entry.slug,
      slug: entry.slug,
      level: entry.level,
      audience: entry.audience,
      ageGroup: entry.ageGroup,
      minutes: entry.minutes,
      publishedAt: entry.publishedAt,
      featured: entry.featured,
      topics: entry.topics,
      values: entry.values,
      tags: entry.tags,
      titles: fillLanguages(entry.titles),
      coverImage: entry.cover ? this.mediaUrl(entry.cover.key) : undefined,
      credits: {},
      availableLanguages: entry.availableLanguages,
    } as StorySummary;
  }

  async listStories(filter: StoryFilter = {}): Promise<StorySummary[]> {
    try {
      const entries = await this.index();
      return entries
        .map((entry) => this.toSummary(entry))
        .filter((story) => matchesStoryFilter(story, filter));
    } catch (error) {
      console.warn("github content provider: listStories fallback", error);
      return this.fallback.listStories(filter);
    }
  }

  /**
   * Shared mixed-mode dictionaries (characters.json / concepts.json at
   * the content-repo root). A missing or broken dictionary never fails
   * the story: the reader merges whatever arrives over its bundled
   * local maps, so known characters/concepts keep working.
   */
  private async dictionaries(): Promise<{
    characters: CharactersDictionary;
    concepts: ConceptsDictionary;
  }> {
    const now = Date.now();
    if (
      this.dictionariesCache &&
      now - this.dictionariesCache.at < REVALIDATE_SECONDS * 1000
    ) {
      return this.dictionariesCache;
    }
    const load = async <T>(
      path: string,
      parse: (raw: unknown) => T,
      empty: T,
    ): Promise<T> => {
      try {
        const raw = await this.fetchJson(path);
        return raw === null ? empty : parse(raw);
      } catch (error) {
        console.warn(`github content provider: ${path} unavailable`, error);
        return empty;
      }
    };
    const [characters, concepts] = await Promise.all([
      load(
        "characters.json",
        (raw) => CharactersDictionarySchema.parse(raw),
        {} as CharactersDictionary,
      ),
      load(
        "concepts.json",
        (raw) => ConceptsDictionarySchema.parse(raw),
        [] as ConceptsDictionary,
      ),
    ]);
    this.dictionariesCache = { at: now, characters, concepts };
    return this.dictionariesCache;
  }

  async getStory(slug: string, lang?: Lang): Promise<Story | null> {
    if (!/^[a-z0-9-]+$/.test(slug)) return null;
    try {
      const raw = await this.fetchJson(`stories/${slug}/story.json`);
      if (raw === null) return null;
      const doc = CanonicalStorySchema.parse(raw);
      if (doc.status !== "approved") return null;
      const story = this.toStory(doc);
      // Mixed mode travels with the story: when the document carries a
      // mixed block, attach it (with the shared dictionaries) so a
      // story that exists only in the content repo gets mixed mode
      // without any bundled local content.
      if (doc.mixed) {
        const mixed = mixedBundleFromCanonical(doc, {
          mediaUrl: (key) => this.mediaUrl(key),
          ...(await this.dictionaries()),
        });
        if (mixed) story.mixed = mixed;
      }
      return lang ? projectLanguage(story, lang) : story;
    } catch (error) {
      console.warn("github content provider: getStory fallback", error);
      return this.fallback.getStory(slug, lang);
    }
  }

  async listSlugs(): Promise<string[]> {
    try {
      return (await this.index()).map((entry) => entry.slug);
    } catch {
      return this.fallback.listSlugs();
    }
  }

  async featured(): Promise<StorySummary | null> {
    const stories = await this.listStories();
    return stories.find((story) => story.featured) ?? null;
  }

  async topics(): Promise<string[]> {
    const stories = await this.listStories();
    return [...new Set(stories.flatMap((story) => story.topics))];
  }

  async values(): Promise<string[]> {
    const stories = await this.listStories();
    return [...new Set(stories.flatMap((story) => story.values))];
  }

  async getModeration(): Promise<ModerationState> {
    try {
      const raw = await this.fetchJson("moderation.json");
      return (raw as ModerationState | null) ?? {};
    } catch {
      return {};
    }
  }

  async setModeration(_key: string, _status: ModerationStatus): Promise<void> {
    throw new Error(
      "github provider moderation is a file edit in the content repo",
    );
  }

  /** Canonical document -> the Story shape the reader consumes. */
  private toStory(doc: CanonicalStory): Story {
    const narrationOf = (
      narration: CanonicalStory["pages"][number]["narration"],
    ) =>
      narration
        ? Object.fromEntries(
            Object.entries(narration).flatMap(([lang, unit]) =>
              unit
                ? [
                    [
                      lang,
                      {
                        audio: this.mediaUrl(unit.audio.key),
                        starts: unit.wordStarts,
                      },
                    ] as const,
                  ]
                : [],
            ),
          )
        : undefined;
    return {
      id: doc.id,
      slug: doc.slug,
      level: doc.level,
      audience: doc.audience,
      ageGroup: doc.ageGroup,
      minutes: doc.minutes,
      publishedAt: doc.publishedAt,
      featured: doc.featured,
      topics: doc.topics,
      values: doc.values,
      tags: doc.tags,
      titles: fillLanguages(doc.titles),
      summaries: doc.summaries ? fillLanguages(doc.summaries) : undefined,
      credits: doc.credits,
      coverImage: doc.cover ? this.mediaUrl(doc.cover.key) : undefined,
      availableLanguages: doc.availableLanguages,
      pages: doc.pages.map((page) => ({
        id: page.id,
        image: this.mediaUrl(page.image.key),
        text: fillLanguages(page.text),
        textNikud: page.textNikud,
        glosses: page.glosses.map((gloss) => ({
          forms: fillLanguages(gloss.forms),
          meaning: fillLanguages(gloss.meaning),
        })),
        narration: narrationOf(page.narration),
      })),
      sentences: doc.sentences.map((sentence) => ({
        id: sentence.id,
        text: fillLanguages(sentence.text),
        glosses: sentence.glosses.map((gloss) => ({
          forms: fillLanguages(gloss.forms),
          meaning: fillLanguages(gloss.meaning),
        })),
        narration: narrationOf(sentence.narration),
      })),
      questions: doc.questions.map((question) => ({
        id: question.id,
        prompt: fillLanguages(question.prompt),
        options: fillLanguages(question.options),
        correctIndex: question.correctIndex,
      })),
    } as Story;
  }
}

/**
 * The reader expects every language present; a story may exist in only
 * two. Fill gaps with the first available language so nothing crashes —
 * `availableLanguages` stays truthful for the language picker.
 */
function fillLanguages<T>(map: Partial<Record<Lang, T>>): Record<Lang, T> {
  const first = LANGS.map((lang) => map[lang]).find((v) => v !== undefined);
  return Object.fromEntries(
    LANGS.map((lang) => [lang, map[lang] ?? first]),
  ) as Record<Lang, T>;
}
