#!/usr/bin/env node
/**
 * Temporary base64 audio delivery.
 *
 * Why: narration MP3s cannot currently be uploaded to GitHub through the
 * text-only file route available to us, so audio ships as sibling
 * `<name>.mp3.b64` text files under public/stories/. The reader fetches,
 * decodes to a Blob URL, and plays it (see Reader.tsx).
 *
 * Usage:
 *   node scripts/encode-audio.mjs            encode every .mp3 -> .mp3.b64, verify round-trip
 *   node scripts/encode-audio.mjs --remove   same, then delete the .mp3 files
 *   node scripts/encode-audio.mjs --decode   restore .mp3 files from .mp3.b64 (migration back)
 *
 * Migration back to plain MP3 (once normal git push access exists):
 *   node scripts/encode-audio.mjs --decode, point narration.ts audio paths
 *   back to .mp3, simplify Reader to play unit.audio directly, delete .b64.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "stories");
const mode = process.argv.includes("--decode") ? "decode" : "encode";
const remove = process.argv.includes("--remove");

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");
const files = walk(root);

if (mode === "decode") {
  const b64Files = files.filter((f) => f.endsWith(".mp3.b64"));
  for (const file of b64Files) {
    const mp3 = Buffer.from(readFileSync(file, "utf8").replace(/\s+/g, ""), "base64");
    writeFileSync(file.slice(0, -".b64".length), mp3);
  }
  console.log(`decoded ${b64Files.length} files back to .mp3`);
  process.exit(0);
}

const mp3Files = files.filter((f) => f.endsWith(".mp3"));
if (mp3Files.length === 0) {
  console.error("no .mp3 files found under public/stories");
  process.exit(1);
}

let totalMp3 = 0;
let totalB64 = 0;
let largest = { file: "", bytes: 0 };
// Round-trip verification sample: first file of each story/language.
const verifiedGroups = new Set();

for (const file of mp3Files) {
  const mp3 = readFileSync(file);
  const b64 = mp3.toString("base64").replace(/(.{76})/g, "$1\n").trimEnd() + "\n";
  const out = `${file}.b64`;
  writeFileSync(out, b64);
  totalMp3 += mp3.length;
  totalB64 += Buffer.byteLength(b64);
  if (Buffer.byteLength(b64) > largest.bytes) largest = { file: out, bytes: Buffer.byteLength(b64) };

  const rel = path.relative(root, file);
  const group = rel.split(path.sep).slice(0, 3).join("/"); // <slug>/audio/<lang>
  if (!verifiedGroups.has(group)) {
    const decoded = Buffer.from(readFileSync(out, "utf8").replace(/\s+/g, ""), "base64");
    if (sha256(decoded) !== sha256(mp3)) {
      console.error(`round-trip mismatch: ${rel}`);
      process.exit(1);
    }
    verifiedGroups.add(group);
    console.log(`verified round-trip ${group}: ${path.basename(file)} sha256 ok`);
  }
}

console.log(
  `encoded ${mp3Files.length} mp3 (${totalMp3} bytes) -> .b64 (${totalB64} bytes); ` +
    `largest ${path.relative(root, largest.file)} ${largest.bytes} bytes`,
);

if (remove) {
  for (const file of mp3Files) rmSync(file);
  console.log(`removed ${mp3Files.length} .mp3 files (restore anytime with --decode)`);
}
