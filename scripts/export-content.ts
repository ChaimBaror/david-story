/**
 * Stage 2 of docs/generic-content-architecture.md: export every bundled
 * story to its canonical JSON document under content/, plus the shared
 * characters/concepts dictionaries, an index, and a media manifest
 * (key -> local source file, size, sha256). This is the exact payload an
 * external provider (GitHub content repo / Supabase / MongoDB) will ingest
 * in stage 3, and an independent content backup meanwhile.
 *
 * Run: npm run content:export   (Node >= 22 type stripping, no build step)
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { CARNEGIE_BOOKS } from "../src/lib/data/carnegie-books.ts";
import { GUEST_SERIES_BOOKS } from "../src/lib/data/guest-series.ts";
import { MYSTORY_STORIES } from "../src/lib/data/mystory-stories.ts";
import { NARRATION } from "../src/lib/data/narration.ts";
import { ORIGINAL_PICTURE_BOOKS } from "../src/lib/data/original-picture-books.ts";
import { ORIGINAL_STORIES } from "../src/lib/data/original-stories.ts";
import {
  CharactersDictionarySchema,
  ConceptsDictionarySchema,
  collectMediaKeys,
  toCanonicalStory,
} from "../src/lib/content/canonical.ts";
import { MIXED_SEGMENTS } from "../src/lib/mixed/audio.ts";
import mixedContent from "../src/lib/mixed/content.json" with { type: "json" };
import { StorySchema } from "../src/lib/types.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "content");
const updatedAt = new Date().toISOString();

const stories = [
  ...MYSTORY_STORIES,
  ...ORIGINAL_PICTURE_BOOKS,
  ...ORIGINAL_STORIES,
  ...GUEST_SERIES_BOOKS,
  ...CARNEGIE_BOOKS,
].map((story) => StorySchema.parse(story));

const mixedStories = mixedContent.stories as unknown as Record<string, never>;
const documents = stories.map((story) =>
  toCanonicalStory(story, {
    narration: NARRATION[story.slug],
    mixed: mixedStories[story.slug],
    mixedSegments: MIXED_SEGMENTS[story.slug],
    updatedAt,
  }),
);

const characters = CharactersDictionarySchema.parse(mixedContent.characters);
const concepts = ConceptsDictionarySchema.parse(mixedContent.concepts);

// Media manifest: every referenced key must exist locally today
// (.mp3 keys live on disk as .mp3.b64 until an external provider serves them).
const media: Record<
  string,
  { source: string; bytes: number; sha256: string }
> = {};
for (const doc of documents) {
  for (const key of collectMediaKeys(doc)) {
    const localRel = key.endsWith(".mp3") ? `${key}.b64` : key;
    const source = `public/stories/${localRel}`;
    const abs = join(root, source);
    if (!existsSync(abs)) {
      throw new Error(`missing media file for key ${key}: ${source}`);
    }
    const bytes = readFileSync(abs);
    media[key] = {
      source,
      bytes: bytes.length,
      sha256: createHash("sha256").update(bytes).digest("hex"),
    };
  }
}

mkdirSync(outDir, { recursive: true });
const writeJson = (rel: string, value: unknown) => {
  const abs = join(outDir, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, `${JSON.stringify(value, null, 2)}\n`);
};

for (const doc of documents) {
  writeJson(join("stories", doc.slug, "story.json"), doc);
}
writeJson("characters.json", characters);
writeJson("concepts.json", concepts);
writeJson("media-manifest.json", media);
writeJson("index.json", {
  schemaVersion: 1,
  exportedAt: updatedAt,
  stories: documents.map((doc) => ({
    slug: doc.slug,
    status: doc.status,
    publishedAt: doc.publishedAt,
    updatedAt: doc.updatedAt,
    contentVersion: doc.contentVersion,
    featured: doc.featured,
    level: doc.level,
    audience: doc.audience,
    ageGroup: doc.ageGroup,
    minutes: doc.minutes,
    topics: doc.topics,
    values: doc.values,
    tags: doc.tags,
    titles: doc.titles,
    cover: doc.cover,
    availableLanguages: doc.availableLanguages,
    hasMixed: Boolean(doc.mixed),
  })),
});

console.log(
  `exported ${documents.length} stories, ${Object.keys(media).length} media files, ` +
    `${Object.keys(characters).length} characters, ${concepts.length} concepts -> content/`,
);
