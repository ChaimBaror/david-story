import content from "./content.json";

/**
 * Mixed-language stories: a story in the reader's base language that
 * gradually inserts the target language. Content is authored once as
 * speaker-tagged lines in all five story languages (see content.json and
 * docs/mixed-language-stories.md); the reader composes each page from
 * (base, target, dosage). Arabic is a story-content language only for
 * now — the UI stays he/en/es/fr.
 */
export const STORY_LANGS = ["he", "en", "es", "fr", "ar"] as const;
export type StoryLang = (typeof STORY_LANGS)[number];

export const STORY_LANG_LABELS: Record<StoryLang, string> = {
  he: "עברית",
  en: "English",
  es: "Español",
  fr: "Français",
  ar: "العربية",
};

export const STORY_SPEECH_LANG: Record<StoryLang, string> = {
  he: "he-IL",
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  ar: "ar-EG",
};

export function isRtlStory(lang: StoryLang): boolean {
  return lang === "he" || lang === "ar";
}

/** Dosage ladder: 1 greeting words, 2 character sentences, 3 some narrator, 4 all target. */
export type Dosage = 1 | 2 | 3 | 4;

export type LocalizedStoryText = Record<StoryLang, string>;

export interface MixedLine {
  id: string;
  /** "narrator" or a character id from content.characters. */
  speaker: string;
  /** Dosage from which this line is spoken in the target language. */
  minDosage: 1 | 2 | 3 | 4;
  concepts: string[];
  text: LocalizedStoryText;
  /** Greeting-word version shown/spoken in target at dosage 1. */
  short?: LocalizedStoryText;
}

export interface MixedPage {
  image: string;
  lines: MixedLine[];
}

export interface MixedStory {
  topic: string;
  titles: LocalizedStoryText;
  concepts: string[];
  pages: MixedPage[];
}

export interface Concept {
  id: string;
  topic: string;
  forms: LocalizedStoryText;
  variants: Record<StoryLang, string[]>;
}

export interface CharacterNames {
  names: LocalizedStoryText;
  vocative: LocalizedStoryText;
}

/** One recorded narration segment for a mixed line, with word timings. */
export interface MixedSegment {
  audio: string;
  starts: number[];
}

export type TransliterationTable = Record<
  string,
  { he?: string; latin?: string }
>;

/**
 * Mixed-mode payload attached to a story by an external content
 * provider (e.g. the GitHub content repo): the mixed story itself, its
 * per-line narration segments (keyed by line id, plus `<lineId>-short`
 * for the dosage-1 greeting version), and the character/concept
 * dictionary entries this story references. Media URLs are already
 * resolved by the provider. The reader merges this over the bundled
 * local maps, so bundled stories keep working unchanged and a story
 * that exists only in the content repo still gets mixed mode.
 */
export interface MixedBundle {
  story: MixedStory;
  segments: Record<string, Partial<Record<StoryLang, MixedSegment>>>;
  characters: Record<string, CharacterNames>;
  concepts: Concept[];
  transliteration?: TransliterationTable;
}

export const CHARACTERS = content.characters as unknown as Record<
  string,
  CharacterNames
>;
export const CONCEPTS = content.concepts as unknown as Concept[];
export const MIXED_STORIES = content.stories as unknown as Record<
  string,
  MixedStory
>;

const TRANSLITERATION = content.transliteration as unknown as Record<
  string,
  { he?: string; latin?: string }
>;

/** Replace {character} and {character!} (vocative) placeholders. */
export function substituteNames(
  text: string,
  lang: StoryLang,
  characters: Record<string, CharacterNames> = CHARACTERS,
): string {
  return text.replace(/\{(\w+)(!)?\}/g, (match, key: string, voc: string) => {
    const character = characters[key];
    if (!character) return match;
    return voc ? character.vocative[lang] : character.names[lang];
  });
}

export interface RenderedLine {
  lineId: string;
  speaker: string;
  /** Language this line is actually shown/spoken in. */
  lang: StoryLang;
  isTarget: boolean;
  /** True when the dosage-1 short greeting version is used. */
  isShort: boolean;
  text: string;
  /** Text actually spoken; same as text (kept for the player). */
  audioText: string;
  concepts: string[];
}

/**
 * Compose one page for a (base, target, dosage) triple.
 * Character lines flip to the target language at their minDosage
 * (greetings first as short words at dosage 1); narrator lines flip at
 * dosage 3 (some) or 4 (all). No mid-sentence word swapping, so no
 * broken grammar in any pair.
 */
export function composePage(
  page: MixedPage,
  base: StoryLang,
  target: StoryLang,
  dosage: Dosage,
  characters: Record<string, CharacterNames> = CHARACTERS,
): RenderedLine[] {
  return page.lines.map((line) => {
    let lang: StoryLang = base;
    let isShort = false;
    if (base === target || dosage === 4 || dosage >= line.minDosage) {
      lang = target;
    } else if (dosage === 1 && line.speaker !== "narrator" && line.short) {
      lang = target;
      isShort = true;
    }
    const raw = isShort && line.short ? line.short[lang] : line.text[lang];
    const rawAudio = raw;
    return {
      lineId: line.id,
      speaker: line.speaker,
      lang,
      isTarget: lang === target && base !== target,
      isShort,
      text: substituteNames(raw, lang, characters),
      audioText: substituteNames(rawAudio, lang, characters),
      concepts: line.concepts,
    };
  });
}

type Script = "hebrew" | "arabic" | "latin";

function scriptOf(lang: StoryLang): Script {
  if (lang === "he") return "hebrew";
  if (lang === "ar") return "arabic";
  return "latin";
}

/** Transliteration is shown only when base and target use different scripts. */
export function needsTransliteration(
  base: StoryLang,
  target: StoryLang,
): boolean {
  return scriptOf(base) !== scriptOf(target);
}

const PUNCT = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

export function stripPunct(token: string): string {
  return token.replace(PUNCT, "");
}

/**
 * How a target-language token is read in the base script, or undefined
 * when the pair needs no transliteration or the token is not in the
 * vocabulary table (only concept/greeting words are transliterated).
 */
export function transliterationFor(
  token: string,
  base: StoryLang,
  target: StoryLang,
  extra?: TransliterationTable,
): string | undefined {
  if (!needsTransliteration(base, target)) return undefined;
  const key = stripPunct(token).toLowerCase();
  // A provider-supplied entry wins; the bundled table is the fallback.
  const entry = extra?.[key] ?? TRANSLITERATION[key];
  if (!entry) return undefined;
  return scriptOf(base) === "hebrew" ? entry.he : entry.latin;
}

/** Concept id a target-language token belongs to, for highlighting. */
export function conceptForToken(
  token: string,
  lang: StoryLang,
  conceptIds: string[],
  concepts: Concept[] = CONCEPTS,
): string | undefined {
  const clean = stripPunct(token).toLowerCase();
  for (const concept of concepts) {
    if (!conceptIds.includes(concept.id)) continue;
    if (
      (concept.variants[lang] ?? []).some((v) => v.toLowerCase() === clean)
    ) {
      return concept.id;
    }
  }
  return undefined;
}

export function conceptById(
  id: string,
  concepts: Concept[] = CONCEPTS,
): Concept | undefined {
  return concepts.find((c) => c.id === id);
}
