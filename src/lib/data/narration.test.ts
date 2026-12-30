import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { NARRATION } from "@/lib/data/narration";
import { STORIES } from "@/lib/data/stories";
import { LANGS } from "@/lib/types";

/** MP3 starts with an ID3 tag or an MPEG frame sync (0xFFEx). */
function isMp3(bytes: Buffer): boolean {
  if (bytes.length < 3) return false;
  if (bytes.subarray(0, 3).toString("ascii") === "ID3") return true;
  return bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
}

describe("narration", () => {
  it("has base64 audio + word timings for every page/sentence in every language", () => {
    for (const story of STORIES) {
      // Comics narrate with browser TTS per speech bubble (ComicReader),
      // so they ship no recorded audio files.
      if (story.format === "comic") continue;
      const units = (story.pages?.length ?? 0) > 0 ? story.pages! : story.sentences!;
      for (const lang of LANGS) {
        const narration = NARRATION[story.slug]?.[lang];
        expect(narration, `${story.slug}/${lang}`).toBeDefined();
        expect(narration).toHaveLength(units.length);
        narration!.forEach((unit, i) => {
          // Temporary delivery: audio ships base64-encoded (see
          // scripts/encode-audio.mjs) until binary git push is available.
          expect(unit.audio, unit.audio).toMatch(/\.mp3\.b64$/);
          const file = path.join(process.cwd(), "public", unit.audio);
          expect(existsSync(file), unit.audio).toBe(true);
          const decoded = Buffer.from(
            readFileSync(file, "utf8").replace(/\s+/g, ""),
            "base64",
          );
          expect(isMp3(decoded), `${unit.audio} decodes to MP3`).toBe(true);
          const unit0 = units[i] as { text: Record<string, string>; textNikud?: string };
          const displayed =
            lang === "he" && unit0.textNikud ? unit0.textNikud : unit0.text[lang];
          expect(unit.starts, `${story.slug}/${lang}/${i}`).toHaveLength(
            displayed.split(" ").length,
          );
          for (let w = 1; w < unit.starts.length; w++) {
            expect(unit.starts[w]).toBeGreaterThan(unit.starts[w - 1]);
          }
        });
      }
    }
  });
});
