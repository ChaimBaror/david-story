#!/usr/bin/env node
/**
 * Generate narration for the original Sipurei Dod picture books
 * (src/lib/data/original-picture-books.ts) in he/en/es/fr.
 *
 * Same pipeline as scripts/generate-mixed-audio.mjs: /opt/hatch/bin/tts
 * at speed 90, re-encoded 64kbps mono, delivered as .mp3.b64 text files
 * under public/stories/<slug>/audio/<lang>/, word starts estimated from
 * duration/word length. Entries are appended to src/lib/data/narration.ts
 * (skipped if the slug is already there). Raw MP3s are cached in
 * /tmp/original-audio-cache keyed by text+voice+lang.
 *
 * Usage: node --experimental-strip-types scripts/generate-original-audio.mjs
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ORIGINAL_PICTURE_BOOKS } from "../src/lib/data/original-picture-books.ts";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const cacheDir = "/tmp/original-audio-cache";
mkdirSync(cacheDir, { recursive: true });

const LANGS = ["he", "en", "es", "fr"];
const VOICES = { he: "default", en: "avocado_v2:MAI_01", es: "default", fr: "default" };

function synthesize(text, lang) {
  const voice = VOICES[lang];
  const key = createHash("sha256")
    .update(`${lang}|${voice}|90|${text}`)
    .digest("hex")
    .slice(0, 24);
  const cached = path.join(cacheDir, `${key}.mp3`);
  if (!existsSync(cached)) {
    const raw = path.join(cacheDir, `${key}.raw.mp3`);
    execFileSync(
      "/opt/hatch/bin/tts",
      ["speak", "--language", lang, "--voice", voice, "--speed", "90",
       "--text", text, "--output", raw],
      { stdio: ["ignore", "pipe", "inherit"] },
    );
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", raw,
      "-ac", "1", "-b:a", "64k", cached]);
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

const narrationPath = path.join(root, "src/lib/data/narration.ts");
let narration = readFileSync(narrationPath, "utf8");
let fileCount = 0;
let totalBytes = 0;

for (const story of ORIGINAL_PICTURE_BOOKS) {
  const entry = {};
  for (const lang of LANGS) {
    entry[lang] = [];
    story.pages.forEach((page, i) => {
      const name = `page-${String(i + 1).padStart(2, "0")}`;
      const text = lang === "he" && page.textNikud ? page.textNikud : page.text[lang];
      const mp3File = synthesize(text, lang);
      const mp3 = readFileSync(mp3File);
      const dir = path.join(root, "public/stories", story.slug, "audio", lang);
      mkdirSync(dir, { recursive: true });
      const b64 = mp3.toString("base64").replace(/(.{76})/g, "$1\n").trimEnd() + "\n";
      writeFileSync(path.join(dir, `${name}.mp3.b64`), b64);
      entry[lang].push({
        audio: `/stories/${story.slug}/audio/${lang}/${name}.mp3.b64`,
        starts: wordStarts(text, duration(mp3File)),
      });
      fileCount++;
      totalBytes += Buffer.byteLength(b64);
    });
    console.log(`${story.slug}/${lang} done`);
  }
  if (narration.includes(`"${story.slug}":`)) {
    console.log(`${story.slug} already in narration.ts, skipping insert`);
  } else {
    const block = ` ${JSON.stringify(story.slug)}: ${JSON.stringify(entry, null, 1)
      .split("\n")
      .map((line, i) => (i === 0 ? line : ` ${line}`))
      .join("\n")}`;
    narration = narration.replace(/\n \}\n\};\s*$/, `\n },\n${block}\n};\n`);
  }
}

writeFileSync(narrationPath, narration);
console.log(`wrote ${fileCount} narration files, ${totalBytes} b64 bytes total`);
