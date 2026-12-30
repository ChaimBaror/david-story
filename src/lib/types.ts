import { z } from "zod";

export const LANGS = ["en", "es", "fr", "he"] as const;
export const LangSchema = z.enum(LANGS);
export type Lang = z.infer<typeof LangSchema>;

export const LANG_LABELS: Record<Lang, string> = {
  en: "English",
  es: "Español",
  fr: "Français",
  he: "עברית",
};

/** BCP 47 tags for speech synthesis and the `lang` attribute. */
export const SPEECH_LANG: Record<Lang, string> = {
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  he: "he-IL",
};

export function isRtl(lang: Lang): boolean {
  return lang === "he";
}

export const LEVELS = ["A1", "A2", "B1", "B2", "C1"] as const;
export const LevelSchema = z.enum(LEVELS);
export type Level = z.infer<typeof LevelSchema>;

export const AudienceSchema = z.enum(["kids", "adults", "both"]);
export type Audience = z.infer<typeof AudienceSchema>;

export const AGE_GROUPS = ["0-2", "3-5", "6-10", "11-17", "18+"] as const;
export const AgeGroupSchema = z.enum(AGE_GROUPS);
export type AgeGroup = z.infer<typeof AgeGroupSchema>;


const LocalizedText = z.record(LangSchema, z.string().min(1));

export const WordGlossSchema = z.object({
  /** Surface form of the word as it appears in the sentence, per language. */
  forms: LocalizedText,
  /** Translation / explanation of the word, per language. */
  meaning: LocalizedText,
});
export type WordGloss = z.infer<typeof WordGlossSchema>;

export const SentenceSchema = z.object({
  id: z.string().min(1),
  text: LocalizedText,
  audio: z.partialRecord(LangSchema, z.string().min(1)).optional(),
  glosses: z.array(WordGlossSchema).default([]),
});
export type Sentence = z.infer<typeof SentenceSchema>;

/**
 * One illustrated picture-book page: the same content in every language,
 * with the original illustration. `text.he` is the plain Hebrew text and
 * `textNikud` is the same text with vowel points, shown for Hebrew.
 */
export const PageSchema = SentenceSchema.extend({
  image: z.string().regex(/^\/stories\/[a-z0-9-]+\/[a-z0-9-]+\.svg$/),
  textNikud: z.string().min(1).optional(),
});
export type Page = z.infer<typeof PageSchema>;

/**
 * One speech/thought bubble inside a comic panel. The text is the same
 * line in every language; `textNikud` is the Hebrew with vowel points.
 * `side` is where the bubble sits in the panel (reading-start/end), so
 * it stays over its speaker in both RTL and LTR.
 */
export const ComicBubbleSchema = z.object({
  speaker: z.string().min(1),
  text: LocalizedText,
  textNikud: z.string().min(1).optional(),
  side: z.enum(["start", "end"]).default("start"),
  kind: z.enum(["speech", "thought", "shout"]).default("speech"),
});
export type ComicBubble = z.infer<typeof ComicBubbleSchema>;

/**
 * One comic panel: an original illustration with speech bubbles and an
 * optional narrator caption bar. Bubbles/caption are HTML overlays in
 * the comic reader, so they switch language with the story.
 */
export const ComicPanelSchema = z.object({
  id: z.string().min(1),
  image: z.string().regex(/^\/stories\/[a-z0-9-]+\/[a-z0-9-]+\.svg$/),
  caption: LocalizedText.optional(),
  captionNikud: z.string().min(1).optional(),
  bubbles: z.array(ComicBubbleSchema).default([]),
});
export type ComicPanel = z.infer<typeof ComicPanelSchema>;

export const QuestionSchema = z
  .object({
    id: z.string().min(1),
    prompt: LocalizedText,
    options: z.record(LangSchema, z.array(z.string().min(1)).min(2)),
    correctIndex: z.number().int().min(0),
  })
  .refine(
    (q) => LANGS.every((lang) => q.correctIndex < q.options[lang].length),
    { message: "correctIndex must point at an option in every language" },
  )
  .refine(
    (q) =>
      LANGS.every(
        (lang) => q.options[lang].length === q.options.en.length,
      ),
    { message: "every language must have the same number of options" },
  );
export type Question = z.infer<typeof QuestionSchema>;

export const StorySchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  level: LevelSchema,
  audience: AudienceSchema,
  ageGroup: AgeGroupSchema,
  /** Estimated reading time in minutes. */
  minutes: z.number().int().positive(),
  /** ISO publish date (YYYY-MM-DD), shown relatively ("היום", "לפני שבוע"). */
  publishedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  /** Story of the week. */
  featured: z.boolean().default(false),
  topics: z.array(z.string().min(1)).default([]),
  /** Free-form tags (e.g. series / word-topic tags), as in the source standard. */
  tags: z.array(z.string().min(1)).default([]),
  /** Short summary (2–3 sentences) in every language, when authored. */
  summaries: LocalizedText.optional(),
  /** Values / themes to talk about after the story. */
  values: z.array(z.string().min(1)).default([]),
  titles: LocalizedText,
  /** Cover illustration under public/, for picture-book stories. */
  coverImage: z
    .string()
    .regex(/^\/stories\/[a-z0-9-]+\/[a-z0-9-]+\.svg$/)
    .optional(),
  /** Story format: picture book (pages), text story, or kids' comic. */
  format: z.enum(["book", "comic"]).default("book"),
  /** Illustrated pages; when present the reader is a picture book. */
  pages: z.array(PageSchema).default([]),
  /** Comic panels; when present the reader is the comic reader. */
  panels: z.array(ComicPanelSchema).default([]),
  /** Text-only sentences, for stories without illustrations. */
  sentences: z.array(SentenceSchema).default([]),
  questions: z.array(QuestionSchema).default([]),
  credits: z
    .object({
      author: z.string().optional(),
      illustrator: z.string().optional(),
      translator: z.string().optional(),
      license: z.string().optional(),
      source: z.string().optional(),
    })
    .default({}),
}).refine(
  (story) =>
    story.pages.length > 0 ||
    story.sentences.length > 0 ||
    story.panels.length > 0,
  {
    message: "a story needs illustrated pages, text sentences or comic panels",
  },
);
export type Story = z.infer<typeof StorySchema>;
/** Story as authored in data files, before schema defaults are applied. */
export type StoryInput = z.input<typeof StorySchema>;
