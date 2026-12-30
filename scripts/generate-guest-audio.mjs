#!/usr/bin/env node
/**
 * Generate narration for "האורח של דוד" (David's Guest) episodes:
 *  - mixed-mode per-line segments (he/en/ar, narrator vs guest voices)
 *    merged into src/lib/mixed/audio.ts (existing stories preserved),
 *  - regular picture-book page narration (he/en/es/fr) appended to
 *    src/lib/data/narration.ts.
 * Same pipeline as generate-mixed-audio.mjs / generate-original-audio.mjs
 * (tts speed 90, 32kbps mono, .mp3.b64, estimated word starts), but
 * synthesized with a small parallel pool and scoped to guest slugs so
 * existing recordings are never re-made.
 *
 * Usage: node --experimental-strip-types scripts/generate-guest-audio.mjs
 */
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { GUEST_SERIES_BOOKS } from "../src/lib/data/guest-series.ts";

const execFileAsync = promisify(execFile);
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const content = JSON.parse(
  readFileSync(path.join(root, "src/lib/mixed/content.json"), "utf8"),
);
const cacheDir = "/tmp/guest-audio-cache";
mkdirSync(cacheDir, { recursive: true });

const MIXED_LANGS = ["he", "en", "ar"];
const MIXED_VOICES = {
  narrator: { he: "default", en: "avocado_v2:MAI_01", ar: "default" },
  character: {
    he: "avocado_v2:MAI_01",
    en: "avocado_v2:MAI_03",
    ar: "avocado_v2:MAI_01",
  },
};
const PAGE_LANGS = ["he", "en", "es", "fr"];
const PAGE_VOICES = {
  he: "default",
  en: "avocado_v2:MAI_01",
  es: "default",
  fr: "default",
};

function substitute(text, lang) {
  return text.replace(/\{(\w+)(!)?\}/g, (match, key, voc) => {
    if (key === "reader") return content.readerNames.fallback[lang];
    const character = content.characters[key];
    if (!character) return match;
    return voc ? character.vocative[lang] : character.names[lang];
  });
}

async function synthesize(text, lang, voice) {
  const key = createHash("sha256")
    .update(`${lang}|${voice}|90|${text}`)
    .digest("hex")
    .slice(0, 24);
  const cached = path.join(cacheDir, `${key}.mp3`);
  if (!existsSync(cached)) {
    const raw = path.join(cacheDir, `${key}.raw.mp3`);
    try {
      await execFileAsync("/opt/hatch/bin/tts", [
        "speak", "--language", lang, "--voice", voice, "--speed", "90",
        "--text", text, "--output", raw,
      ]);
    } catch (err) {
      // The engine's language detection rejects some lone words
      // (e.g. ar خبز, he קשת); a spoken frame makes it accept them.
      const frame = {
        ar: "أقول: ", he: "אומרים: ", en: "Say: ",
        es: "Di: ", fr: "Dis : ",
      }[lang];
      if (!frame) throw err;
      await execFileAsync("/opt/hatch/bin/tts", [
        "speak", "--language", lang, "--voice", voice, "--speed", "90",
        "--text", `${frame}${text}`, "--output", raw,
      ]);
    }
    await execFileAsync("ffmpeg", [
      "-y", "-v", "error", "-i", raw, "-ac", "1", "-b:a", "32k", cached,
    ]);
  }
  return cached;
}

async function duration(file) {
  const { stdout } = await execFileAsync("ffprobe", [
    "-v", "error", "-show_entries", "format=duration",
    "-of", "csv=p=0", file,
  ]);
  return parseFloat(stdout.trim());
}

function wordStarts(text, total) {
  const words = text.split(/\s+/).filter(Boolean);
  const weights = words.map(
    (w) => w.replace(/[^\p{L}\p{N}]/gu, "").length + 2 +
      (/[.!?؟،,;:]$/.test(w) ? 2 : 0),
  );
  const sum = weights.reduce((a, b) => a + b, 0);
  const start0 = 0.12;
  const usable = Math.max(total - start0 - 0.15, 0.1);
  const starts = [];
  let acc = 0;
  for (const weight of weights) {
    starts.push(Math.round((start0 + (acc / sum) * usable) * 100) / 100);
    acc += weight;
  }
  return starts;
}

/** Run async jobs with bounded concurrency. */
async function pool(jobs, size = 8) {
  let index = 0;
  let done = 0;
  async function worker() {
    while (index < jobs.length) {
      const job = jobs[index++];
      await job();
      done++;
      if (done % 40 === 0) console.log(`${done}/${jobs.length} segments`);
    }
  }
  await Promise.all(Array.from({ length: size }, worker));
}

let fileCount = 0;
let totalBytes = 0;

async function writeSegment(slug, subdir, lang, name, text, voice) {
  const mp3File = await synthesize(text, lang, voice);
  const mp3 = readFileSync(mp3File);
  const dir = path.join(root, "public/stories", slug, "audio", subdir, lang);
  mkdirSync(dir, { recursive: true });
  const b64 = mp3.toString("base64").replace(/(.{76})/g, "$1\n").trimEnd() + "\n";
  writeFileSync(path.join(dir, `${name}.mp3.b64`), b64);
  fileCount++;
  totalBytes += Buffer.byteLength(b64);
  return {
    audio: `/stories/${slug}/audio/${subdir ? `${subdir}/` : ""}${lang}/${name}.mp3.b64`,
    starts: wordStarts(text, await duration(mp3File)),
  };
}

// ---- mixed segments, merged into src/lib/mixed/audio.ts ----
const audioTsPath = path.join(root, "src/lib/mixed/audio.ts");
const audioTs = readFileSync(audioTsPath, "utf8");
function extractMap(name) {
  const match = audioTs.match(
    new RegExp(`${name}[^=]*= (\\{[\\s\\S]*?\\n\\});`),
  );
  return match ? JSON.parse(match[1]) : {};
}
const segments = extractMap("MIXED_SEGMENTS");
const conceptAudio = extractMap("CONCEPT_AUDIO");

const guestSlugs = GUEST_SERIES_BOOKS.map((b) => b.slug);
const jobs = [];

for (const slug of guestSlugs) {
  const story = content.stories[slug];
  if (!story) throw new Error(`mixed story missing for ${slug}`);
  segments[slug] = {};
  for (const page of story.pages) {
    for (const line of page.lines) {
      segments[slug][line.id] = {};
      const voiceKind = line.speaker === "narrator" ? "narrator" : "character";
      for (const lang of MIXED_LANGS) {
        const fullText = substitute(
          line.audioText?.[lang] ?? line.text[lang], lang,
        );
        jobs.push(async () => {
          segments[slug][line.id][lang] = await writeSegment(
            slug, "mixed", lang, line.id, fullText,
            MIXED_VOICES[voiceKind][lang],
          );
        });
        if (line.short) {
          const shortText = substitute(line.short[lang], lang);
          if (shortText !== fullText) {
            segments[slug][`${line.id}-short`] ??= {};
            jobs.push(async () => {
              segments[slug][`${line.id}-short`][lang] = await writeSegment(
                slug, "mixed", lang, `${line.id}-short`, shortText,
                MIXED_VOICES[voiceKind][lang],
              );
            });
          }
        }
      }
    }
  }
  for (const conceptId of story.concepts) {
    const concept = content.concepts.find((c) => c.id === conceptId);
    conceptAudio[conceptId] ??= {};
    for (const lang of MIXED_LANGS) {
      if (conceptAudio[conceptId][lang]) continue; // e.g. hello exists
      jobs.push(async () => {
        conceptAudio[conceptId][lang] = await writeSegment(
          slug, "mixed", lang, `concept-${conceptId}`,
          concept.forms[lang], MIXED_VOICES.character[lang],
        );
      });
    }
  }
}

// ---- regular page narration, appended to src/lib/data/narration.ts ----
const narrationPath = path.join(root, "src/lib/data/narration.ts");
let narration = readFileSync(narrationPath, "utf8");
const pageEntries = {};

for (const story of GUEST_SERIES_BOOKS) {
  const entry = {};
  pageEntries[story.slug] = entry;
  for (const lang of PAGE_LANGS) {
    entry[lang] = new Array(story.pages.length);
    story.pages.forEach((page, i) => {
      const name = `page-${String(i + 1).padStart(2, "0")}`;
      const text =
        lang === "he" && page.textNikud ? page.textNikud : page.text[lang];
      jobs.push(async () => {
        entry[lang][i] = await writeSegment(
          story.slug, "", lang, name, text, PAGE_VOICES[lang],
        );
      });
    });
  }
}

await pool(jobs);

const out = `import type { StoryLang } from "./core";

/**
 * GENERATED by scripts/generate-mixed-audio.mjs and
 * scripts/generate-guest-audio.mjs — do not edit by hand.
 * Per-line narration segments for mixed-language stories (he/en/ar,
 * narrator vs character voices), delivered as .mp3.b64 text like the
 * main narration. Word starts are estimated from duration/word length.
 * Lines whose displayed text contains the reader's name are recorded
 * without it (audioText in content.json); the name is text-highlighted.
 */
export interface MixedSegment {
  audio: string;
  starts: number[];
}

export const MIXED_SEGMENTS: Record<
  string,
  Record<string, Partial<Record<StoryLang, MixedSegment>>>
> = ${JSON.stringify(segments, null, 1)};

export const CONCEPT_AUDIO: Record<
  string,
  Partial<Record<StoryLang, MixedSegment>>
> = ${JSON.stringify(conceptAudio, null, 1)};
`;
writeFileSync(audioTsPath, out);

for (const story of GUEST_SERIES_BOOKS) {
  if (narration.includes(`"${story.slug}":`)) {
    console.log(`${story.slug} already in narration.ts, skipping insert`);
    continue;
  }
  const block = ` ${JSON.stringify(story.slug)}: ${JSON.stringify(pageEntries[story.slug], null, 1)
    .split("\n")
    .map((line, i) => (i === 0 ? line : ` ${line}`))
    .join("\n")}`;
  narration = narration.replace(/\n \}\n\};\s*$/, `\n },\n${block}\n};\n`);
}
writeFileSync(narrationPath, narration);
console.log(`wrote ${fileCount} audio files, ${totalBytes} b64 bytes total`);
