#!/usr/bin/env node
/**
 * Generate per-line narration segments for mixed-language stories.
 *
 * Reads src/lib/mixed/content.json, synthesizes every line (and dosage-1
 * short greeting, and concept word) in he/en/ar with two voices —
 * narrator vs character — re-encodes to 64kbps mono, estimates word
 * start times from duration/word length (same method as narration.ts),
 * writes .mp3.b64 text files under public/stories/<slug>/audio/mixed/
 * and the segment map src/lib/mixed/audio.ts.
 *
 * Voices: narrator he=default, en=Aria, ar=default(Helio);
 *         character he=Aria, en=Helio, ar=Aria. Speed 90.
 * Arabic TTS verified working 2026-12-30 (--language ar).
 * Raw MP3s are cached in /tmp/mixed-audio-cache keyed by text+voice+lang,
 * so re-runs only synthesize what changed.
 *
 * Usage: node scripts/generate-mixed-audio.mjs
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const content = JSON.parse(
  readFileSync(path.join(root, "src/lib/mixed/content.json"), "utf8"),
);
const cacheDir = "/tmp/mixed-audio-cache";
mkdirSync(cacheDir, { recursive: true });

const AUDIO_LANGS = ["he", "en", "ar"];
const VOICES = {
  narrator: { he: "default", en: "avocado_v2:MAI_01", ar: "default" },
  character: {
    he: "avocado_v2:MAI_01",
    en: "avocado_v2:MAI_03",
    ar: "avocado_v2:MAI_01",
  },
};

function substitute(text, lang) {
  return text.replace(/\{(\w+)(!)?\}/g, (match, key, voc) => {
    if (key === "reader") return content.readerNames.fallback[lang];
    const character = content.characters[key];
    if (!character) return match;
    return voc ? character.vocative[lang] : character.names[lang];
  });
}

function synthesize(text, lang, voice) {
  const key = createHash("sha256")
    .update(`${lang}|${voice}|90|${text}`)
    .digest("hex")
    .slice(0, 24);
  const cached = path.join(cacheDir, `${key}.mp3`);
  if (!existsSync(cached)) {
    const raw = path.join(cacheDir, `${key}.raw.mp3`);
    execFileSync(
      "/opt/hatch/bin/tts",
      [
        "speak",
        "--language", lang,
        "--voice", voice,
        "--speed", "90",
        "--text", text,
        "--output", raw,
      ],
      { stdio: ["ignore", "pipe", "inherit"] },
    );
    // tts resolves relative output paths against ~/workspace; ours is absolute.
    execFileSync("ffmpeg", [
      "-y", "-v", "error", "-i", raw,
      "-ac", "1", "-b:a", "64k", cached,
    ]);
  }
  return cached;
}

function duration(file) {
  const out = execFileSync("ffprobe", [
    "-v", "error", "-show_entries", "format=duration",
    "-of", "csv=p=0", file,
  ]);
  return parseFloat(out.toString().trim());
}

/** Estimated word starts: duration distributed by word length + punctuation pauses. */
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

function writeSegment(slug, lang, name, text, voice) {
  const mp3File = synthesize(text, lang, voice);
  const mp3 = readFileSync(mp3File);
  const dir = path.join(root, "public/stories", slug, "audio/mixed", lang);
  mkdirSync(dir, { recursive: true });
  const b64 = mp3.toString("base64").replace(/(.{76})/g, "$1\n").trimEnd() + "\n";
  writeFileSync(path.join(dir, `${name}.mp3.b64`), b64);
  return {
    audio: `/stories/${slug}/audio/mixed/${lang}/${name}.mp3.b64`,
    starts: wordStarts(text, duration(mp3File)),
    bytes: Buffer.byteLength(b64),
  };
}

const segments = {}; // slug -> lineId -> lang -> {audio, starts}
const conceptAudio = {}; // conceptId -> lang -> {audio, starts}
let fileCount = 0;
let totalBytes = 0;

for (const [slug, story] of Object.entries(content.stories)) {
  segments[slug] = {};
  for (const page of story.pages) {
    for (const line of page.lines) {
      segments[slug][line.id] = {};
      const voiceKind = line.speaker === "narrator" ? "narrator" : "character";
      for (const lang of AUDIO_LANGS) {
        const fullText = substitute(line.audioText?.[lang] ?? line.text[lang], lang);
        const seg = writeSegment(slug, lang, line.id, fullText, VOICES[voiceKind][lang]);
        segments[slug][line.id][lang] = { audio: seg.audio, starts: seg.starts };
        fileCount++; totalBytes += seg.bytes;
        if (line.short) {
          const shortText = substitute(line.short[lang], lang);
          if (shortText !== fullText) {
            const shortSeg = writeSegment(
              slug, lang, `${line.id}-short`, shortText, VOICES[voiceKind][lang],
            );
            segments[slug][`${line.id}-short`] ??= {};
            segments[slug][`${line.id}-short`][lang] = {
              audio: shortSeg.audio, starts: shortSeg.starts,
            };
            fileCount++; totalBytes += shortSeg.bytes;
          }
        }
      }
      console.log(`line ${line.id} done`);
    }
  }
  for (const conceptId of story.concepts) {
    const concept = content.concepts.find((c) => c.id === conceptId);
    conceptAudio[conceptId] = {};
    for (const lang of AUDIO_LANGS) {
      const seg = writeSegment(
        slug, lang, `concept-${conceptId}`,
        concept.forms[lang], VOICES.character[lang],
      );
      conceptAudio[conceptId][lang] = { audio: seg.audio, starts: seg.starts };
      fileCount++; totalBytes += seg.bytes;
    }
    console.log(`concept ${conceptId} done`);
  }
}

const out = `import type { StoryLang } from "./core";

/**
 * GENERATED by scripts/generate-mixed-audio.mjs — do not edit by hand.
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
writeFileSync(path.join(root, "src/lib/mixed/audio.ts"), out);
console.log(`wrote ${fileCount} segment files, ${totalBytes} b64 bytes total`);
