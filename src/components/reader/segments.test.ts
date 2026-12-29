import { describe, expect, it } from "vitest";
import { sentenceSegments } from "@/components/reader/segments";
import type { Sentence } from "@/lib/types";

const sentence: Sentence = {
  id: "test-1",
  text: {
    en: "The snail is slow.",
    es: "El caracol es lento.",
    fr: "L'escargot est lent.",
    he: "השבלול איטי.",
  },
  glosses: [
    {
      forms: { en: "snail", es: "caracol", fr: "escargot", he: "השבלול" },
      meaning: { en: "snail", es: "caracol", fr: "escargot", he: "שבלול" },
    },
  ],
};

describe("sentenceSegments", () => {
  it("marks the glossed word in the target language", () => {
    const segments = sentenceSegments(sentence, "en");
    expect(segments.map((s) => s.kind)).toEqual(["text", "gloss", "text"]);
    expect(segments[1]).toMatchObject({ kind: "gloss", text: "snail" });
    expect(segments.map((s) => s.text).join("")).toBe(sentence.text.en);
  });

  it("works for Hebrew too", () => {
    const segments = sentenceSegments(sentence, "he");
    expect(segments[0]).toMatchObject({ kind: "gloss", text: "השבלול" });
    expect(segments.map((s) => s.text).join("")).toBe(sentence.text.he);
  });

  it("returns plain text when there are no glosses", () => {
    const plain: Sentence = { ...sentence, glosses: [] };
    expect(sentenceSegments(plain, "fr")).toEqual([
      { kind: "text", text: sentence.text.fr },
    ]);
  });
});
