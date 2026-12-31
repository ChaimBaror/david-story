import { z } from "zod";
import type {
  CharacterNames,
  Concept,
  Dosage,
  MixedBundle,
  StoryLang,
} from "../mixed/core.ts";
import {
  AgeGroupSchema,
  AudienceSchema,
  LangSchema,
  LevelSchema,
  type Story,
} from "../types.ts";

/**
 * Canonical story document (docs/generic-content-architecture.md §4.2).
 * One provider-independent JSON document per story: every external provider
 * (GitHub repo / Supabase / MongoDB) stores exactly this shape, media is a
 * logical key only, and the provider builds the public URL from the key.
 */

export const STORY_LANGS_CANONICAL = ["he", "en", "es", "fr", "ar"] as const;
const StoryLangSchema = z.enum(STORY_LANGS_CANONICAL);
/**
 * Language maps are open/partial: a story may exist in only two languages
 * (e.g. he+en) and gain another later by adding values only — no schema
 * change. At least one language must be present.
 */
const LocalizedStoryText = z
  .partialRecord(StoryLangSchema, z.string().min(1))
  .refine((map) => Object.keys(map).length > 0, {
    message: "at least one language is required",
  });
const LocalizedText = z
  .partialRecord(LangSchema, z.string().min(1))
  .refine((map) => Object.keys(map).length > 0, {
    message: "at least one language is required",
  });

const CanonicalGlossSchema = z.object({
  forms: LocalizedText,
  meaning: LocalizedText,
});

const CanonicalQuestionSchema = z
  .object({
    id: z.string().min(1),
    prompt: LocalizedText,
    options: z.partialRecord(
      LangSchema,
      z.array(z.string().min(1)).min(2),
    ),
    correctIndex: z.number().int().min(0),
  })
  .refine(
    (q) =>
      Object.values(q.options).every(
        (options) => options && q.correctIndex < options.length,
      ),
    { message: "correctIndex must point at an option in every present language" },
  )
  .refine(
    (q) => {
      const lengths = Object.values(q.options).map((o) => o?.length);
      return lengths.length > 0 && lengths.every((n) => n === lengths[0]);
    },
    { message: "every present language must have the same number of options" },
  );

export const MediaRefSchema = z.object({
  /** Logical key "<slug>/<path>", stable across providers. */
  key: z.string().regex(/^[a-z0-9-]+\/[a-z0-9./-]+$/),
  mime: z.string().min(1),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  durationSec: z.number().positive().optional(),
});
export type MediaRef = z.infer<typeof MediaRefSchema>;

const NarrationSchema = z.partialRecord(
  LangSchema,
  z.object({
    audio: MediaRefSchema,
    /** Word start times in seconds, for highlighting. */
    wordStarts: z.array(z.number().min(0)),
  }),
);

const CanonicalPageSchema = z.object({
  id: z.string().min(1),
  image: MediaRefSchema,
  text: LocalizedText,
  textNikud: z.string().min(1).optional(),
  glosses: z.array(CanonicalGlossSchema).default([]),
  narration: NarrationSchema.optional(),
});

const CanonicalSentenceSchema = z.object({
  id: z.string().min(1),
  text: LocalizedText,
  glosses: z.array(CanonicalGlossSchema).default([]),
  narration: NarrationSchema.optional(),
});

const MixedLineSchema = z.object({
  id: z.string().min(1),
  /** 0-based page index this line belongs to. */
  pageIndex: z.number().int().min(0),
  /** "narrator" or a character id from the shared characters dictionary. */
  speaker: z.string().min(1),
  /** Dosage (1-4) from which this line flips to the target language. */
  minDosage: z.number().int().min(1).max(4),
  concepts: z.array(z.string()).default([]),
  text: LocalizedStoryText,
  short: LocalizedStoryText.optional(),
  audio: z
    .partialRecord(
      StoryLangSchema,
      z.object({ audio: MediaRefSchema, wordStarts: z.array(z.number().min(0)) }),
    )
    .optional(),
  /** Recording of the `short` greeting version, when it differs. */
  shortAudio: z
    .partialRecord(
      StoryLangSchema,
      z.object({ audio: MediaRefSchema, wordStarts: z.array(z.number().min(0)) }),
    )
    .optional(),
});

export const CanonicalStorySchema = z
  .object({
    schemaVersion: z.literal(1),
    contentVersion: z.number().int().positive(),
    id: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    status: z.enum(["draft", "pending", "approved", "hidden", "deleted"]),
    publishedAt: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
    updatedAt: z.string().min(1),
    featured: z.boolean().default(false),
    /** Derived from the content (titles/pages), never authored by hand. */
    availableLanguages: z.array(LangSchema).min(1),
    level: LevelSchema,
    audience: AudienceSchema,
    ageGroup: AgeGroupSchema,
    minutes: z.number().int().positive(),
    topics: z.array(z.string().min(1)).default([]),
    values: z.array(z.string().min(1)).default([]),
    tags: z.array(z.string().min(1)).default([]),
    titles: LocalizedText,
    summaries: LocalizedText.optional(),
    credits: z
      .object({
        author: z.string().optional(),
        illustrator: z.string().optional(),
        translator: z.string().optional(),
        license: z.string().optional(),
        source: z.string().optional(),
      })
      .default({}),
    cover: MediaRefSchema.optional(),
    pages: z.array(CanonicalPageSchema).default([]),
    sentences: z.array(CanonicalSentenceSchema).default([]),
    questions: z.array(CanonicalQuestionSchema).default([]),
    mixed: z
      .object({
        topic: z.string().min(1),
        titles: LocalizedStoryText,
        concepts: z.array(z.string()).default([]),
        lines: z.array(MixedLineSchema),
        /**
         * Optional per-story transliteration entries (token -> how it
         * is read in Hebrew / Latin letters), merged over the bundled
         * table by the reader.
         */
        transliteration: z
          .record(
            z.string(),
            z.object({
              he: z.string().optional(),
              latin: z.string().optional(),
            }),
          )
          .optional(),
      })
      .optional(),
  })
  .refine((story) => story.pages.length > 0 || story.sentences.length > 0, {
    message: "a story needs illustrated pages or text sentences",
  });
export type CanonicalStory = z.infer<typeof CanonicalStorySchema>;

/** Shared dictionaries, stored once next to the story documents. */
export const CharactersDictionarySchema = z.record(
  z.string(),
  z.object({ names: LocalizedStoryText, vocative: LocalizedStoryText }),
);
export const ConceptsDictionarySchema = z.array(
  z.object({
    id: z.string().min(1),
    topic: z.string().min(1),
    forms: LocalizedStoryText,
    variants: z.partialRecord(StoryLangSchema, z.array(z.string())),
  }),
);
export type CharactersDictionary = z.infer<typeof CharactersDictionarySchema>;
export type ConceptsDictionary = z.infer<typeof ConceptsDictionarySchema>;

/**
 * The mixed reader expects every story language present; a document may
 * carry only some. Fill gaps with the first available language, the
 * same approach the GitHub provider uses for story text.
 */
function fillStoryLanguages(
  map: Partial<Record<StoryLang, string>>,
): Record<StoryLang, string> {
  const first = STORY_LANGS_CANONICAL.map((lang) => map[lang]).find(
    (v) => v !== undefined,
  );
  return Object.fromEntries(
    STORY_LANGS_CANONICAL.map((lang) => [lang, map[lang] ?? first]),
  ) as Record<StoryLang, string>;
}

/**
 * Canonical mixed block -> the MixedBundle the reader consumes, with
 * media keys resolved through the provider's mediaUrl and only the
 * character/concept dictionary entries this story references (speakers,
 * {character} placeholders, taught concepts). Returns undefined when
 * the document has no mixed lines. Missing dictionary entries are not
 * an error: the reader merges the bundle over its bundled local maps.
 */
export function mixedBundleFromCanonical(
  doc: CanonicalStory,
  options: {
    mediaUrl: (key: string) => string;
    characters?: CharactersDictionary;
    concepts?: ConceptsDictionary;
  },
): MixedBundle | undefined {
  const mixed = doc.mixed;
  if (!mixed || mixed.lines.length === 0) return undefined;
  const { mediaUrl } = options;

  const pageCount = Math.max(...mixed.lines.map((line) => line.pageIndex)) + 1;
  const pages = Array.from({ length: pageCount }, (_, pageIndex) => ({
    // The mixed page shows the story's own illustration for that page;
    // lines past the illustrated pages fall back to the cover.
    image: doc.pages[pageIndex]
      ? mediaUrl(doc.pages[pageIndex].image.key)
      : doc.cover
        ? mediaUrl(doc.cover.key)
        : "",
    lines: mixed.lines
      .filter((line) => line.pageIndex === pageIndex)
      .map((line) => ({
        id: line.id,
        speaker: line.speaker,
        minDosage: line.minDosage as Dosage,
        concepts: line.concepts,
        text: fillStoryLanguages(line.text),
        ...(line.short ? { short: fillStoryLanguages(line.short) } : {}),
      })),
  }));

  const segments: MixedBundle["segments"] = {};
  for (const line of mixed.lines) {
    for (const [key, audio] of [
      [line.id, line.audio],
      [`${line.id}-short`, line.shortAudio],
    ] as const) {
      if (!audio) continue;
      const byLang = Object.fromEntries(
        Object.entries(audio).flatMap(([lang, unit]) =>
          unit
            ? [
                [
                  lang,
                  { audio: mediaUrl(unit.audio.key), starts: unit.wordStarts },
                ] as const,
              ]
            : [],
        ),
      );
      if (Object.keys(byLang).length > 0) segments[key] = byLang;
    }
  }

  const referencedCharacters = new Set<string>();
  for (const line of mixed.lines) {
    if (line.speaker !== "narrator") referencedCharacters.add(line.speaker);
    for (const text of [
      ...Object.values(line.text),
      ...Object.values(line.short ?? {}),
    ]) {
      for (const match of text.matchAll(/\{(\w+)!?\}/g)) {
        referencedCharacters.add(match[1]);
      }
    }
  }
  const characters: Record<string, CharacterNames> = {};
  for (const id of referencedCharacters) {
    const entry = options.characters?.[id];
    if (entry) {
      characters[id] = {
        names: fillStoryLanguages(entry.names),
        vocative: fillStoryLanguages(entry.vocative),
      };
    }
  }

  const referencedConcepts = new Set([
    ...mixed.concepts,
    ...mixed.lines.flatMap((line) => line.concepts),
  ]);
  const concepts: Concept[] = (options.concepts ?? [])
    .filter((concept) => referencedConcepts.has(concept.id))
    .map((concept) => ({
      id: concept.id,
      topic: concept.topic,
      forms: fillStoryLanguages(concept.forms),
      variants: Object.fromEntries(
        STORY_LANGS_CANONICAL.map((lang) => [
          lang,
          concept.variants[lang] ?? [],
        ]),
      ) as Record<StoryLang, string[]>,
    }));

  return {
    story: {
      topic: mixed.topic,
      titles: fillStoryLanguages(mixed.titles),
      concepts: mixed.concepts,
      pages,
    },
    segments,
    characters,
    concepts,
    ...(mixed.transliteration
      ? { transliteration: mixed.transliteration }
      : {}),
  };
}

/** "/stories/<slug>/audio/he/page-01.mp3.b64" -> "<slug>/audio/he/page-01.mp3" */
export function mediaKeyFromLocalPath(path: string): string {
  const key = path.replace(/^\/stories\//, "").replace(/\.mp3\.b64$/, ".mp3");
  if (key === path || key.startsWith("/")) {
    throw new Error(`not a local story media path: ${path}`);
  }
  return key;
}

function mimeFor(key: string): string {
  if (key.endsWith(".svg")) return "image/svg+xml";
  if (key.endsWith(".mp3")) return "audio/mpeg";
  if (key.endsWith(".webp")) return "image/webp";
  if (key.endsWith(".png")) return "image/png";
  throw new Error(`unknown media type for key: ${key}`);
}

export function mediaRefFromLocalPath(path: string): MediaRef {
  const key = mediaKeyFromLocalPath(path);
  return { key, mime: mimeFor(key) };
}

interface NarrationUnitLike {
  audio: string;
  starts: number[];
}
interface MixedStoryLike {
  topic: string;
  titles: Record<string, string>;
  concepts: string[];
  pages: {
    image: string;
    lines: {
      id: string;
      speaker: string;
      minDosage: number;
      concepts: string[];
      text: Record<string, string>;
      short?: Record<string, string>;
    }[];
  }[];
}

/**
 * Build the canonical document for one bundled story, folding in narration
 * (src/lib/data/narration.ts) and mixed-mode content (src/lib/mixed) that
 * today live in separate maps keyed by slug.
 */
export function toCanonicalStory(
  story: Story,
  extras: {
    narration?: Partial<Record<string, NarrationUnitLike[]>>;
    mixed?: MixedStoryLike;
    mixedSegments?: Record<
      string,
      Partial<Record<string, NarrationUnitLike>>
    >;
    updatedAt: string;
  },
): CanonicalStory {
  const narrationFor = (index: number) => {
    if (!extras.narration) return undefined;
    const entries = Object.entries(extras.narration).flatMap(([lang, units]) => {
      const unit = units?.[index];
      return unit
        ? [
            [
              lang,
              {
                audio: mediaRefFromLocalPath(unit.audio),
                wordStarts: unit.starts,
              },
            ] as const,
          ]
        : [];
    });
    return entries.length > 0 ? Object.fromEntries(entries) : undefined;
  };

  const mixed = extras.mixed
    ? {
        topic: extras.mixed.topic,
        titles: extras.mixed.titles,
        concepts: extras.mixed.concepts,
        lines: extras.mixed.pages.flatMap((page, pageIndex) =>
          page.lines.map((line) => {
            const segments = extras.mixedSegments?.[line.id];
            const audio = segments
              ? Object.fromEntries(
                  Object.entries(segments).flatMap(([lang, unit]) =>
                    unit
                      ? [
                          [
                            lang,
                            {
                              audio: mediaRefFromLocalPath(unit.audio),
                              wordStarts: unit.starts,
                            },
                          ] as const,
                        ]
                      : [],
                  ),
                )
              : undefined;
            return {
              id: line.id,
              pageIndex,
              speaker: line.speaker,
              minDosage: line.minDosage,
              concepts: line.concepts,
              text: line.text,
              ...(line.short ? { short: line.short } : {}),
              ...(audio && Object.keys(audio).length > 0 ? { audio } : {}),
            };
          }),
        ),
      }
    : undefined;

  const availableLanguages = (
    ["he", "en", "es", "fr"] as const
  ).filter(
    (lang) =>
      story.titles[lang] &&
      (story.pages.length === 0 ||
        story.pages.every((page) => page.text[lang])) &&
      (story.sentences.length === 0 ||
        story.sentences.every((sentence) => sentence.text[lang])),
  );

  return CanonicalStorySchema.parse({
    schemaVersion: 1,
    availableLanguages,
    contentVersion: 1,
    id: story.id,
    slug: story.slug,
    status: "approved",
    publishedAt: story.publishedAt,
    updatedAt: extras.updatedAt,
    featured: story.featured,
    level: story.level,
    audience: story.audience,
    ageGroup: story.ageGroup,
    minutes: story.minutes,
    topics: story.topics,
    values: story.values,
    tags: story.tags,
    titles: story.titles,
    summaries: story.summaries,
    credits: story.credits,
    cover: story.coverImage
      ? mediaRefFromLocalPath(story.coverImage)
      : undefined,
    pages: story.pages.map((page, index) => ({
      id: page.id,
      image: mediaRefFromLocalPath(page.image),
      text: page.text,
      textNikud: page.textNikud,
      glosses: page.glosses,
      narration: narrationFor(index),
    })),
    sentences: story.sentences.map((sentence, index) => ({
      id: sentence.id,
      text: sentence.text,
      glosses: sentence.glosses,
      narration: narrationFor(index),
    })),
    questions: story.questions,
    mixed,
  });
}

/** Every media key referenced by a canonical document. */
export function collectMediaKeys(story: CanonicalStory): string[] {
  const keys = new Set<string>();
  if (story.cover) keys.add(story.cover.key);
  for (const page of story.pages) {
    keys.add(page.image.key);
    for (const unit of Object.values(page.narration ?? {})) {
      if (unit) keys.add(unit.audio.key);
    }
  }
  for (const sentence of story.sentences) {
    for (const unit of Object.values(sentence.narration ?? {})) {
      if (unit) keys.add(unit.audio.key);
    }
  }
  for (const line of story.mixed?.lines ?? []) {
    for (const unit of Object.values(line.audio ?? {})) {
      if (unit) keys.add(unit.audio.key);
    }
    for (const unit of Object.values(line.shortAudio ?? {})) {
      if (unit) keys.add(unit.audio.key);
    }
  }
  return [...keys].sort();
}

/** Languages a canonical document actually has content in, derived from titles+pages. */
export function availableLanguagesOf(
  doc: Pick<CanonicalStory, "titles" | "pages" | "sentences">,
): string[] {
  return (["he", "en", "es", "fr"] as const).filter(
    (lang) =>
      doc.titles[lang] &&
      (doc.pages.length === 0 || doc.pages.every((page) => page.text[lang])) &&
      (doc.sentences.length === 0 ||
        doc.sentences.every((sentence) => sentence.text[lang])),
  );
}
