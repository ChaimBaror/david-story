import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONCEPT_AUDIO, MIXED_SEGMENTS } from "./audio";
import {
  MIXED_STORIES,
  readerNameForms,
  substituteNames,
  type StoryLang,
} from "./core";

const AUDIO_LANGS: StoryLang[] = ["he", "en", "ar"];
const forms = readerNameForms("");

function checkSegment(audio: string, starts: number[], text: string) {
  const file = path.join(process.cwd(), "public", audio);
  expect(existsSync(file), audio).toBe(true);
  const mp3 = Buffer.from(
    readFileSync(file, "utf8").replace(/\s+/g, ""),
    "base64",
  );
  const isMp3 =
    mp3.subarray(0, 3).toString("latin1") === "ID3" ||
    (mp3[0] === 0xff && (mp3[1] & 0xe0) === 0xe0);
  expect(isMp3, audio).toBe(true);
  expect(starts.length, audio).toBe(text.split(/\s+/).filter(Boolean).length);
  for (let i = 1; i < starts.length; i++) {
    expect(starts[i]).toBeGreaterThan(starts[i - 1]);
  }
}

describe("mixed narration segments", () => {
  it("every line has a recorded segment in he/en/ar with matching word timings", () => {
    for (const [slug, story] of Object.entries(MIXED_STORIES)) {
      for (const page of story.pages) {
        for (const line of page.lines) {
          for (const lang of AUDIO_LANGS) {
            const segment = MIXED_SEGMENTS[slug]?.[line.id]?.[lang];
            expect(segment, `${line.id}/${lang}`).toBeDefined();
            const text = substituteNames(
              line.audioText?.[lang] ?? line.text[lang],
              lang,
              forms,
            );
            checkSegment(segment!.audio, segment!.starts, text);
            if (line.short) {
              const shortText = substituteNames(line.short[lang], lang, forms);
              const fullText = text;
              if (shortText !== fullText) {
                const shortSegment =
                  MIXED_SEGMENTS[slug]?.[`${line.id}-short`]?.[lang];
                expect(shortSegment, `${line.id}-short/${lang}`).toBeDefined();
                checkSegment(shortSegment!.audio, shortSegment!.starts, shortText);
              }
            }
          }
        }
      }
      for (const conceptId of story.concepts) {
        for (const lang of AUDIO_LANGS) {
          const segment = CONCEPT_AUDIO[conceptId]?.[lang];
          expect(segment, `concept ${conceptId}/${lang}`).toBeDefined();
          expect(existsSync(path.join(process.cwd(), "public", segment!.audio))).toBe(true);
        }
      }
    }
  });
});
