import { STORIES } from "@/lib/data/stories";
import type { ModerationState, ModerationStatus } from "@/lib/moderation";
import {
  StorySchema,
  type Lang,
  type Story,
  type StoryInput,
} from "@/lib/types";
import { matchesStoryFilter, type StoryFilter } from "./filter";
import type { ContentProvider, StorySummary } from "./provider";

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

  async listStories(filter: StoryFilter = {}): Promise<StorySummary[]> {
    return this.stories
      .filter((story) => matchesStoryFilter(story, filter))
      .map(toSummary);
  }

  async getStory(slug: string, lang?: Lang): Promise<Story | null> {
    const story = this.stories.find((s) => s.slug === slug);
    if (!story) return null;
    const withLanguages = {
      ...story,
      availableLanguages: availableLanguages(story),
    };
    return lang ? projectLanguage(withLanguages, lang) : withLanguages;
  }

  async listSlugs(): Promise<string[]> {
    return this.stories.map((story) => story.slug);
  }

  async featured(): Promise<StorySummary | null> {
    const story = this.stories.find((s) => s.featured);
    return story ? toSummary(story) : null;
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

function availableLanguages(story: Story): Lang[] {
  return (["he", "en", "es", "fr"] as const).filter(
    (lang) =>
      story.titles[lang] &&
      story.pages.every((page) => page.text[lang]) &&
      story.sentences.every((sentence) => sentence.text[lang]),
  );
}

function toSummary(story: Story): StorySummary {
  const {
    pages: _pages,
    sentences: _sentences,
    questions: _questions,
    mixed: _mixed,
    ...meta
  } = story;
  return { ...meta, availableLanguages: availableLanguages(story) };
}

/** Keep only one language's text; availableLanguages still lists them all. */
export function projectLanguage(story: Story, lang: Lang): Story {
  const pick = <T,>(map: Partial<Record<Lang, T>> | undefined) =>
    map?.[lang] !== undefined ? { [lang]: map[lang] } : undefined;
  const projectUnit = <U extends { text: Partial<Record<Lang, string>>; glosses: { forms: Partial<Record<Lang, string>>; meaning: Partial<Record<Lang, string>> }[] }>(
    unit: U,
  ): U => ({
    ...unit,
    text: pick(unit.text) ?? {},
    glosses: unit.glosses.map((gloss) => ({
      forms: pick(gloss.forms) ?? {},
      meaning: pick(gloss.meaning) ?? {},
    })),
  });
  return {
    ...story,
    titles: pick(story.titles) ?? {},
    summaries: pick(story.summaries),
    pages: story.pages.map((page) => ({
      ...projectUnit(page),
      textNikud: lang === "he" ? page.textNikud : undefined,
    })),
    sentences: story.sentences.map(projectUnit),
    questions: story.questions.map((question) => ({
      ...question,
      prompt: pick(question.prompt) ?? {},
      options: pick(question.options) ?? {},
    })),
  } as Story;
}
